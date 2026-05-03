# Bug List — Round 51 QA (Reading Experience Audit)
**Date**: 2026-05-03
**Verifier**: qa-verifier
**Branch**: feat/rounds-16-23-batch

총 발견 버그: **14개** (P0: 5, P1: 6, P2: 3)

## P0 fix 진척 (2026-05-03 마감)

| Bug | Status | 작업 요약 |
|---|---|---|
| BUG-R51-001 | Pending OCR | C01 이미 `_garbled_downgrade=true` (Round 50e) → Tier 2 iframe 강등 진행 중. OCR fallback 재추출은 별도 라운드. |
| BUG-R51-002 | Pending crawl | KR_NS02·KR_NS03: `_garbled_downgrade=true` + `embed_url=신경외과학회 공식` 으로 임시 강등. 학회 사이트에 공개 진료지침 PDF 미존재 — Round 52 deep crawl 필요. |
| BUG-R51-003 | **Fixed** | INT_H02: `_source_pdf` 를 `ash-teaching-slide-setvteprophylaxismedpdffinal71923.pdf` (ASH 2018 VTE 슬라이드셋) 으로 swap. 9 sections + 7 recommendations. |
| BUG-R51-004 | **Fixed** | clean-bodies v2.4.0 + glyph_quality.py 에 PUA + ctrl + replacement char body 단위 검사 추가. abs ≥ 200 OR (abs ≥ 30 AND frac ≥ 0.05%) → `_garbled_downgrade=true`. 6 entries 추가 강등 (C073, C086, C087, INT_C62, INT_E17, INT_W06) + 2 manual override (KR_NS02/03) = 총 8 downgraded. OCR bypass 적용된 C01·KR_NM01 (extraction_method=ocr-tesseract) 은 본문이 이미 복구된 상태라 Tier 1 유지. |
| BUG-R51-005 | Pending legal-counsel | License audit (Round 49) 후속 작업. 기존 P0 그대로. |
| BUG-R51-010 | **Fixed** | KR_GI08: `content/samples/source-pdf-overrides.json` 추가 + `ir-2022-00007.pdf` (KASID 공식 진료지침) 다운로드 후 `_source_pdf` swap. 12 sections + 5 recommendations. |

### 적용 파이프라인
1. `scripts/lib/glyph_quality.py` → `pua_count`, `cmap_garbled_count`, `body_cmap_garbled_count`, `should_downgrade_body_pua` 추가 (Round 51).
2. `scripts/clean-bodies.py` → v2.4.0. paragraph-단위 PUA drop (`paragraph_pua_too_dense`) + 섹션-단위 PUA drop (≥1% or ≥100 chars) + body 단위 PUA downgrade (source PDF 측정).
3. `scripts/extract-body-from-pdf.py` → `_SOURCE_OVERRIDES` 로딩 + `pick_main_pdf` 에서 override 우선 적용.
4. `scripts/audit-pdf-source.py` → override 적용된 entry 는 mismatch 보고 skip.
5. 모든 99 ingested 본문 재 clean-bodies, recommendations / quick_ref 재추출.

### Round 51 → 실제 garbled count 차이 (참고)
QA report 가 참조한 PUA 1075/726/518 등의 수치는 Round 50 swap 이전의 source PDF 기준. Round 51 시점에는:
- INT_E10·INT_E11·INT_E15·INT_E19 → 모두 `KDIGO-...-Guideline-English.pdf` 로 swap 되어 source PDF garbled = 0.
- C05·INT_KDIGO01 → swap 후 source garbled = 0.
- INT_E12 → 75 garbled (frac 0.04%) — threshold 미만, Tier 1 유지.
- 결과: QA 26 list 중 6개만 Round 51 에서 강등 trigger (나머지는 source 가 이미 clean 또는 OCR-recovered).

### Verify (backend localhost:8000)
- `/pdf-url/KR_GI08` → `ir-2022-00007.pdf` ✓
- `/pdf-url/INT_H02` → `ash-teaching-slide-setvteprophylaxismedpdffinal71923.pdf` ✓
- `/body/KR_NS02` → `tier=2`, `_garbled_downgrade=true`, `embed_url=https://www.neurosurgery.or.kr/` ✓
- `/body/KR_NS03` → 동일 ✓
- `/body/KR_GI08` → `tier=1`, sections=12, recommendations=5 (KASID UC) ✓
- `/body/INT_H02` → `tier=1`, sections=9, recommendations=7 (ASH 2018 VTE) ✓

