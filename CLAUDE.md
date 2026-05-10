# GuideOne (= INGO Clinical 의 1차 구현)

> **한 줄로**: 한국 임상진료지침을 **링크 기반으로 인덱싱**하고, **저작권 안전한 임상 도구 (점수 계산기·약물 계산기·진단 기준)** 를 제공하는 의대생·전공의·임상의용 모바일/데스크톱 앱.

본 파일은 Claude Code 가 매 세션 시작 시 자동 로드하는 프로젝트 brief. 이거 한 장만 보면 어떤 Claude 세션이든 즉시 작업 시작 가능.

> **⚠️ 작업 시작 전 필독**: [`docs/LEGAL.md`](./docs/LEGAL.md) — 저작권·의료기기·면책 가드. 코드/콘텐츠 PR 마다 §5 체크리스트 적용.

---

## 🛡️ 무조건 적용 Rules (Darren 의 명시 지시 — 새 세션에서도 자동 적용)

### Rule A: 전체 팀 무조건 병렬 실행

**모든 신규 feature / research / design 작업은 다음 에이전트들을 병렬로 동시 실행한다**:

1. **Research agent** (general-purpose) — 시장·사용자·경쟁 신호 조사
2. **Design / Architecture agent** (general-purpose 또는 solution-architect) — 데이터 모델 + UX + 인프라 설계
3. **Build agent** (mobile-dev / backend-dev) — 즉시 구현 가능한 부분
4. (선택) **Marketing agent** — 브랜드/콘텐츠/획득 영역에서 필요 시
5. (선택) **Test agent** — TDD 가 필요한 영역

**예외 없음**: 작은 PR 도 최소 research + build 동시. 단일 에이전트 시퀀셜 진행은 시간 낭비.

**한도 제약 fallback**: agent 한도 도달 시 직접 구현하되, 팀 spec (research / design / build) 을 머릿속에서 분리해서 작업.

### Rule B: 의사 페르소나 — 무조건 풀 카테고리 검증

**모든 user-facing feature 는 다음 페르소나 라이브러리에 대해 daily-life impact 검증** ([`content/personas/library.json`](./content/personas/library.json)):

| Category | 분류 | 최소 |
|---|---|---|
| **실습생** | 본과3 / 본과4 / 재수생 | 3 |
| **인턴 (PGY-1)** | rotation: ER/IM/Sx | 3 |
| **레지던트 R1** | 분과별 (내·외·소·산·정·신·응급·가정·마취) | **각 분과 × 3** |
| **레지던트 R2** | 분과별 | **각 분과 × 3** |
| **레지던트 R3** | 분과별 | **각 분과 × 3** |
| **레지던트 R4** | 분과별 (R4 없는 분과 제외) | **각 분과 × 3** |
| **교수님 / 펠로우** | 분과별 | **각 분과 × 3** |
| **연구자** | 임상 / 기초 / 통계 | 3 |

**총 ~150 페르소나** — 신규 feature design 시 **최소 5 페르소나** 에 대한 daily-life impact 검증.

**유지**: 페르소나 추가/수정은 PR 로 — `content/personas/library.json` schema 따름.

### Rule C: SaMD / 저작권 / 면책 (기존 룰)
- F250 (`recommendationKo: never`) 컴파일 enforce
- F350 ESLint 4 룰 (action verbs / disclaimer / citation / quote length)
- F120 DisclaimerFooter 모든 임상 화면
- 가이드라인 본문 0 byte 저장 (메타데이터 + deep link 만)

---

## 현재 상태 (2026-05-10)

