# Step 3 — External Integration Checklist (Cloud Run · Supabase · EAS)

> **Purpose**: exact, ordered actions to take GuideOne from Phase 0 demo to a
> wired Phase 1 beta. This is an **audit + checklist** doc — no secrets are
> stored here. Anything marked **👤 USER** requires a human (account creation,
> payment, identity verification, secret entry). Anything marked **✅ CODE** is
> already prepared in the repo and needs no further work.
>
> **Golden rule**: no real secret is ever committed. All secrets live in GitHub
> Secrets/Variables, Cloud Run env, EAS secrets, or local `.env` (gitignored).
> The repo's `.gitignore` already blocks `.env`, `*.key`, `*.keystore`,
> `google-play-service-account.json`, and App Store Connect keys.

---

## Deploy-readiness at a glance

> **내부 빌드 상태 (2026-06-08, R254 기준): ✅ LAUNCH-READY.**
> 코드·문서 측 작업은 완료·검증 상태입니다 — 남은 건 아래 **👤 USER** 외부 액션뿐:
> - **검증**: TypeScript strict **0 errors** · jest **218 suites / 12,012 tests** 통과 · backend 순수모듈 테스트 통과.
> - **보안·PHI 감사(R254)**: 신규 기능 7개 카테고리 **CRITICAL 0 · HIGH 0 (CLEAN)** — console.log 0·하드코딩 시크릿 0·인젝션 0·user-text 전부 PHI 가드.
> - **컴플라이언스**: F250(액션동사 ESLint enforce)·SaMD 비접촉·가이드라인 본문 0-byte·DisclaimerFooter(F120)·PHI-zero 설계 유지.
> - **스토어 제출 자료**: `docs/STORE_METADATA.md`(KR/EN listing + 데이터-안전 양식 + 12 신기능 인벤토리) 준비됨.
> - **기능**: 임상 레퍼런스·점수/계산기·회진(alias-only)·커뮤니티 + 유틸리티 12종(로그북·캐디·콜로그·집중리더·복습큐·단위변환·약어사전·체크리스트빌더·EBM통계·니모닉·역할도구위젯·D-day) 전부 Rule B 페르소나 검증 완료.
>
> 즉, **Step 3는 순수 외부 연동/제출 작업**만 남았습니다 (코드 추가 불필요).

| System | Code ready? | What's missing (all 👤 USER) |
|---|---|---|
| **Cloud Run backend** | ✅ Yes — Dockerfile + CI workflow + graceful Phase-0 fallback | GCP project, billing, WIF setup, 2 secrets + 4 variables |
| **Supabase** | ✅ Yes — dual-mode client (mobile) + Phase-0 demo auth (backend) + SQL in `backend/RUN_ALL.sql` | Supabase project, run SQL, set URL/keys in 3 places |
| **EAS native build** | ✅ Mostly — `eas.json` profiles + `app.json` + CI workflow | `eas init` (projectId), Apple ($99) + Play ($25) accounts, `EXPO_TOKEN` |

**Graceful degradation — confirmed.** The app runs fully in demo/offline mode
with **zero** external credentials:

- `mobile/src/lib/useBackendHealth.ts` — any fetch error (incl. timeout) →
  `status: 'offline'`, never throws. Home shows an offline pill.
- `mobile/src/lib/api.ts` — network calls fall back to **bundled seeds**
  (`bundledInsurance`, `bundledGuidelines`, `cardsSeed`, `insuranceSeed`).
- `mobile/src/lib/supabase.ts` — `supabase` is `null` when env vars are absent
  (`isSupabaseConfigured === false`); auth falls back to local secure-store demo.
- `backend/lib/auth.py` — `_DEMO_MODE = not SUPABASE_URL`; with all `SUPABASE_*`
  empty the backend returns a `DemoUser` and every auth check passes through.
- AI endpoints (`routers/education.py`, `routers/search.py`) read
  `ANTHROPIC_MODEL` / `PUBMED_EMAIL` with safe defaults and degrade to
  stub/fallback when `ANTHROPIC_API_KEY` is empty.

So Step 3 is **purely additive**: wiring in real services upgrades the app from
demo to live — it cannot break the demo path.

---

## 1) Cloud Run backend (FastAPI)