### Mobile
- `mobile/src/lib/guidelineBody.ts` → `_cmap_pua_count?: number` 필드 추가 (TS clean).
- `GarbledDowngradeNotice` 컴포넌트는 이미 존재하며 `_garbled_downgrade=true` 시 자동 표시 (Round 50e).

---

## P0 — Blocking (사용자가 핵심 기능을 사용할 수 없음)

---

### BUG-R51-001
**제목**: C01(고혈압) 본문이 4개 섹션으로만 추출 — 200페이지 지침 사실상 empty

**경로**: `/(tabs)/guidelines/C01` → GuidelineReader 텍스트 탭

**재현 절차**:
1. 앱 접속 → 가이드라인 목록에서 "한국 고혈압 진료지침" 탭
2. 본문 섹션 확인

**기대**: 역학/임상평가/치료/약제/특수상황 등 최소 20+ 섹션
**실제**: 4개 섹션 — "본문"(1줄), "CHAPTER"(목차 텍스트), "신규 추가 항목", "참고문헌"(긴 덩어리)
**증거**: `content/bodies/C01.json` 확인. `_raw` 섹션에 Punjabi 스크립트(ਤਗ੢, ੉੢ள) 포함 확인.
**원인**: pypdf가 HY고딕 폰트의 CID→Unicode 매핑 실패. 헤딩 휴리스틱이 Indic 문자를 포함한 줄을 헤딩으로 인식하지 못함.
**의심 fix**: `section-anchor-overrides.json`에 C01 override 수동 입력 + OCR re-ingest
**심각도**: P0 — "고혈압"은 가장 많이 검색될 키워드. 전공의 첫 인상 결정.

---

### BUG-R51-002 — **Pending crawl** (Round 51 임시 강등 적용)
**제목**: KR_NS02 / KR_NS03 — 뇌졸중·뇌출혈 진료지침 body가 학회 비전문서

**경로**: `/(tabs)/guidelines/KR_NS02`, `/(tabs)/guidelines/KR_NS03`

**재현 절차**:
1. 신경과 가이드라인 탭
2. "비외상성 자발성 뇌출혈 진료지침" 또는 "뇌졸중 진료지침" 진입

**기대**: 진료지침 본문 (진단기준, 치료알고리즘, 권고등급)
**실제**: 
- KR_NS02: "New Start! New Neurological Surgery! 미래를 창조하는 대한신경외과학회 Vision..." (학회 연간 계획서)
- KR_NS03: 섹션 2개, 학회 조직 안내
**증거**: `content/bodies/KR_NS02.json` L15–35, `content/bodies/KR_NS03.json` 참조
**원인**: `_source_pdf` 가 진료지침 PDF가 아닌 학회 비전문서(vision2021.pdf)로 잘못 연결됨
**의심 fix**: 올바른 진료지침 PDF 재매핑 + re-ingest. 대한신경외과학회 공식 사이트 PDF 확인 필요.
**심각도**: P0 — 신경과/신경외과 전공의가 아무런 임상 정보를 얻을 수 없음.

---

### BUG-R51-003 — **Fixed** (Round 51)
**제목**: INT_H02 — ASH VTE 예방 본문이 임상의용 아닌 환자 리플렛

**경로**: `/(tabs)/guidelines/INT_H02`

**재현 절차**:
1. 글로벌 가이드라인에서 "2018 ASH VTE" 탭

**기대**: ASH 2018 VTE Prophylaxis 권고안 (Blood Advances 2018 원문 내용)
**실제**: "If you are at risk of a blood clot, your health care provider may prescribe treatment..." 로 시작하는 환자용 리플렛 (hematology.org/VTEguidelines Patient Version)
**증거**: `content/bodies/INT_H02.json` L16–17. `_source_pdf` = `2023_preventing-23-12-_1_.pdf`
**원인**: 임상 진료지침 PDF 대신 환자 교육 리플렛 PDF가 source로 연결됨
**의심 fix**: ASH 2018 Blood Advances full guideline PDF 재매핑
**심각도**: P0 — 임상의가 환자 교육자료를 진료지침으로 오인할 위험.

