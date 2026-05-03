# License Audit Report — Round 49

> Auto-generated 2026-05-03 by `scripts/audit-licenses.py`. Audit only — does NOT flip licenses without legal-counsel sign-off.

## Summary

- Tier 1 entries audited: **30** (top 30 of 100 total)
- Confidence: HIGH=13, MEDIUM=0, LOW=17

### Recommended transitions (current → recommended)

| transition | count |
|---|---:|
| UNKNOWN → PUBLIC_DOMAIN_US_GOV | 12 |
| UNKNOWN → PROPRIETARY | 1 |

## Per-entry recommendation

| id | region | society | current | recommended | confidence | rationale |
|---|---|---|---|---|---|---|
| `C01` | kr | 대한고혈압학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C02` | kr | 한국지질·동맥경화학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C037` | kr | 대한영상의학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C041` | kr | 대한핵의학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C046` | kr | 대한신경외과학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C047` | kr | 대한신경외과학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C05` | kr | 대한심부전학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C050` | kr | 대한마취통증의학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C055` | kr | 대한비뇨의학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C057` | kr | 대한신장학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C06` | kr | 대한부정맥학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C061` | kr | 대한천식알레르기학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `C071` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C072` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C073` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C074` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C075` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C076` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C077` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C078` | us | 미국 예방서비스 태스크포스 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | USPSTF is a federal advisory body — recommendations are US gov works (public dom |
| `C086` | us | 미국 예방접종자문위원회 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | US CDC publications are US federal government works (17 USC §105) — public domai |
| `C087` | us | 미국 예방접종자문위원회 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | US CDC publications are US federal government works (17 USC §105) — public domai |
| `C088` | us | 미국 질병통제예방센터 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | US CDC publications are US federal government works (17 USC §105) — public domai |
| `C092` | us | 미국 질병통제예방센터 | `UNKNOWN` | `PUBLIC_DOMAIN_US_GOV` | HIGH | US CDC publications are US federal government works (17 USC §105) — public domai |
| `E01` | kr | 대한당뇨병학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `I02` | kr | 대한결핵및호흡기학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `I03` | kr | 대한결핵및호흡기학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `I04` | kr | 대한요로생식기감염학회 | `UNKNOWN` | `UNKNOWN` | LOW | Korean medical society — license depends on individual society policy; needs par |
| `I08` | kr | Korean Sepsis Alliance | `UNKNOWN` | `UNKNOWN` | LOW | no rule matched — keep UNKNOWN per conservative policy |
| `INT_ACC01` | us | ACC / AHA | `UNKNOWN` | `PROPRIETARY` | HIGH | ACC/AHA guidelines copyrighted; published via JACC/Circulation — reuse requires  |

## Confidence rubric

- **HIGH** — society publicly declares license on official site (e.g. WHO IGO open access policy, KDIGO CC BY-NC, ACC/AHA proprietary by JACC publication).
- **MEDIUM** — society type strongly suggests license (e.g. Korean government publications → KOGL candidate; commercial journal → PROPRIETARY) but per-document verification needed.
- **LOW** — only Korean society name match; needs partnership-coordinator outreach.

## Apply policy

1. **HIGH-confidence updates** are safe to apply mechanically (run with `--apply`).
2. **MEDIUM-confidence** updates require legal-counsel sign-off (per LEGAL.md §5).
3. **LOW-confidence / UNKNOWN** stay UNKNOWN — do NOT auto-flip.

Any `PUBLIC_DOMAIN_US_GOV` / `KOGL_TYPE_1_CANDIDATE` token is NEW — schema in `mobile/src/types/license.ts` will need to be extended before applying. Until then, leave as recommended-only.

## Next steps

1. **legal-counsel review** of HIGH-confidence ESC/ACC/AHA/IDSA/ASH/ATS/ADA/JAMA → PROPRIETARY transitions. Once signed off, run `audit-licenses.py --apply`.
2. **partnership-coordinator outreach** to Korean societies in LOW group (대한*학회) for Tier 2 license negotiation.
3. **Schema extension** for `PUBLIC_DOMAIN_US_GOV` and `KOGL_TYPE_1_CANDIDATE` tokens.
4. **Phase 1 strict mode** can flip ON only after all Tier 1 entries have a non-UNKNOWN license.

