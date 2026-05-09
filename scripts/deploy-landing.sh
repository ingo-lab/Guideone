#!/usr/bin/env bash
# deploy-landing.sh — build the Next.js landing site only (검수용).
#
# 일반 배포는 scripts/build-cloudflare.sh + GitHub Actions 가 자동 처리.
# 이 스크립트는 landing 페이지만 따로 빌드해서 로컬 미리보기 / 검수하고 싶을 때 사용.
#
# 정식 deploy: main 에 push → .github/workflows/deploy-cloudflare.yml 자동 실행.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB_DIR="$SCRIPT_DIR/../web"

echo ""
echo "========================================"
echo "  GuideOne Landing — Local Build"
echo "========================================"
echo ""

# ── 1. Build ──────────────────────────────────────────────────────────────────
echo "[1/2] Installing dependencies..."
cd "$WEB_DIR"
npm install --silent

echo "[2/2] Building static export..."
npm run build

echo ""
echo "Build complete. Output: web/out/"
echo ""

# ── 2. Local preview / deploy guidance ────────────────────────────────────────
echo "========================================"
echo "  NEXT STEPS"
echo "========================================"
echo ""
echo "--- Local preview ---"
echo ""
echo "  npx serve \"$WEB_DIR/out\" -l 3000"
echo "  → http://localhost:3000"
echo ""
echo "--- Production deploy (Cloudflare Pages, automated) ---"
echo ""
echo "  Just push to main. GitHub Actions runs:"
echo "    bash scripts/build-cloudflare.sh   # builds mobile + web/out → dist/"
echo "    wrangler pages deploy dist --project-name=guideone"
echo ""
echo "  Live URL: https://guideone.pages.dev"
echo "  Workflow: .github/workflows/deploy-cloudflare.yml"
echo ""
echo "--- Phase 1 unified domain plan ---"
echo ""
echo "  Landing:  guideone.app          → Cloudflare Pages (custom domain)"
echo "  App:      app.guideone.app      → Cloudflare Pages (subdomain)"
echo "  API:      api.guideone.app      → Render (or Fly.io)"
echo ""
echo "========================================"
echo "  Done. No files were deployed."
echo "========================================"
echo ""
