#!/usr/bin/env python3
"""Round 44 — enrich-pdf-pages.py

For each Tier 1 body JSON that has a _source_pdf field:
  1. Locate the PDF in content/assets/<id>/<filename>.pdf
  2. Parse the PDF with pypdf to extract page text
  3. Find which page each section heading first appears on
  4. Write back:
     - body["pdf_url"]         = "/static/assets/<id>/<filename>"  (relative path)
     - body["section_anchors"] = [{"heading": ..., "page": N}, ...]

Idempotent: re-running updates section_anchors but does not duplicate them.

Usage:
    python scripts/enrich-pdf-pages.py [--id C01] [--dry-run]

Requires: pypdf (pip install pypdf)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BODIES_DIR = ROOT / "content" / "bodies"
ASSETS_DIR = ROOT / "content" / "assets"

API_STATIC_PREFIX = "/static/assets"


def normalise_heading(h: str) -> str:
    """Strip leading numbers / bullets / whitespace for fuzzy matching."""
    h = h.strip()
    # Remove leading numbering like "1.", "1.1", "제1장" etc.
    h = re.sub(r"^[\d\.]+\s*", "", h)
    h = re.sub(r"^제\d+[장절항]\s*", "", h)
    return h.strip()


def heading_appears_on_page(heading: str, page_texts: list[str]) -> int | None:
    """Return 1-based page number where heading first appears, or None."""
    norm = normalise_heading(heading).lower()
    if not norm:
        return None

    # Try exact substring match first (faster)
    for i, text in enumerate(page_texts):
        if norm in text.lower():
            return i + 1

    # Fuzzy: allow for hyphenation / whitespace variations (common in PDFs)
    compact = re.sub(r"\s+", "", norm)
    for i, text in enumerate(page_texts):
        compact_page = re.sub(r"\s+", "", text.lower())
        if compact in compact_page:
            return i + 1

    return None


def extract_page_texts(pdf_path: Path) -> list[str]:
    """Extract text per page using pypdf. Returns list indexed 0…N-1."""
    try:
        from pypdf import PdfReader  # type: ignore[import]
    except ImportError:
        print("ERROR: pypdf not installed. Run: pip install pypdf", file=sys.stderr)
        sys.exit(1)

    reader = PdfReader(str(pdf_path))
    texts: list[str] = []
    for page in reader.pages:
        try:
            texts.append(page.extract_text() or "")
        except Exception:
            texts.append("")
    return texts


def find_pdf_for_body(guideline_id: str, source_pdf_filename: str) -> Path | None:
    """Locate the PDF file. Checks <assets_dir>/<id>/<filename> first."""
    candidate = ASSETS_DIR / guideline_id / source_pdf_filename
    if candidate.exists():
        return candidate
    # Also search flat (some ids share an assets dir without sub-folder)
    flat = ASSETS_DIR / source_pdf_filename
    if flat.exists():
        return flat
    return None


def enrich_body(guideline_id: str, body_path: Path, dry_run: bool) -> bool:
    """Process a single body JSON. Returns True if changes were made."""
    raw = body_path.read_text(encoding="utf-8")
    body: dict[str, Any] = json.loads(raw)

    source_pdf = body.get("_source_pdf")
    if not source_pdf:
        return False  # no PDF to link

    sections = body.get("sections", [])
    if not sections:
        return False

    pdf_path = find_pdf_for_body(guideline_id, source_pdf)
    if pdf_path is None:
        print(f"  [SKIP] {guideline_id}: PDF not found locally ({source_pdf})")
        return False

    print(f"  [ENRICH] {guideline_id}: {pdf_path.name} ({pdf_path.stat().st_size // 1024} kB)")

    try:
        page_texts = extract_page_texts(pdf_path)
    except Exception as e:
        print(f"  [ERROR] {guideline_id}: failed to parse PDF — {e}")
        return False

    total_pages = len(page_texts)
    print(f"    Pages extracted: {total_pages}")

    anchors: list[dict[str, Any]] = []
    for sec in sections:
        heading = sec.get("heading", "")
        if not heading:
            continue
        page_num = heading_appears_on_page(heading, page_texts)
        if page_num is not None:
            anchors.append({"heading": heading, "page": page_num})
        else:
            # Fallback: assign page 1 rather than omit the section
            anchors.append({"heading": heading, "page": 1})

    matched = sum(1 for a in anchors if a["page"] > 1)
    print(f"    Anchors found: {len(anchors)}, non-page-1 matches: {matched}")

    # Relative URL for the PDF (served by FastAPI StaticFiles)
    # Assets dir is mounted at /static/assets
    # Find the id's sub-folder path relative to ASSETS_DIR
    rel_to_assets = pdf_path.relative_to(ASSETS_DIR)
    pdf_url = f"{API_STATIC_PREFIX}/{rel_to_assets.as_posix()}"

    changed = (
        body.get("pdf_url") != pdf_url
        or body.get("section_anchors") != anchors
    )

    if not changed:
        print(f"    No changes needed.")
        return False

    body["pdf_url"] = pdf_url
    body["section_anchors"] = anchors

    if dry_run:
        print(f"    [DRY RUN] would write {len(anchors)} anchors + pdf_url={pdf_url}")
        return False

    body_path.write_text(
        json.dumps(body, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"    Written.")
    return True


def main() -> None:
    parser = argparse.ArgumentParser(description="Enrich body JSONs with PDF page anchors.")
    parser.add_argument(
        "--id",
        dest="guideline_id",
        help="Process only this guideline ID (e.g. C01). Default: all.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Print what would be done without writing files.",
    )
    args = parser.parse_args()

    if args.guideline_id:
        targets = [BODIES_DIR / f"{args.guideline_id}.json"]
        targets = [p for p in targets if p.exists()]
        if not targets:
            print(f"Body file not found: {args.guideline_id}.json")
            sys.exit(1)
    else:
        targets = sorted(BODIES_DIR.glob("*.json"))

    print(f"Processing {len(targets)} body files…")
    updated = 0
    skipped = 0

    for body_path in targets:
        gid = body_path.stem
        changed = enrich_body(gid, body_path, dry_run=args.dry_run)
        if changed:
            updated += 1
        else:
            skipped += 1

    print(f"\nDone. Updated: {updated}, Unchanged/skipped: {skipped}")


if __name__ == "__main__":
    main()