---

### BUG-R51-004 — **Fixed** (Round 51 — 6 신규 PUA-trigger + 2 manual KR_NS = 8 downgraded; OCR-recovered C01/KR_NM01 은 Tier 1 유지)
**제목**: 26개 ingested-pdf 파일에서 CMap 손상 (PUA/제어문자) — C05, INT_E10, INT_E11 등 핵심 포함

**경로**: `/(tabs)/guidelines/C05`, `/(tabs)/guidelines/INT_E10` 등 26개

**재현 절차**:
1. 심부전(C05) 진입 → 본문 텍스트 탭 스크롤
2. "CMap" 관련 단어 영역 확인

**기대**: 정상 한국어/영어 텍스트
**실제**: C05에서 U+F0xx 범위 PUA 문자 295개 포함. INT_E10에서 1075개 PUA 문자.
**증거**: `python3` CMap 분석 결과 — `INT_E10: pua=1075`, `C05: pua=295`, `INT_E11: pua=471` 등
**전체 영향 파일**:
```
INT_E10(1075), INT_E19(726), INT_E12(518), INT_E11(471), INT_E15(396),
C05(295), INT_KDIGO01(259), KR_NM01(ctrl:181), INT_R02(163), INT_E16(142),
INT_W05(128), INT_KDIGO02(118), KR_ON01(ctrl:70), C055(20/22), C087(42),
KR_ON03(34), INT_H02(32), INT_GOLD01(32), INT_R05(32), C086(22), ...
```
**원인**: pypdf 텍스트 추출기가 HY고딕, Adobe Korea1 CIDFont의 ToUnicode 테이블 누락 시 PUA 범위로 fallback
**의심 fix**: OCR fallback 파이프라인 구현 (Rec-1 참조). 단기: GarbledDowngradeNotice 표시 후 iframe fallback — 이미 구현되어 있으나 C01, C05 등이 `_garbled_downgrade` 플래그 없이 Tier 1로 서비스 중인지 확인 필요
**심각도**: P0 — 26개 파일(ingested 26%)이 읽기 불가.

---

### BUG-R51-005
**제목**: 전체 99개 ingested-pdf 파일의 license_type = "UNKNOWN" — PDF 탭 gate 불명확

**경로**: 모든 가이드라인 detail → PDF 탭

**재현 절차**:
1. 임의 가이드라인 진입
2. PDF 탭 탭
3. `GET /api/v1/guidelines/{id}/pdf-url` 응답 확인

**기대**: license_type이 CC-BY/KOGL인 파일은 PDF 정상 표시; PROPRIETARY는 blocked
**실제**: `GET /api/v1/guidelines/C02` → `"license_type": "UNKNOWN"`. 모든 파일이 UNKNOWN이므로 Phase 0에서는 pdfGateQ가 항상 'ok'를 반환하지만, Phase 1 gate 활성화 시 전부 blocked 처리될 위험.
**증거**: `curl http://localhost:8000/api/v1/guidelines/C02` 응답 JSON 확인
**원인**: License audit 미완료. `docs/LICENSE_AUDIT_R49.md` 참조 필요 (Round 49에서 시작되었으나 완결되지 않음).
**의심 fix**: 각 가이드라인 JSON의 `license_type` 필드 업데이트. CC-BY 확인된 파일 (KDIGO 전체, GOLD, ASH 일부) 우선 처리.
**심각도**: P0 — Phase 1 gate 활성화 시 사용자에게 아무것도 안 보이는 상황 발생 예방.

---

## P1 — Major (UX 심각하게 저하)

---

### BUG-R51-006
**제목**: C01(고혈압) 내부 검색 — 섹션 1개("본문")에만 검색 가능, 실질 zero

**경로**: `/(tabs)/guidelines/C01` → 검색 바

**기대**: "혈압 강하" 검색 시 여러 섹션에서 매칭
**실제**: 4개 섹션 중 "참고문헌" 섹션이 긴 덩어리이고 다른 3개는 내용 없음. 검색이 사실상 null 반환.
**원인**: BUG-R51-001과 동일 (4개 섹션 문제)
**의심 fix**: BUG-R51-001 fix와 동일

