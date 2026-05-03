# PDF Source Audit — Tier 1 Bodies

_생성일: 2026-05-03 (Round 53 audit · Round 49e HIGH 자동 적용 · Round 49f MEDIUM 수동 검토)_

## 누적 요약

| 라운드 | HIGH 적용 | MEDIUM 적용 | LOW 적용 | 결정 (keep/both-wrong/flag) |
|---|---|---|---|---|
| R49e | 11 | — | — | — |
| R49f | — | 6 | 1 (INT_R04, LOW→HIGH로 재분류) | 1 keep · 5 both-wrong · 3 flag-needs-review |
| **합계** | **11** | **6** | **1** | **9 결정 기록** |

- Tier 1 총 100개 중 **남은 mismatch: 18개** (MEDIUM 5 / LOW 13).
- 이번 라운드(R49f)에 처리한 entry: **16개** (11 MEDIUM + 5 LOW spot-check).
  - 7개 swap-canonical (재추출 완료)
  - 1개 keep-current (INT_I17)
  - 5개 both-wrong (legal-counsel + content-curator 재수집 필요)
  - 3개 flag-needs-review (다음 라운드)

**원인**: Round 24 picker 가 manifest 안에서 가장 큰 PDF 를 골랐음. Fact sheet
(인포그래픽, 15MB+) 가 실제 진료지침 (1–10MB) 보다 큰 경우 자주 잘못 ingest 됨.
Round 53 picker 는 anchor / category / PDF 본문 마커 점수로 결정.

## R49f MEDIUM/LOW 결정 (16건)

각 body 에 `_audit_decision` + `_audit_reason` + `_re_ingested_at: 2026-05-03-medium-pass` 기록.

### Swap (7) — 재추출 완료, 본문 갱신됨

| id | decision | before (이전) | after (적용됨) | sections | timestamp |
|---|---|---|---|---|---|
| `C02` | swap-canonical | PDF 4판 2018 — `_e807d5ae50dcd2297352897a3ec61cf11.pdf` | 이상지질혈증 진료지침 5판 2022 — `_fb65446f1e7f4ee9408ffc7f81d8d1541.pdf` | 102 | 2026-05-03 |
| `C074` | swap-canonical-thin | Infographic — `breast-cancer-screening-final-rec-infographic.pdf` | USPSTF 2024 Final Rec Statement bulletin — `breast-cancer-screening-final-rec-bulletin.pdf` | 1 | 2026-05-03 |
| `I04` | swap-canonical | STI 2016 요약본 (주제 불일치) — `KOREAN_STI_GUIDELINES_2016_SUMMARY.pdf` | 요로 감염 항생제사용지침 2018 — `antibiotic-use-2018.pdf` | 24 | 2026-05-03 |
| `INT_C62` | swap-canonical | SCCM CON19 컨퍼런스 프로그램 — `CON19-Onsite-Program.pdf` | PADIS Korean Translation 2018 — `PADIS-Guidelines-Korean.pdf` | 62 | 2026-05-03 |
| `INT_H07` | swap-canonical | ASH SCD 인포그래픽 — `ash-understanding-scd-infographic_2019.pdf` | ASH 2020 SCD Pain Educational Slide Set — `ash-teaching-slide-setscdpainpdffinal71923-1.pdf` | 10 | 2026-05-03 |
| `INT_I06` | swap-canonical | IDSA 2025 cUTI Q1 supplementary material — `clinical-question-1-supplementary-material.pdf` | IDSA 2025 cUTI Q1 본문 — `clinical-question-1.pdf` | 7 | 2026-05-03 |
| `INT_R04` | swap-canonical | GOLD 2026 보고서 (버전 불일치) — `GOLD-REPORT-2026-v1.3-8Dec2025_WMV2.pdf` | GOLD 2025 보고서 — `GOLD-2025-Report-v1.0-15Nov2024_WMV.pdf` | 92 | 2026-05-03 |

> ⚠️ `C074` (`swap-canonical-thin`) — 추천 본문은 USPSTF 보도자료 2 페이지뿐. 정식 권고 statement PDF가 manifest 부재. content-curator 후속 보강 필요.

### Keep current (1) — audit false positive

