# PDF Source Audit — Tier 1 Bodies

_생성일: 2026-05-03 (Round 53)_

## 요약

- Tier 1 총 100개 중 **49개 mismatch** 발견.
  - HIGH confidence: 12 (자동 재추출 권장)
  - MEDIUM confidence: 3 (수동 검토)
  - LOW confidence: 34 (보류)

**원인**: Round 24 picker 가 manifest 안에서 가장 큰 PDF 를 골랐음.
Fact sheet (인포그래픽, 15MB+) 가 실제 진료지침 (1–10MB) 보다 큰 경우
자주 잘못 ingest 됨. Round 53 picker 는 anchor / category / PDF 본문
마커 점수로 결정.

## Top 5 sample fixes

| id | before (현재) | after (추천) |
|---|---|---|
| `C01` | [대한고혈압학회] 2024 FACTSHEET — drive_ff37fc3a91.pdf | (URL only) — drive_e27ec2a83b.pdf |
| `C05` | Korean Heart Failure Fact Sheet 2025 국문판 & 영문판 발간 및 배포 — _210a4af27e661b5d0f375d4387494fbf1.pdf | (대한심부전학회) 2022 심부전 진료지침 전면 개정판_수정본.pdf — _48a0e6e928eeac0985de3bb89c43ba5b1.pdf |
| `INT_C62` | On-Site Program — CON19-Onsite-Program.pdf | Spanish Translation - PADIS Guideline — Guia-PADIS-Resumen.pdf |
| `INT_E10` | KDIGO 2026 Anemia in CKD Guideline — KDIGO-2026-Anemia-in-CKD-Guideline.pdf | 2012 AKI Guideline Supplementary Tables — KDIGO-AKI-Suppl-Online-Tables_March2012.pdf |
| `INT_E15` | KDIGO 2026 Anemia in CKD Guideline — KDIGO-2026-Anemia-in-CKD-Guideline.pdf | Commentary on the KDIGO Clinical Practice Guideline for L… — KHA-CARI-commentary-on-KDIGO-Lipid-GL.pdf |

## HIGH confidence — 재추출 권장

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `C01` | [대한고혈압학회] 2024 FACTSHEET — `drive_ff37fc3a91.pdf` (s=-3) | (URL only) — `drive_e27ec2a83b.pdf` (s=8) | 현재 anchor 가 fact sheet, 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접 | HIGH |
| `C05` | Korean Heart Failure Fact Sheet 2025 국문판 & 영문판 발간 및 배포 — `_210a4af27e661b5d0f375d4387494fbf1.pdf` (s=1) | (대한심부전학회) 2022 심부전 진료지침 전면 개정판_수정본.pdf — `_48a0e6e928eeac0985de3bb89c43ba5b1.pdf` (s=11) | 현재 anchor 가 fact sheet, 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_C62` | On-Site Program — `CON19-Onsite-Program.pdf` (s=5) | Spanish Translation - PADIS Guideline — `Guia-PADIS-Resumen.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_E10` | KDIGO 2026 Anemia in CKD Guideline — `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (s=6) | 2012 AKI Guideline Supplementary Tables — `KDIGO-AKI-Suppl-Online-Tables_March2012.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_E15` | KDIGO 2026 Anemia in CKD Guideline — `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (s=6) | Commentary on the KDIGO Clinical Practice Guideline for L… — `KHA-CARI-commentary-on-KDIGO-Lipid-GL.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_E18` | KDIGO 2026 Anemia in CKD Guideline — `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (s=6) | KDIGO 2020 Transplant Candidate Guideline Supplemental Ap… — `KDIGO-Txp-Candidate-Appendix-B-FINAL.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_E19` | KDIGO 2026 Anemia in CKD Guideline — `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (s=6) | KDIGO règles de pratique clinique pour le soin des receve… — `KDIGO-2009-Transplant-Recipient-Guideline_French.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_H02` | PDF&nbsp; — `ash-teaching-slidesvte-lapreventionenglishpdffinal71923.pdf` (s=6) | — — `2018ash_clinical_practice_guidelinesvte_prophylaxissnapshot.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_H03` | PDF&nbsp; — `ash-teaching-slidesvte-lapreventionenglishpdffinal71923.pdf` (s=6) | — — `2019ash_clinical_practice_guidelines_vte_snapshot_surgical.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_H04` | PDF&nbsp; — `ash-teaching-slidesvte-lapreventionenglishpdffinal71923.pdf` (s=6) | Blood clots when you are pregnant or breastfeeding — `2023_ash-cpg-pregnancy-brochure-0626.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_H05` | PDF&nbsp; — `ash-teaching-slidesvte-lapreventionenglishpdffinal71923.pdf` (s=6) | — — `2018ash_clinical_practice_guidelinesvte_pregnancysnapshot.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |
| `INT_H07` | Understanding SCD — `ash-understanding-scd-infographic_2019.pdf` (s=6) | Download PDF - not for distribution — `watermark-sickle-cell-chronic.pdf` (s=11) | 현재 anchor 가 fact sheet, 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | HIGH |