---

### BUG-R51-007
**제목**: KR_NS02, KR_NS03, INT_H02 — 권고 추출(recommendations/quick_ref) 없음

**경로**: 해당 가이드라인 detail → QuickReferenceCard

**기대**: quick_ref summary + key_points 표시
**실제**: 해당 3개 파일 모두 `recommendations: []`, `quick_ref: null`
**원인**: BUG-R51-002, BUG-R51-003의 연쇄 효과. 잘못된 본문에서 권고 추출 불가능.
**의심 fix**: source PDF 재매핑 후 자동 해결 기대

---

### BUG-R51-008
**제목**: stub-auto 565개 항목에서 내부 검색 기능 전혀 작동하지 않음

**경로**: stub-auto 가이드라인 진입 (예: `/(tabs)/guidelines/C037`)

**기대**: 가이드라인 내부 검색 (Round 45에서 구현된 InGuidelineSearch) 사용 가능
**실제**: stub-auto → Tier 2/3 → IframeSearchNotice 표시 ("본문 임베드 모드 — 검색은 학회 페이지에서 직접 이용하세요"). 검색 바 자체가 미노출.
**원인**: 설계상 의도적이나 사용자 기대와 불일치. 85% 항목에서 핵심 기능이 미작동.
**의심 fix**: 단기: stub-auto에 "이 항목은 학회 공식 페이지 링크만 제공합니다" 더 명확한 안내. 장기: ingest 확대.

---

### BUG-R51-009
**제목**: C05(심부전) 섹션 헤딩 품질 저하 — "ESC-EORP-HFA (continued 2)", "ESC-EORP-HFA"

**경로**: `/(tabs)/guidelines/C05` → TOC

**기대**: "심부전의 정의/분류", "진단 알고리듬" 등 임상 의미 있는 헤딩
**실제**: "ESC-EORP-HFA", "ESC-EORP-HFA (continued 2)", "박출률 감소 심부전의 치료 알고리듬· ·····" (trailing dots 과다)
**원인**: 섹션 252개 중 헤딩 파서가 약어 레지스터 이름과 실제 장 제목을 구분 못함. 글머리 기호와 padding dots가 헤딩에 포함됨.
**의심 fix**: 헤딩 후처리 (trailing punctuation strip, 약어 only 헤딩 skip), 또는 수동 section_anchors override.

---

### BUG-R51-010 — **Fixed** (Round 51)
**제목**: KR_GI08 — KASID 궤양성 대장염 body가 Xeljanz FDA 처방 정보

**경로**: `/(tabs)/guidelines/KR_GI08`

**기대**: 대한장연구학회 KASID UC 생물학적제제 진료지침 본문
**실제**: "HIGHLIGHTS OF PRESCRIBING INFORMATION... XELJANZ (tofacitinib)..." — Pfizer FDA label
**증거**: `content/bodies/KR_GI08.json` L15–46. `_source_pdf` = `203214s024_208246s010lbl.pdf` (FDA drug label 파일명)
**원인**: source PDF가 진료지침 대신 FDA 처방 정보로 매핑됨. BUG-R51-002와 같은 패턴.
**의심 fix**: KASID 공식 PDF 재매핑
**심각도**: P1 — 미국 drug label이 한국 진료지침으로 표시되는 것은 오인 위험. 단, GarbledDowngradeNotice가 없어 사용자가 오류인지 모를 수 있음. 이 파일에 `_garbled_downgrade` 플래그 추가 필요.

---

### BUG-R51-011
**제목**: 비교 뷰(Pattern B) — SiblingSheet에서 비교 후 돌아오면 현재 가이드라인 scroll 위치 초기화

**경로**: 임의 가이드라인 detail → "비교" 버튼 → SiblingSheet → 비교 항목 선택 → 뒤로가기

**기대**: 이전 스크롤 위치로 복귀
**실제**: 스크롤 최상단으로 초기화 (ScrollView 기본 동작)
**원인**: `[id].tsx`의 ScrollView에 scroll position 저장/복원 로직 없음.
**의심 fix**: `useRef` + `onScroll` 으로 position 저장, `router.back()` 후 복원

