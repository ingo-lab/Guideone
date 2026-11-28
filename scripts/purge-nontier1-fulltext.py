#!/usr/bin/env python3
"""Round 307 — replace non-Tier-1 full-text bodies with metadata-only stubs.

Round 24 ingested full PDF text for guidelines whose publishers are named in
`docs/GUIDELINE_LICENSE_TIERS.md` as Tier 3 ("link-only forever"). Nothing in
the ingest path consulted `license_type`, so the text landed in
`content/bodies/<id>.json` and stayed there.

This script removes the copyrighted prose and leaves a metadata-only stub in
its place, in the same shape `generate-body-stubs.py` produces. The files are
NOT deleted — several sibling scripts glob `content/bodies/*.json` and a
missing file is a different failure mode than an empty one.

Explicit-ids only, dry-run by default. Purging is a reviewed act: this script
never decides on its own which entries deserve it, because "this publisher
looks commercial" is a legal judgement, not a heuristic one.

Usage:
    python3 scripts/purge-nontier1-fulltext.py --ids INT_ACC01,INT_ACC02
    python3 scripts/purge-nontier1-fulltext.py --ids INT_ACC01 --apply
    python3 scripts/purge-nontier1-fulltext.py --report   # list all violations
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
BODIES_DIR = ROOT / "content" / "bodies"

sys.path.insert(0, str(ROOT / "scripts"))
from lib.license_gate import (  # noqa: E402
    body_holds_fulltext,
    is_fulltext_allowed,
    looks_like_tier3_publisher,
)

PURGE_STATUS = "stub-license-purged"


def make_purged_stub(entry: dict, previous: dict | None) -> dict[str, Any]:
    """Metadata-only stub. Mirrors generate-body-stubs.make_stub() field-for-field,
    plus provenance recording what was removed and why.
    """
    title_ko = entry.get("title_ko", "(제목 없음)")
    title_en = entry.get("title_en")
    society_ko = (entry.get("society") or {}).get("name_ko", "—")
    year = entry.get("publication_year")
    version = entry.get("version", "")
    keywords = entry.get("keywords_ko") or []

    overview_paragraphs = [f"{society_ko} · {year} · {version}".strip(" ·")]
    if title_en:
        overview_paragraphs.append(title_en)
    if keywords:
        overview_paragraphs.append("키워드: " + ", ".join(keywords[:8]))

    stub: dict[str, Any] = {
        "_status": PURGE_STATUS,
        "_comment": (
            "Round 307 — 본문 삭제됨. 이 가이드라인의 발행처는 "
            "docs/GUIDELINE_LICENSE_TIERS.md 의 Tier 3 (link-only 영구) 에 해당하며, "
            "본문을 저장·표시할 권리가 없습니다. 메타데이터와 공식 URL 만 유지합니다."
        ),
        "_generated_at": date.today().isoformat(),
        "_purged_at": date.today().isoformat(),
        "_purge_reason": "license_type not in Tier 1 fulltext allowlist",
        "title_ko": title_ko,
        "title_en": title_en,
        "publisher": society_ko,
        "version": str(version),
        "sections": [
            {
                "heading": "한 줄 요약",
                "level": 2,
                "paragraphs": overview_paragraphs,
            },
            {
                "heading": "본문 링크 전용",
                "level": 2,
                "paragraphs": [
                    "이 가이드라인은 발행 학회가 저작권을 보유하고 있어 앱 내 본문 표시가 불가합니다.",
                    "아래 공식 URL 에서 원문을 확인해 주세요.",
                ],
            },
        ],
        "references_external": [],
        # Access tier 3 = link-only (see ingest-all-bodies.py). Setting this
        # makes `needs_processing()` skip the entry, so a routine ingest run
        # will not try to re-extract the PDF we just purged.
        "tier": 3,
        "is_embed": False,
    }

    official_url = entry.get("official_url")
    if official_url:
        stub["references_external"] = [
            {"label": f"{society_ko} 공식 원문", "url": official_url}
        ]

    if previous:
        stub["_purged_from"] = {
            "_status": previous.get("_status"),
            "_source_pdf": previous.get("_source_pdf"),
            "_pages_extracted": previous.get("_pages_extracted"),
            "sections_removed": len(previous.get("sections") or []),
        }
    return stub


def find_violations(entries: list[dict]) -> list[dict]:
    """Bodies holding full text whose licence is not Tier 1."""
    out = []
    for e in entries:
        gid = e.get("id")
        if not gid:
            continue
        path = BODIES_DIR / f"{gid}.json"
        if not path.exists():
            continue
        try:
            body = json.loads(path.read_text(encoding="utf-8"))
        except Exception:
            continue
        if not body_holds_fulltext(body):
            continue
        if is_fulltext_allowed(e.get("license_type")):
            continue
        society = (e.get("society") or {}).get("name_ko")
        out.append(
            {
                "id": gid,
                "society": society,
                "license_type": e.get("license_type") or "UNKNOWN",
                "bytes": path.stat().st_size,
                "sections": len(body.get("sections") or []),
                "tier3_publisher": looks_like_tier3_publisher(society),
            }
        )
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ids", help="comma-separated guideline ids to purge")
    ap.add_argument("--apply", action="store_true", help="write changes (default: dry-run)")
    ap.add_argument("--report", action="store_true", help="list all violations and exit")
    args = ap.parse_args()

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])
    by_id = {e["id"]: e for e in entries if e.get("id")}

    if args.report:
        violations = find_violations(entries)
        print(f"Full-text bodies with non-Tier-1 licence: {len(violations)}\n")
        for v in sorted(violations, key=lambda x: (-x["bytes"], x["id"])):
            mark = "TIER3" if v["tier3_publisher"] else "     "
            print(
                f"  {mark}  {v['id']:<14} {v['bytes']//1024:>4} KB  "
                f"{v['license_type']:<12} {v['society']}"
            )
        return 0

    if not args.ids:
        print("[err] --ids required (or use --report)", file=sys.stderr)
        return 2

    ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    changed = 0
    for gid in ids:
        entry = by_id.get(gid)
        if entry is None:
            print(f"[skip] {gid}: not in catalog", file=sys.stderr)
            continue
        path = BODIES_DIR / f"{gid}.json"
        if not path.exists():
            print(f"[skip] {gid}: no body file", file=sys.stderr)
            continue
        previous = json.loads(path.read_text(encoding="utf-8"))
        if not body_holds_fulltext(previous):
            print(f"[skip] {gid}: body is already metadata-only")
            continue
        if is_fulltext_allowed(entry.get("license_type")):
            print(
                f"[skip] {gid}: license_type={entry.get('license_type')!r} IS Tier 1 "
                f"— refusing to purge legal content",
                file=sys.stderr,
            )
            continue
        stub = make_purged_stub(entry, previous)
        before = path.stat().st_size
        if args.apply:
            path.write_text(
                json.dumps(stub, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
            )
            after = path.stat().st_size
        else:
            after = len(json.dumps(stub, ensure_ascii=False, indent=2)) + 1
        print(
            f"[{'purge' if args.apply else 'dry-run'}] {gid}: "
            f"{before//1024} KB → {after//1024} KB "
            f"({len(previous.get('sections') or [])} sections removed)"
        )
        changed += 1

    if not args.apply:
        print(f"\n(dry-run; {changed} file(s) would change. Re-run with --apply.)")
    else:
        print(f"\nPurged {changed} file(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
