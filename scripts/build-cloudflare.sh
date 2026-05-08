#!/usr/bin/env bash
# build-cloudflare.sh — Cloudflare Pages 빌드 헬퍼
#
# 실행 순서:
#   1. mobile Expo 웹 export → dist/
#   2. mobile/scripts/patch-import-meta.js 로 import.meta.env 패치
#   3. web Next.js 정적 export → dist/landing/
#   4. _redirects + _headers 를 dist/ 루트에 복사/생성
#
# Cloudflare Pages 대시보드 설정:
#   Build command:    bash scripts/build-cloudflare.sh
#   Build output dir: dist
#
# 로컬 실행:
#   bash scripts/build-cloudflare.sh
#   npx wrangler pages dev dist --port 8788

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$REPO_ROOT/dist"

echo "[build-cloudflare] repo root: $REPO_ROOT"
echo "[build-cloudflare] output dir: $DIST"

# ── 1. mobile Expo web export ──────────────────────────────────────────────
echo "[build-cloudflare] step 1/4: expo export (mobile)"
cd "$REPO_ROOT/mobile"
npm install --prefer-offline --include=dev --legacy-peer-deps
npx expo export --platform web --output-dir "$DIST"

echo "[build-cloudflare] step 2/4: patch import.meta.env"
node "$REPO_ROOT/mobile/scripts/patch-import-meta.js" "$DIST"

# ── 2. web Next.js 정적 export (landing) ──────────────────────────────────
echo "[build-cloudflare] step 3/4: next build (web landing)"
cd "$REPO_ROOT/web"
npm install --prefer-offline --include=dev --legacy-peer-deps
npm run build
# Next.js output: web/out — serve under /landing/* sub-path
mkdir -p "$DIST/landing"
cp -r "$REPO_ROOT/web/out/." "$DIST/landing/"

# ── 3. _redirects + _headers (소스: public/) ─────────────────────────────
echo "[build-cloudflare] step 4/4: copying _redirects + _headers from public/"
# public/ 에 소스 파일이 있으면 복사, 없으면 인라인 생성 (fallback)
if [ -f "$REPO_ROOT/public/_redirects" ]; then
  cp "$REPO_ROOT/public/_redirects" "$DIST/_redirects"
  echo "[build-cloudflare]  copied public/_redirects"
else
  echo "[build-cloudflare]  WARNING: public/_redirects not found, generating inline"
  printf '# SPA fallback\n/*  /index.html  200\n' > "$DIST/_redirects"
fi

if [ -f "$REPO_ROOT/public/_headers" ]; then
  cp "$REPO_ROOT/public/_headers" "$DIST/_headers"
  echo "[build-cloudflare]  copied public/_headers"
else
  echo "[build-cloudflare]  WARNING: public/_headers not found, skipping"
fi

echo "[build-cloudflare] done. output: $DIST"
echo "[build-cloudflare] files:"
ls -lh "$DIST"