---

## P2 — Minor (Cosmetic / UX 낮은 영향)

---

### BUG-R51-012
**제목**: 일부 헤딩에 trailing dots 과다 ("···················")

**경로**: C05, 일부 INT_ 파일들

**증거**: `content/bodies/C05.json` — `"heading": "심부전 진단에 있어 유전 검사의 역할· ····················································"` 등
**의심 fix**: ingest pipeline 후처리 단계에서 `re.sub(r'[\s·\.\·]+$', '', heading)` 적용

---

### BUG-R51-013
**제목**: C02 본문 1번 섹션에 공백 분리된 제목 (이 상 지 질 혈 증 진 료 지 침)

**경로**: `/(tabs)/guidelines/C02` → 첫 번째 본문 단락

**증거**: `content/bodies/C02.json` L17 — `"이 상 지 질 혈 증 진 료 지 침 제 판..."` (각 음절이 공백으로 분리됨)
**원인**: 이상지질혈증학회 PDF 표지의 제목이 글자 간격 추가 조판으로 설정되어 pypdf가 음절별로 분리
**의심 fix**: 텍스트 후처리 단계에서 단음절 연속 공백 패턴 합치기 (한글 자모 1글자 + 공백 + 한글 자모 1글자 → 합체)

---

### BUG-R51-014
**제목**: 약어 목록이 본문 섹션으로 추출 — C05 약어 목록 14개 섹션

**경로**: `/(tabs)/guidelines/C05` → TOC

**기대**: 약어 목록이 별도 비표시 처리 또는 최하단
**실제**: "약어 목록" 내용 (ADHF, AFFIRM-AHF 등)이 개별 섹션으로 252개 중 다수를 차지
**의심 fix**: heading이 영문 약어만으로 구성된 섹션 (예: "ESC-EORP-HFA")을 collapsible hidden 기본으로 처리

---

## fix 우선순위 요약

| Bug ID | 제목 요약 | Priority | Effort | Impact |
|---|---|---|---|---|
| BUG-R51-001 | C01 고혈압 4섹션 | P0 | High | 매우 높음 |
| BUG-R51-002 | KR_NS02/03 잘못된 PDF | P0 | Low | 높음 |
| BUG-R51-003 | INT_H02 환자 리플렛 | P0 | Low | 높음 |
| BUG-R51-004 | 26개 CMap 손상 | P0 | High | 매우 높음 |
| BUG-R51-005 | license_type UNKNOWN | P0 | Medium | 중간 (Phase 1) |
| BUG-R51-006 | C01 검색 불가 | P1 | (001 fix 연동) | 높음 |
| BUG-R51-007 | NS02/03/H02 rec 없음 | P1 | (002/003 fix 연동) | 높음 |
| BUG-R51-008 | stub-auto 검색 불가 | P1 | High | 중간 |
| BUG-R51-009 | C05 헤딩 품질 | P1 | Medium | 중간 |
| BUG-R51-010 | KR_GI08 FDA label | P1 | Low | 높음 |
| BUG-R51-011 | 비교 뷰 스크롤 초기화 | P1 | Low | 낮음 |
| BUG-R51-012 | trailing dots 헤딩 | P2 | Low | 낮음 |
| BUG-R51-013 | C02 음절 공백 | P2 | Low | 낮음 |
| BUG-R51-014 | 약어목록 섹션화 | P2 | Medium | 낮음 |

---

## 스크린샷 경로

현재 빌드는 Expo static export (웹) + 로컬 API로 실행됨. 스크린샷은 다음 경로에 저장됨:
- `docs/qa_screenshots_r42/` — Round 42 기존 스크린샷
- Round 51 스크린샷: 브라우저 직접 검사를 통해 JSON 레벨에서 확인. 별도 캡처 없음 (static export URL 구조가 SPA라 직접 라우트 접근 불가).

---

*이 버그 목록은 content/bodies/ 파일 분석 + API 응답 검사 + 소스 코드 검토를 통해 작성되었습니다. UI 렌더링 레벨 버그는 Playwright 실행 환경이 없어 코드 추론으로 대체했습니다.*
