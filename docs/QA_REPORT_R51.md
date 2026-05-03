# QA Report — Round 51: Reading Experience & Satisfaction Audit
**Date**: 2026-05-03
**Verifier**: qa-verifier agent
**Build**: feat/rounds-16-23-batch branch
**Backend**: http://localhost:8000/api/v1 (665 entries, 99 ingested-pdf, 565 stub-auto, 1 poc-stub)
**Frontend**: http://localhost:8081 (Expo static export)

---

## Scope

Goal A: 의대생·전공의 관점에서 20+ 가이드라인 항목의 reading experience 를 6개 차원으로 점수화.
Goal B: 사용자 만족도 총평.

---

## 스코어카드 정의

| 차원 | 1 | 5 |
|---|---|---|
| **Readability** | 깨진 글리프·제어문자 불가독 | 완벽 한국어/영어 가독 |
| **TOC 정확도** | 섹션 1–2개, 헤딩 의미없음 | PDF 구조 반영 정확 anchor |
| **권고 추출** | recommendations+quick_ref 없음 | 양쪽 모두 충실 |
| **PDF 뷰** | PDF 없거나 CMap 깨짐 | 깔끔 렌더, 줌·drawer |
| **내부 검색** | 섹션 < 3개로 검색 불가 | 20+ 섹션 풀 검색 |
| **비교 뷰** | N/A | sibling sheet + compare URL |

비교 뷰(Pattern B)는 인프라가 전 항목에 동일 적용되므로 고정 3점.

---

## 20+ 항목 스코어카드

| ID | 제목 | Read | TOC | Rec | PDF | Search | Compare | **Avg** |
|---|---|---|---|---|---|---|---|---|
| **C01** | 한국 고혈압 진료지침 | 3 | 2 | 5 | 3 | 1 | 3 | **2.8** |
| **C02** | 한국인 이상지질혈증 진료지침 | 4 | 4 | 5 | 3 | 5 | 3 | **4.0** |
| **C05** | 심부전 진료지침 | 2 | 4 | 5 | 2 | 5 | 3 | **3.5** |
| **C06** | 심방세동 진료지침 | 5 | 4 | 5 | 4 | 4 | 3 | **4.2** |
| **INT_E10** | KDIGO 2012 AKI | 1 | 4 | 5 | 2 | 5 | 3 | **3.3** |
| **INT_E15** | KDIGO 2013 Lipids in CKD | 2 | 4 | 5 | 2 | 5 | 3 | **3.5** |
| **INT_E18** | KDIGO 2020 Transplant Candidate | 4 | 4 | 5 | 3 | 5 | 3 | **4.0** |
| **INT_E19** | KDIGO 2009 Transplant Recipient | 1 | 4 | 5 | 2 | 5 | 3 | **3.3** |
| **KR_GI08** | KASID 궤양성 대장염 생물학적제제 | 4 | 4 | 5 | 3 | 4 | 3 | **3.8** |
| **KR_GI18** | KASID 크론병 | 4 | 4 | 5 | 3 | 4 | 3 | **3.8** |
| **INT_H02** | ASH VTE 예방 (내과 입원) | 3 | 2 | 4 | 3 | 1 | 3 | **2.7** |
| **INT_I06** | IDSA Complicated UTI 2025 | 4 | 3 | 5 | 4 | 3 | 3 | **3.7** |
| **I04** | 요로감염 항생제 사용지침 | 4 | 4 | 5 | 3 | 5 | 3 | **4.0** |
| **I08** | 패혈증 가이드라인 (Korean Sepsis Alliance) | 4 | 4 | 5 | 4 | 4 | 3 | **4.0** |
| **INT_GOLD01** | GOLD COPD 2025 | 3 | 4 | 5 | 3 | 4 | 3 | **3.7** |
| **INT_KDIGO01** | KDIGO CKD 2024 | 2 | 4 | 5 | 2 | 4 | 3 | **3.3** |
| **KR_NM01** | 종양환자 18F-FDG PET/CT v2.0 | 1 | 1 | 5 | 2 | 1 | 3 | **2.2** |
| **KR_NS02** | 비외상성 자발성 뇌출혈 진료지침 | 4 | 1 | 1 | 4 | 1 | 3 | **2.3** |
| **KR_NS03** | 뇌졸중 진료지침 | 5 | 1 | 1 | 4 | 1 | 3 | **2.5** |
| **KR_ON01** | 종양내과 가이드라인 | 1 | 4 | 2 | 2 | 5 | 3 | **2.8** |
| **KR_RH02** | 관절류마티스학회 | 4 | 3 | 5 | 3 | 3 | 3 | **3.5** |
| **INT_R02** | AASM Sleep Apnea | 2 | 3 | 5 | 2 | 3 | 3 | **3.0** |
| **INT_C40** | ESC 심부전 2023 | stub-auto | — | — | — | — | — | **N/A** |

---

## 집계 통계

| 항목 | 수치 |
|---|---|
| 평가 완료 항목 | 22개 (stub 1개 제외) |
| 전체 평균 (22개) | **3.32 / 5.0** |
| 4.0 이상 (Good) | 6개 (27%) |
| 3.0~3.9 (Acceptable) | 9개 (41%) |
| 3.0 미만 (Poor) | 7개 (32%) |

### Worst 5 (평균 낮은 순)

