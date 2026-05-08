# Sprint 2 Plan — Hospital Modes + Handoff + Paging 종합

> **목적**: 3개 리서치 (HANDOFF_TRANSFER / HOSPITAL_MODES / PAGING_CALL) 의 발견을 단일 sprint plan 으로 통합. Sprint 0+1 (round-71~79, 8 features) 위에 쌓는 v0.5 → v1.0 핵심 layer.
> **작성일**: 2026-05-08
> **연관**: [`HANDOFF_TRANSFER.md`](HANDOFF_TRANSFER.md) · [`HOSPITAL_MODES.md`](HOSPITAL_MODES.md) · [`PAGING_CALL.md`](PAGING_CALL.md) · [`ROADMAP_2026.md`](ROADMAP_2026.md)

---

## 1. Convergence — 3 리서치가 동시에 가리키는 곳

### 1.1 공통 인프라 (foundational)

| 인프라 | Hospital Modes | Handoff | Paging | 결론 |
|---|---|---|---|---|
| **License verification** (3-tier) | #1 priority — 모든 것의 게이트 | 의사만 packet 수신 가능 | 의사만 page 수신 가능 | **즉시 P0 — Sprint 2 Foundation** |
| **Round-69 workspace 확장** | hospital = workspace | `kind: 'sbar'/'ipass'` | `kind: 'page'/'ack'` | E2E channel 구조 그대로 재사용 |
| **Multi-tenant (RLS)** | Hospital config 분리 | Hospital 별 handoff 정책 | Hospital 별 on-call | Postgres 공유 스키마 + `hospital_id` + RLS |
| **PHI redaction (round-49)** | — | I-PASS 본문 자동 마스킹 | Page 본문 자동 마스킹 | 모든 message 송신 시 1차 안전망 |

### 1.2 Korean 법적 timeline (3 리서치 모두 강조)

- **2025-06-21**: 의료법 21조의2 시행 — 응급환자 정보 즉시 송부 의무 → **HO01 의뢰서 PDF Wizard** 가 정조준
- **2025-10-02**: 개인정보 보호법 23조 — 매출 3% 과징금 위험 → **PHI redaction + E2E + 자동삭제** 모두 mandatory
- **의료법 19조**: KakaoTalk PHI 송신 = 위법 → **PG03 카톡 마이그레이션 도우미** + **HO03 암호화 packet** 가 합법 대체 채널

### 1.3 SaMD 회피 절대선 (3 리서치 공통)

- 진단 추천 X · 전원처 추천 X · 임상 의사결정 권고 X · 권고 동사 X (round-73 ESLint 룰로 컴파일 enforce)
- 모든 신규 feature 가 round-73 의 4 ESLint 룰 통과 필수

---

## 2. Sprint 2 — 통합 우선순위 12 features

각 feature 점수: `Convergence × Korean fit × Build effort × User value × Legal safety`. 굵은 글자 = 3 리포트 모두 추천.

