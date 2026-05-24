# KOGL 1유형 후보 검증 — R193 Phase 1

**생성일**: 2026-05-18

**대상**: `license_type == 'PUBLIC_NURI_CANDIDATE'` 14개

**목적**: GuideOne 백엔드/스토리지에 본문 업로드 가능한 항목 확정

## 사용 방법

1. 각 entry 를 본인이 직접 학회 사이트 또는 PDF 첫 페이지에서 확인
2. PDF 첫 페이지 또는 마지막 페이지에 "공공누리 제1유형: 출처표시" 또는 KOGL 마크 확인
3. 확인 결과를 체크박스로 표시 + `license_type` 컬럼에 최종 값 기입
4. 모든 entry 확정 후 R193 Phase 2 라운드에서 `license_type` 일괄 update
5. KOGL_TYPE_1 으로 확정된 PDF 만 Cloudflare R2 업로드 + 인앱 본문 렌더링 활성화

## 가능한 license_type 값

- `KOGL_TYPE_1` — 공공누리 1유형 (출처표시) ✅ **인앱 본문 가능**
- `KOGL_TYPE_2` — 공공누리 2유형 (출처표시 + 상업적이용금지) ⚠️ GuideOne 비영리 베타 한정
- `KOGL_TYPE_3` — 공공누리 3유형 (출처표시 + 변경금지) ⚠️ 본문 가능, 가공/요약 불가
- `KOGL_TYPE_4` — 공공누리 4유형 (모두 금지) ❌ Tier 3 (link-out 만)
- `GOVT_PUBLIC` — KOGL 외 공공저작물 (법령 등) ✅
- `CC_BY` / `CC_BY_NC_ND` — 별도 라이선스 (학회 협의 필요)
- `PROPRIETARY` — 학회 저작권 ❌ Tier 3 만
- `UNKNOWN` — 미확인 ❌ Tier 3 만 (안전 디폴트)

## Tier A — 정부기관 단독 발간 (KOGL 1유형 거의 확정) — 9개

### `I05` 결핵 진료지침 (5판)

- 발간기관: **질병관리청** (2024)
- 분과: 감염
- official_url: <https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=724490&act=view>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `I06` 성인 예방접종 가이드라인

- 발간기관: **질병관리청** (2024)
- 분과: 감염
- official_url: <https://nip.kdca.go.kr/irhp/infm/goVcntInfo.do?menuLv=1&menuCd=162>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `I07` HIV 감염인 진료 가이드라인

- 발간기관: **질병관리청** (2024)
- 분과: 감염
- official_url: <https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=724885&act=view>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `I10` COVID-19 환자 관리지침

- 발간기관: **질병관리청** (2024)
- 분과: 감염
- official_url: <https://www.kdca.go.kr/board/board.es?mid=a20507020000&bid=0019&list_no=725889&act=view>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_NCC01` 7대암 검진 권고안

- 발간기관: **국립암센터** (2015)
- 분과: 암검진
- official_url: <https://www.cancer.go.kr/lay1/bbs/S1T261C263/B/35/list.do>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_KAMS01` 일차의료용 고혈압 권고요약본

- 발간기관: **대한의학회·질병관리청** (2016)
- 분과: 일차의료
- official_url: <https://www.guideline.or.kr/guide/view.php?number=44&cate=B>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_KAMS02` 일차의료용 당뇨병 권고요약본

- 발간기관: **대한의학회·질병관리청** (2016)
- 분과: 일차의료
- official_url: <https://www.guideline.or.kr/guide/view.php?number=47&cate=B>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_KAMS03` 일차의료용 이상지질혈증 권고요약본

- 발간기관: **대한의학회·질병관리청** (2017)
- 분과: 일차의료
- official_url: <https://www.guideline.or.kr/guide/view.php?number=57&cate=B>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_RARE03` 희귀질환 헬프라인

- 발간기관: **질병관리청** (2024)
- 분과: 희귀질환
- official_url: <https://helpline.kdca.go.kr/>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

## Tier B — 정부+학회 협업 (검증 필요) — 2개

### `KR_NCC03` 임종 돌봄 임상진료지침

- 발간기관: **보건복지부·NCC·KSHPC** (2019)
- 분과: 임종돌봄
- official_url: <https://www.guideline.or.kr/guide/view.php?number=1108&cate=A>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_NECA03` 환자혈액관리 가이드라인 2022

- 발간기관: **환자혈액관리 가이드라인 위원회** (2022)
- 분과: 혈액관리
- official_url: <https://www.guideline.or.kr/guide/view.php?number=1138&cate=A>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

## Tier C — 학회 협업 우세 (별도 라이선스 가능성) — 3개

### `KR_NECA01` 코로나19 환자 치료 다학제 임상진료지침 (Living)

- 발간기관: **한국보건의료연구원/KAMS** (2023)
- 분과: 감염
- official_url: <https://www.guideline.or.kr/guide/view.php?number=1149&cate=A>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_NECA02` 2022년 근거기반 임상영상 가이드라인

- 발간기관: **대한영상의학회/NECA** (2023)
- 분과: 영상의학
- official_url: <https://www.guideline.or.kr/guide/view.php?number=1144&cate=A>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

### `KR_NECA04` 검사 및 시술 진정진료지침

- 발간기관: **대한마취통증의학회** (2022)
- 분과: 마취통증
- official_url: <https://www.guideline.or.kr/guide/view.php?number=1136&cate=A>
- 자동 검증: ❌ `not_a_pdf_url` (landing page — 수동 확인 필요)
- 수동 확인 체크리스트:
  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)
  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인
  - [ ] 라이선스 라벨 정확히 기재: ___________________________
  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)
  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)
- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요

---

## 검증 후 다음 단계 (R193 Phase 2)

- KOGL_TYPE_1 으로 확정된 entry만 Cloudflare R2 업로드
- backend `GET /api/v1/guidelines/{id}/body` endpoint 활성화
- mobile 3-tier license system 의 `kind: 'body'` 분기 사용
- 모든 본문 화면에 attribution footer 강제 (`docs/LEGAL_KOGL.md` 참고)
- Tier C 항목은 학회 메일 (`docs/society-intro-email-template.md`) 발송
