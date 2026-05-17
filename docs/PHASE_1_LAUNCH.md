# Phase 1 Launch Checklist

> **사용자 보고**: "백엔드 연결은 언제 될 건지도 알려줘"
>
> **답**: **사용자가 인프라 셋업 + 결제 등록 완료 시점부터 1-2일 안에 라이브.** Play Store 베타 포함 시 1-2주.

본 문서는 Phase 0 (현재 데모) → Phase 1 (베타) 진입 절차의 single-source roadmap. 모든 배포 가이드의 진입점.

---

## 현재 상태 (2026-05-17, R185 시점)

✅ **모든 코드 준비 완료** (R116-R185 70 라운드 누적)

- **features.json: 47/54 passing (86.7% Phase 0 max)** — R175-R184 10 라운드에 +31 features flipped
- 모바일: 5,957 tests / 122 suites, web 자동 배포 라이브 (`https://guideone.pages.dev`)
- 백엔드: ~329 tests (224 + R183 신규 105 phi_guard + migration_002), in-memory mode 작동, SQL 모드 자동 swap 준비 완료
- 마이그레이션 5종 idempotent: 001 (RLS) + 002 (clinref + rounds + notes + education, R183 완성) + 003 (linter fixes) + 004 (protocols) + 005 (display_status flex)
- CI/CD: GitHub Actions 준비됨 (`deploy-backend-cloud-run.yml`, `eas-build.yml`, `deploy-cloudflare.yml`)
- **Phase 1 wiring 가이드: [`docs/PHASE_1_BACKEND_WIRING.md`](./PHASE_1_BACKEND_WIRING.md)** ← step-by-step swap procedure

남은 7 features = 모두 Phase 1 backend 의존 (auth / push / kakao / nightly sync). 본 문서의 5 단계 사용자 액션 완료 시 자동 활성화.

❌ **사용자 액션 대기 중** (5 항목)

| 항목 | 비용 | 시간 |
|---|---|---|
| GCP 결제 등록 | $0 (카드만) | 10분 |
| Supabase 프로젝트 | $0 (Free tier) | 5분 |
| Anthropic API key | $5 prepaid | 5분 |
| Google Play Console | $25 1회 | 1-2주 (검증 포함) |
| Apple Developer | $99/년 | Phase 1.5 (선택) |

---

## 5단계 셋업 가이드

### Step 1: GCP 프로젝트 (Cloud Run backend)

**시간**: 30분 (1회)

1. https://console.cloud.google.com → 새 프로젝트
2. 결제 계정 등록 (무료 tier 안에서만 사용 — 카드 등록만, 청구 X)
3. 로컬 터미널:
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   bash scripts/setup-gcp.sh    # 자동: API enable + AR repo + WIF + secrets
   ```
4. 첫 배포 트리거:
   ```bash
   git commit --allow-empty -m "chore: trigger first cloud run deploy"
   git push origin main
   ```

**활성화되는 것**: 백엔드 라이브 at `https://guideone-api-XXXXXX-an.a.run.app`

자세한 내용: [`docs/DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md)

---

### Step 2: Supabase 프로젝트 (DB)

**시간**: 15분 (1회)

1. https://supabase.com → New project (Seoul region 선택)
2. Project Settings → Database → Connection string 복사 (URI format, pooler 권장)
3. **SQL Editor → New query → `backend/RUN_ALL.sql` 전체 내용 붙여넣기 → Run 한 번**
   - 4개 마이그레이션 (001~004) 을 한 번에 실행.
   - 기존 테이블/컬럼이 있어도 안전 — 완전 idempotent.
   - 2번 실행해도 오류 없음.
   - 실패 진단은 [`docs/DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md) 참고.
4. GitHub Actions Secrets 등록:
   ```bash
   gh secret set DATABASE_URL --repo ingo-lab/Guideone \
     --body "postgresql://postgres:PASSWORD@HOST:5432/postgres"
   ```
5. Cloud Run 자동 재배포 (백엔드 코드 push 시 자동 트리거)

