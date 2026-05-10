#!/usr/bin/env bash
# GuideOne — GCP Cloud Run 원클릭 셋업
# 사전 조건: gcloud CLI 설치 + gcloud auth login 완료
# 사용법:   bash scripts/setup-gcp.sh

set -euo pipefail

REPO="ingo-lab/Guideone"
REGION="asia-northeast3"       # Seoul
AR_REPO_NAME="guideone"
SERVICE_NAME="guideone-api"
SA_NAME="gh-deploy"
WIF_POOL="github-actions"
WIF_PROVIDER="github"

echo "═══════════════════════════════════════════"
echo " GuideOne — GCP Cloud Run Setup"
echo "═══════════════════════════════════════════"
echo ""

# ── Step 0: gcloud 확인 ──────────────────────────
if ! command -v gcloud &>/dev/null; then
  echo "❌ gcloud CLI 미설치."
  echo ""
  echo "설치 방법:"
  echo "  macOS:  brew install --cask google-cloud-sdk"
  echo "  또는:   https://cloud.google.com/sdk/docs/install"
  echo ""
  echo "설치 후 다시 실행:"
  echo "  gcloud auth login"
  echo "  bash scripts/setup-gcp.sh"
  exit 1
fi

if ! command -v gh &>/dev/null; then
  echo "❌ gh CLI 미설치. brew install gh"
  exit 1
fi

# ── Step 1: 프로젝트 확인 ──────────────────────────
PROJECT_ID=$(gcloud config get-value project 2>/dev/null || true)
if [ -z "${PROJECT_ID}" ]; then
  echo "⚠️  현재 GCP 프로젝트가 설정되지 않았습니다."
  echo ""
  echo "1) https://console.cloud.google.com 에서 새 프로젝트 생성"
  echo "2) gcloud config set project YOUR_PROJECT_ID"
  echo "3) 다시 실행: bash scripts/setup-gcp.sh"
  exit 1
fi

echo "✓ GCP 프로젝트: ${PROJECT_ID}"
PROJECT_NUMBER=$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')
echo "  프로젝트 번호: ${PROJECT_NUMBER}"
SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

# ── Step 2: API 활성화 ──────────────────────────────
echo ""
echo "→ API 활성화 중..."
gcloud services enable \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  iamcredentials.googleapis.com \
  iam.googleapis.com \
  cloudresourcemanager.googleapis.com \
  --quiet
echo "✓ 필요 API 활성화 완료"

# ── Step 3: Artifact Registry ─────────────────────
echo ""
echo "→ Artifact Registry repo 생성..."
if gcloud artifacts repositories describe "${AR_REPO_NAME}" --location="${REGION}" &>/dev/null; then
  echo "✓ AR repo '${AR_REPO_NAME}' 이미 존재"
else
  gcloud artifacts repositories create "${AR_REPO_NAME}" \
    --repository-format=docker \
    --location="${REGION}" \
    --description="GuideOne container images" \
    --quiet
  echo "✓ AR repo '${AR_REPO_NAME}' 생성 완료"
fi

# ── Step 4: Service Account ───────────────────────
echo ""
echo "→ Service Account 생성..."
if gcloud iam service-accounts describe "${SA_EMAIL}" &>/dev/null 2>&1; then
  echo "✓ SA '${SA_NAME}' 이미 존재"
else
  gcloud iam service-accounts create "${SA_NAME}" \
    --display-name="GitHub Actions deployer" \
    --quiet
  echo "✓ SA '${SA_NAME}' 생성 완료"
fi

echo "→ IAM 역할 바인딩..."
for ROLE in \
  roles/run.admin \
  roles/artifactregistry.writer \
  roles/iam.serviceAccountUser \
  roles/storage.admin; do
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${SA_EMAIL}" \
    --role="${ROLE}" \
    --quiet >/dev/null
done
echo "✓ IAM 역할 4개 바인딩 완료"

# ── Step 5: Workload Identity Federation ──────────
echo ""
echo "→ Workload Identity Pool 생성..."
if gcloud iam workload-identity-pools describe "${WIF_POOL}" --location=global &>/dev/null 2>&1; then
  echo "✓ WIF pool '${WIF_POOL}' 이미 존재"
else
  gcloud iam workload-identity-pools create "${WIF_POOL}" \
    --project="${PROJECT_ID}" \
    --location="global" \
    --display-name="GitHub Actions Pool" \
    --quiet
  echo "✓ WIF pool 생성 완료"
fi

echo "→ WIF OIDC provider 생성..."
if gcloud iam workload-identity-pools providers describe "${WIF_PROVIDER}" \
  --workload-identity-pool="${WIF_POOL}" --location=global &>/dev/null 2>&1; then
  echo "✓ WIF provider '${WIF_PROVIDER}' 이미 존재"
else
  gcloud iam workload-identity-pools providers create-oidc "${WIF_PROVIDER}" \
    --project="${PROJECT_ID}" \
    --location="global" \
    --workload-identity-pool="${WIF_POOL}" \
    --display-name="GitHub Provider" \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.repository_owner=assertion.repository_owner" \
    --attribute-condition="assertion.repository_owner == 'ingo-lab'" \
    --quiet
  echo "✓ WIF OIDC provider 생성 완료"
fi

echo "→ SA ↔ WIF 바인딩..."
gcloud iam service-accounts add-iam-policy-binding \
  "${SA_EMAIL}" \
  --project="${PROJECT_ID}" \
  --role="roles/iam.workloadIdentityUser" \
  --member="principalSet://iam.googleapis.com/projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL}/attribute.repository/${REPO}" \
  --quiet >/dev/null
echo "✓ WIF 바인딩 완료"

# ── Step 6: GitHub 변수/시크릿 등록 ────────────────
WIF_PROVIDER_FULL="projects/${PROJECT_NUMBER}/locations/global/workloadIdentityPools/${WIF_POOL}/providers/${WIF_PROVIDER}"

echo ""
echo "→ GitHub repo variables 등록..."
gh variable set GCP_PROJECT_ID --repo "${REPO}" --body "${PROJECT_ID}"
gh variable set GCP_REGION --repo "${REPO}" --body "${REGION}"
gh variable set GCP_AR_REPO --repo "${REPO}" --body "${AR_REPO_NAME}"
gh variable set GCP_CLOUD_RUN_SERVICE --repo "${REPO}" --body "${SERVICE_NAME}"
echo "✓ GitHub variables 4개 등록 완료"

echo "→ GitHub repo secrets 등록..."
gh secret set GCP_WIF_PROVIDER --repo "${REPO}" --body "${WIF_PROVIDER_FULL}"
gh secret set GCP_DEPLOY_SA --repo "${REPO}" --body "${SA_EMAIL}"
echo "✓ GitHub secrets 2개 등록 완료"

# ── 완료 ──────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════"
echo " ✅ GCP Cloud Run 셋업 완료!"
echo "═══════════════════════════════════════════"
echo ""
echo "등록된 값:"
echo "  GCP_PROJECT_ID      = ${PROJECT_ID}"
echo "  GCP_REGION          = ${REGION}"
echo "  GCP_AR_REPO         = ${AR_REPO_NAME}"
echo "  GCP_CLOUD_RUN_SERVICE = ${SERVICE_NAME}"
echo "  GCP_WIF_PROVIDER    = ${WIF_PROVIDER_FULL}"
echo "  GCP_DEPLOY_SA       = ${SA_EMAIL}"
echo ""
echo "다음 단계:"
echo "  1. backend/ 변경 후 main에 push → 자동 배포"
echo "  2. 또는 수동 트리거: Actions → Deploy Backend → Run workflow"
echo ""
