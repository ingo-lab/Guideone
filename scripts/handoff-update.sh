#!/usr/bin/env bash
# Auto-update docs/HANDOFF.md "현재 진행 상태" section.
# Run after every commit or before session end.
# Read-only: prints stdout snippet, does NOT modify files.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

ROUND="$(git log --oneline -1 | grep -oE 'round-[0-9]+' | head -1 || echo 'unknown')"
COMMIT="$(git rev-parse HEAD)"
COMMIT_SHORT="$(git rev-parse --short HEAD)"

# Mobile tests (best-effort; skip if package missing)
TEST_COUNT="(mobile dir not present)"
if [ -d "$ROOT/mobile" ] && [ -f "$ROOT/mobile/package.json" ]; then
  pushd "$ROOT/mobile" >/dev/null
  TEST_COUNT="$(npm test -- --watchAll=false --silent 2>&1 | grep -E 'Tests:.*passed' | head -1 || echo 'check failed')"
  popd >/dev/null
fi

# TypeScript check (best-effort)
TS_STATUS="(ts check skipped)"
if [ -d "$ROOT/mobile" ] && [ -f "$ROOT/mobile/tsconfig.json" ]; then
  pushd "$ROOT/mobile" >/dev/null
  TS_OUT="$(npx tsc --noEmit 2>&1 || true)"
  if [ -z "$TS_OUT" ]; then
    TS_STATUS="0 errors"
  else
    TS_STATUS="$(echo "$TS_OUT" | tail -1 | head -c 120)"
  fi
  popd >/dev/null
fi

# Backend tests (best-effort)
BACKEND_TEST="(backend dir not present)"
if [ -d "$ROOT/backend" ] && [ -f "$ROOT/backend/pyproject.toml" -o -f "$ROOT/backend/requirements.txt" ]; then
  pushd "$ROOT/backend" >/dev/null
  BACKEND_TEST="$(python3 -m pytest tests/ -q 2>&1 | tail -1 || echo 'check failed')"
  popd >/dev/null
fi

# Active PRs
OPEN_PRS="$(gh pr list --state open --json number,title --jq '.[] | "  - #\(.number): \(.title)"' 2>&1 || echo '  - (gh not available)')"

cat <<EOF
## 1. 현재 진행 상태 (자동 갱신: ${ROUND} / ${COMMIT_SHORT})

- 라운드: ${ROUND}
- Commit: ${COMMIT}
- TypeScript: ${TS_STATUS}
- Mobile: ${TEST_COUNT}
- Backend: ${BACKEND_TEST}

### 활성 PR
${OPEN_PRS}

(위 출력을 docs/HANDOFF.md "1. 현재 진행 상태" 섹션에 직접 붙여넣으세요)
EOF
