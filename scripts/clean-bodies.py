#!/usr/bin/env python3
"""Tier 1 body normalizer (post-extract cleanup) — v2.2.0.

History
-------
v1.0.0 (Round 33) — line-level cleanups: dehyphenate, boilerplate, refs,
    Korean-Latin spacing, bullet markers. Idempotent via `_clean_pass`.
    Conservative: kept original `\\n`-line breaks inside each paragraph.

v2.2.0 (Round 49) — garbled-glyph filter. pypdf 의 ToUnicode 매핑 실패로
    본문에 외국 문자 (Devanagari · Tamil · Cyrillic 등) 가 섞여 들어온
    paragraph 를 정제. 50% 이상 깨진 단락은 통째로 drop, 일부만 깨진
    단락은 bad glyph 자리에 공백 + 공백 collapse. C01 / KR_NM01 처럼
    quick_ref / recommendations 까지 contamination 된 것을 source 단계에서
    차단.

v2.3.0 (Round 50e) — aggressive cleanup + Tier downgrade. 사용자 보고:
    Round 50d (30% threshold) 가 너무 관대 — 본문 전체가 Devanagari/Tamil/
    Hebrew 글리프인데도 통과해서 거의 unreadable 상태로 노출. 이번 변경:

      a. paragraph drop threshold 30% → 10% (clean_garbled 폭 더 넓게)
      b. 섹션 단위: ≥30% paragraphs garbled → 섹션 통째 drop
         (skipped section 은 `_skipped_sections` 메타에 기록)
      c. body 단위: ≥50% sections garbled → Tier 1 → Tier 2 강등
         · `tier=2` + `is_embed=true` + `embed_url=official_url` 자동 stamp
         · `_garbled_downgrade=true` 마커 (모바일 UI 안내용)

    Conservative on downgrade: 50% sections garbled = 본문 전체가 거의
    못 읽는 상태라는 강한 signal. 그 이하는 garbled paragraphs 만 drop.

v2.4.0 (Round 51) — PUA character body-level downgrade (BUG-R51-004).
    Round 50e 의 paragraph-단위 threshold 만으로는 PUA character 295~1075개
    포함된 entry (C05, INT_E10, INT_E11, INT_E15, INT_E19, INT_KDIGO01 등)
    가 그대로 통과하는 문제. pypdf 가 ToUnicode 매핑 실패 시 글리프를
    PUA range (U+E000–U+F8FF) 로 fallback 하기 때문. 이번 변경:

      a. body 단위 PUA 검사: total PUA >= 200, 또는 PUA/총char >= 0.5%
         → `_garbled_downgrade=true` + Tier 2 강등
      b. paragraph 단위 PUA 검사: PUA count > paragraph_length / 5 → drop
         (보수적: 정상 paragraph 에 우연히 1–2개 PUA 들어간 경우 보호)
      c. `_cmap_pua_count` 메타 stamp (UI 진단용)

    이 검사는 v2.3.0 의 garbled-section drop 보다 *나중에* 실행되므로,
    section-drop 으로 이미 50% 강등된 entry 는 다시 강등되지 않음 (idempotent).

v2.0.0 (Round 46) — aggressive paragraph reflow. The Round 45 audit found
    that v1.0.0 left fragmented PDF infographic-style content readable as
    a series of single-word lines (titles split into "KOREA / HYPERTENSION
    / FACT SHEET / 2024", bullet items split mid-stem, isolated sub-section
    labels). v2 promotes each `\\n`-separated line inside a paragraph into a
    cleanup unit, then runs new heuristics:

        a. Reflow short tail lines (<30 chars) into next line.
        b. All-uppercase 3+-line title detection → join on " ".
        c. Bullet wrap repair: `①`/`1.`/`•` line followed by non-bullet → join.
        d. Sub-heading promotion: ≤8-char no-punct line preceding 30+-char body.
        e. Label-data alternation (5+ rows of <short/long/short/long/...>) →
           render as `**label** body` joined into one paragraph each pair.
        f. Strip trailing pure-digit lines (page numbers).
        g. Korean continuation: line not ending with sentence-final ending →
           join with next; only break at `다.`/`음.`/`이다.`/`한다.`/`있다.`/
           `없다.`/`림.` finalizers.

After reflow, paragraphs are emitted with NO internal `\\n`. The renderer
(`HighlightedText`) shows them as proper continuous prose.

Idempotency: file with `_clean_pass: 2.0.0` is skipped (force flag re-runs).
v1.0.0-cleaned files are detected by `_clean_pass: 1.0.0` and re-processed
from `_raw` snapshot (preserving the original raw text as the truth source).

Usage:
    python3 scripts/clean-bodies.py
    python3 scripts/clean-bodies.py --id C01
    python3 scripts/clean-bodies.py --force        # re-clean even if v2.0.0
    python3 scripts/clean-bodies.py --sample 5     # before/after diffs
    python3 scripts/clean-bodies.py --stats        # dry-run
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BODIES_DIR = ROOT / "content" / "bodies"
ASSETS_DIR = ROOT / "content" / "assets"
CATALOG_PATH = ROOT / "content" / "samples" / "guidelines-index.json"


def _load_official_urls() -> dict[str, str]:
    """Load `id -> official_url` mapping from the guideline catalog.

    Used by v2.3.0 Tier downgrade so a body whose extracted text is
    >50% garbled sections can be flipped to `tier=2` + `is_embed=true`
    + `embed_url=<official_url>`. Falls back to {} if catalog missing.
    """
    try:
        data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {}
    out: dict[str, str] = {}
    for g in data.get("guidelines") or []:
        gid = g.get("id")
        url = g.get("official_url")
        if gid and url:
            out[gid] = url
    return out


_OFFICIAL_URLS = _load_official_urls()

# Round 49 — glyph-quality helper. Round 50e 에 임계값 강화. Round 51 에 PUA 추가.
sys.path.insert(0, str(Path(__file__).resolve().parent / "lib"))
from glyph_quality import (  # noqa: E402
    garbled_ratio,
    clean_garbled,
    cmap_garbled_count,
    section_garbled_ratio,
    body_garbled_ratio,
    body_pua_count,
    body_cmap_garbled_count,
    paragraph_pua_too_dense,
    pua_count,
    should_downgrade_body_pua,
    GARBLED_PARAGRAPH_DROP_THRESHOLD,
    GARBLED_SECTION_DROP_THRESHOLD,
    GARBLED_BODY_DOWNGRADE_THRESHOLD,
    PUA_DOWNGRADE_ABSOLUTE,
    PUA_DOWNGRADE_FRACTION,
    PUA_DOWNGRADE_MIN_ABSOLUTE,
)


def _source_pdf_cmap_count(gid: str, source_pdf: str | None, max_pages: int = 50) -> tuple[int, int]:
    """Compute CMap-garbled char count directly from the source PDF.

    Used by Round 51 body-level downgrade signal so it doesn't depend on
    the partially-cleaned `_raw` snapshot. Returns (garbled_count, total_chars).
    Returns (0, 0) on any error.
    """
    if not source_pdf:
        return (0, 0)
    pdf_path = ASSETS_DIR / gid / source_pdf
    if not pdf_path.exists():
        return (0, 0)
    try:
        from pypdf import PdfReader  # type: ignore
    except Exception:
        return (0, 0)
    try:
        reader = PdfReader(str(pdf_path))
    except Exception:
        try:
            reader = PdfReader(str(pdf_path), strict=False)
        except Exception:
            return (0, 0)
    total_text = []
    try:
        for i, page in enumerate(reader.pages):
            if i >= max_pages:
                break
            try:
                t = page.extract_text() or ""
            except Exception:
                t = ""
            total_text.append(t)
    except Exception:
        pass
    text = "\n".join(total_text)
    cnt = cmap_garbled_count(text)
    return cnt, len(text)

CLEAN_PASS = "2.4.0"
MAX_SECTION_CHARS = 8000

SHORT_LINE_THRESHOLD = 30
ALLCAPS_TITLE_MIN_LINES = 3
ALLCAPS_LINE_MAX_CHARS = 25
SUBHEAD_MAX_CHARS = 8
SUBHEAD_BODY_MIN_CHARS = 30
LABEL_DATA_MIN_PAIRS = 5
LABEL_DATA_LABEL_MAX = 12

# --- Unicode artifacts -------------------------------------------------------
ZERO_WIDTH = "​‌‍⁠﻿"
SOFT_HYPHEN = "­"
NBSP = " "

UNICODE_TRASH_RE = re.compile(f"[{ZERO_WIDTH}{SOFT_HYPHEN}]")

# --- Bullet markers ----------------------------------------------------------
# Round 46: include circled-digit ①-⑩ and Korean bullets; line opener forms.
BULLET_OPENER_RE = re.compile(
    r"^\s*(?:[•·▪◦▫■□●○◆◇▶►–—\-]\s+|"
    r"[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮]\s*|"
    r"\d{1,2}[\.\)]\s+|"
    r"\(\s*\d{1,2}\s*\)\s+|"
    r"[가-힣]\.\s+)"
)
PLAIN_BULLET_RE = re.compile(r"^\s*[·▪◦▫■□●○◆◇▶►–—\-]\s+")

# Korean sentence-final endings — line ENDING with one of these is a "real"
# sentence boundary. Anything else is a wrap candidate.
KOREAN_FINAL_ENDING_RE = re.compile(
    r"(?:다|음|림|이다|한다|있다|없다|된다|난다|간다|이며|이고|이다)\.?$|"
    r"(?:음|함|림|기|것|점)\s*$"
)

# Korean conjunctive endings that strongly signal continuation onto next line
KOREAN_CONTINUATION_ENDINGS = (
    "는", "은", "을", "를", "이", "가", "에", "의", "와", "과",
    "에서", "으로", "로서", "로써", "에게",
    "하여", "하며", "하고", "되어", "되며", "되고",
    "이며", "이고", "이나", "거나",
    "그리고", "또한", "또는",
)

# --- Reference-line patterns -------------------------------------------------
REF_LINE_PATTERNS = [
    re.compile(r"^\s*\d{1,3}[\.\)]\s+[A-Z][a-z]+\s+[A-Z]{1,3}"),
    re.compile(r"\bet al\.?", re.IGNORECASE),
    re.compile(r"\bdoi:\s*10\.\d+", re.IGNORECASE),
    re.compile(r"\b\d{4};\d+\(\d+\)"),
    re.compile(r"^\s*\[\d+\]\s+"),
]

PAGE_NUM_RE = re.compile(r"^\s*\d{1,4}\s*$")
ALL_CAPS_LATIN_RE = re.compile(r"^[A-Z][A-Z0-9 \-/&,.':()]*$")
HAS_KOREAN_RE = re.compile(r"[가-힣]")
HAS_LATIN_RE = re.compile(r"[A-Za-z]")
ENDS_PUNCT_RE = re.compile(r"[\.\?\!。…:;,]\s*$")

BOILERPLATE_THRESHOLD = 3


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


# ---------------------------------------------------------------------------
# String-level utilities
# ---------------------------------------------------------------------------

def strip_unicode_trash(s: str) -> str:
    s = s.replace("﻿", "")
    s = s.replace(NBSP, " ")
    s = UNICODE_TRASH_RE.sub("", s)
    return s


def dehyphenate_inline(text: str) -> tuple[str, int]:
    """Join hyphenated word breaks across line breaks within a string."""
    pattern = re.compile(r"([A-Za-z가-힣])-\s*\n\s*([a-z가-힣])")
    count = 0

    def repl(m: re.Match) -> str:
        nonlocal count
        count += 1
        return m.group(1) + m.group(2)

    return pattern.sub(repl, text), count


def normalize_korean_latin_spacing(text: str) -> str:
    text = re.sub(r"([가-힣])([A-Za-z0-9])", r"\1 \2", text)
    text = re.sub(r"([A-Za-z0-9])([가-힣])", r"\1 \2", text)
    return text


def normalize_bullets_line(line: str) -> str:
    if PLAIN_BULLET_RE.match(line):
        return PLAIN_BULLET_RE.sub("• ", line, count=1)
    return line


def is_reference_line(line: str) -> bool:
    s = line.strip().lower()
    if s in ("references", "참고문헌", "reference"):
        return True
    for pat in REF_LINE_PATTERNS:
        if pat.search(line):
            return True
    return False


def is_bullet(line: str) -> bool:
    return bool(BULLET_OPENER_RE.match(line))


def looks_like_heading_token(line: str) -> bool:
    """Heuristic: line that should not be merged into prev (own paragraph start)."""
    s = line.strip()
    if not s:
        return False
    if is_bullet(s):
        return True
    if re.match(r"^제\s*\d{1,2}\s*[장절부편]\s+", s):
        return True
    if re.match(r"^(?:Chapter|Section|Part|Appendix|Table|Figure)\s+\d", s, re.I):
        return True
    return False


def is_korean_finalized(line: str) -> bool:
    """Korean line that ends with a sentence-final form."""
    if not HAS_KOREAN_RE.search(line):
        return False
    return bool(KOREAN_FINAL_ENDING_RE.search(line.rstrip()))


def is_short_label(line: str, max_chars: int = SUBHEAD_MAX_CHARS) -> bool:
    s = line.strip()
    return 0 < len(s) < max_chars and not ENDS_PUNCT_RE.search(s)


def collapse_inline_whitespace(text: str) -> str:
    return re.sub(r"[ \t]+", " ", text).strip()


# ---------------------------------------------------------------------------
# Paragraph reflow — the heart of v2.0.0
# ---------------------------------------------------------------------------

def reflow_lines(lines: list[str]) -> list[str]:
    """Apply v2 merge rules to a list of lines and return reflowed paragraphs.

    Each output entry is a single "paragraph" — no internal newlines. The
    rules below run as a multi-pass pipeline:

      Pass A — drop empty / noise-only lines (page numbers).
      Pass B — collapse all-caps Latin title runs into one line.
      Pass C — bullet wrap repair (bullet line + non-bullet next → merge).
      Pass D — Korean continuation merge (non-finalized line + next → merge).
      Pass E — short-line + non-heading merge.
      Pass F — label-data alternation → bold-prefix merge.
    """
    # Pass A — strip empties and reference noise. Page-number stripping is
    # deferred until AFTER the all-caps title merge so that title fragments
    # like "2024" survive (rule b).
    cleaned: list[str] = []
    for ln in lines:
        s = ln.strip()
        if not s:
            continue
        if is_reference_line(s):
            continue
        cleaned.append(normalize_bullets_line(s))

    if not cleaned:
        return []

    # Pass B — all-caps title detection (must run before page-number strip)
    cleaned = _merge_allcaps_title(cleaned)

    # Pass A2 — drop pure-digit page-number lines that survived
    cleaned = [ln for ln in cleaned if not PAGE_NUM_RE.match(ln.strip())]

    # Pass C — bullet wrap repair
    cleaned = _merge_bullet_wraps(cleaned)

    # Pass D — Korean continuation
    cleaned = _merge_korean_continuations(cleaned)

    # Pass E — short-line merge with non-heading next
    cleaned = _merge_short_tails(cleaned)

    # Pass F — label-data alternation
    cleaned = _merge_label_data(cleaned)

    return cleaned


def _merge_allcaps_title(lines: list[str]) -> list[str]:
    """Detect 3+ consecutive ALL-CAPS Latin lines (≤25 chars) → join on space.

    Pure-digit lines (e.g. "2024") count toward an existing run but cannot
    start one; this avoids merging unrelated tabular numbers.
    """
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        run_start = i
        has_alpha_in_run = False
        while i < n and _is_allcaps_title_line(lines[i]):
            if HAS_LATIN_RE.search(lines[i]):
                has_alpha_in_run = True
            i += 1
        run_len = i - run_start
        if run_len >= ALLCAPS_TITLE_MIN_LINES and has_alpha_in_run:
            joined = " ".join(lines[run_start:i])
            out.append(joined)
        else:
            out.extend(lines[run_start:i])
        if i == run_start:  # safety
            out.append(lines[i])
            i += 1
    return out


def _is_allcaps_title_line(line: str) -> bool:
    s = line.strip()
    if not s or len(s) > ALLCAPS_LINE_MAX_CHARS:
        return False
    if HAS_KOREAN_RE.search(s):
        return False
    # Pure digits (e.g. "2024") count as title fragments only when adjacent
    # to all-caps Latin lines — handled by run-detection caller.
    if re.match(r"^[0-9 \-/]+$", s):
        return True
    if not HAS_LATIN_RE.search(s):
        return False
    return bool(ALL_CAPS_LATIN_RE.match(s))


def _merge_bullet_wraps(lines: list[str]) -> list[str]:
    """A bullet line followed by a non-bullet wrap → join.

    Stops merging when:
      - next line starts a new bullet
      - next line is a section indicator (heading)
      - next line is a short label-like fragment (≤8 chars, no punct)
      - the running join is already 30+ chars and ends with sentence-final
    """
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        cur = lines[i]
        if is_bullet(cur) and i + 1 < n:
            j = i + 1
            buf = [cur]
            while j < n and not is_bullet(lines[j]) and not _new_section_indicator(lines[j]):
                cur_join = " ".join(buf)
                next_line = lines[j]
                # If the bullet line itself is already 12+ chars and the next
                # line is a short label, treat the next line as a sub-heading
                # and STOP (do not merge label into this bullet).
                if len(cur_join) >= 12 and is_short_label(next_line, max_chars=10):
                    break
                buf.append(next_line)
                j += 1
                joined_so_far = " ".join(buf)
                if len(joined_so_far) >= 30 and (
                    ENDS_PUNCT_RE.search(joined_so_far)
                    or is_korean_finalized(joined_so_far)
                ):
                    break
            out.append(" ".join(buf))
            i = j
            continue
        out.append(cur)
        i += 1
    return out


def _new_section_indicator(line: str) -> bool:
    s = line.strip()
    if not s:
        return True
    if looks_like_heading_token(s):
        return True
    return False


def _merge_korean_continuations(lines: list[str]) -> list[str]:
    """Korean lines that don't end sentence-final → keep merging with next.

    Bullets are NEVER merged this way — they're already canonical paragraph
    units. A short label-like next line is also NOT merged into a bullet.

    Multi-line wrap support (round 46): once a merge happens, the merged
    string is re-evaluated, so a 3-way wrap `...부각되고 있` + `...우리나` +
    `라 의사분들과...` collapses into one sentence.
    """
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        cur = lines[i]
        # Eagerly absorb continuations into `cur`.
        while (
            i + 1 < n
            and HAS_KOREAN_RE.search(cur)
            and not is_korean_finalized(cur)
            and not ENDS_PUNCT_RE.search(cur)
            and not is_bullet(cur)
            and not is_bullet(lines[i + 1])
            and not _new_section_indicator(lines[i + 1])
            and not _is_allcaps_title_line(lines[i + 1])
            and (HAS_KOREAN_RE.search(lines[i + 1]) or HAS_LATIN_RE.search(lines[i + 1]))
        ):
            cur = cur.rstrip() + " " + lines[i + 1].strip()
            i += 1
        out.append(cur)
        i += 1
    return out


def _merge_short_tails(lines: list[str]) -> list[str]:
    """Short non-bullet line + non-heading next → join. Skips bullet lines.

    Round 49b — false-positive guard: 사용자가 본문에서 "관리 / 지표 / 인지율 …"
    같은 *연속 라벨* 이 한 단락으로 합쳐지는 문제 보고. 휴리스틱 완화:
      (1) cur 와 next 둘 다 short_label 인 경우 → merge 하지 않음. 두
          short label 이 연속하면 sub-heading 시퀀스로 보고 보존.
      (2) cur 가 짧고 next 가 길면 (label-data 패턴) → 기존대로 merge
          (`_merge_label_data` 가 다음 단계에서 더 잘 처리).
      (3) cur 와 next 가 둘 다 짧지 않은 일반 wrap 도 기존대로.
    """
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        cur = lines[i]
        nxt = lines[i + 1] if i + 1 < n else None
        if (
            len(cur) < SHORT_LINE_THRESHOLD
            and nxt is not None
            and not is_bullet(cur)
            and not is_bullet(nxt)
            and not _new_section_indicator(nxt)
            and not _is_allcaps_title_line(cur)
            and not _is_allcaps_title_line(nxt)
            # Round 49b — 둘 다 짧으면 라벨 시퀀스 가능성 → 보존
            and not (is_short_label(cur, max_chars=10) and is_short_label(nxt, max_chars=10))
        ):
            merged = cur.rstrip() + " " + nxt.strip()
            out.append(merged)
            i += 2
            continue
        out.append(cur)
        i += 1
    return out


def _merge_label_data(lines: list[str]) -> list[str]:
    """5+ alternating short-label / long-body pairs → bold-merge each pair."""
    if len(lines) < LABEL_DATA_MIN_PAIRS * 2:
        return lines

    # Identify a contiguous label-data run starting at any position.
    out: list[str] = []
    i = 0
    n = len(lines)
    while i < n:
        run_pairs: list[tuple[str, str]] = []
        j = i
        while j + 1 < n and _is_label(lines[j]) and _is_data(lines[j + 1]):
            run_pairs.append((lines[j], lines[j + 1]))
            j += 2
        if len(run_pairs) >= LABEL_DATA_MIN_PAIRS:
            for label, body in run_pairs:
                out.append(f"**{label.strip()}** {body.strip()}")
            i = j
            continue
        out.append(lines[i])
        i += 1
    return out


def _is_label(s: str) -> bool:
    s = s.strip()
    if not s or len(s) > LABEL_DATA_LABEL_MAX:
        return False
    if ENDS_PUNCT_RE.search(s):
        return False
    if is_bullet(s):
        return False
    return True


def _is_data(s: str) -> bool:
    return len(s.strip()) > LABEL_DATA_LABEL_MAX


# ---------------------------------------------------------------------------
# Section-level pipeline
# ---------------------------------------------------------------------------

def detect_boilerplate(sections: list[dict]) -> set[str]:
    counter: Counter[str] = Counter()
    for s in sections:
        seen: set[str] = set()
        for p in s.get("paragraphs", []):
            for ln in p.split("\n"):
                lns = ln.strip()
                if 5 < len(lns) < 80 and lns not in seen:
                    seen.add(lns)
                    counter[lns] += 1
    return {ln for ln, c in counter.items() if c >= BOILERPLATE_THRESHOLD}


def _strip_garbled_glyphs(line: str, stats: dict) -> str | None:
    """Round 49 — line-level garble filter. Round 51 — adds PUA check.

    Returns None if the line should be dropped entirely (>50% bad glyphs,
    or PUA count > line_length / 5). Otherwise returns the line with bad
    glyphs replaced by spaces and multi-spaces collapsed.
    """
    # Round 51 — paragraph_pua_too_dense (length / 5) drop. This catches
    # CMap-failure lines that have PUA glyphs but no other "bad-range"
    # garble (e.g. 100 char line with 25 PUA). Conservative: only drops
    # when PUA density is heavy.
    if paragraph_pua_too_dense(line):
        stats["garbled_lines_dropped"] = stats.get("garbled_lines_dropped", 0) + 1
        stats["pua_lines_dropped"] = stats.get("pua_lines_dropped", 0) + 1
        return None
    ratio = garbled_ratio(line)
    if ratio == 0.0:
        # Still might have a few PUA characters — strip them.
        if pua_count(line) > 0:
            cleaned = "".join(c if not (0xE000 <= ord(c) <= 0xF8FF) else " " for c in line)
            cleaned = re.sub(r"\s+", " ", cleaned).strip()
            if cleaned and cleaned != line:
                stats["pua_chars_stripped"] = stats.get("pua_chars_stripped", 0) + (
                    len(line) - len(cleaned)
                )
                return cleaned
            elif not cleaned:
                stats["garbled_lines_dropped"] = stats.get("garbled_lines_dropped", 0) + 1
                return None
        return line
    if ratio > GARBLED_PARAGRAPH_DROP_THRESHOLD:
        stats["garbled_lines_dropped"] = stats.get("garbled_lines_dropped", 0) + 1
        return None
    cleaned = clean_garbled(line)
    if not cleaned:
        stats["garbled_lines_dropped"] = stats.get("garbled_lines_dropped", 0) + 1
        return None
    # Strip residual PUA chars (clean_garbled doesn't drop those by default).
    if pua_count(cleaned) > 0:
        cleaned = "".join(c if not (0xE000 <= ord(c) <= 0xF8FF) else " " for c in cleaned)
        cleaned = re.sub(r"\s+", " ", cleaned).strip()
    stats["garbled_lines_cleaned"] = stats.get("garbled_lines_cleaned", 0) + 1
    return cleaned


def clean_section_paragraphs(
    paragraphs: list[str], boilerplate: set[str], stats: dict
) -> list[str]:
    """Run the v2 reflow pipeline and return clean paragraphs (no internal \\n)."""
    # Step 1: gather all lines, applying inline cleanups.
    raw_lines: list[str] = []
    for p in paragraphs:
        text = strip_unicode_trash(p)
        text, joined = dehyphenate_inline(text)
        stats["hyphens_joined"] += joined
        # Split into lines
        for ln in text.split("\n"):
            stripped = ln.strip()
            if not stripped:
                # Preserve a paragraph break marker
                raw_lines.append("")
                continue
            if stripped in boilerplate:
                stats["boilerplate_stripped"] += 1
                continue
            if is_reference_line(stripped):
                stats["ref_lines_dropped"] += 1
                continue
            stripped = collapse_inline_whitespace(stripped)
            stripped = normalize_korean_latin_spacing(stripped)
            # Round 49 — drop / clean garbled lines
            cleaned_line = _strip_garbled_glyphs(stripped, stats)
            if cleaned_line is None:
                continue
            raw_lines.append(cleaned_line)
        # Mark paragraph boundary
        raw_lines.append("")

    # Step 2: split into paragraph chunks at empty-line markers
    chunks: list[list[str]] = []
    cur: list[str] = []
    for ln in raw_lines:
        if ln == "":
            if cur:
                chunks.append(cur)
                cur = []
        else:
            cur.append(ln)
    if cur:
        chunks.append(cur)

    # Step 3: for each chunk, run the reflow pipeline. The reflowed output
    # is a list of "logical lines" — each is a single coherent unit (full
    # title, single bullet, single sentence, or label-data pair). We emit
    # one paragraph per chunk by joining its reflowed lines with `\n`. The
    # renderer shows `\n` as a line break, so multi-bullet paragraphs read
    # naturally while titles collapse to a single line.
    #
    # Exception: if a chunk reflows to many (>4) lines AND each line is
    # short (< 60 chars), we burst it into individual paragraphs because
    # they're likely independent items (TOC, listing, etc.) that read
    # better with paragraph spacing.
    out: list[str] = []
    for chunk in chunks:
        reflowed = reflow_lines(chunk)
        reflowed = [collapse_inline_whitespace(ln) for ln in reflowed if ln.strip()]
        if not reflowed:
            continue
        # Round 49 — final paragraph-level garble check; drop if still > 50%.
        if len(reflowed) > 4 and all(len(ln) < 60 for ln in reflowed):
            for ln in reflowed:
                if garbled_ratio(ln) > GARBLED_PARAGRAPH_DROP_THRESHOLD:
                    stats["garbled_paragraphs_dropped"] = (
                        stats.get("garbled_paragraphs_dropped", 0) + 1
                    )
                    continue
                out.append(ln)
        else:
            joined = "\n".join(reflowed)
            if garbled_ratio(joined) > GARBLED_PARAGRAPH_DROP_THRESHOLD:
                stats["garbled_paragraphs_dropped"] = (
                    stats.get("garbled_paragraphs_dropped", 0) + 1
                )
                continue
            out.append(joined)
    return out


def split_long_section(section: dict) -> list[dict]:
    paras = section.get("paragraphs", [])
    total = sum(len(p) for p in paras)
    if total <= MAX_SECTION_CHARS:
        return [section]
    out: list[dict] = []
    current: list[str] = []
    cur_len = 0
    part = 1
    base_heading = section.get("heading", "본문")
    for p in paras:
        if cur_len + len(p) > MAX_SECTION_CHARS and current:
            out.append({
                "heading": base_heading if part == 1 else f"{base_heading} (continued {part})",
                "level": section.get("level", 2),
                "paragraphs": current,
            })
            part += 1
            current = []
            cur_len = 0
        current.append(p)
        cur_len += len(p)
    if current:
        out.append({
            "heading": base_heading if part == 1 else f"{base_heading} (continued {part})",
            "level": section.get("level", 2),
            "paragraphs": current,
        })
    return out


def dedup_headings(sections: list[dict]) -> list[dict]:
    out: list[dict] = []
    for s in sections:
        if out and out[-1].get("heading") == s.get("heading"):
            out[-1]["paragraphs"].extend(s.get("paragraphs", []))
        else:
            out.append(dict(s))
    return out


def clean_sections(sections: list[dict]) -> tuple[list[dict], dict]:
    stats = {
        "hyphens_joined": 0,
        "boilerplate_stripped": 0,
        "ref_lines_dropped": 0,
        "paragraphs_before": 0,
        "paragraphs_after": 0,
        "chars_before": 0,
        "chars_after": 0,
        # Round 49 — garbled-glyph stats
        "garbled_lines_dropped": 0,
        "garbled_lines_cleaned": 0,
        "garbled_paragraphs_dropped": 0,
        # Round 50e — section/body level
        "garbled_sections_dropped": 0,
        "sections_before": len(sections),
        "sections_after": 0,
        # Round 51 — PUA stats
        "pua_lines_dropped": 0,
        "pua_chars_stripped": 0,
        "pua_sections_dropped": 0,
    }

    for s in sections:
        for p in s.get("paragraphs", []):
            stats["chars_before"] += len(p)
            stats["paragraphs_before"] += 1

    boilerplate = detect_boilerplate(sections)

    # Round 50e — pre-screen: any section whose RAW paragraphs are ≥30%
    # garbled gets dropped wholesale before reflow runs. We log the heading
    # to `_skipped_sections` so the downstream stats / UI can show it.
    # Round 51 — also pre-screen sections with PUA density >= 1% of chars
    # OR PUA count >= 100 in a single section (heavy CMap failure).
    skipped_sections: list[dict] = []
    pre_screened: list[dict] = []
    for s in sections:
        ps = s.get("paragraphs") or []
        if ps:
            sec_r = section_garbled_ratio(ps)
            if sec_r >= GARBLED_SECTION_DROP_THRESHOLD:
                skipped_sections.append({
                    "heading": (s.get("heading") or "본문")[:80],
                    "garbled_ratio": round(sec_r, 3),
                    "paragraph_count": len(ps),
                    "_skipped_section": "garbled",
                })
                stats["garbled_sections_dropped"] += 1
                continue
            # Round 51: section-level PUA pre-screen.
            sec_pua = sum(pua_count(p) for p in ps)
            sec_chars = sum(len(p) for p in ps)
            if sec_chars > 0:
                sec_pua_frac = sec_pua / sec_chars
                if sec_pua >= 100 or sec_pua_frac >= 0.01:
                    skipped_sections.append({
                        "heading": (s.get("heading") or "본문")[:80],
                        "pua_count": sec_pua,
                        "pua_fraction": round(sec_pua_frac, 5),
                        "paragraph_count": len(ps),
                        "_skipped_section": "pua",
                    })
                    stats["garbled_sections_dropped"] += 1
                    stats["pua_sections_dropped"] = stats.get("pua_sections_dropped", 0) + 1
                    continue
        pre_screened.append(s)

    cleaned: list[dict] = []
    for s in pre_screened:
        new_paras = clean_section_paragraphs(s.get("paragraphs", []), boilerplate, stats)
        if not new_paras:
            continue
        heading = s.get("heading", "본문").strip()
        heading = strip_unicode_trash(heading)
        heading = normalize_korean_latin_spacing(heading)
        heading = re.sub(r"\s+", " ", heading).strip()
        cleaned.append({
            "heading": heading or "본문",
            "level": s.get("level", 2),
            "paragraphs": new_paras,
        })

    cleaned = dedup_headings(cleaned)

    final: list[dict] = []
    for s in cleaned:
        final.extend(split_long_section(s))

    for s in final:
        for p in s.get("paragraphs", []):
            stats["chars_after"] += len(p)
            stats["paragraphs_after"] += 1
    stats["sections_after"] = len(final)
    if skipped_sections:
        stats["skipped_sections_meta"] = skipped_sections

    return final, stats


# ---------------------------------------------------------------------------
# File-level driver
# ---------------------------------------------------------------------------

def _semver_tuple(s: str) -> tuple[int, ...]:
    return tuple(int(p) for p in s.split(".") if p.isdigit())


def process_file(path: Path, force: bool = False, dry_run: bool = False) -> dict | None:
    try:
        doc = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:
        return {"id": path.stem, "status": f"read-fail: {e}"}

    if doc.get("_status") != "ingested-pdf":
        return None

    current = doc.get("_clean_pass") or "0.0.0"
    if not force:
        try:
            if _semver_tuple(current) >= _semver_tuple(CLEAN_PASS):
                return {"id": path.stem, "status": "already-clean"}
        except Exception:
            pass

    # If we have a `_raw` snapshot from v1, restart from there so v2 reflows
    # the original truth and isn't compounded onto v1's interim output.
    if "_raw" in doc and doc["_raw"].get("sections"):
        sections = json.loads(json.dumps(doc["_raw"]["sections"]))
    else:
        sections = doc.get("sections") or []
        if sections:
            doc["_raw"] = {"sections": json.loads(json.dumps(sections))}

    if not sections:
        return {"id": path.stem, "status": "no-sections"}

    cleaned, stats = clean_sections(sections)
    doc["sections"] = cleaned
    doc["_clean_pass"] = CLEAN_PASS
    doc["_cleaned_at"] = now_iso()
    doc["_clean_stats"] = stats

    # Round 50e — body-level downgrade. If ≥50% of source sections were
    # garbled enough to drop, the surviving body is unlikely to read
    # coherently — flip to Tier 2 iframe-embed so users see the official
    # PDF/page instead of a Frankenstein extract.
    downgraded = False
    downgrade_reason: str | None = None
    sections_before = stats.get("sections_before", 0)
    sections_dropped = stats.get("garbled_sections_dropped", 0)
    body_garble = (
        sections_dropped / sections_before if sections_before else 0.0
    )
    if (
        sections_before > 0
        and body_garble >= GARBLED_BODY_DOWNGRADE_THRESHOLD
    ):
        downgrade_reason = (
            f"{sections_dropped}/{sections_before} sections garbled "
            f"({body_garble*100:.0f}%) — flipped to Tier 2 iframe view."
        )
        downgraded = True

    # Round 51 — body-level CMap-garbled downgrade. Independent signal: even
    # if section drop didn't trigger, an entry whose source PDF has hundreds
    # of PUA / control / replacement chars is unreadable in text mode.
    # Compute from the source PDF directly so the signal isn't muted by
    # earlier cleanup passes that already stripped some of the residue.
    #
    # Round 50f — BYPASS for OCR-extracted bodies. If the body was re-extracted
    # via tesseract/Claude vision, the source-PDF CMap garbled count no longer
    # reflects the body content (we recovered it through image OCR). Treat OCR
    # bodies as exempt from the source-PDF measurement; the body-level garbled
    # ratio (computed above from the actual paragraphs) still applies.
    src_pdf = doc.get("_source_pdf")
    extraction_method = doc.get("_extraction_method")
    is_ocr_body = (
        isinstance(extraction_method, str) and extraction_method.startswith("ocr-")
    )
    src_g_count, src_g_chars = _source_pdf_cmap_count(path.stem, src_pdf)
    src_g_frac = (src_g_count / src_g_chars) if src_g_chars > 0 else 0.0
    if is_ocr_body:
        pua_trigger = False
    elif src_g_count >= PUA_DOWNGRADE_ABSOLUTE:
        pua_trigger = True
    elif (
        src_g_count >= PUA_DOWNGRADE_MIN_ABSOLUTE
        and src_g_frac >= PUA_DOWNGRADE_FRACTION
    ):
        pua_trigger = True
    else:
        pua_trigger = False
    pua_total = src_g_count
    pua_frac = src_g_frac
    # Stamp the diagnostic counter on every body so the audit can see it.
    doc["_cmap_pua_count"] = pua_total
    if pua_total > 0:
        stats["body_pua_count"] = pua_total
        stats["body_pua_fraction"] = round(pua_frac, 5)
    if pua_trigger and not downgraded:
        downgrade_reason = (
            f"CMap garbled chars {pua_total} ({pua_frac*100:.3f}%) — "
            f"Round 51 BUG-R51-004 body downgrade (source PDF measurement). "
            f"Triggered: abs >= {PUA_DOWNGRADE_ABSOLUTE} OR (abs >= "
            f"{PUA_DOWNGRADE_MIN_ABSOLUTE} AND frac >= {PUA_DOWNGRADE_FRACTION*100:.3f}%)."
        )
        downgraded = True

    if downgraded and doc.get("tier") != 2:
        official_url = _OFFICIAL_URLS.get(path.stem) or doc.get("embed_url")
        if official_url:
            doc["tier"] = 2
            doc["is_embed"] = True
            doc["embed_url"] = official_url
            doc["_garbled_downgrade"] = True
            doc["_garbled_downgrade_reason"] = downgrade_reason
        else:
            # No official_url — still mark the flag so UI can show the
            # GarbledDowngradeNotice even without iframe fallback.
            doc["_garbled_downgrade"] = True
            doc["_garbled_downgrade_reason"] = downgrade_reason

    if not dry_run:
        path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    return {
        "id": path.stem,
        "status": "cleaned",
        **stats,
        "section_count": len(cleaned),
        "downgraded": downgraded,
        "body_garble_ratio": round(body_garble, 3),
        "body_pua_count": pua_total,
        "body_pua_fraction": round(pua_frac, 5),
    }


def show_diff_sample(path: Path, max_chars: int = 320) -> None:
    doc = json.loads(path.read_text(encoding="utf-8"))
    raw = (doc.get("_raw") or {}).get("sections") or []
    new = doc.get("sections") or []
    print(f"\n=== {path.stem} — {(doc.get('title_ko') or '?')[:50]} ===")
    if raw and new:
        b_paras = raw[0].get("paragraphs") or [""]
        a_paras = new[0].get("paragraphs") or [""]
        print(f"BEFORE: {len(b_paras)} paragraph(s), {sum(len(p) for p in b_paras)} chars")
        print(f"  P0: {b_paras[0][:max_chars]!r}")
        print(f"AFTER:  {len(a_paras)} paragraph(s), {sum(len(p) for p in a_paras)} chars")
        for k, p in enumerate(a_paras[:3]):
            print(f"  P{k}: {p[:max_chars]!r}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", type=str)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--sample", type=int, default=0, help="print N before/after diffs")
    ap.add_argument("--stats", action="store_true", help="dry-run, print stats only")
    args = ap.parse_args()

    files = sorted(BODIES_DIR.glob("*.json"))
    if args.id:
        files = [f for f in files if f.stem == args.id]

    print(f"Scanning {len(files)} body files (clean_pass={CLEAN_PASS}) …")
    results: list[dict] = []
    for f in files:
        r = process_file(f, force=args.force, dry_run=args.stats)
        if r is not None:
            results.append(r)

    cleaned = [r for r in results if r["status"] == "cleaned"]
    skipped = [r for r in results if r["status"] == "already-clean"]
    print()
    print("=== Summary ===")
    print(f"  Tier 1 entries cleaned:    {len(cleaned)}")
    print(f"  Already clean (skipped):   {len(skipped)}")

    if cleaned:
        total_before = sum(r["chars_before"] for r in cleaned)
        total_after = sum(r["chars_after"] for r in cleaned)
        total_paras_before = sum(r["paragraphs_before"] for r in cleaned)
        total_paras_after = sum(r["paragraphs_after"] for r in cleaned)
        total_hyph = sum(r["hyphens_joined"] for r in cleaned)
        total_boiler = sum(r["boilerplate_stripped"] for r in cleaned)
        total_refs = sum(r["ref_lines_dropped"] for r in cleaned)
        print(f"  Chars before/after:        {total_before:,} → {total_after:,}")
        if total_before:
            pct = 100.0 * (total_before - total_after) / total_before
            print(f"  Char reduction:            {pct:.1f}%")
        print(f"  Paragraphs before/after:   {total_paras_before:,} → {total_paras_after:,}")
        if total_paras_before:
            pct = 100.0 * (total_paras_before - total_paras_after) / total_paras_before
            print(f"  Paragraph reduction:       {pct:.1f}%")
        print(f"  Hyphenated joins:          {total_hyph}")
        print(f"  Boilerplate lines stripped:{total_boiler}")
        print(f"  Reference lines dropped:   {total_refs}")
        # Round 49 — garbled stats
        total_gl_dropped = sum(r.get("garbled_lines_dropped", 0) for r in cleaned)
        total_gl_cleaned = sum(r.get("garbled_lines_cleaned", 0) for r in cleaned)
        total_gp_dropped = sum(r.get("garbled_paragraphs_dropped", 0) for r in cleaned)
        print(f"  깨진 라인 drop:            {total_gl_dropped}")
        print(f"  깨진 라인 정제:            {total_gl_cleaned}")
        print(f"  깨진 문단 drop:            {total_gp_dropped}")
        # Round 50e — section/body level
        total_sec_dropped = sum(
            r.get("garbled_sections_dropped", 0) for r in cleaned
        )
        downgraded_entries = [r for r in cleaned if r.get("downgraded")]
        print(f"  깨진 섹션 drop:            {total_sec_dropped}")
        print(f"  Tier 1→2 강등 (본문):       {len(downgraded_entries)}")
        if downgraded_entries:
            print(f"    Downgraded IDs: {', '.join(r['id'] for r in downgraded_entries)}")
        # Round 51 — PUA stats
        total_pua_lines = sum(r.get("pua_lines_dropped", 0) for r in cleaned)
        total_pua_chars = sum(r.get("pua_chars_stripped", 0) for r in cleaned)
        total_pua_secs = sum(r.get("pua_sections_dropped", 0) for r in cleaned)
        pua_entries = [r for r in cleaned if (r.get("body_pua_count") or 0) > 0]
        pua_heavy = [r for r in pua_entries if (r.get("body_pua_count") or 0) >= PUA_DOWNGRADE_ABSOLUTE]
        print(f"  PUA 라인 drop:             {total_pua_lines}")
        print(f"  PUA 문자 strip:            {total_pua_chars}")
        print(f"  PUA 섹션 drop:             {total_pua_secs}")
        print(f"  PUA char count >= {PUA_DOWNGRADE_ABSOLUTE}: {len(pua_heavy)} entries")
        if pua_heavy:
            heavy_ids = ", ".join(
                f"{r['id']}({r.get('body_pua_count')})" for r in pua_heavy[:15]
            )
            print(f"    Heavy PUA IDs: {heavy_ids}")

    if args.sample > 0:
        # Prefer the user-requested sample IDs if available, else first N.
        preferred = ["C01", "C02", "INT_E10", "INT_C40", "INT_KDIGO01"]
        sample_ids: list[str] = []
        cleaned_ids = {r["id"] for r in cleaned}
        for pid in preferred:
            if pid in cleaned_ids:
                sample_ids.append(pid)
        if not sample_ids:
            sample_ids = [r["id"] for r in cleaned[: args.sample]]
        for sid in sample_ids[: args.sample]:
            show_diff_sample(BODIES_DIR / f"{sid}.json")

    return 0


if __name__ == "__main__":
    sys.exit(main())
