#!/usr/bin/env python3
"""Normalize society codes/names in content/samples/guidelines-index.json.

Reads content/societies-canonical.json (canonical dict) and rewrites every
guideline entry's society block so that:
  - alias codes are folded into canonical (e.g. accaha -> acc_aha)
  - name_ko / name_en are taken from the canonical entry
  - codes that are not in the dict are left untouched (and warned)

The script is idempotent. Does NOT change id, region, official_url,
title_ko, title_en, or any other fields. Only the society sub-object.

Usage:
  python3 scripts/normalize-societies.py            # apply
  python3 scripts/normalize-societies.py --dry-run  # report only
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "content" / "samples" / "guidelines-index.json"
CANON = ROOT / "content" / "societies-canonical.json"


def load_canonical() -> tuple[dict, dict]:
    """Return (by_code, alias_to_canonical)."""
    data = json.loads(CANON.read_text(encoding="utf-8"))
    by_code: dict[str, dict] = {}
    alias_to_canon: dict[str, str] = {}
    for s in data.get("societies", []):
        code = s["code"]
        by_code[code] = s
        for alias in s.get("alias_codes", []) or []:
            alias_to_canon[alias] = code
    return by_code, alias_to_canon


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    by_code, alias_to_canon = load_canonical()
    data = json.loads(INDEX.read_text(encoding="utf-8"))
    entries = data.get("guidelines", [])

    code_changes = Counter()
    name_changes = 0
    unknown_codes = Counter()
    untouched = 0

    for e in entries:
        s = e.get("society")
        if not isinstance(s, dict):
            continue
        old_code = (s.get("code") or "").strip()
        old_ko = s.get("name_ko") or ""
        old_en = s.get("name_en") or ""

        # 1) alias -> canonical
        canon_code = alias_to_canon.get(old_code, old_code)
        if canon_code != old_code:
            code_changes[(old_code, canon_code)] += 1

        # 2) lookup canonical
        canon = by_code.get(canon_code)
        if canon is None:
            unknown_codes[canon_code] += 1
            untouched += 1
            continue

        new_society = {
            "code": canon["code"],
            "name_ko": canon["name_ko"],
            "name_en": canon["name_en"],
        }
        if (
            new_society["code"] != old_code
            or new_society["name_ko"] != old_ko
            or new_society["name_en"] != old_en
        ):
            name_changes += 1
        e["society"] = new_society

    if not args.dry_run:
        INDEX.write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )

    print("=== society normalization ===")
    print(f"  total entries:      {len(entries)}")
    print(f"  rewritten entries:  {name_changes}")
    print(f"  alias code merges:")
    for (old, new), n in code_changes.most_common():
        print(f"    {old:>14} -> {new:<14}  ({n} entries)")
    print(f"  unknown codes (left untouched, {len(unknown_codes)} distinct):")
    for code, n in unknown_codes.most_common():
        print(f"    {code:>20}  ({n})")
    print(f"  total untouched:    {untouched}")
    if args.dry_run:
        print("  (dry-run — no file written)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
