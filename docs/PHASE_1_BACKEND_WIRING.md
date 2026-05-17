# Phase 1 Backend Wiring Guide

> **목적**: Phase 0 (device-local + 인메모리) → Phase 1 (Supabase + Cloud Run + 실제 인증·푸시·봇) 전환 procedure single-source.
>
> **현재 상태 (R184 시점)**: 47/54 features passing. 남은 7개는 모두 backend 활성화 의존. 코드는 모두 swap-ready.
>
> **본 문서가 답하는 질문**:
> 1. "사용자가 GCP/Supabase 셋업 후 *정확히* 무엇을 swap 해야 하나?"
> 2. "Phase 0 stub → real implementation 어디서 어떻게 교체?"
> 3. "각 endpoint 의 환경변수·migration·smoke test 순서는?"

---

## 한 장 그림 — 사용자 액션 → 자동 활성화

```
┌────────────────────────┐
│  사용자 액션 (5 항목)   │
└────────────┬───────────┘
             │
   ┌─────────┴──────────────┬──────────────┬──────────────┐
   │                        │              │              │
   v                        v              v              v
1. Supabase           2. GCP Cloud     3. Apple/      4. Expo Push +
   project create        Run + Artifact    Google         Kakao i Open
   + DATABASE_URL        Registry +        Developer      Builder
   + ANON_KEY            WIF              계정+EAS         (선택)
   │                        │              │              │
   v                        v              v              v
─ 002 migrate          ─ Backend       ─ TestFlight    ─ Push token
─ Auth tables           Deploy auto     + Play         ─ 카카오 봇
─ License queue         (Github actions) Internal       (Phase 2)
─ Notes/cases sync     ─ Endpoint URL                  ─ F080/F070/F071
─ F001/F002/F003       ─ EXPO_PUBLIC_   F001/F002/
   F005/F110/F111       API_URL set     F003 wire
```

**자동화 핵심**: Phase 0 코드가 이미 3-level fallback (network → cache → bundled) 구조. backend 활성화 시 *코드 변경 없이* 즉시 동작.

---

## 5 사용자 액션 + 각 액션의 효과

| # | 액션 | 소요 | 효과 | 자동 활성화 features |
|---|------|------|------|----------------------|
| 1 | Supabase 프로젝트 + DB | ~30분 + 결제 | DATABASE_URL set → SQL 모드 자동 진입 (in-memory → Postgres) | F110 server hold / F111 grace period |
| 2 | GCP Cloud Run + Artifact Registry + WIF | ~30분 + 결제 | `.github/workflows/deploy-backend-cloud-run.yml` 자동 trigger → Backend URL 발급 | 모든 사용자 endpoint 활성화 |
| 3 | Apple Developer ($99) + Google Play ($25) | 1-3일 본인인증 | EAS Build → TestFlight + Play Internal | App store 베타 배포 |
| 4 | Expo Push 활성화 | ~10분 | Push token 발급 → 알림 인프라 | F080 가이드라인 개정 알림 |
| 5 | (선택) Kakao i Open Builder | ~2주 검수 | 카카오 채널 봇 활성화 | F070/F071 카카오 봇 |

---

## Track A — Supabase Backend (필수, 1순위)

### Step A-1 — Supabase 프로젝트 생성

1. https://app.supabase.com → "New project" → 이름: `guideone-prod`
2. Region: **Seoul (ap-northeast-2)** ← 한국 region 데이터 거주성 (PIPA 준수)
3. DB password 강한 값 설정 + 안전한 곳에 저장
4. 프로젝트 생성 (~2분)

### Step A-2 — Migrations 실행 (SQL Editor 에서)

순서대로 SQL Editor 에 붙여넣기 + Run. **모두 idempotent** (재실행 안전).

