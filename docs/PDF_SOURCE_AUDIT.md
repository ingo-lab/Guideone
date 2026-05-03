# PDF Source Audit — Tier 1 Bodies

_생성일: 2026-05-03 (Round 53)_

## 요약

- Tier 1 총 100개 중 **25개 mismatch** 발견.
  - HIGH confidence: 0 (자동 재추출 권장)
  - MEDIUM confidence: 11 (수동 검토)
  - LOW confidence: 14 (보류)
- 이번 라운드에 재추출된 entry: **11개**

**원인**: Round 24 picker 가 manifest 안에서 가장 큰 PDF 를 골랐음.
Fact sheet (인포그래픽, 15MB+) 가 실제 진료지침 (1–10MB) 보다 큰 경우
자주 잘못 ingest 됨. Round 53 picker 는 anchor / category / PDF 본문
마커 점수로 결정.

## 이번 라운드 재추출 (Top 5 sample fixes)

| id | before (이전) | after (적용됨) |
|---|---|---|
| `C01` | — — `(prior round)` | 한국 고혈압 진료지침 — `drive_e27ec2a83b.pdf` |
| `C05` | — — `(prior round)` | 심부전 진료지침 — `_48a0e6e928eeac0985de3bb89c43ba5b1.pdf` |
| `INT_E10` | — — `(prior round)` | 급성신손상 — KDIGO 2012 AKI — `KDIGO-2012-AKI-Guideline-English.pdf` |
| `INT_E11` | — — `(prior round)` | 사구체질환 — KDIGO 2021 Glomerular Diseases — `KDIGO-2021-Glomerular-Diseases-Guideline_English_2024-Chapter-Updates.pdf` |
| `INT_E15` | — — `(prior round)` | 이상지질혈증 — KDIGO 2013 Lipids in CKD — `KDIGO-2013-Lipids-Guideline.pdf` |

## Top 5 sample fixes (잔여 mismatches 기준)

| id | before (현재) | after (추천) |
|---|---|---|
| `C02` | PDF — _e807d5ae50dcd2297352897a3ec61cf11.pdf | PDF — _fb65446f1e7f4ee9408ffc7f81d8d1541.pdf |
| `C074` | Infographic — breast-cancer-screening-final-rec-infographic.pdf | Task Force Issues Final Recommendation Statement on Scree… — breast-cancer-screening-final-rec-bulletin.pdf |
| `I04` | 요약본 — KOREAN_STI_GUIDELINES_2016_SUMMARY.pdf | 요로 감염 항생제사용지침2018 — antibiotic-use-2018.pdf |
| `I08` | PDF — acc-2019-00514.pdf | PDF — cc7121.pdf |
| `INT_C62` | On-Site Program — CON19-Onsite-Program.pdf | Korean Translation - PADIS Guideline — PADIS-Guidelines-Korean.pdf |

## HIGH confidence — 재추출 권장

(none)