| # | ID | 기능 | I/E | Sprint | 차별화 |
|---|---|---|---|---|---|
| 1 | **HM01** | **License verification (3-tier)** — visitor/student/physician + 24h manual KMA 검수 | **3.5** | 2A | 메디스태프 모델 검증 (54k 의사) — 모든 feature 의 필수 게이트 |
| 2 | **HM02** | **Hospital config variables** (stemi_target_min, sepsis_bundle_h 등) | **3.5** | 2A | 같은 카드, 다른 timer — 가장 쉬운 big win |
| 3 | **HM03** | Department mode presets (9 modes) | **2.7** | 2A | 카드 ranking + quick actions + notif profile |
| 4 | **PG01** | **Urgency 4-tier + 1-tap ack** | **3.0** | 2A | 카톡에서 가장 확실히 졸업시킴 — "처리 중 (ETA 5min)" 버튼 |
| 5 | **HO01** | **진료의뢰서 PDF Wizard** (별지 제4호) | **3.0** | 2A | 의료법 21조의2 정조준 — 양식 공공자료 (가장 안전) |
| 6 | **HM04** | Multi-tenant Postgres + RLS | 2.5 | 2B | Slack 패턴 — supabase-native, 10k tenant 까지 단일 DB |
| 7 | **PG02** | On-call routing + "오늘 당직" 위젯 | 2.25 | 2B | 의국 Excel CSV import — daily-active driver |
| 8 | **HO02** | **Voice → I-PASS auto-structuring** | 2.5 | 2C | 30분 → 12분 (60% 절감) — Whisper + Claude RAG |
| 9 | **PG03** | KakaoTalk migration helper | 2.33 | 2C | 의료법 19조 위반 사실 인식 + 멤버 import |
| 10 | **HO03** | 24h 자동삭제 암호화 handoff packet | 2.0 | 2C | 카톡 PHI 송신 합법 대체 — 변호사 자문 1회 필수 |
| 11 | **HM05** | Hospital tip card layer (champion 모델) | 2.0 | 2C | 노하우 layer — 학회 가이드와 분리 (color/badge) |
| 12 | **HM06** | License re-verification (1년 자동 만료) | 1.5 | 3 | 메디스태프 모델 — KMA 보수교육 시점 sync |

**Sprint 2A (4주)**: HM01 + HM02 + HM03 + PG01 + HO01 — foundational + first wins.
**Sprint 2B (4주)**: HM04 + PG02 — architecture shift + daily driver.
**Sprint 2C (6주)**: HO02 + HO03 + PG03 + HM05 — voice/AI + content layer.
**Sprint 3 (2027 Q1+)**: HM06 + Sprint 2C deferred.

---

## 3. Sprint 2A 상세 명세 (4주, 즉시)

### 3.1 HM01 — License Verification (3-tier)

**Why now**: Hospital Modes 의 #1 priority. Paging + Handoff 도 모두 의사 verified 만 page/receive 가능. 모든 sprint 2 feature 의 게이트.

**Tier 모델**:

| Tier | 검증 방법 | 권한 |
|---|---|---|
| **Visitor** (default) | 검증 X | 검색 / 카드 / 계산기 / SR 카드 (학습) |
| **Student** | `.ac.kr` 이메일 + 의대생 인증 (학번 + 학교) | 모든 visitor + KMLE 콘텐츠 + 학생 모드 (마이너 분과 카드) |
| **Physician** | KMA 면허신고증 사진 업로드 → 24h 수동 검수 | 모든 student + workspace 채널 + 1:1 paging + 의국 노하우 + handoff |

**MVP scope (2주)**:
- 새 화면: `mobile/app/profile/license.tsx`
- 새 백엔드 endpoint: `POST /api/v1/license/verify` (multipart 업로드)
- Admin 검수 화면: `mobile/app/admin/license-queue.tsx` (보안 권한 필요)
- 검증 상태 user store 에 추가: `licenseTier: 'visitor' | 'student' | 'physician'`
- F120 면책: license 화면 footer 강제 표시 (F350 룰 통과)

**Acceptance**:
- 비로그인은 자동 visitor
- `.ac.kr` 이메일 가입 → 1주 student tier 임시 (학번 검증 후 영구)
- 면허증 업로드 → 24h SLA 메일 알림 (설정 가능)
- 검증 실패 시 visitor 로 강등 + 사유 안내
- 검증 데이터 자동 자체 삭제 (검증 완료 후 30일)

---

### 3.2 HM02 — Hospital Config Variables

**Why now**: 같은 카드, 다른 timer — 가장 쉬운 big win. I/E 3.5.

