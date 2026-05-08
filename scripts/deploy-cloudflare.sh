#!/usr/bin/env bash
# deploy-cloudflare.sh — Cloudflare Pages 배포 wrapper
#
# 배경: Cloudflare Pages 대시보드에 "Deploy command" 가 잘못 설정된 경우
# (e.g. `npx wrangler deploy` — Workers 용 명령어), Pages 프로젝트 배포가
# 실패함. 이 스크립트는 올바른 Pages 배포 명령어를 실행.
#
# 사용 방법 (택 1):
#   A) Cloudflare Pages 대시보드 > Settings > Builds & deployments
#      → "Deploy command" 필드를 비우기 (auto-deploy 활성화)
#      → 또는 이 스크립트 경로로 변경: `bash scripts/deploy-cloudflare.sh`
#
#   B) 로컬에서 수동 배포:
#      $ bash scripts/build-cloudflare.sh
#      $ CLOUDFLARE_API_TOKEN=xxx CLOUDFLARE_ACCOUNT_ID=yyy \
#        bash scripts/deploy-cloudflare.sh
#
# 필수 환경변수 (CI 또는 로컬):
#   CLOUDFLARE_API_TOKEN   — Pages:Edit 권한 보유 토큰
#   CLOUDFLARE_ACCOUNT_ID  — 계정 ID (대시보드 우측 상단)

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$REPO_ROOT/dist"
PROJECT_NAME="${CLOUDFLARE_PAGES_PROJECT:-guideone}"

if [ ! -d "$DIST" ]; then
  echo "[deploy-cloudflare] ✗ dist/ 없음 — 먼저 build-cloudflare.sh 실행 필요" >&2
  exit 1
fi

echo "[deploy-cloudflare] project: $PROJECT_NAME"
echo "[deploy-cloudflare] dist: $DIST"
echo "[deploy-cloudflare] command: wrangler pages deploy"

# wrangler v4+ 의 올바른 Pages 배포 명령어.
# `wrangler deploy` 는 Workers 전용 — Pages 프로젝트엔 동작 X.
exec npx wrangler pages deploy "$DIST" \
  --project-name="$PROJECT_NAME" \
  --commit-dirty=true