- **Phase**: 0 demo → Phase 1 베타 전환 중. Rounds 116-118 ClinRef + Design system shipped. TypeScript strict 0 errors.
- **GuideOne ≡ INGO Clinical 구현체**: 같은 코드베이스, 같은 GitHub repo. 이름은 GuideOne 유지, 스펙은 ingo_clinical 따름.
- **저작권 회피 핵심 전략**: 가이드라인 본문은 절대 DB·코드·시드에 저장 X. 메타데이터 + 학회 사이트 deep link 만 보유. 교과서 인덱스 (메타만) 포함.
- **의료기기 회피 핵심 전략**: 점수 계산기 = 점수만 출력. "권고/시행/처방" 등 액션 단어 컴파일 단계에서 거부 (`ScoreTier.recommendationKo: never`). Mock cases = fictional teaching scenarios (SaMD 회피).
- **다음**: Cloud Run 사용자 셋업 + Google Play 출시 준비 → 실제 backend wiring 시작.
- **Repo**: https://github.com/ingo-lab/Guideone (Phase 0 demo live, ~70 commits)

---

## 무엇을 owning 하는가

| 파일 | owner agent | 상태 |
|---|---|---|
| `docs/00_ORIGINAL_BRIEF.md` | Darren | ✅ 완성 (source of truth) |
| `docs/01_ATELIER_PLAN.md` | orchestrator | ✅ v1 (보험 layer + Publish 추가됨) |
| `docs/PRD.md` | product-manager | ✅ v0 (시험 후 인터뷰로 검증·갱신) |
| `docs/ARCHITECTURE.md` | solution-architect | ✅ v0 |
| `docs/DESIGN.md` | ui-ux-designer | ✅ v0 (텍스트 wireframe; Figma 는 시험 후) |
| `features.json` | product-manager | ✅ v0 (~30개 P0/P1 항목; 인터뷰로 50+ 확장 예정) |
| `content/samples/stemi-card.json` | content-curator | ✅ DRAFT (의학 reviewer 사인오프 전) |
| `content/samples/stemi-insurance-cards.json` | insurance-data-curator | ✅ DRAFT (HIRA 검증 전) |
| `policies/privacy-policy-ko.md` | legal-counsel + compliance-officer | ✅ v0 (변호사 자문 전) |
| `policies/medical-disclaimer-ko.md` | legal-counsel | ✅ v0 |
| `policies/medical-disclaimer-en.md` | legal-counsel + localization-qa | ✅ v0 |
| `policies/terms-of-service-ko.md` | legal-counsel | ✅ v0 (변호사 자문 전) |
| `mobile/` | mobile-dev | ⏳ scripts/setup.sh 실행 후 |
| `backend/` | backend-dev | ⏳ scripts/setup.sh 실행 후 |

---

## 팀 (Atelier+ 35명)

기존 Atelier 16명 + 신규 19명. 자세한 명단은 `docs/01_ATELIER_PLAN.md` 섹션 3.

**현재 활성**: orchestrator, product-manager, solution-architect, ui-ux-designer, content-curator, insurance-data-curator, legal-counsel, compliance-officer.

**시험 후 활성 예정**: mobile-dev, backend-dev, database-engineer, vector-search-engineer, guideline-pipeline-engineer, partnership-coordinator, user-researcher.

---

## 작업 원칙

1. **모든 카드는 reviewer 사인오프 후 published**. AI draft 는 항상 status="draft" + 면책 표시.
2. **failing tests get fixed, never deleted.** features.json 의 acceptance 는 절대 약화 X.
3. **면책 (F120, F121) 은 ANY build 에서 깨지면 안 됨**. 자동 monitor.
4. **환자 PHI 입력 X**. 자동 마스킹은 backup, 사용자 안내는 onboarding 부터.
5. **보험 카드는 분기마다 재검수.** 90일 이상 미갱신 = 경고 배지, 180일 = 빨강.
6. **SaMD 회피 — 자연어 케이스 입력은 v1.0 X**. 키워드/시나리오 매칭만.
7. **Delegate, don't do.** orchestrator 는 위임만, 코드 작성 X.

---

## 기술 스택 (확정)

- **Mobile**: Expo SDK 52+ · React Native 0.76+ · TypeScript strict · NativeWind · expo-router · Zustand · TanStack Query · expo-sqlite + Drizzle · expo-secure-store
- **Backend**: FastAPI (Python 3.12) · Supabase Postgres + pgvector · Upstash Redis · Anthropic Claude (Sonnet + Haiku) · OpenAI text-embedding-3-large
- **Bot**: Kakao i Open Builder
- **Hosting**: Fly.io (Tokyo → Seoul v2) · Supabase (Singapore → Seoul v1.5+) · CloudFront CDN
- **Mobile build**: EAS Build + EAS Submit