**MVP scope (1주)**:
- `content/samples/hospital-configs.json`:
```json
{
  "default": {
    "stemi_target_min": 90,
    "sepsis_bundle_target_h": 1,
    "ami_door_to_drug_min": 30,
    ...
  },
  "amc": { "stemi_target_min": 60, ... },
  "snuh": { "stemi_target_min": 70, ... },
  "smc": { "stemi_target_min": 60, ... },
  "severance": { "stemi_target_min": 75, ... },
  "cmcseoul": { "stemi_target_min": 90, ... }
}
```
- 사용자 설정에서 hospital 선택 → 카드의 timer/threshold 가 동적 변경
- 카드 component 가 useHospitalConfig() hook 으로 변수 주입

**Acceptance**:
- 5개 Big5 + default = 6개 config
- STEMI 카드 D2B 타겟이 hospital 별로 다르게 표시
- Sepsis bundle 1h vs 3h 카드 차별
- Hospital 미선택 = default 사용

---

### 3.3 HM03 — Department Mode Presets

**Why now**: 카드 ranking + quick actions + notif profile 분과별 차별. Lowest effort.

**9개 mode**:
- ER (응급의학), IM (내과), Sx (외과), Peds (소아), Anesth (마취), Psych (정신), FM (가정의), Intern (인턴), Student (학생)

**MVP scope (1주)**:
- `mobile/src/data/departmentPresets.ts`
- 사용자 segment + department → 자동 preset 적용
- 홈 화면 "빠른 진입" 6개 카드가 department 별로 다름
- 알림 priority 가 department 별로 다름 (ER = 즉시 / IM = 정시)

**Acceptance**:
- 9개 dept 모두 카드 ranking 다름
- ER department 면 응급 카드 (STEMI/sepsis/anaphylaxis) 상위 노출
- 학생 mode 면 KMLE 카드 + 학습 콘텐츠 우선
- Department 변경 시 즉시 반영 (앱 재시작 X)

---

### 3.4 PG01 — Urgency 4-tier + 1-tap Ack

**Why now**: Paging 의 #1 가장 큰 졸업 동기. 카카오톡의 read-receipt + spam 문제 한 방에 해결.

**MVP scope (3주)**:
- 메시지 input 옆 urgency selector (STAT / 긴급 / 콜부탁 / FYI)
- STAT/긴급 = push notification + 진동 + 5분 escalation
- "처리 중 (ETA 5min)" 1-tap ack 버튼
- "확인 (ack)" / "처리 중 (working)" / "거절 (decline + 사유)" 3 ack states
- Audit log: 누가 언제 어떤 페이지를 어떤 ack 로 처리했는가 (immutable)
- 5중 SaMD 가드 (DisclaimerGate / banner / code-blue 모달 / ToS 제외 / 권고 X)

**Acceptance**:
- Round-69 workspace E2E channel 위에 동작 (별도 transport X)
- `message.kind = 'page' | 'ack'` discriminator
- 5초 안에 ack 가능 (1-tap)
- 5분 미응답 시 escalation (다음 on-call 자동 호출)
- DisclaimerGate 모달 (page 시작 시 1회)
- F120 footer 영구 표시
- Code-blue 키워드 자동 모달 ("119 호출 또는 원내 코드 우선")

---

### 3.5 HO01 — 진료의뢰서 PDF Wizard (별지 제4호)

**Why now**: 의료법 21조의2 (2025-06-21 시행) 응급 즉시 송부 정조준. 별지 제4호 양식은 **공공자료** = 가장 법적 안전.

**MVP scope (3주)**:
- 양식: 별지 제4호 요양급여의뢰서 (PDF 템플릿)
- 입력 화면: `mobile/app/handoff/pdf-wizard.tsx`
- 필드: 환자정보 (마스킹) / 의뢰사유 / 동반 자료 / 의뢰의 / 수신기관
- AI 보조: Claude Sonnet 으로 의뢰사유 정리 (사용자 입력 → 깔끔한 문장)
- PDF 생성: 클라이언트 device only (서버 저장 X) — `expo-print`
- 인쇄 / 공유: AirPrint (iOS) / Android Print Framework
- F120 면책 + "응급은 21조의2 즉시 송부" 안내 banner

