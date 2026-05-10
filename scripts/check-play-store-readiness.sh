#!/usr/bin/env bash
# GuideOne — Play Store 출시 준비 검증
# 사용법: bash scripts/check-play-store-readiness.sh
# 모든 체크 통과해야 eas submit 권장

set -uo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MOBILE="${REPO_ROOT}/mobile"
STORE="${MOBILE}/store/google-play"

PASS=0
FAIL=0

check_file() {
  local label="$1"
  local path="$2"
  if [ -f "${path}" ]; then
    echo "  ✓ ${label}"
    PASS=$((PASS+1))
  else
    echo "  ❌ ${label}"
    FAIL=$((FAIL+1))
  fi
}

check_node() {
  local label="$1"
  local expr="$2"
  if node -e "${expr}" &>/dev/null; then
    echo "  ✓ ${label}"
    PASS=$((PASS+1))
  else
    echo "  ❌ ${label}"
    FAIL=$((FAIL+1))
  fi
}

echo "═══════════════════════════════════════════"
echo " GuideOne — Play Store Readiness Check"
echo "═══════════════════════════════════════════"
echo ""

# ── 1. EAS 설정 ────────────────────────────────────
echo "[1] EAS 설정"

PROJECT_ID=$(node -p "require('${MOBILE}/app.json').expo.extra.eas.projectId" 2>/dev/null || echo "ERROR")
if [ "${PROJECT_ID}" = "TBD-replace-after-eas-init" ] || [ "${PROJECT_ID}" = "ERROR" ]; then
  echo "  ❌ EAS projectId 미설정 (TBD 상태)"
  FAIL=$((FAIL+1))
else
  echo "  ✓ EAS projectId: ${PROJECT_ID}"
  PASS=$((PASS+1))
fi

check_node "eas.json production 프로필 존재" "require('${MOBILE}/eas.json').build.production || process.exit(1)"
check_node "eas.json submit android 설정" "require('${MOBILE}/eas.json').submit.production.android || process.exit(1)"

# ── 2. App identity ──────────────────────────────
echo ""
echo "[2] 앱 식별"

PACKAGE=$(node -p "require('${MOBILE}/app.json').expo.android.package" 2>/dev/null || echo "ERROR")
VERSION=$(node -p "require('${MOBILE}/app.json').expo.version" 2>/dev/null || echo "ERROR")
VERSION_CODE=$(node -p "require('${MOBILE}/app.json').expo.android.versionCode" 2>/dev/null || echo "ERROR")

if [[ "${PACKAGE}" =~ ^[a-z]+\.[a-z]+\.[a-z]+$ ]]; then
  echo "  ✓ package name: ${PACKAGE}"
  PASS=$((PASS+1))
else
  echo "  ❌ package name 형식 오류: ${PACKAGE}"
  FAIL=$((FAIL+1))
fi

