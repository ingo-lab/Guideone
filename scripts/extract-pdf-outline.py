#!/usr/bin/env python3
"""Round 51 — extract-pdf-outline.py

Re-derive `section_anchors[]` for Tier 1 body JSONs using the **PDF native
outline (bookmarks)** as the primary source, with the existing heuristic from
`enrich-pdf-pages.py` as a fallback when the PDF has no usable outline.

Why
---
Round 49e/50b/50e swapped or re-crawled 26 PDFs but `section_anchors[]` still
referenced the *old* PDF text — pages no longer matched. Worse, the heuristic
emitted noise like "01 본문" or "Class I" because those were extracted body
section headings, not real chapter titles.

The native PDF outline (when present) is far more accurate: it lists real
chapter / section headings ("제 1장. 고혈압의 역학") with the destination page
the publisher intended. We trust it.

Output schema (replaces section_anchors[]):

    {
      "section_anchors": [
        {
          "heading": "제 1장. 고혈압의 역학",
          "page": 1,
          "source": "pdf-outline",  // 'pdf-outline' | 'heuristic' | 'manual'
          "level": 1                 // 1=chapter, 2=section, 3+=subsection
        },
        ...
      ],
      "_anchor_pass": "2.0.0",
      "_pages_extracted_actual": 111
    }

Conservative behaviour
----------------------
- If a PDF has *no* outline (or only noise), we *keep* the existing
  `section_anchors[]` rather than overwrite. Regression-safe.
- If a PDF outline is present, we replace anchors entirely (with `level` and
  `source: 'pdf-outline'`).
- `_anchor_pass: '2.0.0'` marker on every body that gets re-anchored.
- Idempotent — re-running on a body already at 2.0.0 with same outline emits
  no diff.

Filters
-------
PDF outlines often contain noise (LaTeX flink anchors, Word `_Hlk` bookmarks,
purely numeric bookmark labels). We drop entries whose title:
- starts with `flink`, `_Hlk`, `_Toc`, `Chapter ` *and is followed only by a
  number* with no descriptive text on a sibling line — but we keep it if it
  has any meaningful descriptive text.
- is empty or whitespace only.
- duplicates the previous (same heading + page).

Usage
-----
    python scripts/extract-pdf-outline.py [--id C01] [--dry-run] [--verbose]

Requires: pypdf (already in repo). No new deps.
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

ANCHOR_PASS_VERSION = "2.0.0"

# --- Outline noise filters --------------------------------------------------

# Common artifact bookmark titles emitted by Word, LaTeX, InDesign exporters
NOISE_PREFIX_RE = re.compile(
    r"^(?:flink\d*|_(?:Hlk|Toc|Ref|GoBack|Anchor)\w*|bookmark\d+)$",
    re.IGNORECASE,
)

# Pure numeric bookmark like "1." or "2.3" without any letter content
PURE_NUMERIC_RE = re.compile(r"^[\d\.\s]+$")

# Whitespace collapse for dedup comparison
def _normalize(s: str) -> str:
    return re.sub(r"\s+", " ", s.strip()).lower()


def _is_noise_title(title: str) -> bool:
    """True if outline entry title looks like an exporter artifact."""
    t = title.strip()
    if not t:
        return True
    if NOISE_PREFIX_RE.match(t):
        return True
    if PURE_NUMERIC_RE.match(t):
        return True
    return False


# --- pypdf outline walker ---------------------------------------------------


def walk_outline(reader: Any, items: Any, level: int = 0) -> list[dict[str, Any]]:
    """Recursively flatten pypdf outline into [{level, title, page}] entries.

    pypdf nests sub-outlines as Python lists inside the parent list. A leaf
    Destination has .title plus a target we resolve via
    reader.get_destination_page_number(item) → 0-based page index.
    """
    out: list[dict[str, Any]] = []
    for item in items or []:
        if isinstance(item, list):
            out.extend(walk_outline(reader, item, level + 1))
        else:
            try:
                page_idx = reader.get_destination_page_number(item)
                title = getattr(item, "title", "") or ""
                out.append({
                    "level": level,
                    "title": str(title),
                    "page": int(page_idx) + 1,  # 1-based
                })
            except Exception:
                # Outline entry without resolvable destination — skip
                continue
    return out


def filter_outline(entries: list[dict[str, Any]], total_pages: int) -> list[dict[str, Any]]:
    """Drop noise + dedup consecutive identical headings."""
    cleaned: list[dict[str, Any]] = []
    last_key: str | None = None
    for e in entries:
        title = e["title"]
        if _is_noise_title(title):
            continue
        # Clamp to actual page range — defensive
        page = max(1, min(total_pages, e["page"])) if total_pages else e["page"]
        key = f"{_normalize(title)}@{page}"
        if key == last_key:
            continue
        last_key = key
        cleaned.append({
            "heading": title.strip(),
            "page": page,
            "source": "pdf-outline",
            "level": e["level"] + 1,  # public level: 1=top, 2=section, etc.
        })
    return cleaned


# --- Heuristic fallback (subset of enrich-pdf-pages.py logic) ---------------


def _norm_heading(h: str) -> str:
    h = h.strip()
    h = re.sub(r"^[\d\.]+\s*", "", h)
    h = re.sub(r"^제\d+[장절항]\s*", "", h)
    return h.strip()


def heading_appears_on_page(heading: str, page_texts: list[str]) -> int | None:
    norm = _norm_heading(heading).lower()
    if not norm:
        return None
    for i, text in enumerate(page_texts):
        if norm in text.lower():
            return i + 1
    compact = re.sub(r"\s+", "", norm)
    for i, text in enumerate(page_texts):
        compact_page = re.sub(r"\s+", "", text.lower())
        if compact in compact_page:
            return i + 1
    return None


def score_heading_on_page(heading: str, page_text: str) -> float:
    norm = _norm_heading(heading).lower()
    if not norm:
        return 0.0
    page_lower = page_text.lower()
    compact_h = re.sub(r"\s+", "", norm)
    compact_p = re.sub(r"\s+", "", page_lower)
    if compact_h and compact_h in compact_p:
        return 1.0
    if norm in page_lower:
        return 1.0
    n = len(compact_h)
    for L in range(n, 4, -1):
        for start in range(0, n - L + 1):
            if compact_h[start : start + L] in compact_p:
                return 0.5
    return 0.0


def extract_page_texts(pdf_path: Path) -> list[str]:
    from pypdf import PdfReader  # lazy

    reader = PdfReader(str(pdf_path))
    texts: list[str] = []
    for page in reader.pages:
        try:
            texts.append(page.extract_text() or "")
        except Exception:
            texts.append("")
    return texts


def build_heuristic_anchors(
    sections: list[dict[str, Any]],
    page_texts: list[str],
    overrides_for_id: list[dict[str, Any]],
    total_pages: int,
) -> list[dict[str, Any]]:
    """Mirror of enrich-pdf-pages.py output but tagged with new schema."""
    anchors: list[dict[str, Any]] = []
    for sec in sections:
        heading = sec.get("heading", "")
        if not heading:
            continue
        # Manual override takes precedence
        manual_page: int | None = None
        target = _normalize(heading)
        for o in overrides_for_id:
            oh = _normalize(o.get("heading", ""))
            if oh == target:
                p = o.get("page")
                if isinstance(p, int) and p >= 1:
                    manual_page = p
                    break
        if manual_page is not None:
            anchors.append({
                "heading": heading,
                "page": min(manual_page, total_pages) if total_pages else manual_page,
                "source": "manual",
                "level": int(sec.get("level", 2)) if isinstance(sec.get("level"), int) else 2,
            })
            continue
        page_num = heading_appears_on_page(heading, page_texts)
        if page_num is None:
            page_num = 1
        page_idx = max(0, min(total_pages - 1, page_num - 1))
        score = (
            score_heading_on_page(heading, page_texts[page_idx])
            if total_pages
            else 0.0
        )
        anchors.append({
            "heading": heading,
            "page": page_num,
            "source": "heuristic",
            "match_score": round(score, 2),
            "level": int(sec.get("level", 2)) if isinstance(sec.get("level"), int) else 2,
        })
    return anchors


# --- Per-body driver --------------------------------------------------------


def find_pdf_for_body(guideline_id: str, source_pdf_filename: str) -> Path | None:
    candidate = ASSETS_DIR / guideline_id / source_pdf_filename
    if candidate.exists():
        return candidate
    flat = ASSETS_DIR / source_pdf_filename
    if flat.exists():
        return flat
    return None


def load_overrides() -> dict[str, list[dict[str, Any]]]:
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


def process_body(
    guideline_id: str,
    body_path: Path,
    overrides_index: dict[str, list[dict[str, Any]]],
    dry_run: bool,
    verbose: bool,
) -> dict[str, Any]:
    """Return per-body stats: {'status': 'pdf-outline'|'heuristic'|'kept'|'skip', ...}."""
    stats: dict[str, Any] = {"id": guideline_id, "status": "skip", "reason": ""}
    raw = body_path.read_text(encoding="utf-8")
    body: dict[str, Any] = json.loads(raw)

    source_pdf = body.get("_source_pdf")
    if not source_pdf:
        stats["reason"] = "no _source_pdf"
        return stats

    pdf_path = find_pdf_for_body(guideline_id, source_pdf)
    if pdf_path is None:
        stats["reason"] = "PDF missing"
        return stats

    try:
        from pypdf import PdfReader  # lazy
    except ImportError:
        print("ERROR: pypdf not installed. pip install pypdf", file=sys.stderr)
        sys.exit(1)

    try:
        reader = PdfReader(str(pdf_path))
    except Exception as e:
        stats["reason"] = f"pypdf open error: {e}"
        return stats

    total_pages = len(reader.pages)
    stats["pages"] = total_pages

    # 1) Try native outline first
    outline_raw: list[dict[str, Any]] = []
    try:
        ol = reader.outline if hasattr(reader, "outline") else []
        outline_raw = walk_outline(reader, ol)
    except Exception as e:
        if verbose:
            print(f"  [{guideline_id}] outline parse failed: {e}")

    cleaned = filter_outline(outline_raw, total_pages) if outline_raw else []
    if verbose:
        print(f"  [{guideline_id}] outline raw={len(outline_raw)} cleaned={len(cleaned)}")

    new_anchors: list[dict[str, Any]] | None = None
    used_source = ""

    if cleaned:
        # Use native outline
        new_anchors = cleaned
        used_source = "pdf-outline"
        stats["status"] = "pdf-outline"
        stats["anchor_count"] = len(cleaned)
    else:
        # 2) Fallback heuristic. But: ONLY apply if the existing anchors
        # appear stale (e.g. 0 anchors, or all source=heuristic with low
        # scores, or pages that don't fit the new PDF). To be safe and
        # avoid regressions, we check whether the existing anchors all
        # have pages within total_pages and at least one is >1.
        existing = body.get("section_anchors", []) or []
        existing_pages = [a.get("page", 0) for a in existing if isinstance(a.get("page"), int)]
        stale = False
        if not existing:
            stale = True
        elif total_pages and max(existing_pages or [0]) > total_pages:
            stale = True  # anchors point past PDF end → swap stale
        elif all((a.get("page", 1) == 1) for a in existing):
            stale = True  # everything points at page 1 → useless
        # We always re-run heuristic for entries known to have been swapped
        # (recorded 200-page sentinel + actual mismatch)
        recorded = body.get("_pages_extracted")
        if isinstance(recorded, int) and total_pages and recorded != total_pages and recorded == 200:
            stale = True

        if stale:
            sections = body.get("sections", [])
            page_texts = extract_page_texts(pdf_path)
            new_anchors = build_heuristic_anchors(
                sections,
                page_texts,
                overrides_index.get(guideline_id, []),
                total_pages,
            )
            used_source = "heuristic"
            stats["status"] = "heuristic"
            stats["anchor_count"] = len(new_anchors)
        else:
            # No outline; existing anchors are valid. But still allow injected
            # manual overrides (Round 51b — for PDFs whose body parser failed,
            # e.g. C01 CMap corruption). Start from existing anchors.
            new_anchors = list(body.get("section_anchors", []) or [])
            used_source = "kept"
            stats["status"] = "kept"

    # Round 51b — apply manual `inject:true` overrides. Used when body
    # parser produced unusable section headings (e.g. CMap-corrupted PDFs)
    # but a curator wrote out the real TOC by hand. Behavior:
    #   - If heading already exists in new_anchors → REPLACE that entry's
    #     page+level+source (manual wins over heuristic).
    #   - Else → append.
    inject_overrides = [
        o for o in overrides_index.get(guideline_id, [])
        if o.get("inject") is True
    ]
    if inject_overrides and new_anchors is not None:
        def _key(s: str) -> str:
            return re.sub(r"\s+", " ", (s or "").strip()).lower()
        existing_idx: dict[str, int] = {}
        for i, a in enumerate(new_anchors):
            existing_idx[_key(a.get("heading", ""))] = i
        replaced = 0
        appended = 0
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
                new_anchors[existing_idx[k]] = entry
                replaced += 1
            else:
                new_anchors.append(entry)
                existing_idx[k] = len(new_anchors) - 1
                appended += 1
        total_applied = replaced + appended
        if total_applied:
            # Sort by page asc, then by level asc within same page
            new_anchors.sort(key=lambda a: (a.get("page", 0), a.get("level", 2)))
            stats["injected"] = total_applied
            stats["anchor_count"] = len(new_anchors)
            # Promote `kept` → `manual` so callers see the change
            if stats["status"] == "kept":
                stats["status"] = "manual"

    # If status is still 'kept' (no outline + not stale + no inject), bail.
    if stats["status"] == "kept":
        stats["reason"] = "no outline; existing anchors valid"
        return stats

    # Write back
    body["section_anchors"] = new_anchors
    body["_anchor_pass"] = ANCHOR_PASS_VERSION
    body["_pages_extracted_actual"] = total_pages
    # Don't touch the legacy _pages_extracted; we only set the actual sibling

    pdf_url = f"/static/assets/{pdf_path.relative_to(ASSETS_DIR).as_posix()}"
    if body.get("pdf_url") != pdf_url:
        body["pdf_url"] = pdf_url

    # Idempotency: if anchors+marker already match, skip write
    same_anchors = body.get("section_anchors") == new_anchors and body.get("_anchor_pass") == ANCHOR_PASS_VERSION
    # We've just set them, so by-construction same_anchors is True; but we
    # must compare to the *original* before our mutation. We re-load to check:
    original = json.loads(raw)
    no_change = (
        original.get("section_anchors") == new_anchors
        and original.get("_anchor_pass") == ANCHOR_PASS_VERSION
        and original.get("pdf_url") == pdf_url
        and original.get("_pages_extracted_actual") == total_pages
    )
    if no_change:
        stats["status"] = "noop"
        return stats

    if not dry_run:
        body_path.write_text(
            json.dumps(body, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    return stats


# --- CLI --------------------------------------------------------------------


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Re-derive section_anchors[] from PDF native outlines (Round 51)."
    )
    parser.add_argument("--id", dest="guideline_id", help="Process only one guideline ID.")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--verbose", action="store_true")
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

    print(f"Processing {len(targets)} body files…")
    counts: dict[str, int] = {"pdf-outline": 0, "heuristic": 0, "manual": 0, "kept": 0, "noop": 0, "skip": 0}
    detail: list[dict[str, Any]] = []

    for body_path in targets:
        gid = body_path.stem
        try:
            stats = process_body(
                gid,
                body_path,
                overrides_index,
                dry_run=args.dry_run,
                verbose=args.verbose,
            )
        except Exception as e:
            stats = {"id": gid, "status": "skip", "reason": f"exception: {e}"}
        counts[stats["status"]] = counts.get(stats["status"], 0) + 1
        detail.append(stats)
        if args.verbose or stats["status"] in ("pdf-outline", "heuristic", "manual"):
            line = f"  {gid}: {stats['status']}"
            if "anchor_count" in stats:
                line += f" ({stats['anchor_count']} anchors"
                if stats.get("injected"):
                    line += f", {stats['injected']} injected"
                line += ")"
            if stats.get("reason"):
                line += f" — {stats['reason']}"
            print(line)

    print("\n=== SUMMARY ===")
    for k, v in counts.items():
        print(f"  {k}: {v}")
    print()


if __name__ == "__main__":
    main()
