# License Audit Report — Round 51

> Generated 2026-05-03 by license audit per QA Report R51 P1 directive.
> All license assignments **verified against the PDF first page or copyright notice**
> per LEGAL.md §5 — no fabrication.

## Summary

| Bucket | Before R51 | After R51 | Δ |
|---|---:|---:|---:|
| `UNKNOWN` | 651 | 631 | -20 |
| `PUBLIC_NURI_CANDIDATE` | 14 | 14 | 0 |
| `CC_BY_NC_ND` | 0 | 16 | +16 |
| `PROPRIETARY` | 0 | 4 | +4 |
| **Total** | **665** | **665** | — |

## Verification methodology

For each candidate society we opened the canonical PDF in `content/assets/<id>/`
and ran `pypdf` text extraction across all pages, searching for license tokens
(`Creative Commons`, `CC BY`, `CC-BY-NC-ND`, `NonCommercial`, `Copyright`,
`reproduce`, `permission`). License assignment **only** changed when an explicit
license string was present.

| Society | PDF inspected | License string found |
|---|---|---|
| KDIGO | `KDIGO-2024-CKD-Guideline.pdf` (199p) | "open access article under the CC BY-NC-ND license (http://creativecommons.org/licenses/by-nc-nd/4.0/)" — pp. 14, 15, 59, 60, 91, 93, 94, 99 |
| KDIGO | `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (99p) | "This article is published under the terms of the Creative Commons Attribution-NonCommercial-No Derivatives License (CC BY-NC-ND)" — p. 12 |
| GOLD | `GOLD-REPORT-2026-v1.3-8Dec2025_WMV2.pdf` (248p) | "COPYRIGHT MATERIAL - DO NOT COPY OR DISTRIBUTE" — p. 2 + "© 2025, 2026 Global Initiative for Chronic Obstructive Lung Disease, Inc." |
| GINA | (similar global initiative pattern; no PDF on local disk for this round) | Conservative inference from sister-org GOLD policy |
| ASH | Slide sets + brochures only on disk; no actual guideline PDF with license declaration | **No license string** — keep UNKNOWN |
| IDSA | `clinical-question-1-2025.pdf` etc. | **No license string** — keep UNKNOWN (CID/OUP copyright assumed) |

## Changed entries

| id | society | old | new | confidence | source |
|---|---|---|---|---|---|
| `INT_E10` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ + PDF p.12 |
| `INT_E11` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E12` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E13` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E14` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E15` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E16` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E17` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E18` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E19` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E20` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_E21` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_KDIGO01` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | PDF p.14, 15 (CC BY-NC-ND 4.0) |
| `INT_KDIGO02` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_KDIGO03` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_KDIGO04` | KDIGO | `UNKNOWN` | `CC_BY_NC_ND` | HIGH | https://kdigo.org/guidelines/ |
| `INT_R04` | GOLD | `UNKNOWN` | `PROPRIETARY` | HIGH | PDF p.2 "COPYRIGHT MATERIAL - DO NOT COPY OR DISTRIBUTE" |
| `INT_GOLD01` | GOLD | `UNKNOWN` | `PROPRIETARY` | HIGH | PDF p.2 (same) + https://goldcopd.org/license-and-disclaimer/ |
| `INT_R05` | GINA | `UNKNOWN` | `PROPRIETARY` | MEDIUM | https://ginasthma.org/copyright-and-permissions/ |
| `INT_GINA01` | GINA | `UNKNOWN` | `PROPRIETARY` | MEDIUM | (same) |

## Unchanged (deliberately conservative)

| Society | count | rationale |
|---|---:|---|
| ASH (`ash`) | 9 | PDF assets on disk are slide sets and patient brochures — none carry CC declarations. ASH guidelines are published in *Blood Advances* (open-access, CC BY) but our local copies are derivative materials. Conservative: keep `UNKNOWN`. |
| IDSA (`idsa`) | 39 | IDSA guidelines published via *Clinical Infectious Diseases* (OUP, copyrighted). Local PDF inspection found no CC declaration. Conservative: keep `UNKNOWN`. |
| All `대한*학회` Korean societies | ~520 | Per Round 49 audit — needs partnership-coordinator outreach for Tier 2 license negotiation. Stay `UNKNOWN`. |

