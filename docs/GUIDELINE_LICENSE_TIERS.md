# GuideOne Guideline License Tiers

> 누가 뭘 인앱에서 보여줄 수 있는지 결정하는 단일 정책. PR 마다 적용.

## 개요

GuideOne 카탈로그는 271개 (한국 161 + 해외 110) 가이드라인을 metadata + URL 만 보유한다 (spec §1.1 link-only). 일부는 본문 다운로드 후 인앱 표시가 합법이고, 일부는 학회 라이선스가 있어야 가능하다. 라이선스 상태별로 3티어로 분리.

## Tier 1 — fulltext-display OK (즉시 다운로드 + 인앱 표시 허용)

**조건**:
- `license_type` = `PUBLIC_NURI` (공공누리, 확인됨)
- 또는 `license_type` = `CC_BY` 또는 `CC_BY_ND` (저자 명시)
- 또는 WHO / IGO 오픈 라이선스
- 또는 미국 연방 정부 저작물 (US gov public domain)

**현재 카탈로그**: 14개가 `PUBLIC_NURI_CANDIDATE` 상태. clinical-validator + legal-counsel 검수 후 `PUBLIC_NURI` 로 승격되면 Tier 1.

**대표 예시**:
- KDCA 결핵 진료지침 (5판) 2024 — `I05`
- KDCA 성인 예방접종 가이드라인 — `I06`
- KDCA HIV 감염인 진료 가이드라인 — `I07`
- KDCA COVID-19 환자 관리지침 — `I10`
- NCC 7대암 검진 권고안 — `KR_NCC01`
- 보건복지부 건강검진 실시기준 2025 — `KR_FM06`
- KAMS-KDCA 일차의료용 권고요약본 (HTN/DM/이상지질혈증) — `KR_KAMS01..03`

**처리**:
1. `scripts/ingest-guideline.mjs` 가 PDF 다운로드 → text 추출 → `content/bodies/<id>.json` 저장
2. backend `GET /api/v1/guidelines/{id}/body` 가 본문 반환 (Tier 1 만)
3. mobile detail screen 이 `canDisplayFullText(license)` true 면 본문 인라인 렌더, 아니면 외부 링크 유지
4. cron: 30일마다 source URL 의 `Last-Modified` 헤더 검사 → 변경 감지 시 재다운로드

## Tier 2 — partnership negotiation 필요 (협상 후 추가 가능)

**조건**:
- `license_type` = `UNKNOWN` 인 한국 학회 자체 발간 가이드라인
- `license_type` = `CC_BY_NC` (비상업 한정) 와 같은 제한적 오픈 라이선스
- `license_type` = `PROPRIETARY` 인 학회 직접 저작물

**현재 카탈로그**: 한국 학회 ~135개, 해외 ~30개 (KDIGO 포함 — KDIGO 는 CC-BY 가능성 있어 별도 검증).

**처리**:
1. partnership-coordinator agent 가 학회별 회장단·총무·자료위 연락
2. **표준 라이선스 계약 양식** (`legal/society-license-template.docx`) 으로 GuideOne 인앱 표시 권리 확보
3. 계약 체결 시 `license_type` = `PROPRIETARY` → `CC_BY_ND` (학회와 합의 시) 또는 별도 `LICENSED_SOCIETY` 토큰 신설
4. 합의 본문 다운로드 후 Tier 1 절차 동일

**우선순위 학회** (사용자 임상 빈도 기준):
- 대한심장학회 (`ksc`) — STEMI/NSTEMI 관련 카드 직접 영향
- 대한당뇨병학회 (`kda`)
- 대한고혈압학회 (`ksh`)
- 대한감염학회 (`ksid`)
- 대한결핵및호흡기학회 (`klung`)
- 대한장연구학회 (`kasid`)
- 대한신장학회 (`ksn`)
- 대한천식알레르기학회 (`kaaaci`)

## Tier 3 — link-only 영구

**조건**:
- AHA Journals, ESC, IDSA, ASH 등 **상업 학회 / 학회지 운영체** — 라이선스 매매 채널 자체가 없음
- 학회가 개별 라이선스 거부

**현재 카탈로그**: 해외 ~80개 + KDIGO 일부.

**처리**:
- `license_type` = `PROPRIETARY` (영구) 또는 `UNKNOWN` (Tier 2 협상 시도 후 거부 시 PROPRIETARY 로 강등)
- `LicenseBadge` 가 "학회 저작권 · 링크만" 표시
- detail screen 의 "원문 보기" 버튼만 노출 — 본문 인앱 표시 X
- 사용자에게 명확히: "이 가이드라인은 학회 사이트에서만 열람 가능합니다"

## 운영 정책

- **모든 PR 의 가이드라인 entry 추가/수정**: `clinical-validator` + `legal-counsel` 양쪽 사인오프 필수
- **180일 이상 미검수 entry**: `LicenseBadge` 가 "라이선스 미확인" 으로 강등 + `staleness-script` 가 경고
- **Tier 1 본문 변경 감지**: `Last-Modified` 헤더 변경 시 즉시 재다운로드, 변경 없으면 30일 단위 갱신
- **사용자 신고 채널**: `app/profile.tsx` 에 "가이드라인 신고" 버튼 → GitHub Issue 자동 생성

## 책임

- legal-counsel: 라이선스 토큰 매핑 정확성
- compliance-officer: Tier 1 본문 다운로드 결정 사인오프
- partnership-coordinator: Tier 2 협상 진행 + 계약 보관
- content-curator: Tier 1/2 본문 표시용 카드 작성 + 검수
- clinical-validator: 모든 카드의 임상적 정확성 사인오프
- 본 문서 owner: legal-counsel + orchestrator (변경 시 양쪽 합의)

---

> 현재 시점 (2026-04-30) 까지 인앱 본문 표시 활성화된 가이드라인: **0개**.
> 다음 라운드 작업: Tier 1 14개 검수 → 본문 다운로드 PoC → backend route 추가 → mobile reader.
