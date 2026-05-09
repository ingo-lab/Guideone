# Backend Deploy Guide — GCP Cloud Run

> **상태**: 2026-05-10. Phase 0 데모용 무료 배포. Workload Identity Federation (WIF) 기반.

GuideOne backend (FastAPI) 를 GCP Cloud Run 의 Seoul region (`asia-northeast3`) 에 배포하는 절차. 한국 사용자 → backend 5ms latency, 무료 한도 (2M req/월) 안에서 베타 운영 가능.

자동화 워크플로우: [`.github/workflows/deploy-backend-cloud-run.yml`](../.github/workflows/deploy-backend-cloud-run.yml)
실행 트리거: `backend/**`, `content/**`, 또는 본 워크플로우 변경 시 main push.

---

## 사전 준비 (1회, ~30분)

### 1) GCP 프로젝트 생성

1. https://console.cloud.google.com → 우측 상단 프로젝트 드롭다운 → **새 프로젝트**
2. 프로젝트 이름: `guideone-prod` (또는 원하는 이름)
3. **결제 계정 연결** — Free Tier 안에서만 쓸 거지만 Cloud Run 사용에 결제 계정 필수 (카드 등록만, 청구 X)
4. 프로젝트 ID 메모 — 예: `guideone-prod-12345` (이후 `${GCP_PROJECT_ID}` 로 사용)

### 2) gcloud CLI 설치 + 인증 (로컬)

```bash
# macOS
brew install --cask google-cloud-sdk

# 로그인
gcloud auth login
gcloud config set project guideone-prod-12345
```

### 3) 필요 API 활성화

```bash
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  iamcredentials.googleapis.com \
  iam.googleapis.com \
  cloudresourcemanager.googleapis.com
```

### 4) Artifact Registry repo 생성

```bash
gcloud artifacts repositories create guideone \
  --repository-format=docker \
  --location=asia-northeast3 \
  --description="GuideOne container images"
```

### 5) Service Account 생성 (배포 권한)

```bash
gcloud iam service-accounts create gh-deploy \
  --display-name="GitHub Actions deployer"

# Cloud Run 배포 + Artifact Registry 푸시 + 운영 SA 사칭 권한
PROJECT_ID=$(gcloud config get-value project)
SA_EMAIL="gh-deploy@${PROJECT_ID}.iam.gserviceaccount.com"

for ROLE in \
  roles/run.admin \
  roles/artifactregistry.writer \
  roles/iam.serviceAccountUser \
  roles/storage.admin
do
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="${ROLE}"
done
```

### 6) Workload Identity Pool + Provider 생성

GitHub Actions 가 long-lived JSON key 없이 OIDC 토큰으로 GCP 인증. **권장 방식**.

```bash
PROJECT_ID=$(gcloud config get-value project)
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')

# Pool 생성
gcloud iam workload-identity-pools create "github-actions" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --display-name="GitHub Actions Pool"

# Provider 생성 (GitHub OIDC → GCP)
gcloud iam workload-identity-pools providers create-oidc "github" \
  --project="${PROJECT_ID}" \
  --location="global" \
  --workload-identity-pool="github-actions" \
  --display-name="GitHub Provider" \
  --issuer-uri="https://token.actions.githubusercontent.com" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
  --attribute-condition="assertion.repository_owner == 'ingo-lab'"

# SA 한테 ingo-lab/Guideone 만 사칭 허용
gcloud iam service-accounts add-iam-policy-binding \
  "gh-deploy@${PROJECT_ID}.iam.gserviceaccount.com" \
  --project="${PROJECT_ID}" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-actions/attribute.repository/ingo-lab/Guideone"

# 워크플로우에서 쓸 PROVIDER 식별자 출력
echo ""
echo "==== GitHub secrets 에 등록할 값 ===="
echo ""
echo "GCP_WIF_PROVIDER:"
echo "projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/github-actions/providers/github"
echo ""
echo "GCP_DEPLOY_SA:"
echo "gh-deploy@${PROJECT_ID}.iam.gserviceaccount.com"
echo ""
```

이 출력의 두 값을 다음 step 에서 사용.

### 7) GitHub repo 의 Secrets + Variables 등록

**Secrets** (Settings → Secrets and variables → Actions → New repository secret):
- `GCP_WIF_PROVIDER` = step 6 출력의 첫 번째 값
- `GCP_DEPLOY_SA` = step 6 출력의 두 번째 값

또는 CLI:
```bash
gh secret set GCP_WIF_PROVIDER --repo ingo-lab/Guideone --body "projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-actions/providers/github"
gh secret set GCP_DEPLOY_SA --repo ingo-lab/Guideone --body "gh-deploy@PROJECT_ID.iam.gserviceaccount.com"
```

