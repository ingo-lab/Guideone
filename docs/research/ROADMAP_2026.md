# GuideOne 2026 Roadmap — 5 Research Reports 종합

> **목적**: 2026-05-08 자 5개 리서치 리포트 (clinical competitors / education competitors / Korean personas / healthcare future / company structures) 의 결론을 단일 sprint plan 으로 통합.
> **방법**: 각 리포트의 top-priority 항목 cross-reference → 중복(convergence) = 강력 신호 → 단일 우선순위 매기기.
> **연관**: [`COMPETITORS_CLINICAL.md`](COMPETITORS_CLINICAL.md) · [`COMPETITORS_EDUCATION.md`](COMPETITORS_EDUCATION.md) · [`USER_PERSONAS_KR.md`](USER_PERSONAS_KR.md) · [`HEALTHCARE_FUTURE.md`](HEALTHCARE_FUTURE.md) · [`COMPANY_STRUCTURES.md`](COMPANY_STRUCTURES.md)
> **작성일**: 2026-05-08 (시험 끝나는 시점에 맞춤 — Sprint 0 즉시 시작 가능)

---

## 1. Convergence Map — 5 리포트가 동시에 말하는 것

| 신호 | Clinical | Education | Personas | Future | Structure | 결론 |
|---|---|---|---|---|---|---|
| 한국 가이드라인 인덱스 (deep-link) | **#1 진공** | "KMLE-가이드라인 anchor 진공" | 4개 페르소나 모두 #1 | F210 9.7 | UpToDate 16년 specialty-only 패턴 | **즉시 P0** |
| Score-only output (`recommendationKo: never`) | "한국 의료법상 가장 안전" | — | 인턴/전공의 daily | F250 9.4 | — | **컴파일 타임 enforce 즉시** |
| Calculator → SR Card auto-gen | — | **유일 차별화** ("no competitor has this") | — | — | — | **AMBOSS-killer feature** |
| Offline-first cache | UpToDate MobileComplete 1.3GB→GuideOne <1MB | — | 인턴 당직 #1 | F240 9.0 | Epocrates moat | **Sprint 1 P0** |
| 재진 follow-up checklist | — | — | 전문의 외래 #1 | F230 9.1 | — | **2026-12 비대면 영구화 fit** |
| AMBOSS-style cross-link UX | "25/25 impact-effort" | "lifecycle bridge" | — | — | "lifecycle = moat" | **DESIGN.md V2 적용** |
| 검색 p95 < 200ms | UpToDate 회귀의 inverse | — | 5초 룩업 #1 | — | — | **acceptance 박기** |
| 한국 society partnership (KAMS/KoMGI) | "유일한 인덱스 moat" | "분과학회 파트너십" | — | RB-1 10x | "AMBOSS 90% market share" | **시험 후 partnership-coordinator** |

**핵심 통찰**: 5개 리포트가 모두 *"한국어 학회 가이드라인 deep-link 검색 + score-only 계산기 + 오프라인 캐시"* 를 GuideOne 의 정조준 포지션으로 가리킴. 이건 우연이 아니라 **시장의 빈 자리** — 글로벌 앱은 한국어 X, 한국 KMLE 앱은 가이드라인 X, EMR 통합 앱은 SaMD 위험 ↑.

---

## 2. Top 12 — 통합 우선순위 (Sprint 0 → 3)

각 feature 점수: `Convergence(몇 리포트가 추천?)` × `Korea fit` × `Build effort (10=쉬움)` × `User value`. **굵은 점수**는 5개 리포트 중 4+개에 등장.

