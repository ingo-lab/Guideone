#!/usr/bin/env python3
"""Round 44 — enrich-pdf-pages.py

For each Tier 1 body JSON that has a _source_pdf field:
  1. Locate the PDF in content/assets/<id>/<filename>.pdf
  2. Parse the PDF with pypdf to extract page text
  3. Find which page each section heading first appears on
  4. Apply manual overrides from content/section-anchor-overrides.json
     (Round 46 — fixes heuristic ~30% miss rate on multi-page headings).
  5. Write back:
     - body["pdf_url"]         = "/static/assets/<id>/<filename>"  (relative path)
     - body["section_anchors"] = [
         {"heading": ..., "page": N, "source": "heuristic" | "manual"},
         ...
       ]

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
OVERRIDES_PATH = ROOT / "content" / "section-anchor-overrides.json"

API_STATIC_PREFIX = "/static/assets"


def load_overrides() -> dict[str, list[dict[str, Any]]]:
    """Load manual heading→page overrides keyed by guideline_id.

    File schema (see content/section-anchor-overrides.json):
        {
          "<id>": [
            { "heading": "...", "page": N, "source": "manual" }
          ]
        }
    Internal `_*` keys (comments, schema docs) are stripped.
    """
    if not OVERRIDES_PATH.exists():
        return {}
    raw = json.loads(OVERRIDES_PATH.read_text(encoding="utf-8"))
    out: dict[str, list[dict[str, Any]]] = {}
    for key, entries in raw.items():
        if key.startswith("_"):
            continue
        if not isinstance(entries, list):
            continue
        out[key] = entries
    return out


def override_page_for(
    heading: str, overrides_for_id: list[dict[str, Any]]
) -> int | None:
    """Return the override page number if the heading matches, else None.

    Matches on exact heading string (whitespace-collapsed, case-insensitive).
    """
    if not overrides_for_id:
        return None
    target = re.sub(r"\s+", " ", heading.strip()).lower()
    for o in overrides_for_id:
        oh = re.sub(r"\s+", " ", o.get("heading", "").strip()).lower()
        if oh == target:
            page = o.get("page")
            if isinstance(page, int) and page >= 1:
                return page
    return None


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


def score_heading_on_page(heading: str, page_text: str) -> float:
    """Match-quality score for a (heading, page) pair.

    Mirrors scripts/audit-section-anchors.py:
      • 1.0 — exact normalised heading appears on page
      • 0.5 — ≥ 5 contiguous chars from the heading appear
      • 0.0 — no overlap

    Stored on each anchor as `match_score` so the mobile reader can show a
    "추정" badge for low-confidence heuristic matches.
    """
    norm = normalise_heading(heading).lower()
    if not norm:
        return 0.0
    page_lower = page_text.lower()
    compact_h = re.sub(r"\s+", "", norm)
    compact_p = re.sub(r"\s+", "", page_lower)
    if compact_h and compact_h in compact_p:
        return 1.0
    if norm in page_lower:
        return 1.0
    # Greedy partial — longest substring of norm that's in compact_p, ≥ 5 chars.
    n = len(compact_h)
    for L in range(n, 4, -1):  # 5 chars min
        for start in range(0, n - L + 1):
            if compact_h[start : start + L] in compact_p:
                return 0.5
    return 0.0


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


def enrich_body(
    guideline_id: str,
    body_path: Path,
    dry_run: bool,
    overrides_index: dict[str, list[dict[str, Any]]],
) -> bool:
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

    overrides_for_id = overrides_index.get(guideline_id, [])
    if overrides_for_id:
        print(f"    Overrides: {len(overrides_for_id)} manual entries")

    anchors: list[dict[str, Any]] = []
    manual_count = 0
    for sec in sections:
        heading = sec.get("heading", "")
        if not heading:
            continue
        # 1) Manual override wins over heuristic
        manual_page = override_page_for(heading, overrides_for_id)
        if manual_page is not None:
            anchors.append(
                {"heading": heading, "page": manual_page, "source": "manual"}
            )
            manual_count += 1
            continue
        # 2) Heuristic match (or page-1 fallback)
        page_num = heading_appears_on_page(heading, page_texts)
        if page_num is None:
            page_num = 1  # fallback rather than omit
        # Score the heuristic — mobile UI shows "추정" badge when score < 0.5
        page_idx = max(0, min(total_pages - 1, page_num - 1))
        match_score = score_heading_on_page(heading, page_texts[page_idx]) if total_pages else 0.0
        anchors.append(
            {
                "heading": heading,
                "page": page_num,
                "source": "heuristic",
                "match_score": round(match_score, 2),
            }
        )

    # Round 51b — apply manual `inject:true` overrides. For PDFs whose body
    # parser produced unusable section headings (e.g. C01 CMap corruption)
    # but a curator wrote out the real TOC by hand. Behavior mirrors
    # extract-pdf-outline.py: replace if heading exists, else append.
    inject_overrides = [o for o in overrides_for_id if o.get("inject") is True]
    if inject_overrides:
        def _key(s: str) -> str:
            return re.sub(r"\s+", " ", (s or "").strip()).lower()
        existing_idx: dict[str, int] = {_key(a.get("heading", "")): i for i, a in enumerate(anchors)}
        injected_count = 0
        for o in inject_overrides:
            heading = (o.get("heading") or "").strip()
            page = o.get("page")
            if not heading or not isinstance(page, int) or page < 1:
                continue
            entry = {
                "heading": heading,
                "page": min(page, total_pages) if total_pages else page,
                "source": "manual",
                "level": int(o.get("level", 2)) if isinstance(o.get("level"), int) else 2,
            }
            k = _key(heading)
            if k in existing_idx:
                anchors[existing_idx[k]] = entry
            else:
                anchors.append(entry)
                existing_idx[k] = len(anchors) - 1
            injected_count += 1
        if injected_count:
            anchors.sort(key=lambda a: (a.get("page", 0), a.get("level", 2)))
            manual_count += injected_count

    matched = sum(1 for a in anchors if a["page"] > 1)
    print(
        f"    Anchors: {len(anchors)} total · "
        f"{manual_count} manual · "
        f"non-page-1 heuristic matches: {matched - manual_count}"
    )

    # Relative URL for the PDF (served by FastAPI StaticFiles)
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

    overrides_index = load_overrides()
    if overrides_index:
        total_override_entries = sum(len(v) for v in overrides_index.values())
        print(
            f"Loaded {total_override_entries} manual overrides "
            f"across {len(overrides_index)} guidelines."
        )

    print(f"Processing {len(targets)} body files…")
    updated = 0
    skipped = 0

    for body_path in targets:
        gid = body_path.stem
        changed = enrich_body(
            gid, body_path, dry_run=args.dry_run, overrides_index=overrides_index
        )
        if changed:
            updated += 1
        else:
            skipped += 1

    print(f"\nDone. Updated: {updated}, Unchanged/skipped: {skipped}")


if __name__ == "__main__":
    main()