**Variables** (같은 페이지 → Variables 탭):
```bash
gh variable set GCP_PROJECT_ID --repo ingo-lab/Guideone --body "guideone-prod-12345"
gh variable set GCP_REGION --repo ingo-lab/Guideone --body "asia-northeast3"
gh variable set GCP_AR_REPO --repo ingo-lab/Guideone --body "guideone"
gh variable set GCP_CLOUD_RUN_SERVICE --repo ingo-lab/Guideone --body "guideone-api"
```

---

## 첫 배포

빈 commit 으로 워크플로우 트리거:

```bash
cd /path/to/0\ Guideone
git commit --allow-empty -m "chore: trigger first cloud run deploy"
git push origin main
```

또는 GitHub 대시보드 Actions 탭 → "Deploy Backend to Cloud Run" → **Run workflow** 버튼 → main 선택.

워크플로우 진행 (~5분):
1. Checkout + auth (WIF, ~10초)
2. Docker build (~1분, requirements 적어서 빠름)
3. Artifact Registry push (~30초)
4. Cloud Run deploy (~30초)
5. Health check (~5초)

성공 시 Actions 탭의 "Show deployed URL" step 에 URL 출력:
```
[deploy] Live: https://guideone-api-XXXXXX-an.a.run.app
[deploy] Health: https://guideone-api-XXXXXX-an.a.run.app/api/v1/health
```

---

## Frontend 와 연결

Cloud Run URL 을 `EXPO_PUBLIC_API_URL` GH variable 에 등록 → 다음 frontend build 부터 자동 적용:

```bash
gh variable set EXPO_PUBLIC_API_URL \
  --repo ingo-lab/Guideone \
  --body "https://guideone-api-XXXXXX-an.a.run.app/api/v1"

# Frontend rebuild trigger
git commit --allow-empty -m "chore: rebuild frontend with backend URL"
git push origin main
```

frontend build 완료 후 https://guideone.pages.dev 의 "Backend OFF" 배지 → "Backend OK".

---

## 비용 모니터링

Cloud Run **무료 한도** (월별):
- 2M 요청
- 360,000 vCPU-seconds (1 vCPU × 100시간)
- 180,000 GiB-seconds (512MiB × 약 100시간)
- egress 1GB (북미) / 비-북미는 첫 1GB 만 무료

베타 100명 매일 사용하더라도 무료 안에서 충분.

**알림 셋업** (대시보드):
- Billing → Budgets & alerts → 월 $5 예산 + 50%/100% 알림 → 메일

---

## 트러블슈팅

### "Permission denied" 오류 (워크플로우)
- Step 6 의 IAM binding 확인 — `principalSet` 식별자가 맞는지
- GitHub repo 가 `ingo-lab/Guideone` 인지 (organization 변경 시 attribute-condition 갱신)

### Docker build 실패
- 로컬에서 같은 명령으로 검증:
  ```bash
  cd /path/to/0\ Guideone
  docker build -f backend/Dockerfile -t guideone-api .
  ```

### Health check 실패
- Cloud Run 대시보드 → 서비스 → Logs 탭 — uvicorn startup 에러 확인
- 환경변수 누락이 흔함. Cloud Run 대시보드 → Variables 에서 추가.

### Cold start 너무 느림
- min-instances=1 로 올리면 cold 제거. 단, idle 시 vCPU 비용 발생 ($5-10/월).
- Phase 0 데모는 cold start (~1초) 견딜만함.

---

## Phase 1 강화 (베타 시작 시)

1. **Secret Manager 통합** — 환경변수 (Anthropic key 등) 를 Secret Manager 로 이동, env_vars 대신 `--set-secrets` 사용
2. **Custom domain** — `api.guideone.app` 매핑 (대시보드 또는 `gcloud run domain-mappings create`)
3. **CORS 좁히기** — `backend/main.py` 의 `allow_origins=["*"]` → `["https://guideone.pages.dev", "https://app.guideone.app"]`
4. **min-instances=1** — cold start 제거 (베타 사용자 100+ 이상)
5. **Cloud Logging + Error Reporting** 모니터 셋업
6. **Cloud SQL 또는 Supabase** 연결 (DATABASE_URL env var)

---

## 참고 명령

```bash
# Cloud Run 서비스 상태
gcloud run services describe guideone-api --region asia-northeast3

# 최근 logs
gcloud run services logs read guideone-api --region asia-northeast3 --limit 50

# 수동 재배포 (CI 안 거치고)
gcloud run deploy guideone-api \
  --image asia-northeast3-docker.pkg.dev/PROJECT_ID/guideone/guideone-api:latest \
  --region asia-northeast3

# 서비스 삭제 (정리 시)
gcloud run services delete guideone-api --region asia-northeast3
```