## MEDIUM confidence — 수동 검토 필요

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `C02` | PDF — `_e807d5ae50dcd2297352897a3ec61cf11.pdf` (s=6) | PDF — `_fb65446f1e7f4ee9408ffc7f81d8d1541.pdf` (s=8) | 추천은 진료지침 마커 포함, 추천 category=pdf | MEDIUM |
| `C074` | Infographic — `breast-cancer-screening-final-rec-infographic.pdf` (s=4) | Task Force Issues Final Recommendation Statement on Scree… — `breast-cancer-screening-final-rec-bulletin.pdf` (s=8) | 현재 anchor 가 fact sheet, 추천은 진료지침 마커 포함, 추천 category=pdf | MEDIUM |
| `I04` | 요약본 — `KOREAN_STI_GUIDELINES_2016_SUMMARY.pdf` (s=9) | 요로 감염 항생제사용지침2018 — `antibiotic-use-2018.pdf` (s=12) | 현재 anchor 가 fact sheet, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `I08` | PDF — `acc-2019-00514.pdf` (s=10) | PDF — `cc7121.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_C62` | On-Site Program — `CON19-Onsite-Program.pdf` (s=7) | Korean Translation - PADIS Guideline — `PADIS-Guidelines-Korean.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_C63` | On-Site Program — `CON19-Onsite-Program.pdf` (s=5) | — — `PADIS-VisualAbstract.pdf` (s=8) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_H07` | Understanding SCD — `ash-understanding-scd-infographic_2019.pdf` (s=8) | PDF — `ash-teaching-slide-setscdpainpdffinal71923-1.pdf` (s=11) | 현재 anchor 가 fact sheet, 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_I06` | View supplemental material here — `clinical-question-1-supplementary-material.pdf` (s=11) | View full reference list here — `clinical-question-1.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_I17` | — — `idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf` (s=9) | View supplemental material here — `antiviral-treatment-for-mild-to-moderate-covid-19-in-adults-supplementary-material.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_R02` | Annual Report ﻿2022 — `AnnualReport-Final-22.pdf` (s=7) | Idiopathic Pulmonary Fibrosis. Part 3 Nondrug Treatments — `ipf-pt3-nondrug-treatments.pdf` (s=9) | 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_W05` | Meningitis — `meningitis.pdf` (s=10) | Infections in children — `infections-in-children.pdf` (s=13) | 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |

## LOW confidence — 보류

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `INT_C61` | On-Site Program — `CON19-Onsite-Program.pdf` (s=5) | On-Site Program — `CON20-Onsite-Program.pdf` (s=5) | 추천 category=pdf | LOW |
| `INT_E13` | KDIGO 2021 Blood Pressure in CKD Guideline Speaker's Guid… — `KDIGO-2021-BP-Guideline-Speakers-Guide.pdf` (s=11) | KDIGO 2021 Blood Pressure in CKD Guideline — `KDIGO-2021-Blood-Pressure-in-CKD-Guideline.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E16` | 2018 Hepatitis C in CKD Guideline — `KDIGO-2018-Hep-C-GL.pdf` (s=13) | Hepatitis C in Chronic Kidney Disease: An Overview of the… — `CGH-Hep-C-in-CKD-FINAL.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E17` | KDIGO 2017 Living Kidney Donors Guideline — `KDIGO-2017-Living-Kidney-Donors-Guideline.pdf` (s=13) | Application of the KDIGO 2017 Living Donor Guideline to C… — `KDGO-CJASN-LD-GL-review-in-press.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E20` | KDIGO 2025 Guías Internacionales de Poliquistosis Renal A… — `KDIGO-2025-ADPKD-Guideline-Spanish.pdf` (s=11) | KDIGO 2025 ADPKD Guideline — `KDIGO-2025-ADPKD-Guideline.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_R04` | — — `GOLD-REPORT-2026-v1.3-8Dec2025_WMV2.pdf` (s=12) | Download 2025 GOLD Report — `GOLD-2025-Report-v1.0-15Nov2024_WMV.pdf` (s=12) | 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_CC01` | PDF — `acc-2019-00514.pdf` (s=10) | PDF — `s13054-014-0734-3.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GER01` | — — `agmr_v24n4_full.pdf` (s=4) | — — `agmr_v27n1_full.pdf` (s=5) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `KR_GI08` | (URL only) — `203214s024_208246s010lbl.pdf` (s=10) | PDF — `s13075-020-2142-1.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI11` | kjhugr-2020-0045-suppl5.pdf — `kjhugr-2020-0045-suppl5.pdf` (s=10) | — — `gnl-10-556.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI18` | 영문 내려받기 — `jgc-23-3.pdf` (s=11) | 국문 내려받기 — `guideline_2024_kor.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_NM01` | 방사능 무섭니? — `book_20131008.pdf` (s=10) | F-18 FDG PET/CT 절차 지침 — `KSNM_F-18_FDG_PET-CT__2013-12-02.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_PED01` | — — `ckd_v26n2_full.pdf` (s=5) | — — `ckd_v28n2_full.pdf` (s=5) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `KR_RH02` | (URL only) — `MedlinePlusSummer_web.pdf` (s=5) | kjm-96-3-225-suppl2.pdf — `kjm-96-3-225-suppl2.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |

---

## 재추출 방법

```bash
# 단일
python3 scripts/extract-body-from-pdf.py --id C01 --force
# audit 가 권장한 HIGH 모두
python3 scripts/audit-pdf-source.py --apply
```