**활성화되는 것**: in-memory → SQL mode 자동 전환, RLS auto-enforce

자세한 내용: [`docs/DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md)

---

### Step 3: Frontend ↔ Backend 연결

**시간**: 5분

1. GitHub Variables 등록 (Step 1 에서 받은 Cloud Run URL 사용):
   ```bash
   gh variable set EXPO_PUBLIC_API_URL \
     --repo ingo-lab/Guideone \
     --body "https://guideone-api-XXXXXX-an.a.run.app/api/v1"
   ```
2. Frontend rebuild 트리거:
   ```bash
   git commit --allow-empty -m "chore: rebuild frontend with backend URL"
   git push origin main
   ```
3. Cloudflare 자동 재배포 (~5분)

**활성화되는 것**: `guideone.pages.dev` 의 좌상단 **"데모 모드"** 배지 → **"Backend OK"** 자동 전환.

---

### Step 4: Google Play Console (베타)

**시간**: 1-2 주 (계정 검증 포함)

1. https://play.google.com/console/signup ($25 1회)
2. 조직 계정 권장 + D-U-N-S 발급 (~1주, 무료)
3. 신원 확인 (~1-3일)
4. EAS submit:
   ```bash
   bash scripts/setup-eas-android.sh   # 첫 셋업 자동화
   eas submit --platform android --latest
   ```
5. Internal Testing 트랙 (100명 까지, 심사 없음 → 즉시 활성)

자세한 내용: [`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md)

---

### Step 5: Anthropic API key

**시간**: 5분

1. https://console.anthropic.com → API keys → Create
2. $5 prepaid 추가 (월 ~10K req 가능)
3. Cloud Run secret 등록:
   ```bash
   echo -n "sk-ant-..." | gcloud secrets create anthropic-api-key --data-file=-
   gcloud run services update guideone-api \
     --region asia-northeast3 \
     --update-secrets=ANTHROPIC_API_KEY=anthropic-api-key:latest
   ```

**활성화되는 것**: AI 튜터 / Clinical Search / Differential reasoner 실시간 작동.

---

## 예상 타임라인

| 사용자가 시작 후 | 라이브 항목 |
|---|---|
| Day 0 (0h) | GCP 결제 등록 (10분) |
| Day 0 (0h+30m) | `setup-gcp.sh` 완료 → Cloud Run 자동 배포 (5분 후 라이브) |
| Day 0 (1h) | Supabase 마이그레이션 (15분) → SQL mode 전환 |
| Day 0 (1h+30m) | `EXPO_PUBLIC_API_URL` 등록 → Cloudflare 재배포 (5분) |
| Day 0 (2h) | Anthropic API key 등록 → AI 모듈 작동 |
| **Day 0 (2h)** | **Phase 1 라이브** (Cloud Run + Supabase + Anthropic) |
| Day 1-7 | Google Play 가입 + D-U-N-S + 신원 확인 |
| Day 7-14 | EAS Internal Testing 트랙 활성 (100 베타 유저) |

**최단 시간**: 모바일 데모 + 백엔드 + DB + AI = **2시간** (Step 1+2+3+5)
**Play Store 베타 포함**: **2주**

---

## 비용 추정 (Phase 1 첫 달)

| 항목 | 비용 | 비고 |
|---|---|---|
| GCP 결제 등록 | $0 | 카드만, 무료 tier 안 |
| Cloud Run | $0/월 | 200만 req 무료 |
| Supabase | $0/월 | 50K MAU 무료 |
| Anthropic API | $5 prepaid | ~10K req |
| Google Play | $25 1회 | 평생 |
| Apple Developer | $99/년 | Phase 1.5 (선택) |
| **Phase 1 첫 달 총** | **~$30** | Apple 제외 |
| **Phase 1 둘째 달 부터** | **$5/월 + 사용량** | Anthropic only |

---

## 사용자가 직접 채워야 할 값

다음 placeholder 들은 셋업 진행 중 **사용자 환경 고유값**으로 교체 필요:

