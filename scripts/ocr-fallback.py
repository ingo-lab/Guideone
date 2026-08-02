#!/usr/bin/env python3
"""OCR fallback for severely garbled Tier 1 bodies — pypdfium2 + pytesseract.

This is a BUILD-TIME script (not runtime). Some PDFs are rendered with custom
embedded fonts that have no `ToUnicode` map — pypdf silently produces text,
but the codepoints don't match Unicode (Devanagari/Tamil/Hebrew glyphs leak
into Korean medical content). Round 50e detects these and downgrades to
Tier 2 iframe view, but iframe is a worse UX than a clean inline body.

This script reprocesses such bodies with image OCR:

  PDF page → render at 300 DPI → PNG → tesseract (lang=kor+eng, psm=4)

Pipeline:

  1. Selection — tier 1 entries (or auto-downgraded ones) where:
       - body_garbled_ratio > 0.30 (clean-bodies stat) OR
       - _garbled_downgrade=true (downgraded by Round 50e)
     AND _ocr_attempted=false (idempotent — never retry).

  2. For each candidate:
       a. Locate source PDF via existing pick_main_pdf logic.
       b. Render pages with pypdfium2 at 300 DPI → PNG (cached on disk).
       c. Run pytesseract on each page (kor+eng, psm=4 — single column).
       d. Reconstruct sections using the same heading regex from
          extract-body-from-pdf.py (split_into_sections).
       e. Quality gate: keep OCR output ONLY if its Korean character ratio
          improves on pypdf's baseline by ≥ 5pp. Otherwise mark as failed
          and leave body alone.

  3. On replace: re-run clean-bodies + extract-recommendations + extract-quick-ref
     so the rest of the pipeline reflects the new content.

Idempotency: every body gets `_ocr_attempted: true` after the first pass,
even on quality-gate failure. Re-running the script with the same args is a
no-op unless `--force` is set.

Korean-first messaging: the CLI prints user-facing notices in Korean. Errors
always include the raw exception so we can debug.

Usage:
    # Run on the auto-discovered candidate list.
    python3 scripts/ocr-fallback.py --all-garbled

    # Specific IDs.
    python3 scripts/ocr-fallback.py --ids C01,KR_NM01

    # Dry run (render + OCR + quality compute but do not write).
    python3 scripts/ocr-fallback.py --ids C01 --dry-run

    # Force re-attempt even if _ocr_attempted=true.
    python3 scripts/ocr-fallback.py --ids C01 --force
"""

from __future__ import annotations

import argparse
import importlib.util
import io
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BODIES_DIR = ROOT / "content" / "bodies"
ASSETS_DIR = ROOT / "content" / "assets"
OCR_CACHE_DIR = BODIES_DIR / "_ocr_cache"
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"

# Round 307 — license gate. OCR writes recovered full text into body files, so
# it is part of the ingest path and must honour docs/GUIDELINE_LICENSE_TIERS.md.
sys.path.insert(0, str(ROOT / "scripts"))
from lib.license_gate import is_fulltext_allowed_for_id  # noqa: E402

# Quality gate — OCR Korean ratio must beat the existing pypdf baseline by
# at least this absolute margin (5 percentage points). Conservative: a
# small gain isn't worth the disruption / different sectioning.
KOREAN_GAIN_THRESHOLD = 0.05

# Render config
DEFAULT_DPI = 300
DEFAULT_PSM = 4  # single column of text of variable sizes
DEFAULT_LANG = "kor+eng"
MAX_PAGES_OCR = 200

# Extract candidate threshold mirrors clean-bodies / glyph_quality
GARBLED_BODY_THRESHOLD = 0.30

KOREAN_CHAR_RE = re.compile(r"[가-힣]")


# ---------------------------------------------------------------------------
# Lazy module loading — same pattern as extract-body-from-pdf.py
# ---------------------------------------------------------------------------

