# GuideOne

> 한국·글로벌 학회 임상 가이드라인을 통합 substrate 로, 의대생·임상의·연구자가 segment 별 view 로 사용하는 모바일 앱.

🩺 학회 가이드라인 + 한국 보험·급여 layer + 임상 노하우 — 한 화면에서.

[![phase](https://img.shields.io/badge/phase-0%20demo-10B981)](docs/01_ATELIER_PLAN.md)
[![web](https://img.shields.io/badge/web-Expo%20SDK%2054-0F7575)](mobile/)
[![api](https://img.shields.io/badge/api-FastAPI-0F7575)](backend/)

---

## 🚀 라이브 데모

| | URL | 비고 |
|---|---|---|
| **Web app** (모바일·데스크톱) | https://guideone.pages.dev | Cloudflare Pages, 폰 브라우저에서도 그대로 |
| **Backend API** | _Render 배포 예정 — `https://guideone-api.onrender.com`_ | `/api/v1/health` 헬스체크 |
| **Repo** | https://github.com/ingo-lab/Guideone | private |

> Phase 0 단계 — Cloudflare Pages 자동 배포 중 (GitHub Actions). Backend 는 Render 셋업 후 활성.
> 자세한 deploy 절차: [`docs/DEPLOY.md`](./docs/DEPLOY.md)

---

## ⚡ 30초 안에 보기 — 로컬

전제: Node 22 LTS · Python 3.12+ · macOS or Linux

```bash
git clone https://github.com/ingo-lab/Guideone.git
cd Guideone

# Backend (한 터미널)
cd backend && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8000

# Mobile web (다른 터미널)
cd mobile && npm install
npx expo start --web
```

브라우저 자동으로 `http://localhost:8081` 열림. 좌상단 **"Backend OK"** 초록 dot 이 살아있는 증거.

iOS Simulator 또는 Expo Go (폰) 사용:
```bash
cd mobile && npx expo start
# 터미널의 QR 을 폰에서 Expo Go 앱으로 스캔
```

---

## 📱 무엇이 작동하는가 (Phase 0)

| Feature | 상태 | 화면 |
|---|---|---|
| **Home** Toss-style + 시간대 인지 인사 + Backend health pill | ✅ live | `/(tabs)` |
| **둘러보기** 가치 제안 + 기술 스택 | ✅ live | `/(tabs)/explore` |
| **내 정보** 8 settings rows + 언어/테마 진짜 토글 + Auth mock | ✅ live | `/(tabs)/profile` |
| **Search** minisearch + 한국 의학 동의어 25 cluster | ✅ live | `/search` |
| **Card detail** 6 section dispatcher (criteria_list / algorithm / decision_tree / drug_list / warning_list / note) | ✅ live | `/cards/[id]` |
| **Insurance detail** EDI/KDC + 자기부담률 표 + DUR 경고 + 갱신 90/180일 경고 | ✅ live | `/insurance/[code]` |
| **Score 계산기** 3개 활성 (Wells DVT · qSOFA · CURB-65) + generic UI | ✅ live | `/scores`, `/scores/[code]` |
| **Bookmark** 영속 (zustand + AsyncStorage) | ✅ live | `/bookmarks` |
| **Auth** mock (카카오/Apple/이메일 — DemoUser 즉시 로그인) | ✅ live | `/auth` |
| **Legal** privacy / terms / disclaimer 본문 | ✅ live | `/legal/[type]` |
| **Data export** PIPA 폼 stub | ✅ live | `/data-export` |
| Onboarding (면책 + segment 첫 진입) | ⏳ 시험 후 | — |
| Real Auth (Supabase) | ⏳ 시험 후 | — |
| Anki export · 카카오 봇 · 푸시 알림 | ⏳ Phase 1+ | — |

**End-to-end 닫힌 루프**: Home → "어제 보던 STEMI 카드" → 알고리즘 4 step → 약 보험 코드 chip → 보험 detail (자기부담률 표 + DUR 경고). 모두 Backend `/api/v1/*` 진짜 응답.

---

## 🏗 아키텍처

```
┌──────────────────────────────────────────┐
│  Mobile (Expo SDK 54 · TypeScript strict)│
│  ┌──────────────────────────────────┐    │
│  │ app/                             │    │
│  │  ├─ (tabs)/  home·explore·profile│    │
│  │  ├─ cards/[id]                   │    │
│  │  ├─ insurance/[code]             │    │
│  │  ├─ scores/index · [code]        │    │
│  │  ├─ search · auth · legal · …    │    │
│  │ src/                             │    │
│  │  ├─ stores/  zustand + persist   │    │
│  │  ├─ data/db/ Drizzle SQLite      │    │
│  │  ├─ features/                    │    │
│  │  │   ├─ search/  minisearch+동의어│   │
│  │  │   └─ score/   ScoreDef registry│   │
│  │  ├─ lib/api.ts   typed fetch     │    │
│  │  ├─ i18n/        ko/en JSON      │    │
│  │  └─ theme/       tailwind tokens │    │
│  └──────────────────────────────────┘    │
│         │                                 │
│         │ fetch(EXPO_PUBLIC_API_URL)     │
│         ▼                                 │
│  ┌──────────────────────────────────┐    │
│  │ Backend (FastAPI · Python 3.12) │    │
│  │  /api/v1/health                  │    │
│  │  /api/v1/cards · /cards/{id}    │    │
│  │  /api/v1/insurance · /{code}    │    │
│  │  /api/v1/guidelines/{id}        │    │
│  └──────────────────────────────────┘    │
│         │                                 │
│         ▼                                 │
│  content/samples/*.json (STEMI seed)      │
└──────────────────────────────────────────┘

시험 후 추가:
- Supabase Postgres + pgvector  (검색 + auth + RLS)
- Anthropic Claude  (가이드라인 카드 변환)
- OpenAI text-embedding-3-large  (cross-lingual)
- Kakao i Open Builder  (채널 봇 webhook)
- Fly.io (백엔드) + EAS Build (모바일)
```

**디자인 톤**: Toss + 배민 — 밝은 light theme, generous spacing, conversational copy, accent emerald (Hero) + brand teal (trust). 자세한 내용 [docs/DESIGN.md](./docs/DESIGN.md).

---

## 🧰 기술 스택

| 영역 | 선택 | 이유 |
|---|---|---|
| Mobile | Expo SDK 54 · React Native 0.81 · TS strict | 1코드 iOS/Android/Web. expo-router 파일기반. |
| UI | NativeWind v4 · Lucide icons | Tailwind 토큰 시스템 |
| State | Zustand · TanStack Query · React Hook Form + Zod | server cache 와 UI state 분리 |
| Local storage | expo-sqlite + Drizzle · expo-secure-store · AsyncStorage | 오프라인 우선 |
| Search | minisearch + Korean 의학 동의어 dict (25 cluster) | 시험 후 pgvector 로 swap, dict 자체는 자산 |
| Backend | FastAPI 0.115 · uvicorn · Pydantic v2 | 의학 도메인 + ML 친화 |
| Tests | Jest 29 + jest-expo + RTL | 12 unit tests green |

---

## 📂 디렉토리 구조

```
.
├── README.md                    # 이 파일
├── CLAUDE.md                    # 매 Claude 세션 자동 로드
├── CONTRIBUTING.md              # branch · commit · PR 가이드
├── features.json                # v1.0 features (acceptance criteria)
├── wrangler.toml                # Cloudflare Pages 배포 설정
├── docs/
│   ├── 00_ORIGINAL_BRIEF.md     # 원안
│   ├── 01_ATELIER_PLAN.md       # 35명 팀 활성화 plan
│   ├── PRD.md                   # Product Requirements
│   ├── ARCHITECTURE.md          # 스택 + 데이터 모델 + API
│   ├── DESIGN.md                # Toss-style 디자인 시스템 v1
│   ├── DEPLOY.md                # 배포 가이드 (Cloudflare Pages + Render)
│   └── plans/                   # 구현 plan + design 문서
├── content/samples/             # STEMI 가이드라인 + 보험 카드 seed
├── policies/                    # privacy · terms · 의료 면책
├── mobile/                      # Expo SDK 54 + RN + NativeWind
├── backend/                     # FastAPI + venv + Dockerfile
└── scripts/setup.sh             # 사전 scaffold (이미 실행됨)
```

---

## 🤝 팀에서 함께 작업하기

1. **클론 + 실행**: 위 "30초 안에 보기" 섹션 그대로
2. **기여 정책**: [`CONTRIBUTING.md`](./CONTRIBUTING.md) — branch / commit / PR 규약
3. **디자인 결정 추적**: [`docs/plans/`](./docs/plans/) 의 design.md / plan.md 들이 모든 trade-off 의 기록
4. **이슈**: [GitHub Issues](https://github.com/ingo-lab/Guideone/issues)
5. **의학 검수**: ★ 표시된 콘텐츠 (synonym dict / 점수 정의 / 보험 카드) 는 Darren · CNU 심장내과 · 학회 reviewer 사인오프 전 draft 상태

---

## 🔒 의료 면책

본 앱은 의료기기가 아니며, 진단·치료 결정 도구가 아닙니다. 모든 진료 판단은 자격 있는 의료진의 책임입니다.

자세한 내용: [policies/medical-disclaimer-ko.md](./policies/medical-disclaimer-ko.md) · [English](./policies/medical-disclaimer-en.md)

---

## 🗺 로드맵 (12개월)

| 기간 | Phase | 내용 |
|---|---|---|
| ~M0 | **Phase 0 사전** | ✅ PRD/ARCH/DESIGN/policies/sample + Phase 0 데모 (현재) |
| M1-3 | Phase 1 MVP | 학회 5개 가이드라인 디지털화 + 한/영 검색 (pgvector) + 보험 layer + 학습 + 카톡 봇 |
| M4-6 | Phase 2 자동화 | 큐레이션 알림 + 글로벌 가이드라인 5개 + 영상·논문 라이브러리 |
| M7-9 | Phase 3 노하우 | 댓글·평판·익명 노하우 레이어 + CNU 의국 1곳 pre-launch |
| M10-12 | Phase 4 Publish | App Store + Google Play 정식 출시 + 의국 비공개 채널 + 의사면허 검증 |

자세한 내용: [docs/01_ATELIER_PLAN.md](./docs/01_ATELIER_PLAN.md)

---

## 👥 팀

- **PM / Founder**: Darren ([@bokeumi03](mailto:bokeumi03@gmail.com)) · CNU 의대
- **Atelier+ 35명** (orchestrated agents): orchestrator + product-manager + solution-architect + ui-ux-designer + 6 build specialists + 4 quality + 2 meta + 5 ideation + 5 validation + 7 GuideOne 신규 (content / insurance / legal / partnership / community / pipeline / vector / publish)
- **공동 창업자 / 의학 콘텐츠팀 / 학회 협력**: TBD (시험 후 모집)

---

## 📜 License

(TBD — 시험 후 결정. 권장: 상업적 비공개 + 가이드라인 데이터는 학회 라이선스 별도)

---

## 💬 문의

privacy@guideone.app · [Issues](https://github.com/ingo-lab/Guideone/issues)

---

🩺 **본 앱은 의료기기가 아닌 학습·참고 도구입니다.**