| Placeholder | 어디서 받는지 | 어디 등록 |
|---|---|---|
| `YOUR_PROJECT_ID` | GCP 콘솔 → 프로젝트 생성 시 | `gcloud config set project` + GH Variable `GCP_PROJECT_ID` |
| `https://guideone-api-XXXXXX-an.a.run.app` | Cloud Run 배포 후 자동 생성 | GH Variable `EXPO_PUBLIC_API_URL` |
| `postgresql://postgres:PASSWORD@HOST:5432/postgres` | Supabase Settings → Database | GH Secret `DATABASE_URL` |
| `sk-ant-...` | https://console.anthropic.com | Cloud Run Secret `anthropic-api-key` |
| `com.ingolab.guideone` (Android package) | mobile/app.json (이미 설정됨) | EAS Build 자동 사용 |
| Apple Team ID | Phase 1.5 가입 시 | EAS Submit 시점에 |

---

## 트러블슈팅

자주 발생하는 문제 + 해결:

### "Cloud Run permission denied"

- IAM binding 누락 → `bash scripts/setup-gcp.sh` 다시 실행 (idempotent)
- WIF attribute-condition 의 `repository_owner` 가 `ingo-lab` 인지 확인

### "Migration 004 fails on Supabase"

- 002 + 003 먼저 실행 안 했을 가능성 → 순서대로 다시 실행
- `__schema_migrations__` 테이블에 이미 적용된 파일 확인

### "Mobile 가 데모 모드 그대로"

- `EXPO_PUBLIC_API_URL` 미등록 또는 build cache → 빈 commit + push 로 재빌드
- Cloudflare Pages 대시보드 → Builds 탭에서 environment variables 확인

### "Anthropic API rate limit"

- Free tier 5 req/s → $5 prepaid 추가
- Tier 1 (월 $50+) 가입 시 50 req/s 로 상향

### "EAS Build credentials 없음"

- `eas credentials` → Android keystore generate
- Play Console upload key 와 매칭 확인 (signing key 1회 등록 후 변경 불가)

각 단계별 자세한 트러블슈팅: [`docs/DEPLOY_CLOUD_RUN.md`](./DEPLOY_CLOUD_RUN.md) · [`docs/DEPLOY_DATABASE.md`](./DEPLOY_DATABASE.md) · [`docs/DEPLOY_GOOGLE_PLAY.md`](./DEPLOY_GOOGLE_PLAY.md) 의 끝부분.

---

## 참고 — Phase 1 이후

| 항목 | 시점 | 트리거 |
|---|---|---|
| **Apple Developer + TestFlight** | Phase 1.5 | Android 베타 안정화 후 (~1개월) |
| **Custom domain** (`api.guideone.app`, `app.guideone.app`) | Phase 1.5 | 베타 50+ 유저 모집 시 |
| **Cloud Run min-instances=1** | Phase 2 | cold start 제거 ($5-10/월 추가) |
| **Sentry production wiring** | Phase 1 | DSN env var 등록 시 자동 |
| **카카오 i Open Builder 봇** | Phase 2 | 50명 베타 인터뷰 후 검증 |
| **App Store + Play Production** | Phase 2 | review 1-7일 |

---

## 최종 체크리스트 — Phase 1 라이브 확인

```bash
# 1. Backend 헬스체크
curl https://guideone-api-XXXXXX-an.a.run.app/api/v1/health
# → { "status": "ok", "db_mode": "postgres", "sentry": "wired" }

# 2. 모바일 web 에서 "데모 모드" 배지 사라짐 확인
open https://guideone.pages.dev/

# 3. AI 튜터 한 번 호출 (Anthropic 연결 확인)
# → 모바일 앱 → ClinRef → Tutor → 임의 질문

# 4. Supabase 대시보드 → Logs → 쿼리 들어옴 확인
# 5. Play Internal Testing 링크로 Android 설치 (해당 시)
```

5개 모두 통과 = **Phase 1 라이브**. Phase 0 → Phase 1 전환 완료.
