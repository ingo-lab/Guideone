#!/usr/bin/env bash
# deploy-landing.sh — build the Next.js landing site and print deploy instructions.
# Does NOT deploy automatically. Copy-paste the commands below.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB_DIR="$SCRIPT_DIR/../web"

echo ""
echo "========================================"
echo "  GuideOne Landing — Build + Deploy"
echo "========================================"
echo ""

# ── 1. Build ──────────────────────────────────────────────────────────────────
echo "[1/3] Installing dependencies..."
cd "$WEB_DIR"
npm install --silent

echo "[2/3] Building static export..."
npm run build

echo ""
echo "[3/3] Build complete. Output: web/out/"
echo ""

# ── 2. Deploy instructions ────────────────────────────────────────────────────
echo "========================================"
echo "  DEPLOY OPTIONS"
echo "========================================"
echo ""
echo "--- Option A: Surge.sh (instant, no account needed) ---"
echo ""
echo "  npx surge \"$WEB_DIR/out\" guideone-landing.surge.sh"
echo ""
echo "  Custom subdomain: npx surge \"$WEB_DIR/out\" YOUR-NAME.surge.sh"
echo "  Own domain:       npx surge \"$WEB_DIR/out\" guideone.app"
echo "                    (requires surge account + DNS CNAME → na-west1.surge.sh)"
echo ""
echo "--- Option B: Vercel (recommended for production) ---"
echo ""
echo "  1. Push the repo to GitHub (already at https://github.com/ingo-lab/Guideone)"
echo "  2. Go to https://vercel.com/new → Import Git Repository"
echo "  3. Set Root Directory to: web"
echo "  4. Framework Preset: Next.js"
echo "  5. Add env var: NEXT_PUBLIC_APP_URL=https://app.guideone.app"
echo "  6. Deploy."
echo ""
echo "--- Option C: Cloudflare Pages ---"
echo ""
echo "  1. Go to https://pages.cloudflare.com → Create application → Pages"
echo "  2. Connect GitHub → select ingo-lab/Guideone"
echo "  3. Build command: cd web && npm run build"
echo "  4. Build output directory: web/out"
echo "  5. Add env var: NEXT_PUBLIC_APP_URL=https://app.guideone.app"
echo ""
echo "--- Phase 1 unified domain plan ---"
echo ""
echo "  Landing:  guideone.app          → Vercel / Cloudflare Pages (web/out)"
echo "  App:      app.guideone.app      → Expo EAS hosting or Fly.io"
echo "  API:      api.guideone.app      → FastAPI on Fly.io"
echo ""
echo "========================================"
echo "  Done. No files were deployed."
echo "========================================"
echo ""
