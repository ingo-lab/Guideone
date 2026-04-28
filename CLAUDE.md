# GuideOne (= INGO Clinical 의 1차 구현)

> **한 줄로**: 한국 임상진료지침을 **링크 기반으로 인덱싱**하고, **저작권 안전한 임상 도구 (점수 계산기·약물 계산기·진단 기준)** 를 제공하는 의대생·전공의·임상의용 모바일/데스크톱 앱.

본 파일은 Claude Code 가 매 세션 시작 시 자동 로드하는 프로젝트 brief. 이거 한 장만 보면 어떤 Claude 세션이든 즉시 작업 시작 가능.

> **⚠️ 작업 시작 전 필독**: [`docs/LEGAL.md`](./docs/LEGAL.md) — 저작권·의료기기·면책 가드. 코드/콘텐츠 PR 마다 §5 체크리스트 적용.

---

## 현재 상태 (2026-04-28)

- **Phase**: 0 demo (web export → surge 배포 중). INGO Clinical 스펙 v0.1 채택 시점 (2026-04-28).
- **GuideOne ≡ INGO Clinical 구현체**: 같은 코드베이스, 같은 GitHub repo. 이름은 GuideOne 유지, 스펙은 ingo_clinical 따름.
- **저작권 회피 핵심 전략**: 가이드라인 본문은 절대 DB·코드·시드에 저장 X. 메타데이터 + 학회 사이트 deep link 만 보유.
- **의료기기 회피 핵심 전략**: 점수 계산기 = 점수만 출력. "권고/시행/처방" 등 액션 단어 컴파일 단계에서 거부 (`ScoreTier.recommendationKo: never`).
- **다음**: 시험 끝나고 (~5월 초) → Apple Developer + Google Play 등록 + Supabase + API keys → 본격 베타.
- **Repo**: https://github.com/ingo-lab/Guideone (Phase 0 demo live, 30+ commits)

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

**시험 끝나고**:
```
cd "/path/to/0 Guideone"
bash scripts/setup.sh   # 자동 scaffold + Atelier agents 설치
git commit -m "chore: initial scaffold"
gh repo create ingo-lab/Guideone --private --source=. --remote=origin
git push -u origin main

# Apple Developer + Google Play + Supabase + API keys 등록 (1주 작업)
# 그러고 나서:

claude
> /new-app GuideOne   # Atelier+ orchestrator 가 자동 진행
```