**Acceptance**:
- 입력 시간 < 5분 (기존 15분의 1/3)
- PHI 입력 자동 익명화 권고 (이름 마스킹 옵션)
- 서버 저장 0건 (audit: server PHI count must be zero)
- 별지 제4호 양식 정확 일치 (visual diff test)
- 인쇄 1초 이내 생성

---

## 4. 새 Sprint 2 Features → features.json 추가

### 신규 ID 명명 규칙
- **HM = Hospital Modes** (HM01~HM06)
- **HO = Handoff/Transfer** (HO01~HO03)
- **PG = Paging/Call** (PG01~PG03)

### features.json 에 추가될 entries
- `HM01` License verification 3-tier
- `HM02` Hospital config variables
- `HM03` Department mode presets
- `HM04` Multi-tenant Postgres + RLS
- `HM05` Hospital tip card layer
- `HO01` 진료의뢰서 PDF Wizard (별지 제4호)
- `HO02` Voice → I-PASS auto-structuring
- `HO03` 24h 자동삭제 암호화 handoff packet
- `PG01` Urgency 4-tier + 1-tap ack
- `PG02` On-call routing + "오늘 당직" 위젯
- `PG03` KakaoTalk migration helper

---

## 5. Risk Register (Sprint 2)

| # | Risk | Mitigation | Owner |
|---|---|---|---|
| HM-R01 | Hospital tip card 와 학회 가이드 충돌 → 환자 위해 + SaMD 침범 | 색/배지 분리 + "학회 우선" 면책 + champion + clinical-validator + audit log | content-curator |
| HO-R01 | PHI 유출 (handoff packet) | E2E 암호화 + 24h 자동삭제 + zero-knowledge 서버 + 변호사 1회 | legal-counsel |
| PG-R01 | 911 substitution liability — 사용자가 응급시스템으로 오해 | 5중 가드 (DisclaimerGate / banner / code-blue 모달 / ToS / 권고 X) | compliance-officer |
| HM-R02 | License 검증 SLA 24h 운영 부담 | 자동화 (KMA API 가능 시) + 수동 fallback + community moderator | partnership-coordinator |
| HO-R02 | 의료법 21조의2 미준수 시 처벌 | "응급은 즉시 송부" UX 강제 + audit log | legal-counsel |

---

## 6. Sprint 2 → Sprint 3 트리거

Sprint 2A (4주) 완료 시점에 검증:
- License verification SLA 90% < 24h 달성?
- PG01 page 사용자 ack rate 80% 이상?
- HO01 PDF wizard 사용자 의뢰서 시간 50% 이상 단축?
- 사용자 5명 인터뷰 (각 페르소나 1명) — Sprint 2B 우선순위 검증

이 4개 모두 ✅ 면 Sprint 2B 진입. 미달 시 ABTest 또는 spec 재조정.

---

## 7. 다음 단계 (Sprint 2A 즉시 실행)

1. **2026-05-08 (오늘)**: features.json 갱신 (HM01-03, PG01, HO01 추가) — 본 문서와 일치
2. **2026-05-08**: research checkpoint commit
3. **2026-05-09**: build agent 위임:
   - HM02 (1주) + HM03 (1주) — 병렬, 가장 쉬움
   - HM01 (2주) + PG01 (3주) — 병렬
4. **2026-05-15**: HO01 (3주) 시작
5. **2026-05-29 (3주차)**: HM01-03 + PG01 demo
6. **2026-06-08 (5주차)**: Sprint 2A 완료 → 5명 인터뷰 → Sprint 2B 진입 결정

---

*작성: orchestrator · 검토 예정: legal-counsel + clinical-validator + product-manager · 다음 갱신: Sprint 2A demo 후 (2026-06)*
