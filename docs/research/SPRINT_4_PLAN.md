# Sprint 4 Plan — 조사팀 + 설계팀 종합 (Round 105+)

> **목적**: 17 research + 7 marketing 누적 산출물 + 사용자 페르소나 연구 + AMBOSS/UpToDate 경쟁 분석 + Korean medical landscape 기반 다음 wave 우선순위.
> **작성일**: 2026-05-09
> **연관**: [`USER_PERSONAS_KR.md`](USER_PERSONAS_KR.md) · [`ROADMAP_2026.md`](ROADMAP_2026.md) · [`SPRINT_2_PLAN.md`](SPRINT_2_PLAN.md) · [`SPRINT_3_PLAN.md`](SPRINT_3_PLAN.md) · [`HANDOFF_TRANSFER.md`](HANDOFF_TRANSFER.md) · [`HEALTHCARE_FUTURE.md`](HEALTHCARE_FUTURE.md)

---

## 0. TL;DR

Sprint 0-3B + HO04 = **18 features built**. Phase 0 product 핵심 layer 완성. Sprint 4 는 **사용자 (특히 인턴) daily 사용 가속** + **콘텐츠 기반 differentiation** 에 집중.

**Sprint 4A 권장 (4주 작업, 즉시)**:
1. **C2 Drug Dose Adjust** — 인턴 페르소나 #1 daily activity, 기존 calc 인프라 위 확장 (이번 라운드 즉시 구현)
2. **HM05 Hospital Tip Card Layer** — round-83 KOREAN_SUPERAPP "의국 노하우" 정조준
3. **회진 (Rounds) Checklist** — F230 (재진) 의 입원 환자 버전 — 사용자가 명시 요청한 영역
4. **KR03 학회 인증 pill + D-day** — F210 검색 결과에 직접 적용

---

## 1. 조사팀 — 시장·사용자·경쟁 신호 종합

### 1.1 페르소나 daily pain points (Round 72 USER_PERSONAS_KR.md 재확인)

| Persona | #1 Daily pain | 기존 feature 커버? | 새 feature 필요? |
|---|---|---|---|
| 본과 4학년 (Persona A) | KMLE 공부 + 실습 catch-up | EDU01 (FSRS) ✅ | KMLE 모의고사 모드 (Sprint 4B) |
| 인턴 PGY-1 (Persona B) | **약물 dose 조정 (eGFR 별)** | ❌ 미커버 | **C2 Drug Dose Adjust (Sprint 4A — 즉시)** |
| 전공의 R1-R4 (Persona C) | 보드 시험 + 가이드라인 변경 catch-up | EDU01/F210 ✅ | C5 가이드라인 diff push (Sprint 4B) |
| 전문의 (Persona D) | 외래 5분 + 비대면 영구화 | F230/F340 ✅ | KR03 학회 인증 pill (Sprint 4A) |
| 사용자 명시 요청 | 회진 (rounds) checklist | ❌ 미커버 | **회진 checklist (Sprint 4A)** |

### 1.2 경쟁 분석 신호 (Round 72-83)

- **AMBOSS** = 의대생 lifecycle bridge → KMLE 모의고사 모드로 의대생 lock-in
- **Tonic App (140k 의사)** = European competitor, AI 임상 동반자 — 우리 F210 + HO04 + AI Q&A (F260 deferred) 가 한국 정조준
- **UpToDate "검색 회귀"** = 우리 6ms p95 의 inverse 차별화 (이미 활용 중)
- **Epocrates 약물 강점** = 한국 KFDA / DUR / HIRA 통합 진공 — **C2 가 빈자리**
- **Cadence.care $1B chronic disease** = 우리 F230 (재진 체크리스트) + HM05 (의국 tip) 으로 differentiate

### 1.3 Korean healthcare 2026 정책·트렌드 (Round 83 HEALTHCARE_FUTURE.md)

- 2025-06-21 의료법 21조의2 응급 즉시 송부 → ✅ HO01+HO04 커버
- 2025-10-02 PIPA 23조 매출 3% → ✅ HO04 30일 자동 삭제 + device-only 처리
- 2026-12 비대면 진료 영구화 → ✅ F230 재진 체크리스트 + 추가로 telemedicine handoff 워크플로우 가능
- 2027-2031 의대 정원 +3,342명 비수도권 → ✅ F240 offline cache + HM05 의국 노하우 differentiates