```sql
-- 1. backend/migrations/001_multi_tenant_rls.sql 전체
-- 2. backend/migrations/002_clinref_tables.sql 전체 (R183 완성됨)
-- 3. backend/migrations/003_supabase_linter_fixes.sql 전체
-- 4. backend/migrations/004_hospital_protocols.sql 전체
-- 5. backend/migrations/005_rounds_display_status_flex.sql 전체
```

**또는** `backend/RUN_ALL.sql` (42KB) 한 번에 — 같은 5개 idempotent.

검증 SQL (Supabase SQL Editor 에서 실행):
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
-- 예상: workspace_channels, paging_audit, hospital_protocols, protocol_revisions,
--       rounds_sessions, rounds_patients, notes, education_cases, education_progress
```

### Step A-3 — 환경 변수 설정

**Cloud Run 환경 (Step B-2 에서 설정)**:
```bash
DATABASE_URL=postgresql://postgres.<project-ref>:<password>@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<from Settings → API>
SUPABASE_SERVICE_KEY=<from Settings → API, secret>
ANTHROPIC_API_KEY=<from Anthropic console>
ENVIRONMENT=production
LOG_LEVEL=info
```

**Mobile 환경 (`mobile/.env`)**:
```bash
EXPO_PUBLIC_API_URL=https://<cloud-run-url>/api/v1
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

### Step A-4 — Auth provider 설정 (F001/F002/F003 활성화)

Supabase Dashboard → Authentication → Providers:

- **Email** (F001): SMTP 설정 또는 Supabase 기본 (60건/시 제한)
- **Apple** (F003): Apple Developer 계정 + Sign in with Apple 키 → `Service ID`, `Team ID`, `Key ID`, `Private Key` 등록
- **Kakao** (F002): Kakao Developers → 앱 생성 → REST API 키 + Redirect URI → Supabase 에 Custom OAuth 등록

검증: Supabase Dashboard → Authentication → Users 페이지에서 새 사용자 등록 테스트.

### Step A-5 — Backend code swap (자동)

`backend/db/connection.py` 가 `DATABASE_URL` 환경변수 감지하면 자동으로 in-memory → Postgres 모드 전환. 코드 변경 없음.

Auth router (`backend/routers/license.py`) Phase 0 stub 만 남아있음. Phase 1 wire:
- 가입 → Supabase auth 로 위임 (mobile 에서 직접 SDK 호출)
- License approval queue → DB 테이블로 영속화 (currently in-memory)
- Admin UI → Phase 2 (별도 web 앱)

---

## Track B — Cloud Run Backend Deploy

### Step B-1 — GCP project + Artifact Registry + WIF

자세한 setup: `docs/DEPLOY_CLOUD_RUN.md` 참조.

요약:
```bash
bash scripts/setup-gcp.sh   # ~30 분 one-time
```

스크립트가 자동:
- GCP 프로젝트 생성 + 결제 연결
- Artifact Registry repo 생성
- Cloud Run service 권한 설정
- Workload Identity Federation (WIF) for GitHub Actions
- 필요한 IAM roles 부여

### Step B-2 — GitHub Secrets 등록

GitHub repo → Settings → Secrets and variables → Actions:

| Secret 이름 | 값 |
|------------|---|
| `GOOGLE_CLOUD_PROJECT_ID` | <project-id> |
| `GOOGLE_CLOUD_REGION` | `asia-northeast3` (Seoul) |
| `GOOGLE_CLOUD_SA_EMAIL` | github-actions@<project>.iam.gserviceaccount.com |
| `GOOGLE_CLOUD_WORKLOAD_IDENTITY_PROVIDER` | (setup-gcp.sh output) |
| `DATABASE_URL` | (from A-3) |
| `SUPABASE_URL` | (from A-3) |
| `SUPABASE_SERVICE_KEY` | (from A-3) |
| `ANTHROPIC_API_KEY` | (from A-3) |

### Step B-3 — 첫 deploy trigger