| id | decision | _source_pdf 유지 | 사유 |
|---|---|---|---|
| `INT_I17` | keep-current | `idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf` (Version 11.0.0) | 양쪽 다 IDSA COVID-19 부속자료. 현재가 누적 마스터 (v11.0.0 tables-and-figures), 추천은 단일 질문 supplementary. 누적 마스터 유지가 안전. 정식 narrative guideline은 manifest 부재 — content-curator 후속 검토 |

### Both wrong (5) — legal-counsel + content-curator 재수집 필요

| id | decision | 현재 (유지) | 추천 (반려) | 사유 |
|---|---|---|---|---|
| `I08` | both-wrong | `acc-2019-00514.pdf` (Korea sepsis epi 2019 논문) | `cc7121.pdf` (Phenylephrine 2008 trial) | 양쪽 모두 패혈증 개별 연구논문. Korean Sepsis Alliance 2024 본문 부재 |
| `INT_C63` | both-wrong | `CON19-Onsite-Program.pdf` (컨퍼런스 프로그램) | `PADIS-VisualAbstract.pdf` (1쪽 인포그래픽) | manifest에 SCCM PADIS 2025 부분 업데이트 본문 자체가 없음 |
| `INT_C61` | both-wrong | `CON19-Onsite-Program.pdf` | `CON20-Onsite-Program.pdf` (다음 해 프로그램) | 양쪽 다 SCCM 컨퍼런스 프로그램. SCCM 2026 소아 패혈증 가이드라인 본문 부재 |
| `INT_R02` | both-wrong | `AnnualReport-Final-22.pdf` (ATS 연차보고서) | `ipf-pt3-nondrug-treatments.pdf` (환자교육 fact sheet) | ATS/ERS 2022 IPF Clinical Practice Guideline 본문 부재 |
| `INT_W05` | both-wrong | `meningitis.pdf` (AWaRe 책 한 챕터 차이 요약) | `infections-in-children.pdf` (다른 챕터) | WHO AWaRe 항생제 핸드북 본문 부재. manifest에는 챕터 차이 요약문만 |
| `KR_RH02` | both-wrong | `MedlinePlusSummer_web.pdf` (NIH MedlinePlus 매거진 — 완전 무관) | `kjm-96-3-225-suppl2.pdf` (1쪽 supplementary table) | 대한류마티스학회 RA 치료지침 본문 부재 |

### Flag needs review (3) — 다음 라운드

| id | decision | 사유 |
|---|---|---|
| `KR_GER01` | flag-needs-review | 양쪽 다 AGMR 학술지 issue 통권 PDF (v24n4 vs v27n1). 근감소증 CPG는 issue 내부 한 article. page-level 추출 또는 단일 article PDF 확보 필요. 우선 현재 유지 |
| `KR_PED01` | flag-needs-review | 양쪽 다 CKD 학술지 issue PDF. 소아 UTI 2차 개정 CPG는 단일 article. 같은 사유로 다음 라운드 |

(KR_RH02는 현재가 완전 무관해서 both-wrong로 분류, 위 표 참고.)

## 보류 (legal-counsel / content-curator 후속)

다음 6개 entry 는 manifest 에 진료지침 본문이 부재합니다. 학회 사이트 재크롤 또는 직접 수집 필요:

1. **`I08` — 패혈증 가이드라인 (Korean Sepsis Alliance) 2024**
2. **`INT_C61` — SCCM 2026 소아 패혈증**
3. **`INT_C63` — SCCM PADIS 2025 부분 업데이트**
4. **`INT_R02` — 2022 ATS/ERS 특발성 폐섬유화증**
5. **`INT_W05` — WHO AWaRe 항생제 핸드북 (전체 본문)**
6. **`KR_RH02` — 대한류마티스학회 류마티스관절염 치료지침**

`C074` (USPSTF 유방암 권고) 의 정식 권고 statement PDF 도 보강 필요 (현재는 보도자료 2쪽 swap).

## 잔여 mismatches (audit 자동 감지 — 18개)

다음 라운드를 위해 audit 가 여전히 추천하는 swap 후보. R49f 결정과 충돌하는 entry 는 `_audit_decision` 으로 lock 됨 (재실행 시 metadata는 지켜짐 — 다만 `_source_pdf` 는 그대로 유지).

