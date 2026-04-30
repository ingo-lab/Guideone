#!/usr/bin/env bash
# GuideOne web demo → surge.sh deploy
# Run from project root: bash scripts/deploy-surge.sh
#
# 첫 실행 시 surge 가 이메일 + 비밀번호 묻고 계정 생성/로그인.
# 그 후엔 ~/.netrc 에 token 저장돼서 비대화로 동작.
set -euo pipefail

DOMAIN="${SURGE_DOMAIN:-guideone-clinical.surge.sh}"
DIST="mobile/dist"

if [ ! -d "$DIST" ]; then
  echo "→ dist 디렉터리 없음, 빌드부터 진행"
  ( cd mobile && npm run build:web )
fi

# expo-router 의 client-side route fallback 을 위해 200.html 복제
# (surge 는 200.html 이 있으면 모든 경로에서 SPA fallback 처리)
if [ -f "$DIST/index.html" ] && [ ! -f "$DIST/200.html" ]; then
  cp "$DIST/index.html" "$DIST/200.html"
fi

echo "→ surge 배포: $DIST → https://$DOMAIN"
surge "$DIST" "$DOMAIN"
echo "✓ Live at: https://$DOMAIN"