main 브랜치에 push 시 자동:
- `.github/workflows/deploy-backend-cloud-run.yml` 가 docker build → Artifact Registry push → Cloud Run deploy
- 소요: 5-7분
- 결과: Cloud Run URL (`https://guideone-api-<hash>-an.a.run.app`)

검증:
```bash
curl https://<cloud-run-url>/api/v1/health
# 예상: {"status": "ok", "version": "...", "seed_counts": {...}}
```

### Step B-4 — Mobile EXPO_PUBLIC_API_URL 업데이트

`mobile/.env` 의 `EXPO_PUBLIC_API_URL` 을 Cloud Run URL 로 갱신. 다음 EAS Build 또는 dev 시 새 URL 사용.

---

## Track C — Mobile EAS Build + Store

자세한 setup: `docs/DEPLOY_MOBILE.md` + `docs/DEPLOY_GOOGLE_PLAY.md`.

### Step C-1 — Apple Developer + Google Play

- Apple Developer 가입 + $99/년 결제 (1-3일 본인인증)
- Google Play Console 가입 + $25 일회성

### Step C-2 — EAS init

```bash
cd mobile
npx eas init
npx eas build:configure
```

`mobile/eas.json` 이 이미 준비됨 — preview / production profile.

### Step C-3 — TestFlight 첫 빌드 (iOS)

```bash
cd mobile
npx eas build --platform ios --profile preview
```

빌드 완료 후 `npx eas submit -p ios` → TestFlight 자동 업로드.

### Step C-4 — Play Internal 첫 빌드 (Android)

```bash
npx eas build --platform android --profile preview
npx eas submit -p android --track internal
```

소요: 빌드 ~20분 + store 검수 (Apple) 1-3일 / Play Internal 즉시.

---

## Track D — Push Notifications (F080)

### Step D-1 — Expo Push 활성화

Mobile 코드는 이미 expo-notifications 준비됨. EAS Build 시 자동 토큰 등록.

### Step D-2 — Server-side dispatch

Backend 에 push send endpoint 추가 (Phase 1 wave 2):
- `POST /api/v1/notifications/send` — admin only
- Expo Push HTTP API 호출
- Subscriptions: 가이드라인 별 사용자 구독 매핑

R184 시점: Mobile push token 등록 path 준비됨. Backend dispatch 는 별도 라운드.

### Step D-3 — 가이드라인 개정 trigger

- Curator 가 가이드라인 reviewed_at 변경 시 backend 가 구독자에게 push.
- F071 (Kakao broadcast) 는 같은 dispatch layer 의 Kakao adapter.

---

## Track E — Kakao i Open Builder (F070/F071, 선택)

### Step E-1 — Kakao 비즈 채널 등록

1. https://business.kakao.com → 채널 개설 (사업자 검수 필요, ~1주)
2. Channel ID 발급

### Step E-2 — i Open Builder skill 등록

1. https://i.kakao.com → Skill 등록
2. POST endpoint: `https://<cloud-run-url>/api/v1/bot/kakao` (별도 라운드에 backend router 추가 필요)
3. 환경변수: `KAKAO_CHANNEL_ID`, `KAKAO_SKILL_SECRET`

### Step E-3 — 메시지 처리 router

별도 라운드에 `backend/routers/kakao.py` 추가:
- Webhook receiver
- Intent parsing → 검색 / 가이드라인 lookup
- Response (JSON SkillResponse format)

---

## 검증 체크리스트 (Step-by-step)

### A. Supabase 활성화 검증

- [ ] DATABASE_URL 으로 backend 가 Postgres 연결 — `backend/main.py` startup log "DB_MODE=postgres"
- [ ] 9 tables 생성 확인 (workspace_channels, hospital_protocols, rounds_sessions, etc.)
- [ ] RLS policies 활성화 — `SELECT relrowsecurity FROM pg_class WHERE relname = 'rounds_sessions';` → `t`
- [ ] Auth Email provider 동작 — Dashboard 에서 테스트 사용자 가입

### B. Cloud Run 활성화 검증