---

## 진행 워크플로우

### `/new-app GuideOne` 트리거 시
1. orchestrator 가 docs/PRD.md + ARCHITECTURE.md + DESIGN.md + features.json 읽음
2. 누락된 갭 (없으면 skip), 인터뷰 결과 (시험 후 추가) 반영해 v1 으로 갱신
3. 병렬 빌드: database-engineer (schema migrate) + backend-dev (FastAPI 스캐폴드 채움) + mobile-dev (Expo 화면 구현) + content-curator (가이드라인 5개 디지털화)
4. test-engineer 가 features.json acceptance → 테스트 코드
5. code-reviewer + security-auditor + clinical-validator + insurance-data-curator + qa-verifier (병렬)
6. progress-keeper 매 sprint 종료 시 claude-progress.txt 갱신

### 코드 변경 시 매번
- code-reviewer: 모든 PR
- security-auditor: auth/data/PII 변경 시
- clinical-validator: 콘텐츠 변경 시
- qa-verifier: features.json passing flip 전 무조건

---

## Git 워크플로우

- main 브랜치 보호 (직접 push X)
- feature 브랜치: `feat/F010-search-korean`
- 커밋: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`)
- PR 템플릿: 무엇 / 왜 / 어떻게 검증 / 면책 영향 (의료 앱 특화)
- main → staging 자동 배포 (Fly.io + EAS internal channel)

---

## 환경 변수

`.env.example` 참고. **절대 commit X**. Doppler 또는 1Password Secrets Automation 사용.

---

## Open Questions (시험 후 해결)

- OQ-1 보험 데이터 — HIRA OpenAPI 가용 endpoint 실제 검증
- OQ-2 카카오 봇 — i Open Builder vs 비즈 메시지 latency 측정
- OQ-3 Embedding 모델 — text-embedding-3-large vs multilingual-e5-large 한국 의학 용어 sample 비교
- OQ-4 PDF 파서 — Claude Vision vs Unstructured.io
- OQ-5 한국 region 데이터 거주성 — Supabase Seoul 필수 시점

자세한 내용은 `docs/ARCHITECTURE.md` 섹션 10.

---

## 다음 한 걸음

**현재 위치 (2026-05-10, Round 118 shipped)**:
- ✅ Rounds Mode (Phase 0 demo, audit close)
- ✅ ClinRef 4-module (search / education / calculators / dosing / notes)
- ✅ Design System atoms (Eyebrow / BackendHealthPill / QuickActionTile)
- ✅ specialtyTaxonomy (24→9 mapping auto-fallback)
- ✅ TypeScript strict mode (0 errors, 2318 tests all green)

**병렬 진행 (외부 의존성)**:
```
# Track A: Backend wiring (GCP Cloud Run)
1. GCP 프로젝트 + 결제 + WIF 셋업 (~30분)
   → docs/DEPLOY_CLOUD_RUN.md 참고
2. GitHub Secrets 등록 (GOOGLE_CLOUD_PROJECT_ID, etc.)
3. 첫 deploy → backend URL 수신

# Track B: Mobile native 출시 (Apple + Google)
1. Expo 계정 + Apple Developer 가입 ($99/년, 1-3일 인증)
   → docs/DEPLOY_MOBILE.md 참고
2. Play Console 가입 ($25, ~1일)
3. EAS init + TestFlight + Play Internal track 시작

# Track C: 콘텐츠 wiring
1. Backend 연결 후 → Supabase RLS + embedding vector
2. ClinRef case 화면 live data wiring (현재 mockCases stub)
3. Textbook navigator 실제 linking (currently index only)

# Track D: Google Play Store submission (병렬)
1. docs/STORE_METADATA.md — KR/EN store listing (F250 SaMD guard 완료)
2. 데이터 보안 양식 + IARC rating (의료 앱 분류)
3. Review guideline 체크리스트 (privacy / disclaimer / no medical advice)