| # | ID | 기능 | Conv. | Score | Sprint | 차별화 출처 |
|---|---|---|---|---|---|---|
| 1 | **F210** | 한국어 가이드라인 검색 (citation-pinned, deep-link) | **5/5** | **9.7** | 0 | C1+C5+P1+F210+S1 |
| 2 | **F250** | Score calc + `recommendationKo: never` (컴파일 enforce) | **4/5** | **9.4** | 0 | C1+P2+F250+S2 |
| 3 | **F340** | 북마크 + 외래 5분 quick-card (1-탭 20개) | **3/5** | **9.0** | 0 | C2+P-cross+F340 |
| 4 | **F230** | 재진 follow-up 체크리스트 (만성질환 GP) | **3/5** | **9.1** | 0 | P4(전문의)+F230+비대면영구화 |
| 5 | **EDU01** | FSRS 간격반복 카드 (Anki AnKing 패턴) | **3/5** | **8.9** | 0 | E1+E5+P1(KMLE) |
| 6 | **EDU02** | 계산기 결과 → SR 카드 auto-gen (**unique**) | **2/5** | **9.0** | 1 | E2 only — but unique=high impact |
| 7 | **F240** | 오프라인 first cache (전 라이브러리 <1MB) | **3/5** | **9.0** | 1 | C1+P2(인턴 당직)+F240 |
| 8 | **F350** | Disclaimer/copyright build-time linter | **2/5** | **8.4** | 0 | C-legal+F350 (foundation) |
| 9 | **C2** | 약물 dose 계산기 (신/간 조정 + KFDA + DUR) | **3/5** | **8.8** | 1 | C1(Epocrates void)+P2+F290 |
| 10 | **C5** | 가이드라인 변경 diff + 카톡 push | **2/5** | **8.5** | 1 | P3(전공의 보드)+P4(전문의)+C5 |
| 11 | **F260** | AI Q&A grounded (RAG over 학회 §-headers) | **2/5** | **8.4** | 2 | F260+E12(AI tutor) |
| 12 | **EDU03** | 데일리 15분 리뷰 피드 (SR + KMLE 5Q + 카드 1) | **2/5** | **8.6** | 2 | E5+P1(학생 daily) |

**Sprint 0 (3주, 시험 직후)**: #1 #2 #3 #4 #5 #8 — 6개. 이것만 하면 즉시 *진짜 daily 앱*.
**Sprint 1 (4주, 2026 Q3)**: #6 #7 #9 #10 — 4개. 차별화 강화.
**Sprint 2 (4주, 2026 Q4 v1.0 launch)**: #11 #12 + acquisition.
**Sprint 3+ (2027)**: voice, EMR 통합, partnership 학회 카드.

---

## 3. Sprint 0 상세 명세 (즉시 시작)

### 3.1 F210 한국어 가이드라인 검색
**Why now**: 5/5 리포트 동시 추천. UpToDate 의 *"used to be instant but now takes ages"* 회귀의 inverse.

**MVP scope (3주)**:
- 30개 한국 학회 (KAMS 산하 26 + KoMGI + KAFM 등) → guideline-pipeline-engineer 가 파싱한 §-header 인덱스 (이미 `content/samples/guidelines-index.json` 기반)
- minisearch (이미 mobile/package.json 에 있음) + Korean tokenizer (한국어 의학 용어 388개 synonym 이미 있음, `mobile/src/data/synonyms.ts`)
- 결과 카드: 학회명 + 가이드라인 제목 + § 제목 + 권고등급 + "학회 사이트로" deep-link 버튼
- **Citation 강제**: 결과 카드에 학회 출처 + 발행연도 + URL 미표시 시 build-time fail (F350 으로 후술)

**Acceptance**:
- p95 검색 응답 < 200ms (cold cache 포함)
- 검색어 *"고지혈증"* → 한국지질·동맥경화학회 + 대한내과학회 + 가정의학회 결과 모두 노출
- 결과 카드 클릭 → 학회 사이트 새 탭, 본문은 GuideOne 안에 저장 X (저작권 가드)
- 검색 history → settings/검색기록 (개인 device only, 서버 X)

**파일**:
- `mobile/app/(tabs)/search.tsx` (이미 존재 — 확장)
- `mobile/src/features/search/koreanGuidelineSearch.ts` (신규)
- `content/samples/guidelines-index.json` (확장 — 현 5개 → 30개)

---

### 3.2 F250 Score Calc + `recommendationKo: never`
**Why now**: 4/5 리포트, 식약처 디지털의료제품법 (2025) 의 SaMD 회피의 컴파일타임 baseline.

**MVP scope (1주)**:
- TypeScript discriminated union: `type ScoreTier = { ... recommendationKo: never }` — 어떤 score 도 한국어 권고 X
- 기존 11개 calculator (CHA2DS2-VASc, GRACE, Killip, Wells, MELD, Child-Pugh, qSOFA, CURB-65, NIHSS, GCS, TIMI) 에 적용
- 결과 화면: 점수 + tier (low/mid/high risk) + "학회 가이드라인에서 다음 단계 보기" deep-link **만**
- "처방", "권고", "시행", "투여" 등 한국어 action verb → ESLint custom rule 로 차단

