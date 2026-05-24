# R195 Feature Synthesis — Research × Persona-100 Cross-Reference

> **2개 독립 입력**:
> - `docs/research-doctor-pain-points-2026.md` (303줄, web/논문/SNS 80+ 출처)
> - `docs/persona-100-impact.md` (582줄, 248 페르소나 daily-life simulation)
>
> **목적**: 양쪽 모두 top 3 로 합의되는 feature 만 우선 구현 → 베타 사용자가 즉시 가치를 체감하도록 한다.

---

## 만장일치 Top 3 (research + persona-100 모두 1순위)

### 1. **F080 가이드라인 개정 알림 + "Recently Changed" 배지** ⭐⭐⭐

**Research 근거 (severity: high)**:
- "고혈압 정의·목표혈압이 JNC7·8·ESH/ESC·ACC/AHA 거치며 빈번하게 변해왔다" (KMLE 게시판 인용)
- "어느 게 최신인지 의사가 매번 직접 추적"

**Persona-100 근거**:
- 50 personas 가 #1 missing feature 로 지목
- features.json 에서 F080 = `passing: false`

**Combined priority**: **1순위** — 가장 낮은 구현 비용 + 가장 높은 다중 personas 임팩트

**구현 범위**:
- `published_date`, `superseded_by`, `changed_recently_6mo` 메타데이터 (665 entries 의 일부만 채우면 됨)
- `RecentlyChangedBadge.tsx` 신규 atom — 6개월 이내 개정 entry 에 노출
- `GuidelineRow` + 검색 결과 + detail screen 에 wire
- (옵션) 사용자가 follow 한 분과 가이드라인 개정 시 push 알림 — Phase 2

**Persona 임팩트**: R3-R4 전 분과 + 펠로우/교수 + 본과4 PK (시험·실습 동시 부담)

---

### 2. **외래 5분 Quick-Card 통합** ⭐⭐⭐

**Research 근거 (severity: critical)**:
- 외래 일평균 52.2명, 한 환자 약 4-5분
- "<30초 응답 latency" 가 #1 추천 기능

**Persona-100 근거**:
- 60 personas 가 most-requested integration 으로 지목
- 가이드라인 + 약물 + ICD-10 코드 + 메모 = **한 화면**

**Combined priority**: **2순위** — 임팩트는 가장 크지만 구현 비용도 중간

**구현 범위**:
- 검색 결과에서 한 entry 탭 → 1-tap **"외래 카드"** 모드
- 화면 구성: (a) 가이드라인 1-line summary (≤80자) + 출처 / (b) 관련 약물 dose / (c) ICD-10 코드 / (d) 즉시 메모 input
- R129 `CardLongPressPreview` 컴포넌트 확장 또는 별도 organism
- offline cache (이미 있는 3-level fallback 활용)
- 시간 측정: tap → 화면 표시 < 1초 목표

**Persona 임팩트**: 외래의 전 분과 (개원의 11/11 + 외래 진료 R3-R4)

---

### 3. **확장 Dose Calculator (소아·NICU·신장 통합)** ⭐⭐⭐

**Research 근거 (severity: high)**:
- B1 dose adjustment — 내과·응급 R1-R2 가장 자주 보고됨
- Renal dose calc 가 #4 추천 기능

**Persona-100 근거**:
- 35 personas (소아·NICU·신생아 모두) 가 dose calc v2 deferred 를 #1 미해결로 지목
- 기존 F167 (약물 dose calc) 확장 필요 — eGFR + 체중 외 신생아 GA, 미숙아 체중·일령 보정

**Combined priority**: **3순위** — 구현 시 다른 페르소나에도 즉시 spillover

**구현 범위**:
- 기존 `mobile/app/calc/` 약물 calculator 확장
- 추가 input: 신생아 GA (gestational age), 미숙아 일령, 체중 percentile
- 약물별 적정 용량 범위 출력 — F250 가드 통과 위해 "참고 조정값" 표현
- 신장기능 (eGFR Cockcroft-Gault vs CKD-EPI) 자동 계산 helper

**Persona 임팩트**: R1-R2 내과 + 소아 R1-R4 + 응급 + 신생아 NICU + 산부인과

---

