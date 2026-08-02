#!/usr/bin/env python3
"""Round 24 — 다운로드된 PDF → 본문 텍스트 추출 → 가이드라인 body 갱신.

Round 23 v3 가 학회 사이트에서 879 PDF 를 받아왔다 (content/assets/<id>/
*.pdf). 이 스크립트는 각 가이드라인에 대해:

1. content/assets/<id>/manifest.json 의 downloaded=true 항목 중 canonical
   진료지침 PDF 하나 선택 (Round 53 — 크기 기반이 아닌 anchor / category /
   PDF 본문 마커 점수로 결정. fact sheet 가 진료지침으로 잘못 잡히는 문제
   방지)
2. pypdf 로 페이지별 텍스트 추출
3. 헤딩 (목차/장 표시) 휴리스틱으로 분절
4. content/bodies/<id>.json 의 stub 을 실제 본문 sections 로 교체
   ( _status: "ingested-pdf", _generated_at, _source_pdf 메타 추가 )
5. Round 46 — 추출 직후 clean-bodies v2.0.0 의 reflow pipeline 을 적용해
   `_clean_pass: 2.0.0` 으로 마킹. 새 entry 도 v2 quality 로 시작.

기존 hand-curated bodies (KR_KAMS01) 또는 이미 ingested 된 entry 는 skip.

사용:
    python3 scripts/extract-body-from-pdf.py
    python3 scripts/extract-body-from-pdf.py --id C01
    python3 scripts/extract-body-from-pdf.py --limit 20
    python3 scripts/extract-body-from-pdf.py --kr-only
    python3 scripts/extract-body-from-pdf.py --force  # ingested 상태도 덮어씀
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

# pypdf imported lazily so script can be inspected without the dep
ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
ASSETS_DIR = ROOT / "content" / "assets"
BODIES_DIR = ROOT / "content" / "bodies"
OVERRIDES_PATH = ROOT / "content" / "samples" / "source-pdf-overrides.json"

# Round 307 — license gate. This script writes extracted full text, so every
# write path must first confirm the entry is licence Tier 1.
# See docs/GUIDELINE_LICENSE_TIERS.md.
sys.path.insert(0, str(ROOT / "scripts"))
from lib.license_gate import is_fulltext_allowed  # noqa: E402


def _load_source_overrides() -> dict[str, str]:
    """Round 51 — load manual `_source_pdf` overrides.

    JSON shape: {"overrides": {"<id>": "<pdf-filename>"}}. The picker checks
    this first; if a guideline ID is listed and the file exists in the
    asset dir, that file wins regardless of score. Used for cases where the
    auto-picker selects non-canonical PDFs (drug label, environment table).
    """
    try:
        data = json.loads(OVERRIDES_PATH.read_text(encoding="utf-8"))
    except Exception:
        return {}
    return data.get("overrides") or {}


_SOURCE_OVERRIDES = _load_source_overrides()


def _load_clean_bodies():
    """Round 46 — load clean-bodies.py module so newly-extracted bodies get
    the v2.0.0 reflow pipeline applied at ingest time.
    """
    cb_path = ROOT / "scripts" / "clean-bodies.py"
    spec = importlib.util.spec_from_file_location("clean_bodies_v2", cb_path)
    if spec is None or spec.loader is None:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_CB = _load_clean_bodies()

MIN_PAGE_CHARS = 50
MAX_PAGES = 200  # cap for very large PDFs (text extraction can be slow)
MAX_SECTION_CHARS = 8000

# Round 28: stricter heading patterns — drop reference/author/citation noise.
# Round 49: more aggressive heading patterns for EU/US Tier 1 placeholder bodies.
# Catches Chapter N.M:Title forms (KDIGO TOC), letter+digit codes, Roman
# numerals, all-caps short lines, and Korean PART/장 headings.
HEADING_PATTERNS = [
    # 제 1 장 / 제 1 절 / 제 1 부
    re.compile(r"^\s*제\s*\d{1,2}\s*[장절부편]\s+(.{2,80})$"),
    # PART 1 / Part 1: Title / 파트 1 — Korean+English PART markers
    re.compile(r"^\s*(?:PART|Part|파트)\s*\d{1,2}\s*[:\.\)]?\s*(.{2,80})$", re.IGNORECASE),
    # 1. / 1) / 1.1 / 1.1.1 numbered headings
    re.compile(r"^\s*\d{1,2}(?:\.\d{1,2}){0,2}[\.\)]\s+([가-힣A-Z][^.,;]{2,80})$"),
    # Chapter N / Section N / Part N — colon / dot / dash separator allowed.
    # Round 49: also accepts "Chapter 1.2: Title" form (subsection numbers).
    re.compile(r"^\s*(?:Chapter|Section|Part|Appendix)\s+\d+(?:\.\d+)?\s*[\.\:\-]\s*([A-Za-z][^.,;]{2,80}?)\s*$", re.IGNORECASE),
    # Round 49: English letter+digit codes (e.g. "A1.2 Diagnosis", "B3 Treatment")
    re.compile(r"^\s*[A-Z]\d{1,2}(?:\.\d{1,2}){0,2}\s+([A-Z][^.,;]{2,80})$"),
    # Round 49: Roman numeral chapters (e.g. "I. Introduction", "II.A Diagnosis")
    re.compile(r"^\s*[IVX]{1,5}\s*[\.\)]\s+([A-Z][^.,;]{2,80})$"),
    # Round 49: all-caps short heading line (≤ 60 chars, ≥ 5 chars, no punctuation)
    re.compile(r"^\s*([A-Z][A-Z\s\-&,/]{4,58}[A-Z])\s*$"),
    # Korean standalone clinical-section keywords
    re.compile(
        r"^\s*((?:서론|머리말|개요|배경|진단|치료|예방|관리|평가|권고|"
        r"권고요약|핵심권고|알고리즘|약물요법|비약물요법|추적관찰|"
        r"합병증|특수상황|결론|요약|부록|참고문헌)[^.,;]{0,60})\s*$"
    ),
    # Round 49: Korean numbered heading prefixes "1장 제목" / "2부 제목"
    re.compile(r"^\s*\d{1,2}\s*[장절부편]\s+([가-힣][^.,;]{2,80})$"),
]

# Round 49: TOC heuristic — heading text ending in trailing page number digits
# (e.g. "AKI Definition19" from "Section 2: AKI Definition19" TOC entry) is a
# table-of-contents fragment, not a real body section header. Filter applied
# AFTER regex matches.
TOC_TRAILING_PAGE_RE = re.compile(r"\d{2,4}$")

# Negative filter — line that LOOKS like a reference or author entry.
# Drop these even if they pass HEADING_PATTERNS.
REFERENCE_NOISE = [
    # "Lee J, Kim DY, ..." citation author list
    re.compile(r"^[A-Z][a-z]+\s+[A-Z]{1,3}(?:,\s*[A-Z][a-z]+\s+[A-Z]{1,3}){1,}"),
    # "한글이름 Initials, ..." mixed Korean-English citation
    re.compile(r"^[가-힣]{2,4}\s+[A-Z]{1,3},"),
    # Journal cite: "J Clin Med. 2024;48(2):123-130"
    re.compile(r"\b\d{4};\d+\(\d+\)"),
    re.compile(r"\bdoi:\s*10\.\d+", re.IGNORECASE),
    # "Vol. N, No. M" or "p.NN-NN"
    re.compile(r"\bVol\.?\s*\d+", re.IGNORECASE),
    re.compile(r"\bpp?\.\s*\d+\-\d+", re.IGNORECASE),
    # ISSN / ISBN
    re.compile(r"\b(?:e?ISSN|ISBN)\s*\d", re.IGNORECASE),
    # Lines that contain "et al"
    re.compile(r"\bet al\.?", re.IGNORECASE),
    # Round 30: page header/footer/TOC noise patterns
    # "Korean Society of … / 2024 / 한국 OO학회"
    re.compile(r"^\s*(?:Korean|한국)\s+(?:Society|학회|의학회)\b", re.IGNORECASE),
    # Page numbers / dates only
    re.compile(r"^\s*\d{1,3}\s*$"),
    re.compile(r"^\s*\d{4}\s*년?\s*\d{0,2}\s*월?\s*$"),
    # Submission / journal landing
    re.compile(r"submission|browse|sitemap|copyright|all rights reserved", re.IGNORECASE),
    # "Original Article", "Editorial", "Invited Review", "Letter" 등 저널 카테고리
    re.compile(r"^\s*(?:Original Article|Editorial|Invited Review|Letter|Case Report|Review Article|Brief Communication|Erratum)\s*$", re.IGNORECASE),
    # Round 31: bare URL line
    re.compile(r"^\s*(?:https?://|www\.)\S+\s*$", re.IGNORECASE),
    # Round 31: 학회 홈 / 학술지 카테고리만
    re.compile(r"^\s*(?:Journal\s+website|구독\s*안내|편집\s*위원|발간일|저작권)\s*$"),
]


# Round 53 — fact-sheet / non-canonical anchor markers (case-insensitive).
# Hit anywhere in the anchor text or filename → strong negative signal.
FACTSHEET_TEXT_MARKERS = (
    "fact sheet",
    "factsheet",
    "fact-sheet",
    "infographic",
    "pocket",
    "요약본",  # "요약" alone is too aggressive; many CPGs have "권고요약"
    "summary card",
    "포스터",
    "리플렛",
)

# Round 53.1 — non-canonical document types that should be deprioritized but
# aren't strictly fact sheets. Brochures, supplements, snapshots, exec summaries,
# patient-facing handouts, slide decks, translations into non-Korean languages.
# Round 53.2 — also catch "public review draft" (KDIGO pre-publication PDFs)
# and "data supplement" / "draft".
SUPPLEMENT_MARKERS_TEXT = (
    "snapshot",
    "brochure",
    "patient-facing",
    "patient handout",
    "executive summary",
    "exec summary",
    "exec-summary",
    "supplement",
    "supplementary",
    "appendix",
    "appendices",
    "teaching slide",
    "teaching-slide",
    "slide set",
    "slide-set",
    "slide deck",
    "speaker",
    "speakers guide",
    "key takeaways",
    "key changes",
    "point counterpoint",
    "point-counterpoint",
    "commentary",
    "translation",
    "public review",
    "review draft",
    "draft",
    "data supplement",
    "how i treat",
    "case-based",
    "tools and apps",
    "nephs tool",
    "summary tables",
    "evidence profiles",
    "summary table",
    "managing your adult patients",
    "managing kidney transplant",
)

# Filename signals for translation versions (non-Korean → deprioritize since
# these are Tier 1 typically read in English or Korean). Round 53.2 — also
# catch "russian-translation-" (starts with language) and "_translation-".
TRANSLATION_FILENAME_MARKERS = (
    "_french", "_german", "_spanish", "_italian", "_japanese", "_chinese",
    "_russian", "_polish", "_dutch", "_portuguese", "_greek", "_turkish",
    "_arabic", "_hebrew", "_ukrainian",
    "-french", "-german", "-spanish", "-italian", "-japanese", "-chinese",
    "-russian", "-polish", "-dutch", "-portuguese", "-greek", "-turkish",
    "-arabic", "-hebrew", "-ukrainian",
    "french-translation", "german-translation", "spanish-translation",
    "italian-translation", "japanese-translation", "chinese-translation",
    "russian-translation", "polish-translation", "dutch-translation",
    "portuguese-translation", "greek-translation", "turkish-translation",
    "arabic-translation", "hebrew-translation", "ukrainian-translation",
    "guia-", "leitlinie", "diretriz",
)

# Round 53 — fact-sheet markers in the EXTRACTED PDF TEXT (first ~3 pages).
# These usually appear in titles or running headers of fact-sheet documents.
PDF_FACTSHEET_MARKERS = (
    "FACT SHEET",
    "FACTSHEET",
    "FACT-SHEET",
    "infographic",
    "epidemiology data",
    "역학 자료",
    "역학자료",
    "추정 유병자수",  # KSH fact sheet header
)

# Round 53 — canonical CPG markers in extracted text.
PDF_CPG_MARKERS = (
    "진료지침",
    "진료 지침",
    "임상진료지침",
    "임상 진료지침",
    "guideline",
    "practice guideline",
    "recommendation",
    "권고",
    "권고사항",
    "권고문",
    "권고요약",
    "임상권고",
    "consensus statement",
    "expert consensus",
)


def _read_first_page_text(pdf_path: Path, max_pages: int = 3) -> str:
    """Lightweight first-N-page text extraction for picker-time scoring.

    Lazy-imports pypdf, returns '' on any failure (the picker should still
    work without text-level signals — they're tie-breakers).
    """
    try:
        from pypdf import PdfReader
    except Exception:
        return ""
    reader = None
    for strict in (True, False):
        try:
            reader = PdfReader(str(pdf_path), strict=strict)
            _ = len(reader.pages)  # trigger lazy failures
            break
        except Exception:
            reader = None
            continue
    if reader is None:
        return ""
    out: list[str] = []
    for i, page in enumerate(reader.pages):
        if i >= max_pages:
            break
        try:
            t = page.extract_text() or ""
        except Exception:
            t = ""
        out.append(t)
    return "\n".join(out)


def score_pdf_candidate(
    item: dict,
    pdf_path: Path,
    *,
    use_text: bool = True,
    catalog_version: str | None = None,
) -> tuple[int, list[str]]:
    """Round 53 — composite score for a candidate PDF.

    Returns (score, reasons[]) so the audit script can explain decisions.
    The picker is *NOT* size-driven anymore — size is only a tie-breaker
    (smaller wins for fact-sheet vs CPG; but for full guideline vs snapshot,
    size matters too — see snapshot/brochure penalty).

    Signal weights (cumulative):
      +5  from_subpage is None AND from_leaf is False (root official_url)
      +3  category == 'pdf' (vs 'drive' or 'factsheet')
      +2  anchor text/filename does NOT contain fact-sheet markers
      +1  PDF text contains canonical CPG markers (진료지침/guideline/권고)
      -3  PDF text contains fact-sheet markers (FACT SHEET/FACTSHEET/역학자료)
      -2  category == 'factsheet'
      -1  filename matches journal-issue pattern (vNNnNN, full, issue)
      -2  anchor text/filename has snapshot/brochure/exec-summary marker
          (Round 53.1 — KDIGO/ASH style supplements that aren't full CPGs)
      -2  filename has translation marker (_French, _Spanish, etc.)
          (Round 53.1 — non-English/Korean translations are downstream artifacts)
    """
    reasons: list[str] = []
    score = 0
    text = (item.get("text") or "").lower()
    fname = (item.get("filename") or "").lower()
    cat = item.get("category", "")

    if item.get("from_subpage") is None and item.get("from_leaf") is False:
        score += 5
        reasons.append("+5 root-href")

    if cat == "pdf":
        score += 3
        reasons.append("+3 category=pdf")
    elif cat == "factsheet":
        score -= 2
        reasons.append("-2 category=factsheet")

    has_factsheet_anchor = any(m in text or m in fname for m in FACTSHEET_TEXT_MARKERS)
    if not has_factsheet_anchor:
        score += 2
        reasons.append("+2 anchor-not-factsheet")
    else:
        reasons.append("anchor-factsheet")

    # Filename junk patterns
    if re.search(r"v\d+n\d+", fname) or any(
        k in fname for k in ("full.", "_full", "journal", "issue")
    ):
        score -= 1
        reasons.append("-1 journal-issue-fname")

    # Round 53.1 — supplement / snapshot / brochure / exec-summary
    if any(m in text for m in SUPPLEMENT_MARKERS_TEXT) or any(
        m in fname for m in (
            "snapshot", "brochure", "exec-summary", "executive-summary",
            "supplement", "appendix", "appendices", "key-changes",
            "key-takeaways", "speakers-guide", "speaker", "teaching-slide",
            "slide-set", "slide-deck", "patient-handout", "handout",
            "point-counterpoint", "commentary", "rubric", "watermark-",
            "fig-", "figure-", "figures",
        )
    ):
        score -= 2
        reasons.append("-2 supplement-marker")

    # Round 53.1 — non-Korean / non-English translation (filename heuristic)
    if any(m in fname for m in TRANSLATION_FILENAME_MARKERS):
        # Allow Korean translation as primary for KR_ entries, but generally
        # we want the original. Penalize non-Korean translations.
        if "korean" not in fname:
            score -= 2
            reasons.append("-2 translation-fname")

    # Round 53.2 — catalog-version match (e.g. catalog says "2021", filename
    # has "2021"). +2 boost. Catches the INT_E11 case where the 2021 GD
    # guideline should beat the unrelated 2025 IgAN guideline.
    catalog_year: str | None = None
    if catalog_version:
        ver_str = str(catalog_version).strip()
        # Extract 4-digit year from version field (handles "2021", "2021/2024",
        # "v2.0 (2021)", etc.)
        m = re.search(r"\b(19|20)\d{2}\b", ver_str)
        if m:
            catalog_year = m.group(0)
            if catalog_year in fname or catalog_year in text:
                score += 2
                reasons.append(f"+2 version-{catalog_year}-match")

    # Text-level signals (most expensive — gated by use_text)
    if use_text and pdf_path.exists():
        head = _read_first_page_text(pdf_path)
        head_l = head.lower()
        if any(m.lower() in head_l for m in PDF_FACTSHEET_MARKERS):
            score -= 3
            reasons.append("-3 pdf-text-factsheet")
        if any(m.lower() in head_l for m in PDF_CPG_MARKERS):
            score += 1
            reasons.append("+1 pdf-text-cpg")
        # Round 53.3 — version match against first-page text (catches anonymous
        # filenames like "_abc123.pdf" where year shows up in the document title)
        # Korean PDF covers often have vertical year text "2\n0\n2\n2" — strip
        # whitespace before matching.
        if catalog_year and catalog_year not in fname and catalog_year not in text:
            head_compact = re.sub(r"\s+", "", head)
            if catalog_year in head or catalog_year in head_compact:
                score += 2
                reasons.append(f"+2 version-{catalog_year}-text-match")

    return score, reasons


def pick_main_pdf(
    gid: str, *, use_text: bool = True, catalog_version: str | None = None
) -> Path | None:
    """Pick the most likely 'main guideline' PDF from manifest.

    Round 51 — manual override hook. If `gid` is in source-pdf-overrides.json
    and the file exists, return that file directly. Bypasses the score-based
    picker for entries where the auto-picker is known to fail (drug label,
    supplementary tables, fact sheets ranked above the canonical CPG).

    Round 53 — replaces size-driven picker. New algorithm:
      1. Score every downloaded PDF via score_pdf_candidate().
      2. Sort by score desc.
      3. Tie-breaker: prefer files in the 1–10MB sweet-spot for full CPGs.
         Fact sheets are often 15MB+ infographics; snapshots/brochures often
         <500KB. Compute distance from 4MB target and pick smallest distance.
         Falls back to larger-wins for very small files (<200KB likely a fig).
    """
    # Round 51 — manual override (highest priority)
    override_filename = _SOURCE_OVERRIDES.get(gid)
    if override_filename:
        override_path = ASSETS_DIR / gid / override_filename
        if override_path.exists():
            return override_path

    manifest_path = ASSETS_DIR / gid / "manifest.json"
    if not manifest_path.exists():
        return None
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception:
        return None
    SWEET_SPOT_BYTES = 4_000_000  # 4 MB target
    candidates: list[tuple[Path, int, int, int, dict]] = []
    for item in manifest.get("items", []):
        if not item.get("downloaded") or not item.get("filename"):
            continue
        p = ASSETS_DIR / gid / item["filename"]
        if not p.exists():
            continue
        size = item.get("size_bytes") or p.stat().st_size
        score, _ = score_pdf_candidate(
            item, p, use_text=use_text, catalog_version=catalog_version
        )
        # Distance from sweet spot — smaller distance = better tie-breaker.
        # Files <200KB are heavily penalized (likely figures/snapshots).
        if size < 200_000:
            tie = SWEET_SPOT_BYTES * 10  # huge distance, lose ties
        else:
            tie = abs(size - SWEET_SPOT_BYTES)
        candidates.append((p, score, tie, size, item))
    if not candidates:
        return None
    # Sort: score desc, then tie-breaker asc
    candidates.sort(key=lambda x: (-x[1], x[2]))
    return candidates[0][0]


def extract_text_per_page(pdf_path: Path) -> list[str]:
    from pypdf import PdfReader
    # Round 50b — fall back to strict=False when strict mode fails. Some
    # KDIGO PDFs (E12) have non-standard xref tables that pypdf rejects in
    # strict mode but parses cleanly in lenient mode.
    # Round 50b — also try pdfminer-six as last resort for pypdf-incompatible
    # PDFs (some KDIGO Wiley exports have damaged /Root catalog).
    pages_text: list[str] = []
    reader = None
    last_err = None
    for strict in (True, False):
        try:
            reader = PdfReader(str(pdf_path), strict=strict)
            # Touch pages to trigger lazy parsing failures early.
            _ = len(reader.pages)
            break
        except Exception as e:
            last_err = e
            reader = None
            continue
    if reader is None:
        # Try pdfminer-six fallback (handles malformed xref better)
        try:
            from pdfminer.high_level import extract_text as _pdfm_extract
            from pdfminer.pdfpage import PDFPage
            with open(pdf_path, "rb") as f:
                pages = list(PDFPage.get_pages(f))
            print(f"    [pdfminer-fallback] pypdf failed ({last_err}); using pdfminer for {len(pages)} pages")
            # extract_text returns whole-doc text; split by form-feed (\f) which
            # pdfminer inserts between pages.
            full = _pdfm_extract(str(pdf_path)) or ""
            chunks = full.split("\f")
            return chunks[:MAX_PAGES]
        except ImportError:
            print(f"    [pypdf-fail] {last_err}; pdfminer.six not installed")
            return []
        except Exception as e2:
            print(f"    [pypdf-fail] strict={last_err}; pdfminer-fallback={e2}")
            return []
    for i, page in enumerate(reader.pages):
        if i >= MAX_PAGES:
            break
        try:
            t = page.extract_text() or ""
        except Exception:
            t = ""
        pages_text.append(t)
    return pages_text


def clean_line(s: str) -> str:
    s = s.replace("\xa0", " ").strip()
    s = re.sub(r"\s+", " ", s)
    return s


def is_heading_line(line: str) -> str | None:
    """Return the heading text (without numeric prefix) if line looks like one.

    Stricter than before — rejects lines that match reference/citation patterns
    even if they syntactically pass the heading regex (Round 28).
    """
    if len(line) < 3 or len(line) > 120:
        return None
    if line.endswith(".") or line.endswith(","):
        return None
    # Reject obvious citation noise
    for noise in REFERENCE_NOISE:
        if noise.search(line):
            return None
    for pat in HEADING_PATTERNS:
        m = pat.match(line)
        if m:
            # Round 49: extract last non-empty group (Roman numeral pattern has 2 groups)
            groups = [g for g in m.groups() if g]
            head = (groups[-1] if groups else line).strip()
            # Round 49: TOC entry heuristic — heading ending in 2-4 digit page #
            if TOC_TRAILING_PAGE_RE.search(head):
                # strip the trailing digits and accept if remaining text still looks like a heading
                stripped = TOC_TRAILING_PAGE_RE.sub("", head).strip()
                if len(stripped) >= 4 and not TOC_TRAILING_PAGE_RE.search(stripped):
                    head = stripped
                else:
                    return None
            # Final check: heading shouldn't be > 50% lowercase letters (citation body)
            letters = [c for c in head if c.isalpha()]
            if letters:
                lower_pct = sum(1 for c in letters if c.islower()) / len(letters)
                if lower_pct > 0.7 and len(head) > 25:
                    return None
            return head
    return None


def split_into_sections(pages_text: list[str]) -> list[dict[str, Any]]:
    """Return list of {heading, level, paragraphs[]}.

    Strategy: scan all lines, when a heading-like line is found, start a new
    section. Paragraphs accumulate until next heading. If no headings found,
    create one big "본문" section.

    Round 31: dedup repeated headings (page-header pattern). If same heading
    appears > 3 times, keep only the first occurrence (subsequent ones are
    treated as continuation of previous section).
    """
    sections: list[dict[str, Any]] = []
    current_heading = "본문"
    current_paras: list[str] = []
    heading_seen: dict[str, int] = {}

    def flush():
        if not current_paras:
            return
        merged = "\n".join(current_paras)
        # break into rough paragraphs by blank lines
        paras = [p.strip() for p in re.split(r"\n\s*\n", merged) if p.strip()]
        if not paras:
            return
        # cap length per section
        joined = "\n\n".join(paras)
        if len(joined) > MAX_SECTION_CHARS:
            joined = joined[:MAX_SECTION_CHARS] + "\n\n…(생략)"
            paras = joined.split("\n\n")
        sections.append({"heading": current_heading, "level": 2, "paragraphs": paras})

    for raw in pages_text:
        for raw_line in raw.split("\n"):
            line = clean_line(raw_line)
            if not line:
                if current_paras:
                    current_paras.append("")  # blank → paragraph break
                continue
            heading = is_heading_line(line)
            if heading:
                # Round 31: dedup — page header pattern (same heading 3+ times)
                count = heading_seen.get(heading, 0)
                heading_seen[heading] = count + 1
                if count >= 3:
                    # Treat as continuation of current section
                    current_paras.append(line)
                    continue
                flush()
                current_heading = heading
                current_paras = []
            else:
                current_paras.append(line)
    flush()
    # If we ended with one giant section but lots of pages, split into chunks
    if len(sections) == 1 and len(pages_text) > 10:
        big = sections[0]
        merged = "\n".join(big["paragraphs"])
        if len(merged) > MAX_SECTION_CHARS * 2:
            chunks = [
                merged[i : i + MAX_SECTION_CHARS]
                for i in range(0, min(len(merged), MAX_SECTION_CHARS * 5), MAX_SECTION_CHARS)
            ]
            sections = [
                {
                    "heading": f"본문 (part {i+1})",
                    "level": 2,
                    "paragraphs": [c.strip()],
                }
                for i, c in enumerate(chunks)
                if c.strip()
            ]
    return sections


def build_body(entry: dict, pdf_path: Path, sections: list[dict[str, Any]]) -> dict[str, Any]:
    body: dict[str, Any] = {
        "_status": "ingested-pdf",
        "_comment": "Round 24 — pypdf 자동 추출. 헤딩 휴리스틱이 학회별로 정확도 다름. (Round 46: clean-bodies v2.0.0 적용됨)",
        "_generated_at": date.today().isoformat(),
        "_source_pdf": pdf_path.name,
        "_source_pdf_bytes": pdf_path.stat().st_size,
        "_pages_extracted": min(MAX_PAGES, len(sections) and 9999),
        "title_ko": entry.get("title_ko", "(제목 없음)"),
        "title_en": entry.get("title_en"),
        "publisher": (entry.get("society") or {}).get("name_ko", "—"),
        "version": str(entry.get("version", "")),
        "sections": sections,
        "references_external": [],
    }

    # Round 46 — apply clean-bodies v2.0.0 reflow pipeline so new bodies
    # start with the same quality as the post-cleanup Tier 1 set. The raw
    # pypdf-extracted sections are preserved in `_raw` for revertability.
    if _CB is not None:
        try:
            body["_raw"] = {"sections": json.loads(json.dumps(sections))}
            cleaned, stats = _CB.clean_sections(sections)
            body["sections"] = cleaned
            body["_clean_pass"] = _CB.CLEAN_PASS
            body["_cleaned_at"] = datetime.now(timezone.utc).strftime(
                "%Y-%m-%dT%H:%M:%SZ"
            )
            body["_clean_stats"] = stats
        except Exception as e:
            print(f"    [clean-bodies-fail] {e}")

    return body


def process_entry(entry: dict, force: bool = False) -> str:
    gid = entry["id"]
    body_path = BODIES_DIR / f"{gid}.json"

    # Round 307 license gate — refuse before doing any parsing work. This is the
    # only path in the repo that writes extracted prose to content/bodies/, so
    # a non-Tier-1 licence must stop here regardless of --force.
    # Metadata-only stubs are produced elsewhere and stay legal for every entry.
    if not is_fulltext_allowed(entry.get("license_type")):
        return "blocked-license"

    # Round 49: preserve curator-managed fields across re-extraction. Includes
    # `tier`, `is_embed`, `pdf_url`, `section_anchors` — those should NOT be
    # silently dropped when --force re-extracts a body.
    PRESERVE_FIELDS = ("tier", "is_embed", "pdf_url", "section_anchors")
    preserved: dict[str, Any] = {}

    # Skip if hand-curated (any non-stub-auto, non-ingested-pdf status)
    if body_path.exists():
        try:
            existing = json.loads(body_path.read_text(encoding="utf-8"))
            status = existing.get("_status", "")
            for k in PRESERVE_FIELDS:
                if k in existing:
                    preserved[k] = existing[k]
            if not force:
                if status not in ("stub-auto", "ingested-pdf"):
                    return "skip-curated"
                if status == "ingested-pdf":
                    return "skip-already-ingested"
        except Exception:
            pass

    pdf = pick_main_pdf(gid, catalog_version=str(entry.get("version") or ""))
    if pdf is None:
        return "no-pdf"

    print(f"[{gid}] {pdf.name} ({pdf.stat().st_size//1024} KB)")
    pages = extract_text_per_page(pdf)
    if not pages or sum(len(p) for p in pages) < MIN_PAGE_CHARS:
        return "empty-text"

    sections = split_into_sections(pages)
    if not sections:
        return "no-sections"

    body = build_body(entry, pdf, sections)
    # Round 49: restore preserved curator fields after build.
    for k, v in preserved.items():
        body[k] = v
    body_path.write_text(json.dumps(body, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  → {len(sections)} sections written")
    return f"ok ({len(sections)} sections)"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", type=str)
    ap.add_argument("--limit", type=int)
    ap.add_argument("--kr-only", action="store_true")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    if not CATALOG.exists():
        print(f"[err] catalog missing: {CATALOG}", file=sys.stderr)
        return 1
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])
    if args.id:
        entries = [g for g in entries if g["id"] == args.id]
    elif args.kr_only:
        entries = [g for g in entries if (g.get("region") or "kr") == "kr"]
    if args.limit:
        entries = entries[: args.limit]

    print(f"Processing {len(entries)} entries (force={args.force})")
    counts: dict[str, int] = {}
    for e in entries:
        try:
            status = process_entry(e, force=args.force)
        except Exception as exc:
            status = f"error: {type(exc).__name__}"
        counts[status] = counts.get(status, 0) + 1
    print()
    print("=== Summary ===")
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
