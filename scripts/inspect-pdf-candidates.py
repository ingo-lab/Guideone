#!/usr/bin/env python3
"""Round 49f — Inspect MEDIUM-confidence audit candidates.

Round 49e auto-applied 11 HIGH cases. 11 MEDIUM cases were flagged. This helper
re-runs the audit logic on a single id, dumps candidate scores, and reads first
1-2 pages of both the current and recommended PDFs so a human can decide
swap / keep / both-wrong.

사용:
    python3 scripts/inspect-pdf-candidates.py --id C02
    python3 scripts/inspect-pdf-candidates.py --id C02 --pages 2
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "content" / "assets"
BODIES_DIR = ROOT / "content" / "bodies"


def _load_audit():
    spec = importlib.util.spec_from_file_location(
        "apds", ROOT / "scripts" / "audit-pdf-source.py"
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def peek_pdf(path: Path, pages: int = 2) -> str:
    try:
        import pypdf
    except ImportError:
        return "(pypdf not installed)"
    try:
        rdr = pypdf.PdfReader(str(path))
    except Exception as exc:
        return f"(pdf read error: {exc})"
    n = min(pages, len(rdr.pages))
    parts: list[str] = []
    parts.append(f"  [pages={len(rdr.pages)}, size={path.stat().st_size:,} bytes]")
    for i in range(n):
        try:
            txt = rdr.pages[i].extract_text() or ""
        except Exception as exc:
            txt = f"(extract error: {exc})"
        # collapse whitespace, take first ~600 chars
        flat = " ".join(txt.split())[:600]
        parts.append(f"  --- page {i + 1} ---")
        parts.append(f"  {flat}")
    return "\n".join(parts)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", required=True, help="guideline id")
    ap.add_argument("--pages", type=int, default=1, help="pages to peek per PDF")
    args = ap.parse_args()

    body_path = BODIES_DIR / f"{args.id}.json"
    if not body_path.exists():
        print(f"no body: {body_path}", file=sys.stderr)
        return 2
    body = json.loads(body_path.read_text(encoding="utf-8"))
    audit = _load_audit()
    candidates = audit.score_manifest(
        args.id, catalog_version=str(body.get("version") or "")
    )
    if not candidates:
        print("no candidates")
        return 1

    cur = body.get("_source_pdf")
    print(f"=== {args.id} ===")
    print(f"title_ko: {body.get('title_ko', '')}")
    print(f"version: {body.get('version', '')}")
    print(f"current _source_pdf: {cur}")
    print(f"_re_ingested_at: {body.get('_re_ingested_at', '(none)')}")
    print(f"_audit_decision: {body.get('_audit_decision', '(none)')}")
    print()
    print("Candidates (top 6):")
    for i, c in enumerate(candidates[:6]):
        marker = " ← CURRENT" if c["filename"] == cur else ""
        print(
            f"  {i + 1}. {c['filename']}  s={c['score']}  cat={c['category']}"
            f"  size={c['size_bytes']:,}{marker}"
        )
        print(f"     label: {c['label']}")
        print(f"     reasons: {', '.join(c['reasons'])}")
    print()
    top = candidates[0]
    cur_cand = next((c for c in candidates if c["filename"] == cur), None)
    print(f"=== Recommended (top): {top['filename']} ===")
    print(peek_pdf(ASSETS_DIR / args.id / top["filename"], args.pages))
    print()
    if cur_cand and cur_cand["filename"] != top["filename"]:
        print(f"=== Current: {cur_cand['filename']} ===")
        print(peek_pdf(ASSETS_DIR / args.id / cur_cand["filename"], args.pages))
        print()
    return 0


if __name__ == "__main__":
    sys.exit(main())