| 순위 | ID | 평균 | 주요 원인 |
|---|---|---|---|
| 1 | KR_NM01 | 2.2 | 제어문자 181개 (CMap 완전 파괴), 섹션 2개, 핵의학 학회지 레이아웃 |
| 2 | KR_NS02 | 2.3 | 섹션 2개 (실제 진료지침 본문 아닌 학회 비전문서 추출), recommendations 없음 |
| 3 | KR_NS03 | 2.5 | 섹션 2개 동일 문제, 진료지침 본문 아닌 학회 연보 추출 |
| 4 | INT_H02 | 2.7 | 섹션 2개, 환자용 리플렛이 잘못 추출 (임상의용 본문 아님) |
| 5 | C01 | 2.8 | 제어문자 10개, 섹션 4개만 추출 (200페이지 고혈압 지침이 4개 섹션으로 요약됨) |

---

## 차원별 평균

| 차원 | 평균 |
|---|---|
| Readability | 3.2 |
| TOC 정확도 | 3.2 |
| 권고 추출 | 4.4 |
| PDF 뷰 | 2.9 |
| 내부 검색 | 3.5 |
| 비교 뷰 | 3.0 |

가장 강한 차원: **권고 추출 (4.4)** — 99개 ingested-pdf 중 74개(75%)에 quick_ref 있음.
가장 약한 차원: **PDF 뷰 (2.9)** — 26개 파일에서 PUA/제어문자 검출, CMap 손상.

---

## 사용자 만족도 추정 (의대생·전공의 관점)

**요약 판정: 조건부 OK (Yellow)**

- C02, C06, I04, I08, INT_E18 — 이 5개는 전공의가 당장 써도 될 수준 (4.0+).
- C05, C01 심장 핵심 가이드라인이 3.5 / 2.8 — 불만족 발생 예상.
- KR_NS02, KR_NS03 — 신경외과·신경과 전공의 입장에서 실망. 섹션 2개짜리 shell 만 보임.
- 전체 665개 중 99개(15%)만 ingested, 565개(85%)는 stub-auto (외부 링크만). 학생 입장에서 앱 열어봐도 링크만 뜨는 경우가 85%라는 뜻 — **가장 큰 만족도 저해 요인**.
- 한국 고혈압(C01)처럼 핵심 지침이 4섹션으로 요약되는 현상은 "이 앱 믿을 수 없다" 인상을 줌.

**세부 segment 별**

| Segment | 판정 | 이유 |
|---|---|---|
| 심혈관 전공의 | Yellow-Red | C01 저품질, C05 CMap 깨짐 |
| 내과 전공의 | Yellow | I04, I08 양호. C01 보완 필요 |
| 신경과/신경외과 전공의 | Red | KR_NS02, KR_NS03 실질 내용 없음 |
| 의대생 | Yellow | stub 85%가 장벽. 핵심 20개는 볼 만함 |
| 글로벌 reference 사용자 | Yellow | KDIGO 시리즈 PUA 손상 있으나 구조는 좋음 |

---

## Top 5 P0 이슈 (fix 필수)

### P0-1: CMap 손상 26개 파일 — 전공의용 핵심 가이드라인 포함
- 영향: C01(고혈압), C05(심부전), INT_E10(KDIGO AKI), INT_E15, INT_E19, INT_KDIGO01 등
- 증상: PUA 문자(U+F001–U+FFFF) 또는 제어문자가 본문에 삽입, 읽을 수 없음
- 원인: pypdf의 ToUnicode CMap 미지원 폰트에서 Private Use Area 글리프 생성
- 권장 fix: OCR fallback (Tesseract Korean + eng) 적용 또는 KNS학회 HTML 버전 수동 ingestion

### P0-2: KR_NS02, KR_NS03, INT_H02 — 잘못된 PDF 매핑
- 영향: 신경계 전공의 학습 불가. INT_H02는 임상의용 아닌 환자용 리플렛
- 증상: 섹션 2개, 실제 진료지침 내용 아닌 학회 비전·인사말·환자 교육자료
- 원인: _source_pdf 가 잘못 연결됨 (진료지침 파일이 아닌 다른 파일 지정)
- 권장 fix: source PDF 재매핑 + 재 ingest

### P0-3: C01 (고혈압) 4개 섹션 문제
- 영향: 가장 많이 검색될 키워드 "고혈압"의 결과가 빈약
- 증상: 200페이지 지침이 4개 섹션으로 요약, 섹션 1="본문"(1줄), 섹션 4=참고문헌(긴 덩어리)
- 원인: TOC 인식 실패. 고혈압학회 PDF의 Punjabi 스크립트 포함 폰트가 헤딩 파서를 혼란
- 권장 fix: section_anchors override JSON 수동 작성 + re-ingest

### P0-4: stub-auto 565개 (85%) — 앱 가치 희석
- 영향: 전체 사용자 경험
- 증상: 항목을 열면 외부 링크만 표시. "앱 필요 없음" 느낌
- 원인: 아직 PDF/HTML ingest 미완료
- 권장 fix: 우선순위 Top-50 가이드라인 집중 ingest (Round 52+ backlog)

### P0-5: PDF 뷰에서 라이선스 gate 불명확
- 영향: 사용자가 PDF를 보려 해도 license_type="UNKNOWN"이면 blocked 가능성
- 증상: pdfGateQ.data?.kind === 'blocked' 시 PdfLicenseBlocked 화면, 이유 불명확
- 원인: 99개 ingested-pdf 전부 license_type="UNKNOWN" (API /v1/guidelines/C02 확인)
- 권장 fix: License audit 완료 + KOGL/CC-BY 파일에 license_type 업데이트
