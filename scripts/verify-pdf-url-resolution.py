#!/usr/bin/env python3
"""Round 49f — Offline verification of /api/v1/guidelines/<id>/pdf-url logic.

Mirrors the body._source_pdf priority logic from backend/main.py (Round 53)
without spinning up FastAPI. Picks the same filename the live endpoint would
return, given the current state of bodies + manifests.

사용:
    python3 scripts/verify-pdf-url-resolution.py --id C02 --id I04
    python3 scripts/verify-pdf-url-resolution.py --all-swapped
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "content" / "assets"
BODIES_DIR = ROOT / "content" / "bodies"


def resolve_pdf_filename(gid: str) -> tuple[str | None, str]:
    """Replicate backend resolution. Returns (filename, source).
    source: 'body._source_pdf' | 'manifest-fallback' | 'no-asset'."""
    body_path = BODIES_DIR / f"{gid}.json"
    manifest_path = ASSETS_DIR / gid / "manifest.json"
    if not manifest_path.exists():
        return None, "no-manifest"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    body_source: str | None = None
    if body_path.exists():
        try:
            body = json.loads(body_path.read_text(encoding="utf-8"))
            body_source = body.get("_source_pdf")
        except Exception:
            body_source = None

    if body_source:
        match = next(
            (
                it
                for it in manifest.get("items", [])
                if it.get("downloaded") and it.get("filename") == body_source
            ),
            None,
        )
        if match is not None:
            return body_source, "body._source_pdf"

    fallback = next(
        (
            it
            for it in manifest.get("items", [])
            if it.get("downloaded")
            and it.get("filename")
            and it.get("category") in ("pdf", "drive")
        ),
        None,
    )
    if fallback is None:
        return None, "no-asset"
    return fallback["filename"], "manifest-fallback"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--id", action="append", default=[], help="guideline id (반복)")
    ap.add_argument(
        "--all-swapped",
        action="store_true",
        help="이번 라운드(2026-05-03-medium-pass) 에 swap된 모든 entry",
    )
    args = ap.parse_args()

    targets: list[str] = list(args.id)
    if args.all_swapped:
        for f in sorted(BODIES_DIR.glob("*.json")):
            try:
                b = json.loads(f.read_text(encoding="utf-8"))
            except Exception:
                continue
            if b.get("_re_ingested_at", "").startswith("2026-05-03"):
                if b.get("_audit_decision", "").startswith("swap"):
                    targets.append(f.stem)
        targets = sorted(set(targets))

    if not targets:
        print("no targets — pass --id <X> 또는 --all-swapped", file=sys.stderr)
        return 2

    print(f"{'id':<14} {'source':<24} filename")
    print("-" * 90)
    for gid in targets:
        fname, src = resolve_pdf_filename(gid)
        body_path = BODIES_DIR / gid + ".json" if isinstance(BODIES_DIR, str) else BODIES_DIR / f"{gid}.json"
        decision = ""
        if body_path.exists():
            try:
                b = json.loads(body_path.read_text(encoding="utf-8"))
                decision = b.get("_audit_decision") or ""
            except Exception:
                pass
        print(
            f"{gid:<14} {src:<24} {fname or '(none)'}"
            + (f"  [{decision}]" if decision else "")
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
