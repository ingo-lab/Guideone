# GuideOne · 한국 의료진을 위한 임상 참고 + 학습 앱

[![phase](https://img.shields.io/badge/phase-0%20demo%20live-10B981)](docs/PHASE_1_LAUNCH.md)
[![tests](https://img.shields.io/badge/tests-3%2C927%20passing-10B981)](docs/CHANGELOG.md)
[![typescript](https://img.shields.io/badge/TypeScript-strict%200%20errors-3178c6)](mobile/tsconfig.json)
[![web](https://img.shields.io/badge/web-Expo%20SDK%2054-0F7575)](mobile/)
[![api](https://img.shields.io/badge/api-FastAPI-0F7575)](backend/)

> **한 줄로**: 한국 임상진료지침 인덱스 + 점수 계산기 + 약물 참고 + 의국별 프로토콜 + AI 학습 모듈 — 의대생·인턴·전공의·펠로우·교수·연구자용 모바일 앱.

---

## 🎯 What it is

- **Reference layer** — 665 가이드라인 인덱스 (한국 학회 + 글로벌) + 138 보험·EDI 코드 + 27 점수 계산기, 모두 deep link / 자기부담률 / DUR 경고 포함.
- **Learning layer** — 27 가상 케이스 × 9 역할(R1-펠로우) × 24 분과, 175 챕터 textbook index, MCQ 생성, 임상 추론 튜터.
- **Workflow layer** — 45 대학병원 의국별 프로토콜 + Rounds Mode + 환자 메모(PHI 가드 + 30일 hard purge) + 의뢰서 템플릿.

저작권 안전(본문 0 byte 저장 · deep link only) · SaMD 회피(F250 액션 동사 컴파일 거부) · PIPA 준수.

---

## 📱 Try it now

| | URL | 비고 |
|---|---|---|
| **Web app (live demo)** | https://guideone.pages.dev | Cloudflare Pages, 폰 브라우저 그대로 |
| **Backend API** | _Phase 1 진입 시 활성_ | 현재 in-memory 데모 모드 |
| **iOS / Android** | _Phase 1 베타 시점에 안내_ | EAS Build 코드 준비 완료 |
| **Repo** | https://github.com/ingo-lab/Guideone | private |

> Phase 0 = "데모 모드". 모바일 앱은 라이브, 백엔드는 코드 준비 완료 + 결제·셋업 대기 중. 자세한 진입 절차: [`docs/PHASE_1_LAUNCH.md`](./docs/PHASE_1_LAUNCH.md)

---

## 🏗️ Status

| Component | Status | Notes |
|---|---|---|
| Mobile UI (3,703 tests) | ✅ Phase 0 live | Cloudflare Pages 자동 배포 |
| Backend API (224 tests) | 🔄 코드 준비 완료 | GCP 결제 등록만 하면 30분 안에 라이브 |
| Supabase DB (003 + 004 마이그레이션) | 🔄 SQL 작성됨 | SQL Editor 붙여넣기 5분 |
| App Store / Play Store | ⏳ Phase 1 (베타 출시 후) | EAS profile 준비 완료 |
| Compliance (F120/F250/F350) | ✅ 자동 enforce | ESLint + 컴파일 단계 거부 |

---

## 📊 By the numbers

- **21 라운드** (R116 → R135) shipped, 78+ test suites green
- **3,927 tests** (mobile 3,703 + backend 224) all passing
- **TypeScript strict** 0 errors (12 라운드 연속)
- **665 가이드라인** + **138 보험·EDI** + **27 케이스** + **175 챕터** + **141 페르소나**
- **24 분과** + **9 역할 모드** (M3 본과3 → 펠로우)
- **45 대학병원** + **4 hospital modes** (univ / general / district / military)
- **F120/F250/F350** 컴플라이언스 자동 검증 (ESLint 4 룰 + 141 ban-word 테스트)

---

## 🚀 Phase 로드맵

### Phase 0 (현재) — 데모 모드 ✅

- 모바일 web/iOS/Android 코드베이스 (Expo Router)
- Cloudflare Pages 자동 배포 (push to main → 5분 후 라이브)
- Local SQLite + secureStorage (디바이스 로컬, 오프라인 작동)
- Backend in-memory mode (재시작 시 휘발, demo 용)
- 30+ 화면, 모든 컴플라이언스 가드 active

### Phase 1 — 베타 (사용자 액션 대기 중)

**예상 시점**: 사용자가 인프라 셋업 + 결제 등록 완료 시점부터 **1-2일 안에 라이브** (Play Store 베타 포함 시 1-2주).

**필요한 사용자 액션** (~2시간 + 결제):

1. Apple Developer 가입 ($99/년) — Phase 1.5 (베타 안정화 후)
2. Google Play Console ($25 1회) — Phase 1
3. GCP 프로젝트 + 결제 등록 — Cloud Run 무료 한도 안 (월 200만 req)
4. Supabase 프로젝트 (무료 tier) — RLS-enabled
5. Anthropic API key ($5 prepaid 가능)

**자동 활성화되는 것**:

- Cloud Run 자동 배포 (`bash scripts/setup-gcp.sh` 30분, push 시 5분 안에 재배포)
- Supabase 마이그레이션 (SQL Editor 에 002 + 003 + 004 붙여넣기 5분)
- EAS Build → Play Internal Testing (`bash scripts/setup-eas-android.sh`)
- 모바일 → Backend 자동 연결 (`EXPO_PUBLIC_API_URL` env var)

자세한 절차: [`docs/PHASE_1_LAUNCH.md`](./docs/PHASE_1_LAUNCH.md)

### Phase 2 — 공개 (Phase 1 1-3개월 후)

- App Store + Play Production
- 푸시 알림 (Expo Push)
- KakaoTalk i Open Builder 봇
- 카드 reviewer 사인오프 워크플로우 (의학 검수)

---

## ⚡ 30초 안에 보기 — 로컬

전제: Node 22 LTS · Python 3.12+ · macOS or Linux

```bash
git clone https://github.com/ingo-lab/Guideone.git
cd Guideone

# 1. Backend (한 터미널, in-memory mode)
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# 2. Mobile (다른 터미널)
cd mobile && npm install
npm start              # web/iOS/Android picker

# 3. Web 랜딩 (선택, 다른 터미널)
cd web && npm install
npm run dev
```

브라우저 자동으로 `http://localhost:8081` 열림. 좌상단 **"Backend OK"** 초록 dot = backend 연결 OK.

iOS Simulator 또는 Expo Go (폰):

```bash
cd mobile && npx expo start
# QR 을 폰의 Expo Go 앱으로 스캔
```

---

## 🛠️ 기술 스택

| 영역 | 선택 | 이유 |
|---|---|---|
| **Mobile** | Expo SDK 54 · React Native 0.81 · TypeScript strict | 1코드 iOS/Android/Web. expo-router 파일기반. |
| **UI** | NativeWind v4 · Lucide icons · Pretendard/IBM Plex 폰트 | Tailwind 토큰 시스템, 한글 폰트 일관성 |
| **State** | Zustand · TanStack Query · React Hook Form + Zod | server cache 와 UI state 분리 |
| **Local storage** | expo-sqlite + Drizzle · expo-secure-store · AsyncStorage | 오프라인 우선 |
| **Search** | minisearch + medical synonyms (76 cluster) | Phase 1 에서 pgvector 로 swap |
| **Backend** | FastAPI 0.115 · Python 3.12 · Pydantic v2 | tri-mode DB (memory/sqlite/postgres) |
| **Web Landing** | Next.js 16 App Router (정적 export) | SEO 최적화, `/landing/*` path |
| **Hosting** | Cloudflare Pages (frontend) + Cloud Run Seoul (backend) + Supabase (DB) | 한국 사용자 5ms latency |
| **Tests** | Jest 29 + jest-expo + RTL + pytest | 3,927 tests green |

---

## 📂 디렉터리 구조

```
.
├── README.md                       # 이 파일
├── CLAUDE.md                       # Claude 세션 자동 로드
├── CONTRIBUTING.md                 # branch · commit · PR 가이드
├── features.json                   # v1.0 features (acceptance criteria)
├── wrangler.toml                   # Cloudflare Pages 배포 설정
├── mobile/                         # Expo SDK 54 + RN + NativeWind (앱 본체)
│   ├── app/                        # expo-router 파일기반 라우팅 (30+ 화면)
│   ├── src/                        # stores · features · hooks · ui atoms
│   └── eas.json                    # EAS Build profiles (dev/preview/production)
├── backend/                        # FastAPI + tri-mode DB
│   ├── main.py                     # 50+ /api/v1 endpoints
│   ├── migrations/                 # 002/003/004 SQL 파일
│   └── tests/                      # pytest (224 tests)
├── web/                            # Next.js 16 (마케팅 + 법무 페이지)
├── content/
│   ├── samples/                    # 665 가이드라인 + 138 보험 + 27 케이스
│   ├── personas/library.json       # 141 페르소나 (Rule B)
│   └── assets/                     # 200+ 가이드라인 manifest + asset
├── policies/                       # privacy · terms · 의료 면책 (ko/en)
├── docs/
│   ├── PHASE_1_LAUNCH.md           # 백엔드 연결 절차 (single-source)
│   ├── ARCHITECTURE_DEPLOYMENT.md  # 모바일/웹/백엔드 어떻게 나뉘는지
│   ├── DEPLOY_CLOUD_RUN.md         # Cloud Run 셋업 (~30분)
│   ├── DEPLOY_DATABASE.md          # tri-mode DB + Supabase 마이그레이션
│   ├── DEPLOY_GOOGLE_PLAY.md       # Play Console 등록 → Internal Testing
│   ├── CHANGELOG.md                # R116-R135 라운드 기록
│   ├── LEGAL.md                    # 저작권 · SaMD · PIPA 가드
│   └── design-system/              # 디자인 토큰 source-of-truth
└── scripts/
    ├── setup-gcp.sh                # GCP Cloud Run 원클릭 셋업
    ├── setup-eas-android.sh        # EAS Build + Play Internal
    ├── build-cloudflare.sh         # Expo + Next.js 합쳐서 dist/
    └── db-migrate.sh               # tri-mode 자동 감지 마이그레이션
```

---

## 🔒 컴플라이언스 (반드시 준수)

| 규칙 | 내용 | 강제 방식 |
|---|---|---|
| **F120** | 모든 임상 화면에 DisclaimerFooter sticky bottom | ESLint + Modals.jsx |
| **F250** | 점수 계산기 = 점수만 출력 (`recommendationKo: never`) | TypeScript 컴파일 거부 |
| **F350** | 액션 동사(권고/시행/처방) / 면책 / 인용 / quote 길이 | ESLint 4 룰 + 141 ban-word 테스트 |
| **저작권** | 가이드라인 본문 0 byte 저장 (메타데이터 + deep link 만) | content/samples 스키마 |
| **PHI guard** | 모바일↔백엔드 미러 (실명·주민번호 차단) | aliasGuard + AsyncStorage purge |
| **PIPA §23** | 30일 hard purge (Rounds 세션 환자 메모) | 자동 cron + 사용자 onboarding 안내 |

자세한 내용: [`docs/LEGAL.md`](./docs/LEGAL.md)

---

## 📚 Documentation

| 주제 | 링크 |
|---|---|
| **🎯 K-UpToDate 마스터 기획서** (한국형 UpToDate 전환 전략) | [`docs/PRD_K_UPTODATE.md`](./docs/PRD_K_UPTODATE.md) |
| **🧭 IA & 앱 전체 플로우 V3** (5탭 결정 · 코어 플로우 5종 · 테마) | [`docs/IA_AND_FLOW_V3.md`](./docs/IA_AND_FLOW_V3.md) |
| **실행 로드맵 V2** (5트랙 · Phase 1–3 · 코딩 규율) | [`docs/ROADMAP_V2.md`](./docs/ROADMAP_V2.md) |
| 공개 API + MCP 서버 스펙 (LLM 연동) | [`docs/SPEC_MCP_API.md`](./docs/SPEC_MCP_API.md) |
| PubMed 파이프라인 + 요약본 라이선스 정책 | [`docs/SPEC_PUBMED_PIPELINE.md`](./docs/SPEC_PUBMED_PIPELINE.md) |
| 학회 라이선스 요청 (메일 템플릿 · 발송 계획) | [`docs/OUTREACH_PLAN.md`](./docs/OUTREACH_PLAN.md) · [`content/outreach/`](./content/outreach/) |
| 외부 지식 소스 통합 (Radiopaedia·PubMed 외) | [`docs/SPEC_EXTERNAL_SOURCES.md`](./docs/SPEC_EXTERNAL_SOURCES.md) |
| 디자인 V2 "Clinical Editorial" (+ [목업](./docs/design/mockup-v2.html)) | [`docs/DESIGN_V2.md`](./docs/DESIGN_V2.md) |
| **전체 기능 총람** (92 features 도메인별 요약) | [`docs/FEATURES_OVERVIEW.md`](./docs/FEATURES_OVERVIEW.md) |
| **병동 가이드라인 노출 로드맵** (zero-input 회진 UX) | [`docs/ROADMAP_GUIDELINE_SURFACING.md`](./docs/ROADMAP_GUIDELINE_SURFACING.md) |
| **🛠 운영 가이드** (내가 관리할 서버·DB, 주간/월간 루틴, 장애 대응) | [`docs/OPERATIONS_GUIDE.md`](./docs/OPERATIONS_GUIDE.md) |
| **🔴 견고성·방향성 마스터 플랜** (감사 기반 Sonnet 5 실행 스펙) | [`docs/MASTER_HARDENING_PLAN.md`](./docs/MASTER_HARDENING_PLAN.md) |
| **🧭 마스터 앱 비전** (2026 시장 지형·타 앱 흡수 맵·Phase A–D) | [`docs/MASTER_APP_VISION.md`](./docs/MASTER_APP_VISION.md) |
| **▶️ Sonnet 실행 플레이북** (R301–R312 복붙 프롬프트·명령 체계) | [`docs/SONNET_EXECUTION_PLAYBOOK.md`](./docs/SONNET_EXECUTION_PLAYBOOK.md) |
| **개발 → 배포 워크플로우** (Claude Code ↔ GitHub ↔ Cloudflare) | [`docs/WORKFLOW.md`](./docs/WORKFLOW.md) |
| **Phase 1 진입 절차** (백엔드 연결) | [`docs/PHASE_1_LAUNCH.md`](./docs/PHASE_1_LAUNCH.md) |
| 배포 아키텍처 (모바일/웹 분리) | [`docs/ARCHITECTURE_DEPLOYMENT.md`](./docs/ARCHITECTURE_DEPLOYMENT.md) |
| Cloud Run 셋업 | [`docs/DEPLOY_CLOUD_RUN.md`](./docs/DEPLOY_CLOUD_RUN.md) |
| Database (tri-mode) | [`docs/DEPLOY_DATABASE.md`](./docs/DEPLOY_DATABASE.md) |
| Google Play 출시 | [`docs/DEPLOY_GOOGLE_PLAY.md`](./docs/DEPLOY_GOOGLE_PLAY.md) |
| Round 기록 (R116-R135) | [`docs/CHANGELOG.md`](./docs/CHANGELOG.md) |
| 법무·면책·SaMD 가드 | [`docs/LEGAL.md`](./docs/LEGAL.md) |
| Atelier+ 35명 팀 | [`docs/01_ATELIER_PLAN.md`](./docs/01_ATELIER_PLAN.md) |
| PRD / 아키텍처 / 디자인 | [`docs/PRD.md`](./docs/PRD.md) · [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) · [`docs/DESIGN.md`](./docs/DESIGN.md) |
| 페르소나 라이브러리 (Rule B) | [`content/personas/library.json`](./content/personas/library.json) (141 entries) |

---

## 🤝 Contributing

1. **클론 + 실행**: 위 "30초 안에 보기" 섹션 그대로
2. **기여 정책**: [`CONTRIBUTING.md`](./CONTRIBUTING.md) — branch / commit / PR 규약
3. **디자인 결정 추적**: [`docs/plans/`](./docs/plans/) 의 design.md / plan.md
4. **이슈**: [GitHub Issues](https://github.com/ingo-lab/Guideone/issues)
5. **의학 검수**: ★ 표시된 콘텐츠 (synonym dict / 점수 정의 / 보험 카드) 는 학회 reviewer 사인오프 전 draft 상태

---

## 📄 License + 면책

- **Code**: MIT (TBD — 시험 후 확정. 권장: 상업적 비공개 + 가이드라인 데이터는 학회 라이선스 별도)
- **의료 면책**: [`policies/medical-disclaimer-ko.md`](./policies/medical-disclaimer-ko.md) · [English](./policies/medical-disclaimer-en.md)
- **Privacy**: [`policies/privacy-policy-ko.md`](./policies/privacy-policy-ko.md) · live: https://guideone.pages.dev/landing/privacy

본 앱은 **의료기기가 아니며**, 진단·치료 결정 도구가 아닙니다. 모든 진료 판단은 자격 있는 의료진의 책임입니다.

---

## 💬 연락처

- **Founder**: Darren · CNU 의대 · [bokeumi03@gmail.com](mailto:bokeumi03@gmail.com)
- **Repo**: https://github.com/ingo-lab/Guideone
- **Issues**: https://github.com/ingo-lab/Guideone/issues

---

🩺 **본 앱은 의료기기가 아닌 학습·참고 도구입니다.**
