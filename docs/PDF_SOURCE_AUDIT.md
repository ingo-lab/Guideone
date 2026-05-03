# PDF Source Audit — Tier 1 Bodies

_생성일: 2026-05-04 (Round 53)_

## 요약

- Tier 1 총 92개 중 **10개 mismatch** 발견.
  - HIGH confidence: 0 (자동 재추출 권장)
  - MEDIUM confidence: 1 (수동 검토)
  - LOW confidence: 9 (보류)

**원인**: Round 24 picker 가 manifest 안에서 가장 큰 PDF 를 골랐음.
Fact sheet (인포그래픽, 15MB+) 가 실제 진료지침 (1–10MB) 보다 큰 경우
자주 잘못 ingest 됨. Round 53 picker 는 anchor / category / PDF 본문
마커 점수로 결정.

## Top 5 sample fixes (잔여 mismatches 기준)

| id | before (현재) | after (추천) |
|---|---|---|
| `INT_I17` | — — idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf | View supplemental material here — antiviral-treatment-for-mild-to-moderate-covid-19-in-adults-supplementary-material.pdf |

## HIGH confidence — 재추출 권장

(none)

## MEDIUM confidence — 수동 검토 필요

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `INT_I17` | — — `idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf` (s=9) | View supplemental material here — `antiviral-treatment-for-mild-to-moderate-covid-19-in-adults-supplementary-material.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | MEDIUM |

## LOW confidence — 보류

| id | 현재 file (label) | 추천 file (label) | 사유 | conf |
|---|---|---|---|---|
| `INT_E13` | KDIGO 2021 Blood Pressure in CKD Guideline Speaker's Guid… — `KDIGO-2021-BP-Guideline-Speakers-Guide.pdf` (s=11) | KDIGO 2021 Blood Pressure in CKD Guideline — `KDIGO-2021-Blood-Pressure-in-CKD-Guideline.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E16` | 2018 Hepatitis C in CKD Guideline — `KDIGO-2018-Hep-C-GL.pdf` (s=13) | Hepatitis C in Chronic Kidney Disease: An Overview of the… — `CGH-Hep-C-in-CKD-FINAL.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `INT_E20` | KDIGO 2025 Guías Internacionales de Poliquistosis Renal A… — `KDIGO-2025-ADPKD-Guideline-Spanish.pdf` (s=11) | KDIGO 2025 ADPKD Guideline — `KDIGO-2025-ADPKD-Guideline.pdf` (s=13) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_CC01` | PDF — `acc-2019-00514.pdf` (s=10) | PDF — `s13054-014-0734-3.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GER01` | — — `agmr_v24n4_full.pdf` (s=4) | — — `agmr_v27n1_full.pdf` (s=5) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |
| `KR_GI11` | kjhugr-2020-0045-suppl5.pdf — `kjhugr-2020-0045-suppl5.pdf` (s=10) | — — `gnl-10-556.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_GI18` | 영문 내려받기 — `jgc-23-3.pdf` (s=11) | 국문 내려받기 — `guideline_2024_kor.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_NM01` | 방사능 무섭니? — `book_20131008.pdf` (s=10) | F-18 FDG PET/CT 절차 지침 — `KSNM_F-18_FDG_PET-CT__2013-12-02.pdf` (s=11) | 추천은 진료지침 마커 포함, 추천은 official_url 직접, 추천 category=pdf | LOW |
| `KR_PED01` | — — `ckd_v26n2_full.pdf` (s=5) | — — `ckd_v28n2_full.pdf` (s=5) | 추천은 진료지침 마커 포함, 추천 category=pdf | LOW |

---

## 재추출 방법

```bash
# 단일
python3 scripts/extract-body-from-pdf.py --id C01 --force
# audit 가 권장한 HIGH 모두
python3 scripts/audit-pdf-source.py --apply
```