**Acceptance**:
- `npm run lint` 가 score component 안 action verb 발견 시 fail
- 11개 score 결과 화면 모두 **점수만** 출력 (action 어구 0개)
- E2E test: 각 score 결과 화면 텍스트에 banned word list 부재 검증
- F120 면책 footer 모든 score 화면 표시

**파일**:
- `mobile/src/features/score/types.ts` (확장 — `ScoreTier.recommendationKo: never`)
- `.eslintrc.cjs` (custom rule 추가)
- `mobile/tests/scores/no-action-verbs.test.ts` (신규)

---

### 3.3 F340 북마크 + 외래 5분 quick-card
**Why now**: feasibility 10/10, 1 sprint, DAU 견인 — Persona 4 (전문의 외래) #1 daily.

**MVP scope (2주)**:
- 모든 카드/계산기/검색결과에 "★ 북마크" 버튼
- Bookmarks 탭 (이미 `mobile/app/bookmarks.tsx` 존재 — 확장)
- 북마크 카드 = mini view (큰 카드의 1/3 크기) + 1-탭 → 풀 카드
- 정렬: 최근 사용 / 알파벳 / 카테고리 / 빈도 (4개)
- 빈도 정렬 = "내 top 20" 자동 생성 (사용 기록 기반)

**Acceptance**:
- 100개 북마크 시 list 렌더 < 100ms
- 검색 (Bookmarks 탭 안에서) p95 < 50ms
- "내 top 20" 자동 생성 — 7일 내 사용 빈도 기준
- 비로그인 (guest mode) 도 device local 북마크 가능

**파일**:
- `mobile/app/bookmarks.tsx` (확장)
- `mobile/src/stores/bookmarks.ts` (신규 — Zustand)
- `mobile/src/db/bookmarks.ts` (Drizzle migration)

---

### 3.4 F230 재진 follow-up 체크리스트
**Why now**: 2026-12-24 비대면 진료 영구화 + Persona 4 (전문의 외래) 사용 시점 fit.

**MVP scope (2주)**:
- 만성질환 5개 (HTN, DM2, 이상지질혈증, COPD, 만성신장병) — 학회 가이드라인 follow-up §
- 체크리스트 = 환자 정보 입력 X, **의사용 reminder** 만 (e.g. "DM2 - HbA1c last check?", "혈압 2회 측정?")
- 결과 = 체크박스 → 자기 PDF 출력 (의사 본인 카드용) + 학회 가이드라인 §X.Y 인용

**Acceptance**:
- 5개 만성질환 모두 체크리스트 + 학회 출처 인용
- PHI 입력 필드 0개 (자동 lint 검증)
- F120 면책 footer 표시
- 인쇄 PDF 1초 이내 생성

**파일**:
- `mobile/app/checklist/[disease].tsx` (신규)
- `content/samples/follow-up-checklists.json` (신규 — content-curator 작업)
- `mobile/src/features/checklist/pdfExport.ts` (신규)

---

### 3.5 EDU01 FSRS 간격반복 카드
**Why now**: Anki/AnKing USMLE +4-13점 evidence base, 한국 시장 0개 적응형 SR.

**MVP scope (3주)**:
- FSRS algorithm (free open-source — Python ts-fsrs 포팅) → SQLite SR queue
- 카드 = 가이드라인 § 단위 (front: § 제목 / back: 핵심 권고 한 줄 + 학회 출처)
- 평가: 4-tier (다시 / 어려움 / 보통 / 쉬움) → FSRS 간격 자동 조정
- 일일 한도: 학생/인턴 50개, 전공의/전문의 20개 (default 설정)

**Acceptance**:
- FSRS retention 추정값 0.9 (90%) 유지
- 첫 1주 후 카드 누적 ~150개 가능 (5개 학회 × 30 §)
- "지난 7일 retention" 차트 표시
- 비로그인도 device-local SR 가능

**파일**:
- `mobile/src/features/sr/fsrs.ts` (신규)
- `mobile/src/db/srCards.ts` (Drizzle)
- `mobile/app/learn/sr.tsx` (신규)

---

### 3.6 F350 Build-time Disclaimer Linter
**Why now**: 모든 위 feature 의 안전 baseline, 1주 미만, foundational.

