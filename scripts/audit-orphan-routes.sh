#!/usr/bin/env bash
# 오펀 라우트 감사 — 전정(Pruning, Rule D T8) 트랙의 출발점.
#
# 목적: mobile/app 의 라우트 파일이 실제로 어디선가 도달 가능한지 점검한다.
#   도달 경로 = (a) 탭 _layout 정의 (b) universalSearch STATIC_SHORTCUTS
#              (c) 인앱 네비게이션(router.push / href="/route" / Link)
# 어디서도 참조되지 않는 라우트 = 오펀 후보 → profile/settings 흡수 또는 삭제 검토.
#
# 근거: docs/MASTER_HARDENING_PLAN.md Epic E5 (구조 감사 M6, 오펀 40~60 추정).
# 개인정보 가드: 로컬 grep 만. 네트워크 호출 X. 읽기 전용(파일 수정 X).
#
# 사용: bash scripts/audit-orphan-routes.sh [--verbose]

set -uo pipefail

ROOT="${CLAUDE_PROJECT_DIR:-$(pwd)}"
APP_DIR="$ROOT/mobile/app"
SRC_DIR="$ROOT/mobile/src"
VERBOSE="${1:-}"

if [ ! -d "$APP_DIR" ]; then
  echo "❌ mobile/app 없음: $APP_DIR" >&2
  exit 1
fi

# 라우트 slug 추출: expo-router 파일 → route 이름.
route_slug() {
  local f="$1"
  local rel="${f#"$APP_DIR"/}"
  rel="${rel%.tsx}"
  echo "$rel"
}

total=0
orphan=0
orphan_list=()

while IFS= read -r f; do
  base="$(basename "$f")"
  case "$base" in
    _layout.tsx|+not-found.tsx|+html.tsx|+native-intent.tsx) continue ;;
  esac
  # 테스트 파일·__tests__ 디렉토리는 라우트가 아님
  case "$f" in
    *"__tests__"*|*".test.tsx"|*".spec.tsx") continue ;;
  esac

  slug="$(route_slug "$f")"
  # 동적 세그먼트·그룹은 부모 화면이 링크하므로 감사에서 제외(오탐 방지)
  case "$slug" in
    *"["*"]"*|*"("*")"*) continue ;;
  esac

  total=$((total + 1))

  # 라우트 이름의 마지막 세그먼트 (예: profile/delete-account → delete-account)
  leaf="$(basename "$slug")"

  # 참조 탐색: '네비게이션 의도' 패턴으로만 매칭(단순 문자열 등장 X = self-match 방지).
  #  - href="/slug" | href="/leaf" | router.push('/...') | router.replace | <Link href=
  #  - 자기 자신 파일은 제외(-r 대상에서 grep --exclude 로 뺌)
  self_rel="${f#"$ROOT"/}"
  nav_pat="(href|router\.(push|replace|navigate)|navigation\.navigate|Link[^>]*to)[^\"']*['\"]/?($slug|$leaf)['\"/]"
  if grep -rqE "$nav_pat" "$SRC_DIR" "$APP_DIR" \
        --include='*.ts' --include='*.tsx' \
        --exclude="$base" 2>/dev/null; then
    [ "$VERBOSE" = "--verbose" ] && echo "  ok      $slug"
  else
    orphan=$((orphan + 1))
    orphan_list+=("$slug")
  fi
done < <(find "$APP_DIR" -name '*.tsx' | sort)

echo ""
echo "===== 오펀 라우트 감사 ====="
echo "라우트 총계(동적·그룹 제외): $total"
echo "오펀 후보(어디서도 미참조): $orphan"
echo ""
if [ "$orphan" -gt 0 ]; then
  echo "── 오펀 후보 목록 (수동 확인 필요 — 흡수/삭제 검토) ──"
  for o in "${orphan_list[@]}"; do
    echo "  • $o"
  done
  echo ""
  echo "⚠️  주의: 이 스크립트는 '문자열 참조 없음'만 판정한다."
  echo "   동적 조립(변수 route)·deep link·미래 진입점은 false-positive 일 수 있으니"
  echo "   삭제 전 반드시 수동 확인. 전정(T8) 트랙에서 code-reviewer 교차검증 후 처리."
fi

exit 0