## MEDIUM confidence — 수동 검토 필요

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `INT_C63` | On-Site Program — `CON19-Onsite-Program.pdf` (s=5) | — — `PADIS-VisualAbstract.pdf` (s=8) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_E11` | 2021 Glomerular Diseases Guideline Executive Summary — `KDIGO-2021-GD-Guideline-Executive-Summary.pdf` (s=8) | Key Takeaways for Clinicians - Minimal Change Disease — `KDIGO-GD-Guideline-Key-Takeaways-for-Clinicians-Minimal-Change-Disease.pdf` (s=11) | 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |
| `INT_W05` | Meningitis — `meningitis.pdf` (s=8) | Sexually transmitted infections — `sexually-transmitted-infections.pdf` (s=11) | 현재 PDF 본문에 FACT SHEET 마커, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |

## LOW confidence — 보류

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `C02` | PDF — `_e807d5ae50dcd2297352897a3ec61cf11.pdf` (s=6) | PDF — `_fb65446f1e7f4ee9408ffc7f81d8d1541.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `C06` | Download — `01_2024_Korean_Arrhythmia_Society_General_Guidelines.pdf` (s=11) | Download — `kjm-2018-93-2-133.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `C074` | Infographic — `breast-cancer-screening-final-rec-infographic.pdf` (s=4) | Task Force Issues Final Recommendation Statement on Scree… — `breast-cancer-screening-final-rec-bulletin.pdf` (s=6) | 현재 anchor 가 fact sheet, 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `C077` | Estatinas para la prevencion de la enfermedad cardiovascular — `hoja-para-el-paciente-de-jama-220823.pdf` (s=5) | (URL only) — `007-508.pdf` (s=5) | 추천 category=pdf | LOW |
| `C086` | Print the schedule, black &amp; white — `adult-combined-schedule-bw.pdf` (s=6) | Print the schedule, color — `adult-combined-schedule.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `C087` | Print the schedule, black &amp; white — `0-18yrs-combined-schedule-bw.pdf` (s=6) | Print the schedule, color — `0-18yrs-child-combined-schedule.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `C092` | MMWR Article PDF [1 MB] — `rr7103a1-H.pdf` (s=6) | (URL only) — `M-19-15.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `I02` | PDF 다운로드 — `glossary_pdf_2024.pdf` (s=5) | 안내 — `glossary_info_2018.pdf` (s=5) | 추천 category=pdf | LOW |
| `I03` | PDF 다운로드 — `glossary_pdf_2024.pdf` (s=5) | 안내 — `glossary_info_2018.pdf` (s=5) | 추천 category=pdf | LOW |
| `I04` | 요약본 — `KOREAN_STI_GUIDELINES_2016_SUMMARY.pdf` (s=9) | 성매개감염진료지침2023 — `KOREAN_STI_GUIDELINES_2023.pdf` (s=11) | 현재 anchor 가 fact sheet, 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `I08` | PDF — `acc-2019-00514.pdf` (s=10) | PDF — `cc13755.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_C61` | On-Site Program — `CON19-Onsite-Program.pdf` (s=5) | Scoring Rubric for Abstracts and Case Reports — `SCCM-Scoring-Rubric-for-Abstracts-and-Case-Reports.pdf` (s=5) | 추천 category=pdf | LOW |
| `INT_E13` | KDIGO 2021 Blood Pressure in CKD Guideline Speaker's Guid… — `KDIGO-2021-BP-Guideline-Speakers-Guide.pdf` (s=11) | KDIGO 2021 Blood Pressure in CKD Guideline Point-Counterp… — `KDIGO-BP-Guideline-Point-Counterpoint.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E16` | 2018 Hepatitis C in CKD Guideline — `KDIGO-2018-Hep-C-GL.pdf` (s=11) | 2018 Hepatitis C in CKD Guideline Appendix B — `Appendix-B.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E17` | KDIGO 2017 Living Kidney Donors Guideline — `KDIGO-2017-Living-Kidney-Donors-Guideline.pdf` (s=11) | KDIGO-Leitlinien zur Nierenlebendspende — `KDIGO-Living-Donor-GL-German.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E20` | KDIGO 2025 Guías Internacionales de Poliquistosis Renal A… — `KDIGO-2025-ADPKD-Guideline-Spanish.pdf` (s=11) | Настанови KDIGO 2025 щодо оцінки, ведення та лікування ау… — `KDIGO-2025-ADPKD-Guideline_Ukrainian.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_I06` | View supplemental material here — `clinical-question-1-supplementary-material.pdf` (s=11) | View full manuscript here — `patient-perspectives.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_I15` | — — `histo-figures_-final-1.pdf` (s=11) | Figure 1 — `figure-1.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_I17` | — — `idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf` (s=11) | View supplemental material here] — `pemivibart-supplement-2024.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_I28` | — — `iai-2024-all-tables-and-figures-v1.0.pdf` (s=11) | Figure 1 — `figure-1.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_KDIGO02` | KDIGO 2026 Anemia in CKD Guideline — `KDIGO-2026-Anemia-in-CKD-Guideline.pdf` (s=6) | KDIGO 2026 Anemia in CKD Guideline Executive Summary — `KDIGO-2026-Anemia-in-CKD-Guideline-Executive-Summary.pdf` (s=6) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `INT_R02` | Annual Report ﻿2022 — `AnnualReport-Final-22.pdf` (s=5) | Idiopathic Pulmonary Fibrosis. Part 2, Medications — `ipf-pt2-medications.pdf` (s=7) | 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_R04` | — — `GOLD-REPORT-2026-v1.3-8Dec2025_WMV2.pdf` (s=10) | 2025 Summary of Changes — `KEY-CHANGES-GOLD-2025-11Nov2024.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_CC01` | PDF — `acc-2019-00514.pdf` (s=10) | PDF — `cc13755.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GER01` | — — `agmr_v24n4_full.pdf` (s=4) | — — `agmr_v27n1_full.pdf` (s=5) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `KR_GI08` | (URL only) — `203214s024_208246s010lbl.pdf` (s=10) | ir-2022-00007-Supplementary-Table-4.pdf — `ir-2022-00007-Supplementary-Table-4.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI11` | kjhugr-2020-0045-suppl5.pdf — `kjhugr-2020-0045-suppl5.pdf` (s=10) | — — `GNL013-05-08.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI12` | kjhugr-2024-0013-Supplementary-Fig-3.pdf — `kjhugr-2024-0013-Supplementary-Fig-3.pdf` (s=10) | kjhugr-2024-0013-Supplementary-Fig-13.pdf — `kjhugr-2024-0013-Supplementary-Fig-13.pdf` (s=10) | 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI13` | kjm-97-2-70-suppl13.pdf — `kjm-97-2-70-suppl13.pdf` (s=10) | kjm-97-2-70-suppl15.pdf — `kjm-97-2-70-suppl15.pdf` (s=10) | 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI18` | 영문 내려받기 — `jgc-23-3.pdf` (s=11) | 국문 내려받기 — `guideline_2024_kor.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_NM01` | 방사능 무섭니? — `book_20131008.pdf` (s=10) | F-18 FDG PET/CT 절차 지침 — `KSNM_F-18_FDG_PET-CT__2013-12-02.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_ON03` | 전문보기 — `3.pdf` (s=11) | 전문보기 — `book1-05.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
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

