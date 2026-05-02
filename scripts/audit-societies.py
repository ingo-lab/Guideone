#!/usr/bin/env python3
"""Audit society codes/names across the GuideOne guidelines catalog.

Reads content/samples/guidelines-index.json and emits docs/SOCIETY_AUDIT.md
listing:
  - per-code variant counts (different name_ko / name_en for same code)
  - cross-code merge candidates (e.g. acc_aha vs accaha)
  - entries whose name_ko looks non-Korean (latin-only)

Usage: python3 scripts/audit-societies.py
"""
from __future__ import annotations

import json
import re
import sys
from collections import defaultdict
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "content" / "samples" / "guidelines-index.json"
OUT = ROOT / "docs" / "SOCIETY_AUDIT.md"

HANGUL_RE = re.compile(r"[가-힣]")


def load_entries():
    data = json.loads(INDEX.read_text(encoding="utf-8"))
    return data.get("guidelines", [])


def norm_code(code: str) -> str:
    return re.sub(r"[^a-z0-9]", "", (code or "").lower())


def is_korean(s: str) -> bool:
    return bool(s) and bool(HANGUL_RE.search(s))


def main() -> int:
    entries = load_entries()
    by_code: dict[str, list[dict]] = defaultdict(list)
    for e in entries:
        s = e.get("society") or {}
        code = (s.get("code") or "").strip()
        by_code[code].append({
            "id": e.get("id"),
            "code": code,
            "name_ko": s.get("name_ko") or "",
            "name_en": s.get("name_en") or "",
            "region": e.get("region"),
        })

    # variant detection per code
    variants_per_code: dict[str, dict] = {}
    for code, items in by_code.items():
        kos = sorted({i["name_ko"] for i in items})
        ens = sorted({i["name_en"] for i in items})
        variants_per_code[code] = {
            "count": len(items),
            "name_ko_variants": kos,
            "name_en_variants": ens,
            "non_korean_name_ko": [k for k in kos if k and not is_korean(k)],
        }

    # cross-code merge candidates
    codes = sorted(by_code.keys())
    merge_candidates: list[tuple[str, str, float]] = []
    for i, a in enumerate(codes):
        if not a:
            continue
        na = norm_code(a)
        if not na:
            continue
        for b in codes[i + 1:]:
            if not b:
                continue
            nb = norm_code(b)
            if not nb:
                continue
            if na == nb and a != b:
                merge_candidates.append((a, b, 1.0))
                continue
            # substring match (one fully contains other) and length close
            if (na in nb or nb in na) and abs(len(na) - len(nb)) <= 2:
                merge_candidates.append((a, b, 0.95))
                continue
            ratio = SequenceMatcher(None, na, nb).ratio()
            if ratio >= 0.9:
                merge_candidates.append((a, b, round(ratio, 2)))

    # write report
    lines: list[str] = []
    lines.append("# Society Audit\n")
    lines.append(f"_Total entries_: **{len(entries)}**  ")
    lines.append(f"_Distinct codes_: **{len([c for c in by_code if c])}**  ")
    lines.append(f"_Empty/missing codes_: **{len(by_code.get('', []))}**\n")

    lines.append("## 1. Codes with multiple name variants\n")
    multi = [
        (code, v) for code, v in variants_per_code.items()
        if code and (len(v["name_ko_variants"]) > 1 or len(v["name_en_variants"]) > 1)
    ]
    multi.sort(key=lambda x: -x[1]["count"])
    if not multi:
        lines.append("_None._\n")
    else:
        lines.append("| code | entries | name_ko variants | name_en variants |")
        lines.append("|---|---|---|---|")
        for code, v in multi:
            ko = " / ".join(repr(x) for x in v["name_ko_variants"])
            en = " / ".join(repr(x) for x in v["name_en_variants"])
            lines.append(f"| `{code}` | {v['count']} | {ko} | {en} |")
        lines.append("")

    lines.append("## 2. name_ko that is not Korean (latin-only)\n")
    bad = [(c, v) for c, v in variants_per_code.items() if c and v["non_korean_name_ko"]]
    bad.sort(key=lambda x: -x[1]["count"])
    if not bad:
        lines.append("_None._\n")
    else:
        lines.append("| code | entries | non-Korean name_ko |")
        lines.append("|---|---|---|")
        for code, v in bad:
            ko = " / ".join(repr(x) for x in v["non_korean_name_ko"])
            lines.append(f"| `{code}` | {v['count']} | {ko} |")
        lines.append("")

    lines.append("## 3. Cross-code merge candidates\n")
    if not merge_candidates:
        lines.append("_None._\n")
    else:
        lines.append("| code A | code B | similarity | A entries | B entries | A name_ko | B name_ko |")
        lines.append("|---|---|---|---|---|---|---|")
        for a, b, r in sorted(merge_candidates, key=lambda x: -x[2]):
            ka = variants_per_code[a]["name_ko_variants"]
            kb = variants_per_code[b]["name_ko_variants"]
            lines.append(
                f"| `{a}` | `{b}` | {r} | {variants_per_code[a]['count']} | "
                f"{variants_per_code[b]['count']} | {' / '.join(ka)} | {' / '.join(kb)} |"
            )
        lines.append("")

    lines.append("## 4. All codes (count desc)\n")
    lines.append("| code | entries | canonical-ish name_ko | name_en |")
    lines.append("|---|---|---|---|")
    for code, v in sorted(variants_per_code.items(), key=lambda x: -x[1]["count"]):
        if not code:
            continue
        ko = v["name_ko_variants"][0] if v["name_ko_variants"] else ""
        en = v["name_en_variants"][0] if v["name_en_variants"] else ""
        lines.append(f"| `{code}` | {v['count']} | {ko} | {en} |")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {OUT}")
    print(f"  multi-variant codes: {len(multi)}")
    print(f"  non-korean name_ko codes: {len(bad)}")
    print(f"  merge candidates: {len(merge_candidates)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