- [ ] `/health` 200 응답
- [ ] `/api/v1/cards` JSON 응답 (현재 메모리 seed)
- [ ] `/api/v1/search/unified?q=STEMI` 결과 반환
- [ ] Logs (Cloud Logging) 에러 0

### C. Mobile wiring 검증

- [ ] `EXPO_PUBLIC_API_URL` 이 Cloud Run URL 가리킴
- [ ] App 시작 시 `useUnifiedSearch` 가 network 응답 (offline fallback 아님)
- [ ] Backend health pill (홈 헤더) 녹색 — `useHealthCheck` 200

### D. Auth 활성화 검증

- [ ] 신규 가입 → Supabase Users 테이블에 row 생성
- [ ] 이메일 인증 링크 도착 (1분 이내)
- [ ] 인증 후 segment 입력 화면 노출 (onboarding step 2)
- [ ] 재로그인 시 segment 입력 skip

### E. EAS Build 활성화 검증

- [ ] iOS TestFlight 빌드 다운로드 가능
- [ ] Android Play Internal 빌드 install 가능
- [ ] Login → segment 선택 → 메인 탭 진입 sequence 완료

---

## Round 184 시점 코드 swap 매핑 (참고)

| Feature | Phase 0 (현재) | Phase 1 swap location |
|---------|----------------|----------------------|
| F001 (이메일 가입) | `mobile/app/auth/sign-up.tsx` demo mode | Supabase auth.signUp() 호출 |
| F002 (Kakao SSO) | demo mode skip | Supabase auth.signInWithOAuth({provider:'kakao'}) |
| F003 (Apple SSO) | demo mode skip | expo-apple-authentication + Supabase auth |
| F061 (Nightly sync) | 코드 없음 | expo-background-fetch + `/api/v1/sync` endpoint |
| F070 (Kakao bot) | 코드 없음 | `backend/routers/kakao.py` 신규 |
| F071 (Kakao broadcast) | 코드 없음 | F070 + dispatch worker |
| F080 (Push 알림) | mobile token 등록만 | backend `/api/v1/notifications/send` + Expo Push HTTP |

---

## Phase 1 진입 후 자동으로 활성화되는 features

DATABASE_URL set + Cloud Run deploy → 자동:
- 모든 rounds session / notes / education cases 가 Postgres 영속화
- 5 license verification stubs 가 실제 queue 로 전환 (DB-backed)
- RLS 가 tenant isolation 자동 enforce
- Multi-device sync (사용자가 다른 device 에서 로그인 시 같은 데이터)

---

## 회고: 왜 R175-R184 이 Phase 0 max 인가

총 31 features flipped (16 → 47/54). 남은 7개의 공통점:

1. **외부 서비스 인증 의존** (F001/F002/F003): Supabase OAuth provider 가 라이브여야
2. **외부 서비스 dispatch 의존** (F080/F070/F071): Expo Push / Kakao 채널 등록 필요
3. **백엔드 cron 의존** (F061): scheduled task infra (Cloud Run cron / background fetch)

즉 frontend 단독으로 가능한 모든 feature 는 다 처리됨. 사용자 인프라 액션 (위 5 단계) 완료가 다음 진척의 prerequisite.

---

## 빠른 reference

- 마이그레이션 한 번에: `backend/RUN_ALL.sql`
- GCP setup script: `scripts/setup-gcp.sh`
- EAS setup script: `scripts/setup-eas-android.sh`
- Play Store 준비 체크: `scripts/check-play-store-readiness.sh`
- 환경변수 템플릿: `.env.example`
- 배포 워크플로우: `docs/WORKFLOW.md`
- Phase 1 마일스톤: `docs/PHASE_1_LAUNCH.md`

문제 발생 시:
- `docs/HANDOFF.md` 의 "오류 history" 섹션 (R130/R128 i18n 등 과거 사례)
- backend 테스트 `backend/tests/test_db_layer.py` (tri-mode 전환 검증)