## Tier 2 — 합의 약함, but 구체적 sub-domain 강함

### 4. 국제↔한국 가이드라인 Cross-Reference 카드 (Research #2)
- R2-R4 신장·심혈관 한정 (KDIGO → 신장학회 차이 명시)
- Tier 1 의 #2 (외래 quick-card) 안에 sub-card 로 포함 가능 → 별도 라운드 불필요

### 5. 시나리오 태그 강화 검색 (Research #7)
- 인턴·R1·본과4 PK 임팩트
- "CC: chest pain" → 관련 가이드라인 + 점수 자동 추천
- 외래 quick-card 의 진입 path 로 통합 가능

### 6. PDF page anchor 딥링크 (Research #5)
- 모바일 헤비유저 한정 — Personal Library (R191) 와 일부 overlap
- Phase 2 라운드로 분리

### 7. <30초 latency 목표 (Research #1)
- "Feature" 라기보다 architectural goal
- 다른 모든 기능에 반영되는 성능 KPI

---

## 페르소나-100 이 추가로 캐낸 secondary 미해결 영역

| 미해결 영역 | 페르소나 수 | 비고 |
|---|---|---|
| **개원의 청구 카드** (산재/자보/실손/비급여) | 11/11 개원의 | priv market 진입 핵심 — 별도 라운드 (R196) |
| **연구자 PubMed alert / citation manager** | 13/13 연구자 | "R109+ planned" 미구현 — 별도 라운드 |
| **한국 분과 보드 prep SR 카드** | 30+ R3-R4 | EDU01 (KMLE/Anki) 와 별개 — 별도 라운드 |

---

## R195 라운드 — 구현 순서 + 예상 비용

### Phase A (이번 라운드 — 작은 commit, 빠른 출시)
**F080 "Recently Changed" 배지 + push 알림 stub**
- 신규 atom 1개 (`RecentlyChangedBadge.tsx`)
- 메타데이터 schema 확장 (`changed_recently_6mo: boolean` computed)
- `GuidelineRow` + 검색 결과 wire
- backend push 알림 endpoint stub (Phase 2 에서 cron + Expo push token)
- 예상: ~2-3시간, ~10개 file 영향

### Phase B (이어지는 라운드 — 큰 작업)
**외래 5분 Quick-Card 통합 organism**
- 신규 organism 1개 (`OpdQuickCard.tsx`)
- guideline + drug + icd10 + 메모 통합 데이터 paths
- 화면 spec 디자인 (≤1초 표시 목표)
- 예상: ~6-8시간, ~25개 file 영향

### Phase C (그 다음 라운드)
**확장 Dose Calculator (소아·NICU·신장 통합)**
- `mobile/app/calc/` 화면 확장
- 신생아 GA + 미숙아 보정 input
- 약물별 dose 표 데이터 보강 (~30개 약물)
- 예상: ~4-6시간, ~15개 file 영향

---

## 페르소나 검증 루프

각 Phase 후 100+ persona 재검증:
1. 구현 완료 → 페르소나 daily-life impact 재계산
2. 새로 해결된 friction 마킹
3. 발견된 새 friction 별도 backlog
4. 다음 Phase 우선순위 재정렬

목표: Phase A 후 50+ persona 가 friction "해결됨" 으로 mark.

---

## SaMD / 저작권 가드 (Rule C + F250)

- **Recently Changed 배지**: 메타데이터만 — 본문 X. ✅ Rule C 통과
- **외래 Quick-Card**: 가이드라인 1-line summary 가 "권고/시행/처방" 동사 사용 시 F250 컴파일 차단됨. "참고 정보" 표현 강제. ✅
- **확장 Dose calc**: 출력은 "참고 조정값", "용량 범위" 만. "처방", "투여" 단어 X. ✅ F250 통과

모든 구현이 SaMD 회피 + 저작권 안전선 유지.

---

## 본 라운드 결론

**바로 이번 commit 으로 구현 시작**: Phase A (F080 Recently Changed 배지).
- 가장 cheap 한 구현
- 가장 많은 persona 가 #1 missing 으로 지목
- features.json 의 F080 = false → true 로 플립 가능

이어서 페르소나 검증 → Phase B → 페르소나 검증 → Phase C 순서로 자율 진행.
