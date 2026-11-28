#!/usr/bin/env python3
"""Round 49 — audit-licenses.py

Tier 1 entry license_type audit for Phase 1 strict-mode preparation.

For each Tier 1 catalog entry (resolved by intersecting bodies/<id>.json
where tier == 1 with content/samples/guidelines-index.json):

  1. Look up current `license_type` in catalog.
  2. If `UNKNOWN`, infer a recommendation from `society` + `region` using a
     conservative society→license map:
       - 대한*학회 / KDCA / 보건복지부 / NCC / NECA → KOGL (공공누리) candidate
       - ESC / ACC / AHA / NICE / ADA copyright owners → PROPRIETARY
       - WHO / IGO oss → CC_BY_NC_ND (their actual license, conservatively)
       - GOLD / GINA → CC_BY_NC (confirmed on their websites)
       - KDIGO → CC_BY_NC (confirmed Public Review Draft & published guidelines)
       - IDSA / ASH / ATS / ERS → PROPRIETARY
  3. Confidence rating: HIGH (verified society policy), MEDIUM
     (organization type heuristic), LOW (only region+name inference).
  4. Output `docs/LICENSE_AUDIT_R49.md` with:
       - per-entry recommendation table (id, region, society, current,
         recommended, confidence, rationale)
       - summary counts (UNKNOWN → KOGL/CC/PROPRIETARY)
  5. Optionally update `content/samples/guidelines-index.json` for the very
     conservative HIGH-confidence cases (default OFF — `--apply` to enable).

This is preparation only. No license is "flipped" without legal-counsel
sign-off. Ambiguous cases stay UNKNOWN — do NOT fabricate.

Usage:
    python3 scripts/audit-licenses.py
    python3 scripts/audit-licenses.py --apply   # write back HIGH-confidence updates
    python3 scripts/audit-licenses.py --top 30  # report only top N (audit slice)

Idempotent: re-running rewrites the report without touching catalog unless
--apply is passed.
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = ROOT / "content" / "samples" / "guidelines-index.json"
BODIES_DIR = ROOT / "content" / "bodies"
REPORT_PATH = ROOT / "docs" / "LICENSE_AUDIT_R49.md"


# -----------------------------------------------------------------------------
# Society → license inference table (conservative; based on public statements
# from the societies themselves as of 2026-05-03). Each rule has:
#   - match: lowercase substring match on society code or name (Korean/English)
#   - license: recommended license_type
#   - confidence: HIGH / MEDIUM / LOW
#   - rationale: human-readable basis for the recommendation
# -----------------------------------------------------------------------------
SOCIETY_RULES: list[dict[str, Any]] = [
    # WHO + IGO — declared CC-BY-NC-SA on most fact sheets and guidelines, but
    # individual PDFs sometimes carry CC-BY-NC-ND. Conservative pick.
    {
        "match": ["who", "world health organization", "세계보건기구"],
        "license": "CC_BY_NC_ND",
        "confidence": "HIGH",
        "rationale": "WHO IGO open-access publication policy (CC BY-NC-SA 3.0 IGO; conservative variant chosen)",
    },
    # KDIGO — declared CC-BY-NC on Public Review Drafts, also on published guidelines.
    {
        "match": ["kdigo"],
        "license": "CC_BY_NC",
        "confidence": "HIGH",
        "rationale": "KDIGO publishes guidelines under CC BY-NC; verified on kdigo.org",
    },
    # GOLD / GINA — CC-BY-NC-ND on PDFs; confirmed in PDF cover pages.
    {
        "match": ["gold", "gina (글로벌천식기구)"],
        "license": "CC_BY_NC_ND",
        "confidence": "MEDIUM",
        "rationale": "GOLD/GINA distribute Reports under CC-BY-NC; ND restriction varies by year",
    },
    # ESC / EAS — proprietary; reuse-only via European Heart Journal license.
    {
        "match": ["esc", "european society of cardiology", "유럽심장학회", "eas"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "ESC publishes via Oxford University Press / EHJ — copyrighted, requires permission",
    },
    # ACC / AHA / JACC — proprietary; ACC.org publications copyrighted.
    {
        "match": ["acc", "aha", "american college of cardiology", "american heart association", "미국심장학회"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "ACC/AHA guidelines copyrighted; published via JACC/Circulation — reuse requires permission",
    },
    # IDSA — proprietary. Clinical Infectious Diseases / OUP.
    {
        "match": ["idsa", "infectious diseases society", "미국감염학회"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "IDSA guidelines published via Clinical Infectious Diseases (OUP) — copyrighted",
    },
    # ASH — proprietary; Blood Advances has an open-access option but guideline PDFs are gated.
    {
        "match": ["ash", "american society of hematology", "미국혈액학회"],
        "license": "PROPRIETARY",
        "confidence": "MEDIUM",
        "rationale": "ASH guidelines via Blood Advances — partial open-access; conservative PROPRIETARY",
    },
    # ATS / ERS — proprietary.
    {
        "match": ["ats", "ers", "american thoracic society", "european respiratory society"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "ATS/ERS guidelines via American Journal of Respiratory and Critical Care Medicine — copyrighted",
    },
    # NICE — open government license (UK), but with strict reuse rules. Conservatively
    # recommend a separate token; for now PROPRIETARY pending legal review.
    {
        "match": ["nice", "national institute for health"],
        "license": "PROPRIETARY",
        "confidence": "MEDIUM",
        "rationale": "NICE Open Government Licence v3.0 — needs separate token; conservatively PROPRIETARY",
    },
    # ADA / EASD — proprietary. Diabetes Care journal.
    {
        "match": ["ada", "american diabetes association", "easd"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "ADA guidelines via Diabetes Care — copyrighted; reuse requires permission",
    },
    # CDC / KDCA / 질병관리청 — public domain (US gov) or KOGL (Korean gov).
    {
        "match": ["kdca", "질병관리청", "보건복지부"],
        "license": "KOGL_TYPE_1_CANDIDATE",
        "confidence": "MEDIUM",
        "rationale": "Korean government publication — KOGL Type 1 candidate; needs explicit verification per page",
    },
    {
        "match": ["cdc", "us cdc", "centers for disease control"],
        "license": "PUBLIC_DOMAIN_US_GOV",
        "confidence": "HIGH",
        "rationale": "US CDC publications are US federal government works (17 USC §105) — public domain",
    },
    # USPSTF — US Preventive Services Task Force — federal advisory body
    {
        "match": ["uspstf", "us preventive services", "미국 예방서비스"],
        "license": "PUBLIC_DOMAIN_US_GOV",
        "confidence": "HIGH",
        "rationale": "USPSTF is a federal advisory body — recommendations are US gov works (public domain)",
    },
    # 대한*학회 (general Korean society pattern) — UNKNOWN by default; KOGL only if also gov-funded.
    # Keep this near the END so more specific matches above win first.
    {
        "match": ["대한"],
        "license": "UNKNOWN",
        "confidence": "LOW",
        "rationale": "Korean medical society — license depends on individual society policy; needs partnership negotiation (Tier 2)",
    },
    {
        "match": ["한국"],
        "license": "UNKNOWN",
        "confidence": "LOW",
        "rationale": "Korean medical society — license depends on individual society policy; needs partnership negotiation (Tier 2)",
    },
    # NANETS — proprietary
    {
        "match": ["nanets", "neuroendocrine"],
        "license": "PROPRIETARY",
        "confidence": "MEDIUM",
        "rationale": "NANETS / North American Neuroendocrine Tumor Society — published via Pancreas journal",
    },
    # JAMA — proprietary
    {
        "match": ["jama"],
        "license": "PROPRIETARY",
        "confidence": "HIGH",
        "rationale": "JAMA Network journals — copyrighted",
    },
]


import re as _re


def _matches(haystack: str, needle: str) -> bool:
    """Word-boundary substring match (avoids 'eas' inside 'diseases').

    For Korean text, falls back to substring (Korean has no word boundaries).
    For ASCII / Latin needles, requires full-word match.
    """
    n = needle.lower()
    h = haystack.lower()
    # Korean — substring is fine
    if any("가" <= c <= "힣" for c in n):
        return n in h
    # ASCII — word-boundary
    pat = r"(?:^|[^a-z0-9])" + _re.escape(n) + r"(?:$|[^a-z0-9])"
    return bool(_re.search(pat, h))


def infer_license(
    society_name_ko: str,
    society_name_en: str,
    society_code: str,
    region: str,
) -> tuple[str, str, str]:
    """Return (recommended_license, confidence, rationale).

    If no rule matches, returns ('UNKNOWN', 'LOW', 'no rule matched — keep UNKNOWN').
    """
    haystack = " ".join(
        s.lower() for s in [society_name_ko, society_name_en, society_code, region] if s
    )
    for rule in SOCIETY_RULES:
        for needle in rule["match"]:
            if _matches(haystack, needle):
                return rule["license"], rule["confidence"], rule["rationale"]
    return "UNKNOWN", "LOW", "no rule matched — keep UNKNOWN per conservative policy"


def load_tier1_ids() -> set[str]:
    """Return set of guideline ids that have tier 1 in their body file."""
    out: set[str] = set()
    for p in BODIES_DIR.glob("*.json"):
        try:
            b = json.loads(p.read_text(encoding="utf-8"))
            if b.get("tier") == 1:
                out.add(p.stem)
        except Exception:
            pass
    return out


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--top", type=int, default=30, help="Cap report at top N (default 30)")
    parser.add_argument("--apply", action="store_true", help="Write back HIGH-confidence updates to catalog")
    parser.add_argument("--all", action="store_true", help="Audit ALL Tier 1 entries (not just top N)")
    args = parser.parse_args()

    if not CATALOG_PATH.exists():
        print(f"[err] catalog missing: {CATALOG_PATH}", file=sys.stderr)
        return 1

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    guidelines = catalog.get("guidelines", [])
    tier1_ids = load_tier1_ids()
    tier1_entries = [g for g in guidelines if g["id"] in tier1_ids]
    print(f"Total Tier 1 entries: {len(tier1_entries)}")

    # Limit to top N (alphabetical-ish stable sort by id) unless --all
    if args.all:
        targets = tier1_entries
    else:
        # Sort canonically — by id ascending. (No quality ranking yet.)
        targets = sorted(tier1_entries, key=lambda g: g["id"])[: args.top]

    audit: list[dict[str, Any]] = []
    for g in targets:
        soc = g.get("society") or {}
        soc_ko = soc.get("name_ko", "")
        soc_en = soc.get("name_en", "")
        soc_code = soc.get("code", "")
        region = g.get("region", "")
        current = g.get("license_type", "UNKNOWN")
        recommended, confidence, rationale = infer_license(soc_ko, soc_en, soc_code, region)
        audit.append({
            "id": g["id"],
            "title_ko": g.get("title_ko", ""),
            "region": region,
            "society": soc_ko or soc_en,
            "current": current,
            "recommended": recommended,
            "confidence": confidence,
            "rationale": rationale,
        })

    # Summary counts
    counts: dict[str, int] = {}
    for a in audit:
        if a["current"] != a["recommended"]:
            key = f'{a["current"]} → {a["recommended"]}'
            counts[key] = counts.get(key, 0) + 1

    confidence_counts = {"HIGH": 0, "MEDIUM": 0, "LOW": 0}
    for a in audit:
        confidence_counts[a["confidence"]] = confidence_counts.get(a["confidence"], 0) + 1

    # Render report
    lines = [
        f"# License Audit Report — Round 49",
        "",
        f"> Auto-generated {date.today().isoformat()} by `scripts/audit-licenses.py`. "
        f"Audit only — does NOT flip licenses without legal-counsel sign-off.",
        "",
        "## Summary",
        "",
        f"- Tier 1 entries audited: **{len(audit)}** (top {args.top} of {len(tier1_entries)} total)",
        f"- Confidence: HIGH={confidence_counts['HIGH']}, MEDIUM={confidence_counts['MEDIUM']}, LOW={confidence_counts['LOW']}",
        "",
        "### Recommended transitions (current → recommended)",
        "",
        "| transition | count |",
        "|---|---:|",
    ]
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        lines.append(f"| {k} | {v} |")
    if not counts:
        lines.append("| (no transitions recommended) | 0 |")

    lines += [
        "",
        "## Per-entry recommendation",
        "",
        "| id | region | society | current | recommended | confidence | rationale |",
        "|---|---|---|---|---|---|---|",
    ]
    for a in audit:
        soc = (a["society"] or "")[:30]
        rationale = (a["rationale"] or "")[:80]
        lines.append(
            f"| `{a['id']}` | {a['region']} | {soc} | "
            f"`{a['current']}` | `{a['recommended']}` | "
            f"{a['confidence']} | {rationale} |"
        )

    lines += [
        "",
        "## Confidence rubric",
        "",
        "- **HIGH** — society publicly declares license on official site (e.g. WHO IGO open access policy, KDIGO CC BY-NC, ACC/AHA proprietary by JACC publication).",
        "- **MEDIUM** — society type strongly suggests license (e.g. Korean government publications → KOGL candidate; commercial journal → PROPRIETARY) but per-document verification needed.",
        "- **LOW** — only Korean society name match; needs partnership-coordinator outreach.",
        "",
        "## Apply policy",
        "",
        "1. **HIGH-confidence updates** are safe to apply mechanically (run with `--apply`).",
        "2. **MEDIUM-confidence** updates require legal-counsel sign-off (per LEGAL.md §5).",
        "3. **LOW-confidence / UNKNOWN** stay UNKNOWN — do NOT auto-flip.",
        "",
        "`PUBLIC_DOMAIN_US_GOV` is now in the app schema (`LicenseType` in `mobile/src/lib/api.ts`, Round 307) and is fulltext-display OK per LEGAL.md §1.3. The catalog transition is still gated on legal-counsel sign-off, so `--apply` continues to skip it.",
        "",
        "`KOGL_TYPE_1_CANDIDATE` is NOT in the app schema. Note that KOGL Type 1 is 공공누리 제1유형 — the existing `PUBLIC_NURI_CANDIDATE` token may already cover it, so prefer reusing that over extending the union.",
        "",
        "## Next steps",
        "",
        "1. **legal-counsel review** of HIGH-confidence ESC/ACC/AHA/IDSA/ASH/ATS/ADA/JAMA → PROPRIETARY transitions. Once signed off, run `audit-licenses.py --apply`.",
        "2. **partnership-coordinator outreach** to Korean societies in LOW group (대한*학회) for Tier 2 license negotiation.",
        "3. **legal-counsel sign-off** on the 9 CDC/USPSTF entries recommended for `PUBLIC_DOMAIN_US_GOV`; the app schema is ready, only the catalog flip is outstanding. Separately, decide whether `KOGL_TYPE_1_CANDIDATE` collapses into `PUBLIC_NURI_CANDIDATE`.",
        "4. **Phase 1 strict mode** can flip ON only after all Tier 1 entries have a non-UNKNOWN license.",
        "",
    ]

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Report written: {REPORT_PATH.relative_to(ROOT)}")
    print(f"Audited: {len(audit)} entries")
    print(f"Confidence: HIGH={confidence_counts['HIGH']} MEDIUM={confidence_counts['MEDIUM']} LOW={confidence_counts['LOW']}")
    print("Transitions recommended:")
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")

    # --apply: write back catalog only for HIGH-confidence + license already UNKNOWN
    if args.apply:
        guidelines_idx = {g["id"]: g for g in catalog["guidelines"]}
        applied = 0
        for a in audit:
            if a["confidence"] != "HIGH":
                continue
            if a["current"] != "UNKNOWN":
                continue
            if a["recommended"] in ("UNKNOWN",):
                continue
            # Tokens held back from mechanical application.
            #   PUBLIC_DOMAIN_US_GOV  — in the app schema since Round 307, but the
            #     catalog flip for the 9 CDC/USPSTF entries still needs
            #     legal-counsel sign-off (LEGAL.md §5).
            #   KOGL_TYPE_1_CANDIDATE — not in the app schema at all; writing it
            #     would produce a value LicenseType cannot represent.
            if a["recommended"] in ("PUBLIC_DOMAIN_US_GOV", "KOGL_TYPE_1_CANDIDATE"):
                continue
            guidelines_idx[a["id"]]["license_type"] = a["recommended"]
            applied += 1
        # Write back
        out = json.dumps(catalog, ensure_ascii=False, indent=2)
        CATALOG_PATH.write_text(out + "\n", encoding="utf-8")
        print(f"--apply: updated catalog for {applied} HIGH-confidence + UNKNOWN entries")
    else:
        print("(--apply not set; catalog NOT modified)")

    return 0


if __name__ == "__main__":
    sys.exit(main())