| id | 현재 file | 추천 file | conf |
|---|---|---|---|
| `INT_C61` | CON19-Onsite-Program.pdf | CON20-Onsite-Program.pdf | LOW |
| `INT_C63` | CON19-Onsite-Program.pdf | PADIS-VisualAbstract.pdf | MEDIUM |
| `INT_E13` | KDIGO-2021-BP-Guideline-Speakers-Guide.pdf | KDIGO-2021-Blood-Pressure-in-CKD-Guideline.pdf | LOW |
| `INT_E16` | KDIGO-2018-Hep-C-GL.pdf | CGH-Hep-C-in-CKD-FINAL.pdf | LOW |
| `INT_E17` | KDIGO-2017-Living-Kidney-Donors-Guideline.pdf | KDGO-CJASN-LD-GL-review-in-press.pdf | LOW |
| `INT_E20` | KDIGO-2025-ADPKD-Guideline-Spanish.pdf | KDIGO-2025-ADPKD-Guideline.pdf | LOW |
| `INT_I17` | idsa-covid-19-gl-tx-and-mgmt---tables-and-figures.pdf | antiviral-treatment-...-supplementary-material.pdf | MEDIUM |
| `INT_R02` | AnnualReport-Final-22.pdf | ipf-pt3-nondrug-treatments.pdf | MEDIUM |
| `INT_W05` | meningitis.pdf | infections-in-children.pdf | MEDIUM |
| `KR_CC01` | acc-2019-00514.pdf | s13054-014-0734-3.pdf | LOW |
| `KR_GER01` | agmr_v24n4_full.pdf | agmr_v27n1_full.pdf | LOW |
| `KR_GI08` | 203214s024_208246s010lbl.pdf | s13075-020-2142-1.pdf | LOW |
| `KR_GI11` | kjhugr-2020-0045-suppl5.pdf | gnl-10-556.pdf | LOW |
| `KR_GI18` | jgc-23-3.pdf | guideline_2024_kor.pdf | LOW |
| `KR_NM01` | book_20131008.pdf | KSNM_F-18_FDG_PET-CT__2013-12-02.pdf | LOW |
| `KR_PED01` | ckd_v26n2_full.pdf | ckd_v28n2_full.pdf | LOW |
| `KR_RH02` | MedlinePlusSummer_web.pdf | kjm-96-3-225-suppl2.pdf | LOW |
| `I08` | acc-2019-00514.pdf | cc7121.pdf | MEDIUM |

(2개 PDF read 에러 — `INT_E12`, `INT_R05` — pypdf 가 root object 못 찾거나 암호화. 원본 파일 손상 의심, 재다운로드 필요.)

## 검증 (3개 sample swap)

```
$ python3 scripts/verify-pdf-url-resolution.py --id C02 --id I04 --id INT_C62
id             source                   filename
------------------------------------------------------------------------------------------
C02            body._source_pdf         _fb65446f1e7f4ee9408ffc7f81d8d1541.pdf
I04            body._source_pdf         antibiotic-use-2018.pdf
INT_C62        body._source_pdf         PADIS-Guidelines-Korean.pdf
```

backend `/api/v1/guidelines/<id>/pdf-url` 의 R49e 우선순위 로직 (body._source_pdf > manifest fallback) 그대로 — 새 PDF 가 응답됩니다.

전체 swap entry 검증:
```
python3 scripts/verify-pdf-url-resolution.py --all-swapped
```

---

## 재추출 / 재실행 방법

```bash
# 단일 entry HIGH/MEDIUM 무관 강제 재추출
python3 scripts/audit-pdf-source.py --apply-id <ID>

# audit 가 권장한 HIGH 모두 자동 적용
python3 scripts/audit-pdf-source.py --apply

# R49f 결정 metadata 만 다시 찍기 (idempotent)
python3 scripts/mark-audit-decisions.py

# 재 클린 (paragraph 정리)
python3 scripts/clean-bodies.py --id <ID> --force

# 후보 inspector (PDF 첫 페이지 peek)
python3 scripts/inspect-pdf-candidates.py --id <ID>
```