**MVP scope (3일)**:
- ESLint custom rule: 모든 score/checklist/calc/AI 결과 화면 component 가 `<DisclaimerFooter />` 렌더 검증
- Build-time fail 조건:
  - DisclaimerFooter 누락
  - "처방"/"권고"/"시행"/"투여"/"진단" 한국어 action verb 사용 (with allow-list for 인용 context)
  - 학회 가이드라인 인용 시 출처 (학회명 + URL + 연도) 누락
  - 15+ 단어 직접 인용 (저작권 가드)
- CI 통합 (GitHub Actions `mobile-test.yml`)

**Acceptance**:
- 11개 기존 score, F210 검색, F230 체크리스트, EDU01 SR 카드 모두 통과
- 의도적 violation PR 시 CI fail (test PR 1개 만들어 검증)
- `npm run lint` 가 lint rule 도 같이 실행

**파일**:
- `eslint-rules/no-action-verbs.js` (신규)
- `eslint-rules/require-disclaimer-footer.js` (신규)
- `eslint-rules/require-citation.js` (신규)
- `.eslintrc.cjs` (custom rule 등록)

---

## 4. Sprint 1 — 차별화 강화 (4주, 2026 Q3)

### 4.1 EDU02 계산기 → SR 카드 auto-gen (**unique killer**)
유일하게 1개 리포트 (Education) 만 추천했지만 — 어떤 경쟁사도 안 함, structural moat 가능.

**아이디어**: CHA2DS2-VASc 계산 후 결과 화면에 *"이 케이스 SR 카드 추가"* 버튼. 카드 = 환자 변수 (anonymized) + 점수 + 학회 권고. 1주일 후 retest. → 모든 임상 도구 사용이 학습으로 이어짐.

**Build effort**: 2주 (FSRS 구현 후 wiring). **User value**: 9/10.

### 4.2 F240 Offline-first cache
모든 카드/계산기/검색 인덱스를 device-local SQLite. < 1MB total (Epocrates 1.3GB 의 0.1%).

**Build effort**: 2주. minisearch index 이미 client-side, 가이드라인 인덱스 메타데이터만 동기화.

### 4.3 C2 약물 dose 계산기 (KFDA + DUR)
Cockcroft-Gault / MDRD / CKD-EPI + 30개 흔한 약물. **Korean DUR + 보험급여 통합** = Epocrates 가 절대 못 함.

**Build effort**: 4주 (HIRA OpenAPI 연동 + content-curator 30개 약물 + reviewer signoff).

### 4.4 C5 가이드라인 변경 diff + 카톡 push
학회별 v버전 변경 자동 감지 → 1-pager diff (메타데이터만, 본문은 학회 사이트 deep-link) → 카카오 i Open Builder 으로 push.

**Build effort**: 3주 (i Open Builder 학습 + diff 알고리즘 + content QA).

---

## 5. Sprint 2 — v1.0 Launch (4주, 2026 Q4)

### 5.1 F260 AI Q&A grounded (RAG)
Claude Sonnet + RAG over 학회 §-header. **본문 X 보장** — RAG corpus 가 메타데이터/§제목/권고 string 만, 본문 0줄.

**SaMD 회피**: 답변 끝에 *"이 답변은 가이드라인 §X.Y 의 메타데이터를 인용한 것이며 임상 결정의 근거가 될 수 없음"* footer 강제.

### 5.2 EDU03 데일리 15분 리뷰 피드
SR queue + KMLE 5문제 + 가이드라인 카드 1개 = 정확히 15분 분량. 알람 default 21:00.

### 5.3 Acquisition Sprint
**Tactic 1 (Agent 5)**: 8개 의대 동아리 free institutional deal — 30만원/교 × 8 = ₩240만원 → 1,600 활성 학생 → 졸업 후 10% 변환 = 160 paid physicians.

**Tactic 2**: 메디게이트 sponsored banner (1개월 ₩300-500만원) + 카톡 응급의학/내과/가정의학 오픈채팅 organic seeding.

**v1.0 launch metric**: MAU 2,000 (학생 1,500 + 의사 500).

---

## 6. 전략적 결정 (Decision Log)

