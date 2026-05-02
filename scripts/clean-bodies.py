#!/usr/bin/env python3
"""Round 33 — Tier 1 body normalizer (post-extract cleanup).

Many `content/bodies/<id>.json` Tier 1 entries (status="ingested-pdf") have
rough text from `pypdf` extraction:
  - Mid-word hyphenation across line breaks ("환자-\n에서")
  - Page header / footer leakage ("KOREA HYPERTENSION FACT SHEET 2024")
    repeated 10+ times across sections
  - Fragmented paragraphs (sentences split by line wrap)
  - Unicode artifacts: BOM, NBSP, soft-hyphen, zero-width
  - No spacing between Korean and Latin (e.g. "심부전ESC2023")
  - Mixed bullet markers (·, ▪, -)
  - Reference noise dumped at end of section
  - Single huge sections > 8000 chars

This script runs an idempotent cleanup pass over every Tier 1 body and
writes back with `_clean_pass` semver. Re-runs detect version match and
skip; bump CLEAN_PASS to force a global re-clean.

The original raw text is preserved in `_raw` (sections snapshot) the first
time we clean, so destructive heuristics can be undone if they misfire.

Usage:
    python3 scripts/clean-bodies.py
    python3 scripts/clean-bodies.py --id C01
    python3 scripts/clean-bodies.py --force        # re-run even if version matches
    python3 scripts/clean-bodies.py --sample 5     # print before/after diffs
    python3 scripts/clean-bodies.py --stats        # only print stats, no writes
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

CLEAN_PASS = "1.0.0"
MAX_SECTION_CHARS = 8000

# --- Unicode artifacts -------------------------------------------------------
ZERO_WIDTH = "​‌‍⁠﻿"
SOFT_HYPHEN = "­"
NBSP = " "

UNICODE_TRASH_RE = re.compile(f"[{ZERO_WIDTH}{SOFT_HYPHEN}]")

# --- Bullet markers ----------------------------------------------------------
BULLET_RE = re.compile(r"^\s*[·▪◦▫■□●○◆◇▶►–—-]\s+")

# --- Korean conjunctive endings that suggest the line continues --------------
# If a line ends with one of these particles + the next line starts lowercase
# / 한글, it's probably a wrapped sentence.
KOREAN_CONTINUATION_ENDINGS = (
    "는", "은", "을", "를", "이", "가", "에", "의", "와", "과",
    "에서", "으로", "로서", "로써", "에게",
    "하여", "하며", "하고", "되어", "되며", "되고",
    "이며", "이고", "이나", "거나",
    "그리고", "또한", "또는",
)

# --- Reference-line patterns (drop at end of section) ------------------------
REF_LINE_PATTERNS = [
    re.compile(r"^\s*\d{1,3}[\.\)]\s+[A-Z][a-z]+\s+[A-Z]{1,3}"),  # "1) Lee SJ ..."
    re.compile(r"\bet al\.?", re.IGNORECASE),
    re.compile(r"\bdoi:\s*10\.\d+", re.IGNORECASE),
    re.compile(r"\b\d{4};\d+\(\d+\)"),  # "JKMA 2024;67:123-130"
    re.compile(r"^\s*\[\d+\]\s+"),  # "[12] Author..."
]

# --- Page header/footer detection --------------------------------------------
# A line/heading that appears 3+ times across sections is likely boilerplate.
BOILERPLATE_THRESHOLD = 3


def now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def strip_unicode_trash(s: str) -> str:
    s = s.replace("﻿", "")
    s = s.replace(NBSP, " ")
    s = UNICODE_TRASH_RE.sub("", s)
    return s


def dehyphenate(text: str) -> tuple[str, int]:
    """Join hyphenated word breaks across lines.

    "환자-\n에서" → "환자에서" (Korean)
    "patho-\nphysiology" → "pathophysiology" (English)
    Returns (text, count).
    """
    pattern = re.compile(r"([A-Za-z가-힣])-\s*\n\s*([a-z가-힣])")
    count = 0

    def repl(m: re.Match) -> str:
        nonlocal count
        count += 1
        return m.group(1) + m.group(2)

    return pattern.sub(repl, text), count


def normalize_korean_latin_spacing(text: str) -> str:
    """Insert space between adjacent Korean and Latin characters."""
    text = re.sub(r"([가-힣])([A-Za-z0-9])", r"\1 \2", text)
    text = re.sub(r"([A-Za-z0-9])([가-힣])", r"\1 \2", text)
    return text


def normalize_bullets(text: str) -> str:
    """Standardize bullet markers to '• '."""
    out_lines = []
    for line in text.split("\n"):
        if BULLET_RE.match(line):
            line = BULLET_RE.sub("• ", line, count=1)
        out_lines.append(line)
    return "\n".join(out_lines)


def is_reference_line(line: str) -> bool:
    if line.strip().lower() in ("references", "참고문헌", "reference"):
        return True
    for pat in REF_LINE_PATTERNS:
        if pat.search(line):
            return True
    return False


def merge_continuation_lines(text: str) -> str:
    """Merge wrapped sentences: line ending with continuation particle joins next."""
    lines = text.split("\n")
    out: list[str] = []
    i = 0
    while i < len(lines):
        cur = lines[i]
        cur_stripped = cur.rstrip()
        # If current ends with continuation marker and next line is non-empty / not a bullet/heading
        if (
            cur_stripped
            and i + 1 < len(lines)
            and lines[i + 1].strip()
            and not BULLET_RE.match(lines[i + 1])
            and not re.match(r"^\s*[\d•]", lines[i + 1])
        ):
            ends_continuation = any(
                cur_stripped.endswith(p) for p in KOREAN_CONTINUATION_ENDINGS
            )
            ends_open = cur_stripped.endswith((",", "(", "[", "及", "그리고"))
            if ends_continuation or ends_open:
                merged = cur_stripped + " " + lines[i + 1].strip()
                out.append(merged)
                i += 2
                continue
        out.append(cur)
        i += 1
    return "\n".join(out)


def collapse_whitespace(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def detect_boilerplate(sections: list[dict]) -> set[str]:
    """Find lines that appear in 3+ sections — likely page headers/footers."""
    counter: Counter[str] = Counter()
    for s in sections:
        seen_in_section: set[str] = set()
        for p in s.get("paragraphs", []):
            for line in p.split("\n"):
                ln = line.strip()
                if 5 < len(ln) < 80 and ln not in seen_in_section:
                    seen_in_section.add(ln)
                    counter[ln] += 1
    return {ln for ln, c in counter.items() if c >= BOILERPLATE_THRESHOLD}


def strip_boilerplate(text: str, boilerplate: set[str]) -> str:
    if not boilerplate:
        return text
    lines = text.split("\n")
    return "\n".join(ln for ln in lines if ln.strip() not in boilerplate)


def split_long_section(section: dict) -> list[dict]:
    """If section > MAX_SECTION_CHARS, split at paragraph boundary."""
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
    """Merge consecutive sections with identical heading."""
    out: list[dict] = []
    for s in sections:
        if out and out[-1].get("heading") == s.get("heading"):
            out[-1]["paragraphs"].extend(s.get("paragraphs", []))
        else:
            out.append(dict(s))
    return out


def looks_like_section_number(line: str) -> str | None:
    """Detect lines that should be promoted to section heading."""
    line = line.strip()
    if len(line) < 3 or len(line) > 100:
        return None
    if re.match(r"^(?:\d{1,2}\.){1,3}\s+\S", line):
        return line
    if re.match(r"^(?:Section|Chapter|Part)\s+\d+", line, re.IGNORECASE):
        return line
    if re.match(r"^제\s*\d{1,2}\s*[장절부]\s+\S", line):
        return line
    return None


# ----------------------------------------------------------------------------

def clean_paragraph_text(text: str, boilerplate: set[str]) -> str:
    """Apply all line-level cleanups to a paragraph blob."""
    text = strip_unicode_trash(text)
    text, _ = dehyphenate(text)
    text = strip_boilerplate(text, boilerplate)
    text = normalize_bullets(text)
    text = merge_continuation_lines(text)
    text = normalize_korean_latin_spacing(text)
    text = collapse_whitespace(text)
    return text


def clean_sections(sections: list[dict]) -> tuple[list[dict], dict]:
    """Run cleanup and return (sections, stats)."""
    stats = {
        "hyphens_joined": 0,
        "boilerplate_stripped": 0,
        "ref_lines_dropped": 0,
        "chars_before": 0,
        "chars_after": 0,
    }

    # Pre-compute total char count
    for s in sections:
        for p in s.get("paragraphs", []):
            stats["chars_before"] += len(p)

    boilerplate = detect_boilerplate(sections)
    stats["boilerplate_stripped"] = len(boilerplate)

    cleaned: list[dict] = []
    for s in sections:
        new_paras: list[str] = []
        ref_zone = False
        for p in s.get("paragraphs", []):
            # Apply cleanups
            text_before = p
            text = strip_unicode_trash(p)
            text, joined = dehyphenate(text)
            stats["hyphens_joined"] += joined
            text = strip_boilerplate(text, boilerplate)
            text = normalize_bullets(text)
            text = merge_continuation_lines(text)
            text = normalize_korean_latin_spacing(text)
            text = collapse_whitespace(text)

            # Filter out reference lines line-by-line
            kept_lines: list[str] = []
            for line in text.split("\n"):
                stripped = line.strip()
                if not stripped:
                    kept_lines.append("")
                    continue
                # Detect reference section start
                if stripped.lower() in ("references", "참고문헌"):
                    ref_zone = True
                    stats["ref_lines_dropped"] += 1
                    continue
                if ref_zone or is_reference_line(stripped):
                    if is_reference_line(stripped):
                        stats["ref_lines_dropped"] += 1
                        continue
                kept_lines.append(line)

            # Re-paragraph: split by blank lines
            blob = "\n".join(kept_lines).strip()
            if not blob:
                continue
            paragraphs = [pp.strip() for pp in re.split(r"\n\s*\n", blob) if pp.strip()]
            new_paras.extend(paragraphs)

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

    # Split overly long sections
    final: list[dict] = []
    for s in cleaned:
        final.extend(split_long_section(s))

    for s in final:
        for p in s.get("paragraphs", []):
            stats["chars_after"] += len(p)

    return final, stats


def process_file(path: Path, force: bool = False, dry_run: bool = False) -> dict | None:
    try:
        doc = json.loads(path.read_text(encoding="utf-8"))
    except Exception as e:
        return {"id": path.stem, "status": f"read-fail: {e}"}

    if doc.get("_status") != "ingested-pdf":
        return None  # only Tier 1

    if not force and doc.get("_clean_pass") == CLEAN_PASS:
        return {"id": path.stem, "status": "already-clean"}

    sections = doc.get("sections") or []
    if not sections:
        return {"id": path.stem, "status": "no-sections"}

    # Snapshot raw on first clean
    if "_raw" not in doc:
        doc["_raw"] = {"sections": json.loads(json.dumps(sections))}

    cleaned, stats = clean_sections(sections)
    doc["sections"] = cleaned
    doc["_clean_pass"] = CLEAN_PASS
    doc["_cleaned_at"] = now_iso()
    doc["_clean_stats"] = stats

    if not dry_run:
        path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")
    return {"id": path.stem, "status": "cleaned", **stats, "section_count": len(cleaned)}


def show_diff_sample(path: Path, max_chars: int = 200) -> None:
    doc = json.loads(path.read_text(encoding="utf-8"))
    raw = (doc.get("_raw") or {}).get("sections") or []
    new = doc.get("sections") or []
    print(f"\n=== {path.stem} — {doc.get('title_ko','?')[:50]} ===")
    if raw and new:
        b = (raw[0].get("paragraphs") or [""])[0][:max_chars]
        a = (new[0].get("paragraphs") or [""])[0][:max_chars]
        print(f"BEFORE: {b!r}")
        print(f"AFTER:  {a!r}")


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
    print(f"=== Summary ===")
    print(f"  Tier 1 entries cleaned:    {len(cleaned)}")
    print(f"  Already clean (skipped):   {len(skipped)}")

    if cleaned:
        total_before = sum(r["chars_before"] for r in cleaned)
        total_after = sum(r["chars_after"] for r in cleaned)
        total_hyph = sum(r["hyphens_joined"] for r in cleaned)
        total_boiler = sum(r["boilerplate_stripped"] for r in cleaned)
        total_refs = sum(r["ref_lines_dropped"] for r in cleaned)
        print(f"  Total chars before:        {total_before:,}")
        print(f"  Total chars after:         {total_after:,}")
        if total_before:
            pct = 100.0 * (total_before - total_after) / total_before
            print(f"  Char reduction:            {pct:.1f}%")
        print(f"  Hyphenated joins:          {total_hyph}")
        print(f"  Boilerplate lines stripped:{total_boiler}")
        print(f"  Reference lines dropped:   {total_refs}")

    if args.sample > 0:
        for r in cleaned[: args.sample]:
            show_diff_sample(BODIES_DIR / f"{r['id']}.json")

    return 0


if __name__ == "__main__":
    sys.exit(main())