---

## 2. 설계팀 — 인프라·UX·기술 의사결정

### 2.1 기존 인프라 위에 쌓을 수 있는 것 (낮은 risk)

| 후보 | 기존 인프라 | 추가 작업 |
|---|---|---|
| **C2 Drug Dose Adjust** | calc registry (63 calcs), F250 (recommendationKo never), F350 lint | 8개 약물 calc 추가 — 1일 |
| **회진 Checklist** | F230 (재진 체크리스트), checklist store 패턴 | 5개 입원 시나리오 + UI 거의 재사용 — 2일 |
| **HM05 Hospital Tip Card Layer** | HM02 hospital config, HM04 multi-tenant, F210 search index | 새 card type + 의국 도메인 인증 (HM01 위에) — 1주 |
| **KR03 학회 인증 pill** | F210 search result, guidelines-index.json (학회 metadata) | 검색 결과 카드 컴포넌트에 pill — 1일 |
| **EN04 학습 준비도 Score** | EDU01 streak, EN02 daily curation, ackedDates | composite 계산 + Apple Health 3-ring 시각 — 3일 |

### 2.2 새 인프라 필요한 것 (Sprint 4B+)

| 후보 | 필요 인프라 | 복잡도 |
|---|---|---|
| F260 AI Q&A grounded RAG | Claude Sonnet API + 학회 §-header indexing pipeline | 4주 |
| F270 Voice search "Hey GuideOne" | Whisper STT (offline 또는 cloud) + 음성 권한 | 3주 |
| HO02 Voice → I-PASS auto-structuring | Whisper + Claude + I-PASS 5-field parser | 4주 |
| HO03 24h encrypted handoff transport | E2E crypto (round-69 sodium 위) + backend Pages | 6주 |
| KMLE 모의고사 모드 | KMLE 기출 (저작권 회피 — keyword anchor only) + timed exam UI | 6주 |
| C2+HIRA OpenAPI (full) | HIRA OpenAPI 인증 + 30+ 약물 reviewer signoff | 4주 |

### 2.3 SaMD 가드 — 모든 신규 feature 공통

- F250: `recommendationKo: never` 컴파일 enforce
- F350 ESLint: 4 rules (action verbs, disclaimer, citation, quote length)
- F120 DisclaimerFooter 모든 임상 화면
- 권고/처방/시행/투여/진단 verb 0건
- 식약처 디지털의료제품법 align (의료기기 회피)

### 2.4 디자인 시스템 일관성 (DS01-02 위)

- DS01 token 모든 신규 feature 적용 (`bg-token-*`, `text-token-*`)
- DS02 atom 우선 사용 (Button/Badge/Pill/IconButton)
- Pretendard variable font
- Coral secondary marketing-only (in-app 회피 — clinical neutrality)

---

## 3. Sprint 4A 우선순위 (즉시 시작, 4주 안 완료 가능)

### 3.1 C2 Drug Dose Adjust (Round 105 — 이번 라운드 즉시)

**Why now**: 인턴 페르소나 #1 daily activity. 기존 calc 인프라 위 확장만 필요. 1일 작업.

**Scope (light v1)**:
- 8 약물:
  1. Metformin (eGFR 별 — STOP <30, 감량 30-45)
  2. Vancomycin (체중 + Cr-clearance 기반 trough target)
  3. Apixaban (NOAC — 연령+Cr+체중 3-criterion 감량)
  4. Rivaroxaban (NOAC — eGFR 단일 변수)
  5. Enoxaparin (예방 vs 치료 + eGFR)
  6. Lisinopril (ACE-I — 초기 용량 신기능별)
  7. Spironolactone (K-sparing — eGFR + K)
  8. Gentamicin (extended-interval — Cr-clearance)
- Tier label: "정상 신기능" / "감량" / "사용 보류" — 모두 명사형, 0 action verbs
- Output: 추정 용량 + tier + 학회 가이드라인 deep link
- F120 DisclaimerFooter 결과 화면

