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

# ── 0. Force cache invalidation (R158 fix) ─────────────────────────────────
# 문제 (R158 진단): GitHub Actions 의 같은 cache key 가 Metro/Expo 의 .expo/ +
# node_modules/.cache/ 를 재사용해 mobile/ source 변경 일부 (특히 UI JSX 의
# Korean string literal) 가 bundle 에 반영되지 않음.
# 진단: deployed entry-22d76dc4...js (6.4 MB) 검색 → Korean 문자 0개 + R152
# ("시작 호실") / R157 ("분류 변경") 라벨 누락. 그러나 Zustand store 의 backend
# 식별자 (roundsStartingRoom, updatePatient, resumeSession, .room) 는 정상 포함.
# 해결: 매 build 마다 cache 디렉터리 강제 삭제 + expo export --clear.
echo "[build-cloudflare] step 0/4: clear Metro/Expo caches (R158)"
rm -rf "$REPO_ROOT/mobile/.expo" \
       "$REPO_ROOT/mobile/.expo-shared" \
       "$REPO_ROOT/mobile/node_modules/.cache" \
       "$REPO_ROOT/mobile/dist" \
       "$REPO_ROOT/dist" 2>/dev/null || true

# ── 1. mobile Expo web export ──────────────────────────────────────────────
echo "[build-cloudflare] step 1/4: expo export (mobile)"
cd "$REPO_ROOT/mobile"
npm install --prefer-offline --include=dev --legacy-peer-deps
# --clear: Metro bundler 의 transform cache 무효화 (R158).
# 빌드 시간 약간 늘지만 source 변경이 반드시 반영됨.
npx expo export --platform web --output-dir "$DIST" --clear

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