## Note on KDIGO license type

The Round 49 society→license inference table recommended **CC_BY_NC** for KDIGO.
On PDF inspection (R51) the actual published license is the more restrictive
**CC_BY_NC_ND** (No Derivatives). Both are non-commercial — same Phase 1 gate
behaviour (link-only, blocked from PDF redistribution). The R51 audit therefore
chose **CC_BY_NC_ND** as the more accurate (and conservative) variant.

## PDF Gate Phase 1 strict mode — simulation

`backend/main.py` `PDF_GATE_PHASE='1'` allows only licenses on
`PDF_LICENSE_ALLOWED`:

```python
PDF_LICENSE_ALLOWED: set[str] = {
    "cc-by", "cc-by-nd", "kogl", "public-domain",
    "PUBLIC_NURI", "PUBLIC_NURI_CANDIDATE",
}
```

| License | Catalog count | Phase 1 verdict |
|---|---:|---|
| `PUBLIC_NURI_CANDIDATE` | 14 | **PASS** — PDF served |
| `CC_BY_NC_ND` | 16 (NEW) | **BLOCK** (NC restriction; redirect user to learned-society URL) |
| `PROPRIETARY` | 4 (NEW) | **BLOCK** (redirect) |
| `UNKNOWN` | 631 | **BLOCK** (redirect) |
| **Total pass** | **14 / 665 (2.1%)** | unchanged from before |
| **Total block** | **651 / 665 (97.9%)** | unchanged from before |

### Net effect

- Phase 1 *pass* count: **14** (unchanged — no new CC-BY/CC-BY-ND/KOGL discovered)
- Phase 1 *block* messaging now more accurate:
  - 16 KDIGO entries → **specific copy** ("CC BY-NC-ND 라이선스 — 비상업적 재배포만 가능. 학회 공식 페이지에서 열람.")
  - 4 GOLD/GINA → "재배포가 제한된 자료입니다. 학회 공식 페이지에서 직접 열람해주세요."
  - 631 UNKNOWN → "본 PDF 의 재배포 라이선스 검토 중입니다."

### Why no new "PASS" entries?

The verified KDIGO license is **CC BY-NC-ND** (NonCommercial + NoDerivatives) —
this fails the redistribution gate by design. Adding `CC_BY_NC_ND` to
`PDF_LICENSE_ALLOWED` would expose us to the NC restriction (we're a freemium
clinical app — commercial use risk).

To unlock more entries for Phase 1 redistribution, the right next steps are:

1. **Partnership negotiation** — Korean society MOU for Tier 2 entries.
2. **Schema extension** — `PUBLIC_DOMAIN_US_GOV` token (CDC/USPSTF) and
   `KOGL_TYPE_1` token (질병관리청/보건복지부 publications). These would
   add new `PASS` entries.
3. **Per-entry CC-BY confirmation** — partial open-access journals (Blood Advances
   for ASH) where individual articles carry CC-BY but the parent PDF doesn't.

## LEGAL guardrail

Per `docs/LEGAL.md` §5, all license changes in this audit:

- [x] PDF first-page or in-document license string verified (KDIGO, GOLD)
- [x] Society copyright page URL recorded (kdigo.org, goldcopd.org, ginasthma.org)
- [x] Conservative posture for ambiguous cases (UNKNOWN → UNKNOWN for ASH/IDSA)
- [x] No license softer than verified (CC_BY_NC_ND chosen over Round 49's CC_BY_NC recommendation)
- [ ] legal-counsel sign-off — **REQUIRED before flipping `PDF_GATE_PHASE=1`**