**Deferred to v2**:
- HIRA OpenAPI 의약품정보 통합
- DUR 상호작용 자동 검사
- 30+ 약물 (현재 8개)
- Reviewer signoff (clinical-validator agent)

### 3.2 회진 Checklist (Round 106)

**Why now**: 사용자 명시 요청 ("회진 체크리스트"), F230 (재진) 패턴 재사용.

**Scope**:
- 5 입원 시나리오:
  1. 폐렴 입원 환자 일일 회진
  2. 심부전 입원 환자
  3. 만성신장병 입원
  4. 당뇨병 입원
  5. 뇌졸중 (acute stroke)
- 각 시나리오: 일일 reminder 5-7 항목 (vitals 확인 / lab 검토 / 약물 review / 합병증 screening)
- 체크 상태 device-local AsyncStorage
- F230 컴포넌트 재사용 (5일치 history 추가)

### 3.3 HM05 Hospital Tip Card Layer (Round 107)

**Why**: round-83 KOREAN_SUPERAPP "의국 노하우" 정조준. AMBOSS lifecycle bridge 핵심.

**Scope**:
- 새 card type: `tip` (vs 기존 `card`)
- HM01 verified physician + hospital domain 일치 시만 작성/조회
- 학회 가이드 카드 (파란 badge) ↔ 의국 tip 카드 (회색 badge) 명확 분리
- "학회 우선" 면책 footer
- 분쟁 report 버튼

### 3.4 KR03 학회 인증 pill + D-day (Round 108)

**Why**: round-83 KOREAN_SUPERAPP — Coupang 로켓·Naver 영수증 스타일 신뢰 시그널.

**Scope**:
- F210 search result 카드에 pill 추가: "한국심장학회 ☑️ 2024-11 발행"
- D-day 카운터: 마지막 갱신 + 다음 학회 발표 추정 (90/180일 룰)
- 90일 미갱신 → 노란 경고 / 180일 → 빨강

---

## 4. Sprint 4B (Sprint 4A 후, 4주)

| Order | Feature | Effort |
|---|---|---|
| 1 | EN04 학습 준비도 0-100 + Three-Ring | 3일 |
| 2 | C5 가이드라인 변경 diff + 카톡 push | 2주 |
| 3 | KMLE 모의고사 모드 | 4주 |
| 4 | DS04 Apple spring-physics motion | 3일 |

---

## 5. Sprint 4C (장기 — 6-12주)

| Feature | 의존성 |
|---|---|
| F260 AI Q&A grounded RAG | Claude Sonnet API budget |
| F270 Voice search | Whisper STT + 권한 UX |
| HO02 Voice → I-PASS | Whisper + Claude + parser |
| HO03 24h encrypted handoff transport | E2E crypto + backend |
| C2+HIRA full integration | HIRA 인증 + reviewer signoff |

---

## 6. 핵심 인사이트

`★ Educational insight ────────────────────────`
**왜 Sprint 4A 가 모두 "기존 인프라 위 확장" 인가**:
- C2 → calc registry (63 → 71)
- 회진 → checklist 패턴 (1 → 6 시나리오)
- HM05 → HM02 hospital config + HM04 multi-tenant + F210 search
- KR03 → F210 search result component
- EN04 → EDU01 streak + EN02 curation 데이터

각자가 **새 데이터 모델 X, 새 backend X, 새 라이브러리 X**. 1주 내 모두 ship 가능. **Compound effect** — 누적된 18 features 가 leverage 되어 추가 feature 가 점점 더 빨라짐. 이게 "platform" thinking.
`─────────────────────────────────────────────`

---

## 7. 실행 순서 (이번 세션)

1. **본 plan commit** + push
2. **C2 Drug Dose Adjust** 즉시 구현 (8 약물) — 이번 세션 안 완료
3. 다음 세션: 회진 Checklist + HM05 + KR03 순차 위임 (한도 reset 후)

---

*작성: orchestrator (조사팀 + 설계팀 통합) · 검토 예정: clinical-validator (C2 약물 reviewer signoff Sprint 4 v2 시) · 다음 갱신: Sprint 4A 완료 후*