if [[ "${VERSION}" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "  ✓ version: ${VERSION}"
  PASS=$((PASS+1))
else
  echo "  ❌ version semver 형식 아님: ${VERSION}"
  FAIL=$((FAIL+1))
fi

if [[ "${VERSION_CODE}" =~ ^[0-9]+$ ]] && [ "${VERSION_CODE}" -ge 1 ]; then
  echo "  ✓ versionCode: ${VERSION_CODE}"
  PASS=$((PASS+1))
else
  echo "  ❌ versionCode 숫자 아님: ${VERSION_CODE}"
  FAIL=$((FAIL+1))
fi

# ── 3. 필수 자원 ──────────────────────────────────
echo ""
echo "[3] 필수 그래픽 자원"

check_file "icon.png" "${MOBILE}/assets/images/icon.png"
check_file "splash-icon.png" "${MOBILE}/assets/images/splash-icon.png"
check_file "adaptive icon foreground" "${MOBILE}/assets/images/android-icon-foreground.png"
check_file "adaptive icon background" "${MOBILE}/assets/images/android-icon-background.png"

# ── 4. Store metadata 파일 ────────────────────────
echo ""
echo "[4] Store listing metadata"

check_file "metadata-ko.md" "${STORE}/metadata-ko.md"
check_file "metadata-en.md" "${STORE}/metadata-en.md"
check_file "data-safety-form.md" "${STORE}/data-safety-form.md"
check_file "content-rating.md" "${STORE}/content-rating.md"
check_file "feature-graphic-spec.md" "${STORE}/feature-graphic-spec.md"
check_file "screenshots/README.md" "${STORE}/screenshots/README.md"

# 실제 그래픽 자료
if [ -f "${STORE}/feature-graphic.png" ]; then
  echo "  ✓ feature-graphic.png 존재"
  PASS=$((PASS+1))
  # 크기 검증 (sips 사용 — macOS)
  if command -v sips &>/dev/null; then
    DIMS=$(sips -g pixelWidth -g pixelHeight "${STORE}/feature-graphic.png" 2>/dev/null | grep "pixel" | awk '{print $2}' | xargs)
    if [ "${DIMS}" = "1024 500" ]; then
      echo "  ✓ feature-graphic 크기 1024×500"
      PASS=$((PASS+1))
    else
      echo "  ❌ feature-graphic 크기 ${DIMS} (1024×500 필요)"
      FAIL=$((FAIL+1))
    fi
  fi
else
  echo "  ⚠️  feature-graphic.png 미생성 (출시 전 필수)"
  FAIL=$((FAIL+1))
fi

PHONE_COUNT=$(find "${STORE}/screenshots/phone" -name "*.png" 2>/dev/null | wc -l | xargs)
if [ "${PHONE_COUNT}" -ge 2 ]; then
  echo "  ✓ phone 스크린샷 ${PHONE_COUNT}장 (최소 2장)"
  PASS=$((PASS+1))
else
  echo "  ⚠️  phone 스크린샷 ${PHONE_COUNT}장 (최소 2장 필요)"
  FAIL=$((FAIL+1))
fi

# ── 5. 개인정보 + 면책 ─────────────────────────────
echo ""
echo "[5] 정책 문서"

check_file "policies/privacy-policy-ko.md" "${REPO_ROOT}/policies/privacy-policy-ko.md"
check_file "policies/medical-disclaimer-ko.md" "${REPO_ROOT}/policies/medical-disclaimer-ko.md"
check_file "policies/terms-of-service-ko.md" "${REPO_ROOT}/policies/terms-of-service-ko.md"

# Privacy URL 응답 확인 (선택)
if command -v curl &>/dev/null; then
  if curl -fsS -o /dev/null -m 10 "https://guideone.app/privacy" 2>/dev/null; then
    echo "  ✓ https://guideone.app/privacy 응답 200"
    PASS=$((PASS+1))
  elif curl -fsS -o /dev/null -m 10 "https://guideone.pages.dev/privacy" 2>/dev/null; then
    echo "  ⚠️  guideone.app/privacy 응답 X — pages.dev 만 활성"
    PASS=$((PASS+1))
  else
    echo "  ❌ Privacy URL 어느 곳에서도 응답 없음"
    FAIL=$((FAIL+1))
  fi
fi

# ── 6. Service Account 키 ─────────────────────────
echo ""
echo "[6] Submit 자격증명"

if [ -f "${MOBILE}/google-play-service-account.json" ]; then
  echo "  ✓ google-play-service-account.json 존재"
  PASS=$((PASS+1))
  # gitignore 확인
  cd "${REPO_ROOT}"
  if git check-ignore "${MOBILE}/google-play-service-account.json" &>/dev/null; then
    echo "  ✓ .gitignore 등록 (커밋 차단)"
    PASS=$((PASS+1))
  else
    echo "  ❌ .gitignore 미등록 — 즉시 .gitignore 에 추가"
    FAIL=$((FAIL+1))
  fi
else
  echo "  ⚠️  service-account.json 미생성 (eas submit 시 필요)"
  FAIL=$((FAIL+1))
fi

# ── 7. SaMD 컴플라이언스 (코드 레벨) ────────────────
echo ""
echo "[7] 의료기기 회피 가드 (코드)"

cd "${MOBILE}"
if [ -f "src/data/scoreTier.ts" ] || grep -rq "recommendationKo" src/ 2>/dev/null; then
  echo "  ✓ ScoreTier.recommendationKo 가드 존재"
  PASS=$((PASS+1))
else
  echo "  ⚠️  recommendationKo 가드 없음 (F250 위반 가능)"
fi

if [ -f "eslint-rules/" ] || ls eslint-rules/*.js 2>/dev/null | head -1 >/dev/null; then
  echo "  ✓ eslint-rules 디렉토리 존재 (F350 가드)"
  PASS=$((PASS+1))
fi

if grep -rq "DisclaimerFooter" src/ 2>/dev/null; then
  echo "  ✓ DisclaimerFooter 컴포넌트 사용"
  PASS=$((PASS+1))
fi

# ── 결과 ──────────────────────────────────────────
echo ""
echo "═══════════════════════════════════════════"
TOTAL=$((PASS+FAIL))
echo " 결과: ${PASS}/${TOTAL} 통과 (${FAIL} 실패/경고)"
echo "═══════════════════════════════════════════"

if [ "${FAIL}" -eq 0 ]; then
  echo ""
  echo "✅ 모든 점검 통과! eas submit 진행 가능"
  exit 0
elif [ "${FAIL}" -le 3 ]; then
  echo ""
  echo "⚠️  ${FAIL}개 항목 미완료. 출시 전 보완 권장"
  echo "    누락 자료는 docs/DEPLOY_GOOGLE_PLAY.md 참고"
  exit 1
else
  echo ""
  echo "❌ ${FAIL}개 critical 미완료. 출시 전 보완 필수"
  exit 1
fi