### 6.1 분과 focus: **응급의학 + 가정의학** (Agent 5 결론)
**Why**:
- 응급의학 = 인턴/전공의 daily, 시간 압박 = reference 사용 빈도 최고
- 가정의학 = 비대면 진료 영구화의 first beneficiary, GP persona 1순위
- 두 분과 모두 한국 학회 가이드라인 풍부 (KSEM, KAFM)
- 일반 분과보다 protocol-driven = 카드화 쉬움

**Phase 1 의 다른 분과 (내과/외과/소아 등) — Phase 2 (2027) 까지 보류.**

### 6.2 가격 전략: **AMBOSS 모델 + 한국 적정 가격**
- 의대생 (Free → ₩9,900/월 PGY-1 까지)
- 전공의 (₩14,900/월 R1-R4)
- 전문의 (₩29,900/월)
- 학회 institutional ($$$ 별도 sales)
- AMBOSS Student Life $0.55/일 = 약 ₩720/일 = ₩21,600/월 → 한국 적정 가격은 ~50% (₩9,900-14,900)

### 6.3 Lifecycle bridge 핵심 원칙
**한 사용자가 의대생 (KMLE prep) → 인턴 (술기/응급) → 전공의 (보드) → 전문의 (외래) 까지 동일 앱 유지**.
- 의대생: KMLE 카드 + 가이드라인 학습 모드 + 무료
- 전공의: 보드 시험 prep + 술기 + 임상 reference + ₩14,900
- 전문의: 외래 quick-card + AI Q&A + ₩29,900

이 bridge 가 진짜 moat — 5년 후 의대생 1만명이 paid 전공의 → 전문의로 자연 변환.

### 6.4 No-SaMD 절대 원칙
- score-only output, action verb 0개, RAG 답변에 reference disclaimer 강제
- 식약처 사전 협의 (legal-counsel + compliance-officer) 시험 후 우선
- 모든 AI 기능은 *"학습 mode" / "reference mode"* 라벨 부착, "decision support" 라벨 X

---

## 7. 측정 가능한 성공 지표

| 시점 | 지표 | 목표 |
|---|---|---|
| Sprint 0 끝 (2026-06) | F210 검색 p95 | < 200ms |
| Sprint 0 끝 | EDU01 첫 7일 retention | > 60% |
| Sprint 1 끝 (2026-08) | MAU | 500 (의대생 dominant) |
| Sprint 2 끝 (2026-10) | MAU | 2,000 |
| Sprint 2 끝 | Paid conversion | 5% (~100 paid) |
| 2027 Q1 | MAU | 5,000 |
| 2027 Q1 | Community Lead 채용 트리거 | team 10명 + MAU 5K |

---

## 8. Risk Register (Top 5)

| # | Risk | Mitigation | Owner |
|---|---|---|---|
| 1 | 학회 partnership 거절 (KAMS) | manual indexing + RB-1 plan B (개별 학회) | partnership-coordinator |
| 2 | 식약처 SaMD 분류 (예상치 못한) | 사전 협의 + score-only baseline | compliance-officer |
| 3 | UpToDate 한국 진출 (2027+) | 의대생 deep moat 100k 까지 가속 | orchestrator |
| 4 | 닥터나우/굿닥 self-build reference | B2B2C SDK pivot (RB-2) | partnership-coordinator |
| 5 | 콘텐츠 reviewer scaling (분과 수 ↑) | community reviewer model + AI assistive draft | content-curator |

---

## 9. 다음 단계 (Sprint 0 즉시 실행)

1. **2026-05-08 (오늘)**: features.json v1 갱신 (F210, F250, F340, F230, EDU01, F350 추가)
2. **2026-05-09**: build agent 위임 — F250 (1주) + F350 (3일) 병렬
3. **2026-05-12**: F340 (2주) 시작
4. **2026-05-15**: F210 (3주) 시작 + EDU01 FSRS (3주) 시작 — 병렬
5. **2026-05-22**: F230 (2주) 시작
6. **2026-06-08 (4주차)**: Sprint 0 demo → 5명 사용자 인터뷰 (Persona 검증)
7. **2026-06-15**: Sprint 1 시작 (EDU02, F240, C2, C5)

**Owner**: orchestrator → product-manager (features.json 갱신) → mobile-dev/backend-dev (구현) → test-engineer → qa-verifier.

---

*작성: orchestrator · 검토 예정: product-manager + solution-architect + legal-counsel · 다음 갱신: Sprint 0 demo 후 (2026-06)*
