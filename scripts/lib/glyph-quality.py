"""Hyphenated entry point — re-exports glyph_quality for spec compatibility.

Python import names cannot contain hyphens, but the project spec calls the
helper `glyph-quality.py`. This file is a thin re-export so both naming
conventions resolve to the same module.

Usage as CLI:
    python3 scripts/lib/glyph-quality.py --text "..."
    python3 scripts/lib/glyph-quality.py --file content/bodies/C01.json
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

# Bring the underscore module's public surface into this namespace.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from glyph_quality import (  # noqa: E402  (intentional path-hack import)
    clean_garbled,
    garbled_ratio,
    is_bad_glyph,
    is_clean_latin_token,
    should_drop,
    USER_REPORTED_BAD,
    GARBLED_DROP_THRESHOLD,
    GARBLED_PARAGRAPH_DROP_THRESHOLD,
)

__all__ = [
    "USER_REPORTED_BAD",
    "is_bad_glyph",
    "garbled_ratio",
    "clean_garbled",
    "is_clean_latin_token",
    "should_drop",
    "GARBLED_DROP_THRESHOLD",
    "GARBLED_PARAGRAPH_DROP_THRESHOLD",
]


def _main() -> int:
    ap = argparse.ArgumentParser(description="Inspect garbled-glyph ratio")
    ap.add_argument("--text", type=str, help="Inline text to analyze")
    ap.add_argument("--file", type=str, help="Body JSON to scan")
    ap.add_argument("--threshold", type=float, default=GARBLED_DROP_THRESHOLD)
    args = ap.parse_args()

    if args.text:
        r = garbled_ratio(args.text)
        print(f"ratio={r:.3f}  drop={r > args.threshold}")
        print(f"clean: {clean_garbled(args.text)!r}")
        return 0

    if args.file:
        doc = json.loads(Path(args.file).read_text(encoding="utf-8"))
        bad_paras = 0
        total_paras = 0
        for s in doc.get("sections", []):
            for p in s.get("paragraphs", []):
                total_paras += 1
                if garbled_ratio(p) > args.threshold:
                    bad_paras += 1
        print(f"{args.file}: {bad_paras}/{total_paras} paragraphs over threshold")
        return 0

    ap.print_help()
    return 1


if __name__ == "__main__":
    sys.exit(_main())
