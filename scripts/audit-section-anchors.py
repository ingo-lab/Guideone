#!/usr/bin/env python3
"""Round 46 — audit-section-anchors.py

Score the heuristic match quality of section_anchors in Tier 1 body JSONs.

For each `section_anchors[i] = { heading, page }` entry, the script reads the
referenced PDF page and scores:

  • 1.0  exact heading text appears on the anchor's page (case-insensitive)
  • 0.5  partial match — ≥ 5 contiguous chars from the heading are on the page
  • 0.0  no match — likely heuristic miss (multi-page heading, figure caption,
                    PDF text extraction error, or page-1 fallback)

Output: writes `docs/SECTION_ANCHOR_AUDIT.md` with worst-scoring 20 candidates
plus per-region averages. Sorts entries by avg score ASC so manual override
candidates float to the top.

Idempotent — re-running rewrites the report without touching body files.

Usage:
    python3 scripts/audit-section-anchors.py [--limit N] [--id C01]

Requires: pypdf (pip install pypdf).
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
CATALOG_PATH = ROOT / "content" / "samples" / "guidelines-index.json"
REPORT_PATH = ROOT / "docs" / "SECTION_ANCHOR_AUDIT.md"

# Minimum contiguous chars for a 0.5 partial match.
PARTIAL_MIN_CHARS = 5

# How many candidates to surface as manual-override targets.
TOP_N_CANDIDATES = 20


def load_catalog_regions() -> dict[str, str]:
    """Map guideline_id → region for per-region aggregation."""
    if not CATALOG_PATH.exists():
        return {}
    cat = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    return {g["id"]: g.get("region", "unknown") for g in cat.get("guidelines", [])}


def normalise(s: str) -> str:
    """Strip leading numbers / chapter markers / whitespace for fuzzy match."""
    s = s.strip()
    s = re.sub(r"^[\d\.]+\s*", "", s)
    s = re.sub(r"^제\d+[장절항]\s*", "", s)
    return s.strip().lower()


def best_partial_overlap(needle: str, haystack: str) -> int:
    """Return the longest contiguous substring of `needle` that appears in
    `haystack`. Used for the 0.5 partial-match tier.

    Greedy from the longest possible n-gram down — bounded to len(needle) so
    cost is O(N²) on heading length (typically < 50 chars)."""
    if not needle or not haystack:
        return 0
    n = len(needle)
    # Try lengths n, n-1, …, PARTIAL_MIN_CHARS. Stop on first hit.
    for L in range(n, PARTIAL_MIN_CHARS - 1, -1):
        for start in range(0, n - L + 1):
            sub = needle[start : start + L]
            if sub in haystack:
                return L
    return 0


def score_anchor(heading: str, page_text: str) -> float:
    """1.0 / 0.5 / 0.0 per spec."""
    nh = normalise(heading)
    np_ = re.sub(r"\s+", " ", page_text.lower())
    if not nh:
        return 0.0
    # Exact substring (after normalisation) → 1.0
    compact_h = re.sub(r"\s+", "", nh)
    compact_p = re.sub(r"\s+", "", np_)
    if compact_h and compact_h in compact_p:
        return 1.0
    if nh in np_:
        return 1.0
    # Partial (≥ PARTIAL_MIN_CHARS contiguous)
    overlap = best_partial_overlap(compact_h, compact_p)
    if overlap >= PARTIAL_MIN_CHARS:
        return 0.5
    return 0.0


def extract_page_texts(pdf_path: Path) -> list[str]:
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


def find_pdf(guideline_id: str, source_pdf_filename: str) -> Path | None:
    candidate = ASSETS_DIR / guideline_id / source_pdf_filename
    if candidate.exists():
        return candidate
    flat = ASSETS_DIR / source_pdf_filename
    if flat.exists():
        return flat
    return None


def audit_body(
    guideline_id: str,
    body_path: Path,
) -> dict[str, Any] | None:
    """Score every anchor in this body. Returns None when the body has no
    anchors / no PDF available."""
    body = json.loads(body_path.read_text(encoding="utf-8"))
    anchors = body.get("section_anchors") or []
    source_pdf = body.get("_source_pdf")
    if not anchors or not source_pdf:
        return None

    pdf_path = find_pdf(guideline_id, source_pdf)
    if pdf_path is None:
        return None

    try:
        page_texts = extract_page_texts(pdf_path)
    except Exception as e:
        print(f"  [SKIP] {guideline_id}: pypdf failed — {e}", file=sys.stderr)
        return None

    total_pages = len(page_texts)
    scored: list[dict[str, Any]] = []
    for a in anchors:
        heading = a.get("heading", "")
        page_num = a.get("page", 1)
        # Pages are 1-based in our anchors; clamp.
        idx = max(0, min(total_pages - 1, page_num - 1))
        page_text = page_texts[idx] if total_pages > 0 else ""
        s = score_anchor(heading, page_text)
        scored.append(
            {"heading": heading, "page": page_num, "score": s}
        )

    avg = sum(x["score"] for x in scored) / len(scored) if scored else 0.0
    perfect = sum(1 for x in scored if x["score"] >= 0.99)
    miss = sum(1 for x in scored if x["score"] < 0.01)

    return {
        "guideline_id": guideline_id,
        "title_ko": body.get("title_ko", ""),
        "publisher": body.get("publisher", ""),
        "anchor_count": len(scored),
        "avg_score": avg,
        "perfect_count": perfect,
        "miss_count": miss,
        "anchors": scored,
        "total_pages": total_pages,
    }


def render_report(results: list[dict[str, Any]], regions: dict[str, str]) -> str:
    """Markdown report — top-N worst, per-region averages, summary."""
    if not results:
        return (
            "# Section Anchor Audit\n\n"
            "No bodies with `section_anchors` + `_source_pdf` found.\n"
        )

    # Sort by avg score ASC (worst first)
    worst = sorted(results, key=lambda r: (r["avg_score"], -r["miss_count"]))
    candidates = worst[:TOP_N_CANDIDATES]

    # Per-region aggregates
    by_region: dict[str, list[float]] = {}
    for r in results:
        region = regions.get(r["guideline_id"], "unknown")
        by_region.setdefault(region, []).append(r["avg_score"])
    region_table = sorted(
        (
            (
                region,
                len(scores),
                sum(scores) / len(scores) if scores else 0.0,
            )
            for region, scores in by_region.items()
        ),
        key=lambda x: x[2],
    )

    overall_avg = (
        sum(r["avg_score"] for r in results) / len(results) if results else 0.0
    )
    perfect_total = sum(r["perfect_count"] for r in results)
    miss_total = sum(r["miss_count"] for r in results)
    anchor_total = sum(r["anchor_count"] for r in results)

    lines = [
        "# Section Anchor Audit",
        "",
        "> Auto-generated by `scripts/audit-section-anchors.py` — Round 46.",
        "",
        "## Summary",
        "",
        f"- Bodies audited: **{len(results)}**",
        f"- Total anchors: **{anchor_total}**",
        f"- Overall average score: **{overall_avg:.3f}** (1.0 = exact, 0.5 = partial, 0.0 = miss)",
        f"- Perfect (1.0): {perfect_total} ({perfect_total / max(anchor_total, 1) * 100:.1f}%)",
        f"- Miss (0.0): {miss_total} ({miss_total / max(anchor_total, 1) * 100:.1f}%)",
        "",
        "## Per-region average",
        "",
        "| region | bodies | avg score |",
        "|---|---:|---:|",
    ]
    for region, count, avg in region_table:
        lines.append(f"| {region} | {count} | {avg:.3f} |")

    lines += [
        "",
        f"## Top {len(candidates)} manual-override candidates (worst first)",
        "",
        "| rank | id | title | anchors | avg | miss | publisher |",
        "|---:|---|---|---:|---:|---:|---|",
    ]
    for i, r in enumerate(candidates, 1):
        title = r["title_ko"] or r["guideline_id"]
        title = title[:40] + ("…" if len(title) > 40 else "")
        publisher = (r["publisher"] or "")[:30]
        lines.append(
            f"| {i} | `{r['guideline_id']}` | {title} | "
            f"{r['anchor_count']} | {r['avg_score']:.2f} | "
            f"{r['miss_count']} | {publisher} |"
        )

    lines += [
        "",
        "## Override mechanism",
        "",
        "1. Inspect the worst candidates above and their PDFs in `content/assets/<id>/`.",
        "2. Add corrected page numbers to `content/section-anchor-overrides.json`:",
        "",
        "```json",
        "{",
        '  "<guideline_id>": [',
        '    { "heading": "...", "page": 12, "source": "manual" }',
        "  ]",
        "}",
        "```",
        "",
        "3. Re-run `python3 scripts/enrich-pdf-pages.py` — heuristic anchors are replaced where overrides exist.",
        "4. Re-run this audit (`python3 scripts/audit-section-anchors.py`) to verify avg score improved.",
        "",
        "Anchors with `source: 'heuristic'` AND match-score < 0.5 surface a small `추정` badge in the mobile reader (`PdfSectionNav`).",
        "",
    ]
    return "\n".join(lines) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Audit section_anchors quality.")
    parser.add_argument("--id", dest="guideline_id", help="Audit only this id.")
    parser.add_argument(
        "--limit", type=int, default=None, help="Cap number of bodies (debug)."
    )
    args = parser.parse_args()

    regions = load_catalog_regions()

    if args.guideline_id:
        targets = [BODIES_DIR / f"{args.guideline_id}.json"]
        targets = [p for p in targets if p.exists()]
    else:
        targets = sorted(BODIES_DIR.glob("*.json"))
        if args.limit:
            targets = targets[: args.limit]

    print(f"Auditing {len(targets)} body files…")
    results: list[dict[str, Any]] = []
    for path in targets:
        gid = path.stem
        out = audit_body(gid, path)
        if out is not None:
            results.append(out)
            print(
                f"  {gid}: {out['anchor_count']} anchors, avg={out['avg_score']:.2f}, "
                f"miss={out['miss_count']}"
            )

    report = render_report(results, regions)
    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(report, encoding="utf-8")
    print(f"\nReport written: {REPORT_PATH.relative_to(ROOT)}")
    print(f"Bodies with anchors: {len(results)}")
    if results:
        avg = sum(r["avg_score"] for r in results) / len(results)
        print(f"Overall average score: {avg:.3f}")


if __name__ == "__main__":
    main()
