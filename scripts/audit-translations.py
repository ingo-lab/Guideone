#!/usr/bin/env python3
"""Audit Korean translation quality of guidelines-index.json.

Counts entries where title_ko === title_en (or contains no Hangul) and where
keywords_ko is empty. Prints breakdown by region.

Usage:
    python3 scripts/audit-translations.py [path/to/guidelines-index.json]
"""
from __future__ import annotations

import json
import re
import sys
from collections import Counter
from pathlib import Path

DEFAULT_PATH = Path(__file__).resolve().parent.parent / "content" / "samples" / "guidelines-index.json"

HANGUL_RE = re.compile(r"[가-힯]")


def has_hangul(s: str | None) -> bool:
    return bool(HANGUL_RE.search(s or ""))


def audit(path: Path) -> dict:
    data = json.loads(path.read_text(encoding="utf-8"))
    guidelines = data["guidelines"] if isinstance(data, dict) else data
    total = len(guidelines)

    regions = Counter()
    untranslated = Counter()
    empty_kw = Counter()
    short_kw = Counter()  # < 3 keywords

    for g in guidelines:
        r = g.get("region", "?")
        regions[r] += 1
        title_ko = g.get("title_ko", "") or ""
        title_en = g.get("title_en", "") or ""
        if title_ko.strip() == title_en.strip() or not has_hangul(title_ko):
            untranslated[r] += 1
        kws = g.get("keywords_ko") or []
        if not kws:
            empty_kw[r] += 1
        if len(kws) < 3:
            short_kw[r] += 1

    print(f"=== Catalog audit: {path} ===")
    print(f"Total guidelines: {total}")
    print()
    print(f"{'Region':<10}{'Total':>8}{'Untrans.':>12}{'EmptyKW':>10}{'<3 KW':>8}")
    print("-" * 48)
    for r in sorted(regions):
        print(
            f"{r:<10}{regions[r]:>8}{untranslated[r]:>12}{empty_kw[r]:>10}{short_kw[r]:>8}"
        )
    print("-" * 48)
    print(
        f"{'TOTAL':<10}{sum(regions.values()):>8}"
        f"{sum(untranslated.values()):>12}"
        f"{sum(empty_kw.values()):>10}"
        f"{sum(short_kw.values()):>8}"
    )
    return {
        "total": total,
        "regions": dict(regions),
        "untranslated": dict(untranslated),
        "empty_kw": dict(empty_kw),
        "short_kw": dict(short_kw),
    }


if __name__ == "__main__":
    p = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_PATH
    audit(p)