**Full runbook already exists:** [`docs/DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md).
This section is the condensed checklist.

### ✅ Already prepared in the repo
- `backend/Dockerfile` — Python 3.12-slim, non-root user, honors `PORT` (Cloud
  Run sets 8080), graceful SIGTERM.
- `.github/workflows/deploy-backend-cloud-run.yml` — Workload Identity
  Federation (no JSON key), build → push → deploy → health check. **Self-skips**
  with a warning if GCP variables are unset (so it won't fail on an unconfigured
  repo).
- `/api/v1/health` endpoint — used by the mobile "Backend OK" pill.
- Backend runs with **all env vars empty** (Phase 0 in-memory mode).

### 👤 USER must do (one-time, ~30 min — needs payment + GCP account)
1. **Create a GCP project** + attach a billing account (card required; Cloud Run
   free tier = 2M req/mo, so no real charge for beta). → note the **project ID**.
2. **Enable APIs**: `run`, `artifactregistry`, `iamcredentials`, `iam`,
   `cloudresourcemanager`. (commands in DEPLOY_CLOUD_RUN.md §3)
3. **Create Artifact Registry repo** `guideone` in `asia-northeast3` (Seoul).
4. **Create deployer service account** + grant `run.admin`,
   `artifactregistry.writer`, `iam.serviceAccountUser`, `storage.admin`.
5. **Set up Workload Identity Federation** (pool + provider, restricted to your
   GitHub repo owner). → produces `GCP_WIF_PROVIDER` + `GCP_DEPLOY_SA` values.

### 👤 USER — secrets + variables to enter (GitHub → Settings → Secrets and variables → Actions)

**Repository _Secrets_:**

| Name | Source | Required? |
|---|---|---|
| `GCP_WIF_PROVIDER` | WIF setup output | ✅ required |
| `GCP_DEPLOY_SA` | `gh-deploy@<project>.iam.gserviceaccount.com` | ✅ required |
| `DATABASE_URL` | Supabase Postgres connection string (see §2) | optional (empty → in-memory) |
| `SUPABASE_URL` | Supabase → Settings → API | optional (empty → demo auth) |
| `SUPABASE_SERVICE_KEY` | Supabase → Settings → API (service_role) | optional |
| `ANTHROPIC_API_KEY` | console.anthropic.com | optional (empty → AI stub mode) |

**Repository _Variables_:**

| Name | Example |
|---|---|
| `GCP_PROJECT_ID` | `guideone-prod-12345` |
| `GCP_REGION` | `asia-northeast3` |
| `GCP_AR_REPO` | `guideone` |
| `GCP_CLOUD_RUN_SERVICE` | `guideone-api` |

> **⚠️ Known mismatch to be aware of (no action needed for Phase-0 launch):**
> The Cloud Run workflow currently injects `SUPABASE_ANON_KEY` (which the backend
> **does not read**) and does **not** inject `SUPABASE_JWT_SECRET` (which the
> backend's `lib/auth.py` **does** read for the fast HS256 JWT path). With
> `SUPABASE_JWT_SECRET` absent, the backend falls back to the slower Supabase
> Admin API verification using `SUPABASE_SERVICE_KEY` — functionally correct,
> just one extra round-trip. If you later want the fast path, add a
> `SUPABASE_JWT_SECRET` secret and wire it into the workflow's `env_vars` block.
> (Left as-is here to respect "do not change deploy targets/workflows.")

### ✅ Verify (after first deploy)
- GitHub Actions → "Deploy Backend to Cloud Run" → green; the **"Health check"**
  step must print `[health] OK`.
- `curl https://<service-url>/api/v1/health` → `{ "status": "ok", ... }`.
- Then set the frontend variable (see §3) so the app's pill flips to "Backend OK".

---

## 2) Supabase (Postgres + Auth)

**Full runbooks:** [`docs/DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md) (tri-mode
storage) and [`docs/SUPABASE_BUILD.md`](./SUPABASE_BUILD.md).

### ✅ Already prepared in the repo
- `backend/RUN_ALL.sql` — full schema (run once in the Supabase SQL editor).
- `backend/migrations/` — incremental migrations.
- Backend storage is **tri-mode** via `DATABASE_URL`: unset → in-memory,
  `sqlite://…` → SQLite, `postgresql://…` → Postgres/Supabase.
- Mobile `supabase.ts` dual-mode client; backend `lib/auth.py` demo fallback.
- RLS: tenant scoping is enforced server-side via the `X-Hospital-Code` header
  (`mobile/src/lib/api.ts`) and the workspace/protocols routers. Supabase RLS
  policies should be reviewed/enabled before exposing direct client writes
  (see SUPABASE_BUILD.md). For Phase-1 beta the **backend is the only writer**.

### 👤 USER must do (~20 min — needs Supabase account)
1. **Create a Supabase project** (region: choose Seoul/Singapore). → free tier OK.
2. **Run the schema**: Supabase → SQL Editor → paste `backend/RUN_ALL.sql` → Run.
3. **Copy credentials** from Supabase → Settings → API:
   - Project URL → `SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_URL`
   - `anon` public key → `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mobile only)
   - `service_role` key → `SUPABASE_SERVICE_KEY` (backend only — **never** ship to client)
   - (optional) JWT secret → `SUPABASE_JWT_SECRET` (backend fast-path, see §1 note)
   - Connection string → `DATABASE_URL` (backend, Postgres mode)

### 👤 USER — where each Supabase value goes

| Value | Backend (Cloud Run secret) | Mobile (EAS / `.env`) |
|---|---|---|
| Project URL | `SUPABASE_URL` | `EXPO_PUBLIC_SUPABASE_URL` |
| `anon` key | — | `EXPO_PUBLIC_SUPABASE_ANON_KEY` |
| `service_role` key | `SUPABASE_SERVICE_KEY` | ❌ never |
| Postgres conn string | `DATABASE_URL` | ❌ never |
| JWT secret | `SUPABASE_JWT_SECRET` (optional) | ❌ never |

### ✅ Verify
- Backend with `DATABASE_URL` set → `/api/v1/health` still OK + restart-persistent
  data (vs in-memory reset).
- Sign-in flow in the app uses the real Supabase session instead of demo auth.
- RLS smoke test: a client query scoped to another tenant returns no rows.

---

## 3) EAS native build (iOS + Android)

**Full runbooks:** [`docs/DEPLOY_MOBILE.md`](./DEPLOY_MOBILE.md),
[`docs/EAS_BUILD_READY.md`](./EAS_BUILD_READY.md),
[`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md).

### ✅ Already prepared in the repo
- `mobile/eas.json` — `development` / `preview` / `preview-device` /
  `production` profiles. Demo profiles force `EXPO_PUBLIC_DEMO_MODE=true`;
  `production` sets it `false`.
- `mobile/app.json` — bundle IDs `com.ingolab.guideone` (iOS + Android), icons,
  deep links (`guideone.app`, `guideone.pages.dev`), KO/EN localizations,
  `ITSAppUsesNonExemptEncryption: false`, medical category, new architecture on.
- `.github/workflows/eas-build.yml` — manual-trigger build (profile + platform
  inputs) + optional auto-submit.
- `EXPO_PUBLIC_API_URL` is injected at build time from a GitHub Variable.

### 👤 USER must do (one-time, ~3–5 days incl. Apple identity verification)
1. **Expo account** (free) — username must match `app.json` `owner: "ingo-lab"`.
2. **`eas init`** — run `cd mobile && eas init --id`. This fills the **real
   `extra.eas.projectId`** (currently the placeholder
   `"TBD-replace-after-eas-init"`) and the `updates.url`. Commit that change.
3. **Apple Developer Program** — $99/yr, 1–3 day identity verification (👤 needs
   payment + ID). Then create the app in App Store Connect with bundle
   `com.ingolab.guideone`; note **Team ID** + **ASC App ID**.
4. **Google Play Console** — $25 one-time (👤 payment); create the app with
   package `com.ingolab.guideone`; create a service-account JSON for auto-submit
   → save as `mobile/google-play-service-account.json` (gitignored).
5. **Fill `mobile/eas.json` `submit.production`** placeholders (`appleId`,
   `ascAppId`, `appleTeamId` — all currently `"TBD"`).

### 👤 USER — secrets/variables to enter

| Name | Where | Value |
|---|---|---|
| `EXPO_TOKEN` | GitHub Secret | expo.dev → Access Tokens |
| `EXPO_PUBLIC_API_URL` | GitHub Variable | Cloud Run URL + `/api/v1` (from §1) |
| `EXPO_PUBLIC_SUPABASE_URL` | EAS secret / build env | from §2 |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | EAS secret / build env | from §2 (anon key) |
| Apple app-specific password | local / EAS submit prompt | appleid.apple.com |
| `google-play-service-account.json` | local file (gitignored) | Play Console SA |

> **Secret entry for production builds:** prefer `eas secret:create` (EAS server)
> over baking values into `eas.json`. The `production` profile reads
> `EXPO_PUBLIC_*` from the build environment — never hardcode keys in committed
> files.

### ✅ Verify
- `eas build --profile preview --platform all` → green build → install the APK /
  simulator build; demo mode works with no backend.
- `eas build --profile production` then `eas submit --platform ios|android
  --latest` → TestFlight (Apple light review ~24h) / Play Internal (instant).
- In a production build with `EXPO_PUBLIC_API_URL` + Supabase set, confirm the
  Home pill shows "Backend OK" and real auth works.

---

## Top user-action items (do in this order)

1. **👤 EAS**: create Expo account → `eas init` → commit the real `projectId`.
   (Unblocks all native builds; no payment needed for `preview`.)
2. **👤 Cloud Run**: create GCP project + billing + WIF, set the 2 secrets + 4
   variables → push to `main` (or run the workflow) → confirm health check.
3. **👤 Frontend wire-up**: set GitHub Variable `EXPO_PUBLIC_API_URL` to the
   Cloud Run URL → next build shows "Backend OK".
4. **👤 Supabase**: create project → run `backend/RUN_ALL.sql` → set
   `SUPABASE_URL` + `SUPABASE_SERVICE_KEY` (backend) and
   `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY` (mobile).
5. **👤 Store accounts** (slow path, start early): Apple ($99, 1–3 days) + Play
   ($25, ~1 day) → fill `eas.json` submit placeholders → TestFlight + Play
   Internal.
6. **👤 AI (optional)**: add `ANTHROPIC_API_KEY` secret to lift AI tutor/search
   out of stub mode.

> Everything in **✅ CODE** above is done and verified. Nothing in this list
> requires writing application code — only account creation and secret entry,
> which only a human can perform.
