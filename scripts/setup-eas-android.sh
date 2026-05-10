#!/usr/bin/env bash
# GuideOne — EAS 프로젝트 초기화 + Android 출시 준비 검증
# 사용법: bash scripts/setup-eas-android.sh

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE="${REPO_ROOT}/mobile"

echo "═══════════════════════════════════════════"
echo " GuideOne — EAS Android Setup"
echo "═══════════════════════════════════════════"
echo ""

# ── Step 0: 의존성 확인 ────────────────────────────
if ! command -v node &>/dev/null; then
  echo "❌ node 미설치"
  exit 1
fi

cd "${MOBILE}"

if ! command -v eas &>/dev/null; then
  echo "→ eas-cli 미설치, 설치 진행..."
  npm install -g eas-cli
fi

echo "✓ node $(node --version), eas $(eas --version)"

# ── Step 1: Expo 로그인 확인 ───────────────────────
if ! eas whoami &>/dev/null; then
  echo ""
  echo "⚠️  Expo 미로그인. 다음 명령 실행 후 다시 시도:"
  echo "    eas login"
  exit 1
fi

EXPO_USER=$(eas whoami)
echo "✓ Expo 로그인: ${EXPO_USER}"

# ── Step 2: app.json 검증 ──────────────────────────
echo ""
echo "→ app.json 검증..."

PKG=$(node -p "require('./app.json').expo.android.package")
VERSION=$(node -p "require('./app.json').expo.version")
VERSION_CODE=$(node -p "require('./app.json').expo.android.versionCode")
PROJECT_ID=$(node -p "require('./app.json').expo.extra.eas.projectId")

echo "  package:     ${PKG}"
echo "  version:     ${VERSION}"
echo "  versionCode: ${VERSION_CODE}"
echo "  projectId:   ${PROJECT_ID}"

if [ "${PROJECT_ID}" = "TBD-replace-after-eas-init" ]; then
  echo ""
  echo "⚠️  EAS projectId 가 TBD. eas init 실행..."
  eas init --non-interactive
  PROJECT_ID=$(node -p "require('./app.json').expo.extra.eas.projectId")
  echo "✓ projectId 발급: ${PROJECT_ID}"
else
  echo "✓ projectId 이미 설정됨"
fi

# ── Step 3: 필수 자원 확인 ──────────────────────────
echo ""
echo "→ 필수 자원 검증..."

REQUIRED_FILES=(
  "assets/images/icon.png"
  "assets/images/splash-icon.png"
  "assets/images/android-icon-foreground.png"
  "assets/images/android-icon-background.png"
)

MISSING=0
for f in "${REQUIRED_FILES[@]}"; do
  if [ -f "${f}" ]; then
    echo "  ✓ ${f}"
  else
    echo "  ❌ ${f} 누락"
    MISSING=1
  fi
done

if [ "${MISSING}" -eq 1 ]; then
  echo ""
  echo "⚠️  필수 자원 누락. 자원 추가 후 다시 실행."
  exit 1
fi

# ── Step 4: 권한 정책 검증 ──────────────────────────
echo ""
echo "→ Android 권한 정책 검증..."
PERMS_COUNT=$(node -p "require('./app.json').expo.android.permissions.length")
if [ "${PERMS_COUNT}" -eq 0 ]; then
  echo "✓ Android 권한: 0개 (참고서 앱 적정)"
else
  echo "⚠️  Android 권한 ${PERMS_COUNT}개 등록됨. 의료 앱 정책 검토 필요"
fi

# ── Step 5: Service Account 키 확인 ────────────────
echo ""
echo "→ Google Play service account 키 확인..."
if [ -f "google-play-service-account.json" ]; then
  echo "✓ google-play-service-account.json 존재 (eas submit 가능)"
  # 보안 검증
  if grep -q "private_key" google-play-service-account.json; then
    echo "  ✓ private_key 필드 포함"
  fi
  # gitignore 검증
  if git check-ignore google-play-service-account.json &>/dev/null; then
    echo "  ✓ .gitignore 등록 (commit 차단)"
  else
    echo "  ❌ .gitignore 미등록! 즉시 추가 필요"
    exit 1
  fi
else
  echo "⚠️  google-play-service-account.json 미생성"
  echo "  docs/DEPLOY_GOOGLE_PLAY.md §1.4 참고하여 생성"
fi

# ── Step 6: Expo project link 검증 ─────────────────
echo ""
echo "→ Expo 프로젝트 링크..."
if eas project:info &>/dev/null; then
  PROJECT_NAME=$(eas project:info --json 2>/dev/null | node -p "JSON.parse(require('fs').readFileSync(0,'utf8')).name")
  echo "✓ Expo 프로젝트 연결: ${PROJECT_NAME}"
else
  echo "⚠️  Expo 프로젝트 정보 조회 실패. eas init 재실행"
fi

# ── 완료 ───────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════"
echo " ✅ EAS Android 셋업 검증 완료"
echo "═══════════════════════════════════════════"
echo ""
echo "다음 단계:"
echo "  1. (필요 시) Google Play service account JSON 생성"
echo "     → docs/DEPLOY_GOOGLE_PLAY.md §1.4"
echo ""
echo "  2. 첫 production 빌드:"
echo "     eas build --profile production --platform android"
echo ""
echo "  3. Internal track 제출:"
echo "     eas submit --platform android --latest"
echo ""
echo "  4. 출시 전 최종 점검:"
echo "     bash scripts/check-play-store-readiness.sh"
echo ""