def _load_helper(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_EBFP = _load_helper("extract_body_from_pdf", ROOT / "scripts" / "extract-body-from-pdf.py")
_CB = _load_helper("clean_bodies_v2", ROOT / "scripts" / "clean-bodies.py")


# ---------------------------------------------------------------------------
# Tesseract / pytesseract availability
# ---------------------------------------------------------------------------

def _tesseract_binary() -> str | None:
    """Find a working tesseract binary. Prefer PATH, else conda/anaconda fallback."""
    p = shutil.which("tesseract")
    if p:
        return p
    candidates = [
        "/opt/homebrew/bin/tesseract",
        "/usr/local/bin/tesseract",
        "/opt/anaconda3/bin/tesseract",
        Path.home() / "anaconda3" / "bin" / "tesseract",
        Path.home() / "miniconda3" / "bin" / "tesseract",
    ]
    for c in candidates:
        cp = Path(str(c))
        if cp.exists() and os.access(cp, os.X_OK):
            return str(cp)
    return None


def _check_korean_lang(tess_bin: str) -> bool:
    try:
        out = subprocess.run(
            [tess_bin, "--list-langs"], capture_output=True, text=True, timeout=10
        )
    except Exception:
        return False
    langs = out.stdout.splitlines() + out.stderr.splitlines()
    return any(l.strip() == "kor" for l in langs)


def _print_install_help() -> None:
    print(
        "[ocr-fallback] tesseract 또는 한국어 언어팩을 찾을 수 없습니다.\n"
        "  설치 방법:\n"
        "    macOS  : brew install tesseract tesseract-lang\n"
        "    Ubuntu : sudo apt install tesseract-ocr tesseract-ocr-kor\n"
        "    Conda  : conda install -c conda-forge tesseract\n"
        "  설치 후 다음으로 확인:\n"
        "    tesseract --list-langs | grep kor\n",
        file=sys.stderr,
    )


# ---------------------------------------------------------------------------
# Korean ratio helper
# ---------------------------------------------------------------------------

def korean_char_ratio_from_sections(sections: list[dict]) -> float:
    """Korean char ratio across all paragraphs of all sections.

    Denominator = total non-whitespace chars. 0.0 for empty input.
    """
    total = 0
    korean = 0
    for s in sections or []:
        for p in s.get("paragraphs", []) or []:
            for ch in p:
                if ch.isspace():
                    continue
                total += 1
                if KOREAN_CHAR_RE.match(ch):
                    korean += 1
    if total == 0:
        return 0.0
    return korean / total


def korean_char_ratio_from_pages(pages: list[str]) -> float:
    total = 0
    korean = 0
    for p in pages or []:
        for ch in p:
            if ch.isspace():
                continue
            total += 1
            if KOREAN_CHAR_RE.match(ch):
                korean += 1
    if total == 0:
        return 0.0
    return korean / total


# ---------------------------------------------------------------------------
# Candidate selection
# ---------------------------------------------------------------------------

def is_candidate(doc: dict) -> tuple[bool, str]:
    """Return (eligible, reason). Reason describes why selected or rejected."""
    if not doc:
        return False, "empty-doc"
    status = doc.get("_status")
    if status not in ("ingested-pdf",):
        return False, f"status={status}"
    # Garbled signals
    if doc.get("_garbled_downgrade"):
        return True, "garbled_downgrade=true"
    cs = doc.get("_clean_stats") or {}
    sb = cs.get("sections_before", 0)
    sd = cs.get("garbled_sections_dropped", 0)
    body_g = (sd / sb) if sb else 0.0
    if body_g > GARBLED_BODY_THRESHOLD:
        return True, f"body_garbled_ratio={body_g:.3f}"
    return False, f"body_garbled_ratio={body_g:.3f} below threshold"


def discover_all_garbled() -> list[str]:
    out: list[str] = []
    for fp in sorted(BODIES_DIR.glob("*.json")):
        try:
            doc = json.loads(fp.read_text(encoding="utf-8"))
        except Exception:
            continue
        ok, _ = is_candidate(doc)
        if ok:
            out.append(fp.stem)
    return out


# ---------------------------------------------------------------------------
# PDF rendering & OCR
# ---------------------------------------------------------------------------

def _resolve_source_pdf(gid: str, doc: dict) -> Path | None:
    """Locate the source PDF. Prefer doc['_source_pdf'], else pick_main_pdf."""
    src = doc.get("_source_pdf")
    if src:
        p = ASSETS_DIR / gid / src
        if p.exists():
            return p
    if _EBFP is None:
        return None
    try:
        catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
        catalog_version = ""
        for g in catalog.get("guidelines", []):
            if g.get("id") == gid:
                catalog_version = str(g.get("version") or "")
                break
        return _EBFP.pick_main_pdf(gid, catalog_version=catalog_version)
    except Exception:
        return None


def _render_pdf_pages(pdf_path: Path, dpi: int, cache_dir: Path) -> list[Path]:
    """Render every page of pdf_path to a PNG at `dpi` DPI. Cache by page index.

    pypdfium2 keeps the document open until the PdfDocument is closed; we close
    eagerly. Returns list of cached PNG paths in page order.
    """
    import pypdfium2 as pdfium

    cache_dir.mkdir(parents=True, exist_ok=True)
    paths: list[Path] = []
    pdf = pdfium.PdfDocument(str(pdf_path))
    try:
        n = min(len(pdf), MAX_PAGES_OCR)
        scale = dpi / 72  # pypdfium2 takes scale, base = 72 DPI
        for i in range(n):
            out = cache_dir / f"page_{i:03d}.png"
            if out.exists() and out.stat().st_size > 0:
                paths.append(out)
                continue
            page = pdf[i]
            try:
                bitmap = page.render(scale=scale)
                pil = bitmap.to_pil()
                pil.save(out, format="PNG")
            finally:
                page.close()
            paths.append(out)
    finally:
        pdf.close()
    return paths


def _ocr_image(png_path: Path, lang: str, psm: int, tess_bin: str) -> str:
    """Run tesseract on a single PNG and return extracted text.

    We use pytesseract if importable; otherwise we shell out to the binary
    directly (less dependency surface).
    """
    try:
        import pytesseract  # type: ignore
        from PIL import Image  # type: ignore

        pytesseract.pytesseract.tesseract_cmd = tess_bin
        with Image.open(png_path) as im:
            return pytesseract.image_to_string(im, lang=lang, config=f"--psm {psm}")
    except ImportError:
        # Fallback to subprocess
        try:
            r = subprocess.run(
                [tess_bin, str(png_path), "-", "-l", lang, "--psm", str(psm)],
                capture_output=True,
                text=True,
                timeout=120,
            )
            return r.stdout or ""
        except Exception as e:
            print(f"    [ocr-shell-fail] {png_path.name}: {e}", file=sys.stderr)
            return ""


# ---------------------------------------------------------------------------
# Engine version
# ---------------------------------------------------------------------------

def _engine_version(tess_bin: str) -> str:
    try:
        r = subprocess.run(
            [tess_bin, "--version"], capture_output=True, text=True, timeout=5
        )
        head = (r.stderr.splitlines() + r.stdout.splitlines() + [""])[0]
        return head.strip()
    except Exception:
        return "unknown"


# ---------------------------------------------------------------------------
# Re-run pipeline
# ---------------------------------------------------------------------------

def _rerun_pipeline(gid: str) -> None:
    """Re-run clean-bodies, extract-recommendations, extract-quick-ref on a body.

    We invoke them as subprocesses so they log their normal output and we
    never accidentally hold their module-level state across different IDs.
    """
    py = sys.executable
    base = ROOT / "scripts"
    steps = [
        [py, str(base / "clean-bodies.py"), "--id", gid, "--force"],
        [py, str(base / "extract-recommendations.py")],
        [py, str(base / "extract-quick-ref.py"), "--id", gid],
    ]
    for cmd in steps:
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            if r.returncode != 0:
                print(
                    f"    [pipeline-warn] {Path(cmd[1]).name} rc={r.returncode}: "
                    f"{(r.stderr or r.stdout or '').splitlines()[-1] if (r.stderr or r.stdout) else 'no output'}",
                    file=sys.stderr,
                )
        except Exception as e:
            print(f"    [pipeline-fail] {cmd[1]}: {e}", file=sys.stderr)


# ---------------------------------------------------------------------------
# Body update
# ---------------------------------------------------------------------------

def _stamp_body_with_ocr(
    doc: dict,
    sections: list[dict],
    *,
    pages_processed: int,
    korean_before: float,
    korean_after: float,
    engine_version: str,
    quality: str,
    pdf_path: Path,
    upgrade: bool,
) -> dict:
    """Mutate doc in-place with OCR-derived sections + meta. Return the doc."""
    # Replace raw sections so clean-bodies will reflow them next time.
    if quality == "good":
        # Wholesale replace `_raw.sections` so a future clean-bodies run sees
        # the OCR text as the truth source.
        doc["_raw"] = {"sections": json.loads(json.dumps(sections))}
        doc["sections"] = sections  # let clean-bodies re-run reflow
        # Reset clean_pass so re-run actually re-cleans.
        doc.pop("_clean_pass", None)
        # Upgrade tier back if previously downgraded.
        if upgrade:
            doc["tier"] = 1
            doc["is_embed"] = False
            doc.pop("embed_url", None)
            doc["_garbled_downgrade"] = False
        # New canonical extraction method.
        doc["_extraction_method"] = "ocr-tesseract"
        doc["_status"] = "ingested-pdf"
        doc["_source_pdf"] = pdf_path.name
        doc["_re_ingested_at"] = datetime.now(timezone.utc).strftime(
            "%Y-%m-%dT%H:%M:%SZ"
        )

    # Always stamp attempt metadata, even on insufficient/failed.
    doc["_ocr_attempted"] = True
    doc["_ocr_attempted_at"] = datetime.now(timezone.utc).strftime(
        "%Y-%m-%dT%H:%M:%SZ"
    )
    doc["_ocr_korean_ratio_before"] = round(korean_before, 4)
    doc["_ocr_korean_ratio_after"] = round(korean_after, 4)
    doc["_ocr_engine_version"] = engine_version
    doc["_ocr_pages_processed"] = pages_processed
    doc["_ocr_quality"] = quality
    return doc


# ---------------------------------------------------------------------------
# Per-body driver
# ---------------------------------------------------------------------------

def process(
    gid: str,
    *,
    dpi: int,
    psm: int,
    lang: str,
    tess_bin: str,
    dry_run: bool,
    force: bool,
) -> tuple[str, dict]:
    """Process one body. Return (status, info dict).

    Statuses: ok-upgraded, ok-replace, ok-insufficient, ok-failed, skip-*.
    """
    body_path = BODIES_DIR / f"{gid}.json"
    if not body_path.exists():
        return "skip-no-body", {"reason": "body file not found"}

    # Round 307 license gate — OCR recovers copyrighted prose just as surely as
    # pypdf does. Refuse before spending any OCR time or tokens on it.
    if not is_fulltext_allowed_for_id(gid, CATALOG):
        return "skip-license", {"reason": "license_type not Tier 1 (link-only)"}

    try:
        doc = json.loads(body_path.read_text(encoding="utf-8"))
    except Exception as e:
        return "skip-read-fail", {"reason": str(e)}

    if doc.get("_ocr_attempted") and not force:
        return "skip-already-attempted", {"_ocr_quality": doc.get("_ocr_quality")}

    eligible, reason = is_candidate(doc)
    if not eligible and not force:
        return "skip-not-eligible", {"reason": reason}

    pdf_path = _resolve_source_pdf(gid, doc)
    if pdf_path is None or not pdf_path.exists():
        return "skip-no-pdf", {"reason": "could not locate source PDF"}

    # Pre-OCR Korean baseline from existing _raw (truthful raw pypdf source).
    # If the body has already been OCR-upgraded once, the stored
    # `_ocr_korean_ratio_before` is the original pypdf baseline — keep using
    # it rather than re-deriving from the current (now-OCR) `_raw`.
    if doc.get("_ocr_attempted") and isinstance(
        doc.get("_ocr_korean_ratio_before"), (int, float)
    ):
        korean_before = float(doc["_ocr_korean_ratio_before"])
    else:
        raw_sections = (
            (doc.get("_raw") or {}).get("sections") or doc.get("sections") or []
        )
        korean_before = korean_char_ratio_from_sections(raw_sections)

    cache_dir = OCR_CACHE_DIR / gid
    print(
        f"[{gid}] {pdf_path.name} ({pdf_path.stat().st_size//1024} KB) → "
        f"render @ {dpi} DPI"
    )
    try:
        pngs = _render_pdf_pages(pdf_path, dpi=dpi, cache_dir=cache_dir)
    except Exception as e:
        return "fail-render", {"reason": f"pypdfium2 render: {e}"}
    if not pngs:
        return "fail-render", {"reason": "no pages rendered"}

    print(f"  → {len(pngs)} pages rendered, OCR 시작 (lang={lang}, psm={psm})")
    pages_text: list[str] = []
    for i, png in enumerate(pngs):
        text = _ocr_image(png, lang=lang, psm=psm, tess_bin=tess_bin)
        pages_text.append(text)
        if (i + 1) % 25 == 0:
            print(f"    OCR progress {i+1}/{len(pngs)}")

    # Reconstruct sections via the same heading splitter used by extract-body.
    if _EBFP is None:
        return "fail-helper-missing", {"reason": "extract-body-from-pdf import failed"}
    sections = _EBFP.split_into_sections(pages_text)

    # Measure korean_after from the SECTION-SPLIT representation so it's
    # apples-to-apples with korean_before (which reads from `_raw.sections`).
    korean_after = korean_char_ratio_from_sections(sections)
    korean_after_pages = korean_char_ratio_from_pages(pages_text)
    gain = korean_after - korean_before

    print(
        f"  → 한글 비율 변화: {korean_before*100:.1f}% → {korean_after*100:.1f}% "
        f"(Δ {gain*100:+.1f}pp), {len(sections)} sections, "
        f"page-level after={korean_after_pages*100:.1f}%"
    )

    info: dict[str, Any] = {
        "korean_before": korean_before,
        "korean_after": korean_after,
        "korean_after_pages": korean_after_pages,
        "gain_pp": gain * 100,
        "sections": len(sections),
        "pages": len(pngs),
    }

    if gain >= KOREAN_GAIN_THRESHOLD and sections:
        quality = "good"
    elif sections:
        quality = "insufficient"
    else:
        quality = "failed"

    upgrade = bool(doc.get("_garbled_downgrade"))
    engine = _engine_version(tess_bin)

    if dry_run:
        print(
            f"  [dry-run] quality={quality}; would "
            f"{'replace+upgrade' if quality == 'good' else 'mark attempted only'}"
        )
        return f"dry-{quality}", info

    _stamp_body_with_ocr(
        doc,
        sections=sections,
        pages_processed=len(pngs),
        korean_before=korean_before,
        korean_after=korean_after,
        engine_version=engine,
        quality=quality,
        pdf_path=pdf_path,
        upgrade=upgrade,
    )
    body_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")

    if quality == "good":
        # Re-run downstream pipeline so the body now has clean-bodies-cleaned
        # sections, recommendations, and quick_ref aligned with the OCR text.
        print("  → 후속 파이프라인 재실행 (clean-bodies / recommendations / quick-ref)")
        _rerun_pipeline(gid)
        return ("ok-upgraded" if upgrade else "ok-replace"), info
    elif quality == "insufficient":
        print(
            "  ! OCR 한글 비율이 충분히 개선되지 않아 본문 교체를 건너뜁니다 "
            f"(필요: +{KOREAN_GAIN_THRESHOLD*100:.0f}pp)."
        )
        return "ok-insufficient", info
    else:
        print("  ! OCR 결과 섹션이 비어 있어 실패로 표기합니다.")
        return "ok-failed", info


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--ids", type=str, default="", help="Comma-separated body IDs.")
    ap.add_argument(
        "--all-garbled",
        action="store_true",
        help="Auto-discover all candidates above the garbled threshold.",
    )
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true", help="Re-attempt even when already _ocr_attempted.")
    ap.add_argument("--dpi", type=int, default=DEFAULT_DPI)
    ap.add_argument("--psm", type=int, default=DEFAULT_PSM)
    ap.add_argument("--lang", type=str, default=DEFAULT_LANG)
    args = ap.parse_args()

    tess_bin = _tesseract_binary()
    if not tess_bin:
        _print_install_help()
        return 2
    if not _check_korean_lang(tess_bin):
        print(
            f"[ocr-fallback] tesseract({tess_bin}) 발견했지만 'kor' 언어팩이 없습니다.",
            file=sys.stderr,
        )
        _print_install_help()
        return 2
    print(f"[ocr-fallback] tesseract: {tess_bin}")
    print(f"[ocr-fallback] {_engine_version(tess_bin)}")

    if args.ids:
        ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    elif args.all_garbled:
        ids = discover_all_garbled()
        print(f"[ocr-fallback] auto-discovered candidates ({len(ids)}): {ids}")
    else:
        ap.error("--ids 또는 --all-garbled 중 하나를 지정해야 합니다.")
        return 2

    if not ids:
        print("[ocr-fallback] 처리 대상 entry 가 없습니다.")
        return 0

    OCR_CACHE_DIR.mkdir(parents=True, exist_ok=True)

    counts: dict[str, int] = {}
    for gid in ids:
        try:
            status, info = process(
                gid,
                dpi=args.dpi,
                psm=args.psm,
                lang=args.lang,
                tess_bin=tess_bin,
                dry_run=args.dry_run,
                force=args.force,
            )
        except Exception as e:
            status = f"error-{type(e).__name__}"
            info = {"error": str(e)}
            print(f"[{gid}] EXCEPTION {e}", file=sys.stderr)
        counts[status] = counts.get(status, 0) + 1
        print(f"[{gid}] → {status}  {info}")

    print()
    print("=== Summary ===")
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
