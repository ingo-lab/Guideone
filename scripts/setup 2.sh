#!/usr/bin/env bash
# GuideOne — 시험 후 한 번 실행하면 전체 scaffold 되는 setup script
# 시험 끝나고: cd "0 Guideone" && bash scripts/setup.sh
#
# 사전 조건 (시험 끝나고 따로):
#   - Node.js 22 LTS 설치 (nodejs.org)
#   - macOS: brew install watchman
#   - Xcode + iOS Simulator (이미 보유)
#   - GitHub CLI: brew install gh && gh auth login
#   - Anthropic API key 발급 → ~/.zshrc 에 export ANTHROPIC_API_KEY=...
#   - OpenAI API key 발급 → ~/.zshrc 에 export OPENAI_API_KEY=...
#
# 실행 후 수동 단계 (script 가 안내함):
#   - Apple Developer 등록 ($99/년)
#   - Google Play Console 등록 ($25)
#   - Supabase 프로젝트 생성 (Seoul region 선택)
#   - Fly.io 계정 가입

set -euo pipefail

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[setup]${NC} $1"; }
warn() { echo -e "${YELLOW}[warn]${NC} $1"; }
err() { echo -e "${RED}[err]${NC} $1"; }
step() { echo -e "${BLUE}[step]${NC} $1"; }

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

log "GuideOne setup — 시작 (root: $ROOT)"
echo

# 1. 사전 조건 확인
step "1. 사전 조건 확인"
command -v node >/dev/null 2>&1 || { err "Node.js 설치 필요"; exit 1; }
NODE_MAJOR=$(node -v | sed 's/v\([0-9]*\)\..*/\1/')
[ "$NODE_MAJOR" -ge 22 ] || { err "Node.js 22 이상 필요 (현재: $(node -v))"; exit 1; }
command -v git >/dev/null 2>&1 || { err "git 설치 필요"; exit 1; }
log "Node $(node -v), git $(git --version | awk '{print $3}')"
echo

# 2. Git 초기화 + GitHub remote
step "2. Git 초기화 + GitHub remote"
if [ ! -d .git ]; then
  git init -b main
  log "git init 완료"
fi

if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin https://github.com/ingo-lab/Guideone.git
  log "remote origin 추가: https://github.com/ingo-lab/Guideone.git"
fi
echo

# 3. .gitignore + .env.example
step "3. .gitignore + .env.example"
cat > .gitignore <<'EOF'
# deps
node_modules/
.pnpm-store/
*/node_modules/

# build
dist/
build/
.expo/
.next/
*.tsbuildinfo

# env / secrets
.env
.env.*
!.env.example
*.pem
*.key
*.keystore

# logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# OS
.DS_Store
Thumbs.db

# editors
.vscode/
.idea/
*.swp
*.swo

# Python (backend)
__pycache__/
*.pyc
.venv/
venv/
.pytest_cache/
.mypy_cache/
.ruff_cache/

# Native
ios/Pods/
ios/build/
android/.gradle/
android/build/
android/app/build/
*.xcworkspace/xcuserdata/
*.xcodeproj/xcuserdata/

# EAS / app store keys
*.p12
*.p8
*.mobileprovision
google-services.json
GoogleService-Info.plist

# data
data/local/
*.sqlite
*.sqlite-journal

# Atelier scratch
claude-progress.txt
BUGS.md
DECISIONS.md
EOF

cat > .env.example <<'EOF'
# Backend (FastAPI)
DATABASE_URL=postgres://postgres:postgres@localhost:5432/guideone
REDIS_URL=redis://localhost:6379
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
KAKAO_CHANNEL_ID=
KAKAO_SKILL_SECRET=
SENTRY_DSN=
LOG_LEVEL=info
ENVIRONMENT=dev

# Mobile (.env in mobile/)
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_SENTRY_DSN=
EOF
log ".gitignore + .env.example 작성"
echo

# 4. .claude/ 디렉토리 (Atelier+ agents + commands + settings)
step "4. .claude/ — Atelier+ agents·commands·settings 설치"
mkdir -p .claude/agents .claude/commands

# Atelier 16 agents
if [ -d atelier-agents ]; then
  cp atelier-agents/*.md .claude/agents/
  log "Atelier 16 agents 복사 (.claude/agents/)"
fi
if [ -d atelier-commands ]; then
  cp atelier-commands/*.md .claude/commands/
  log "Atelier 5 commands 복사 (.claude/commands/)"
fi

# GuideOne 신규 7명 agent (Ideation 5 + Validation 5 + GuideOne 7) 는 별도 작성 필요
# 이 script 는 Atelier 기본 16 + commands 만 깔고, 추가 19명은 별도 작업 (시험 후 orchestrator 가 작성)
warn "Ideation 5명, Validation 5명, GuideOne 신규 7명 = 총 19명 추가 agent 는 시험 후 orchestrator 가 별도 작성"

# Settings (Atelier 기본 + GuideOne 추가)
cat > .claude/settings.json <<'EOF'
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Read(**)", "Grep(**)", "Glob(**)",
      "Bash(npm:*)", "Bash(npx:*)", "Bash(pnpm:*)", "Bash(yarn:*)",
      "Bash(pip:*)", "Bash(python:*)", "Bash(pytest:*)", "Bash(uv:*)",
      "Bash(node:*)", "Bash(tsc:*)", "Bash(eslint:*)", "Bash(prettier:*)",
      "Bash(git status)", "Bash(git diff:*)", "Bash(git log:*)",
      "Bash(git branch:*)", "Bash(git add:*)", "Bash(git commit:*)",
      "Bash(gh pr:*)", "Bash(gh issue:*)",
      "Bash(eas:*)", "Bash(expo:*)",
      "Bash(supabase:*)",
      "Bash(fly:*)"
    ],
    "deny": [
      "Bash(rm -rf:*)", "Bash(sudo:*)",
      "Bash(curl * | sh)", "Bash(wget * | sh)",
      "Bash(git push --force:*)", "Bash(git reset --hard:*)",
      "Write(.env*)", "Write(**/secrets/**)", "Write(**/credentials.json)",
      "Write(**/*.p12)", "Write(**/*.p8)", "Write(**/*.keystore)",
      "Write(**/google-services.json)", "Write(**/GoogleService-Info.plist)"
    ]
  },
  "hooks": {
    "SessionStart": [{
      "hooks": [{
        "type": "command",
        "command": "[ -f claude-progress.txt ] && head -30 claude-progress.txt || echo 'GuideOne — 첫 세션이면 /new-app GuideOne 실행 또는 progress-keeper 호출'"
      }]
    }]
  }
}
EOF
log ".claude/settings.json 작성"
echo

# 5. CLAUDE.md (GuideOne 특화)
step "5. CLAUDE.md — GuideOne 프로젝트 brief"
# 별도 파일 작성 (이 script 와 분리) — 이미 시험 전에 작성해둠
if [ ! -f CLAUDE.md ]; then
  warn "CLAUDE.md 없음 — 별도 파일에서 복사 또는 시험 후 작성"
fi
echo

# 6. mobile/ 스캐폴드 (Expo)
step "6. mobile/ — Expo 스캐폴드"
if [ ! -d mobile ]; then
  npx create-expo-app@latest mobile --template default --no-install
  cd mobile
  npm install
  npm install -D typescript @types/react @types/react-native
  npm install zustand @tanstack/react-query react-hook-form zod
  npm install nativewind tailwindcss@3
  npm install expo-router expo-sqlite expo-secure-store expo-image expo-localization
  npm install lucide-react-native
  npm install @sentry/react-native
  npm install drizzle-orm
  npm install i18next react-i18next
  cd ..
  log "Expo 스캐폴드 + 핵심 deps 설치"
else
  log "mobile/ 이미 존재 — 스캐폴드 skip"
fi
echo

# 7. backend/ 스캐폴드 (FastAPI)
step "7. backend/ — FastAPI 스캐폴드"
if [ ! -d backend ]; then
  mkdir -p backend
  cd backend
  python3 -m venv .venv
  source .venv/bin/activate
  pip install --upgrade pip
  pip install fastapi uvicorn[standard] pydantic[email] python-multipart \
              sqlalchemy psycopg[binary] redis httpx \
              anthropic openai \
              python-jose[cryptography] passlib[argon2] \
              sentry-sdk[fastapi] structlog \
              alembic pgvector
  pip freeze > requirements.txt
  cat > main.py <<'PYEOF'
"""GuideOne backend entry point."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="GuideOne API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in prod
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
async def health():
    return {"status": "ok", "version": "0.1.0"}
PYEOF
  cd ..
  log "FastAPI 스캐폴드 + deps 설치"
else
  log "backend/ 이미 존재 — 스캐폴드 skip"
fi
echo

# 8. 첫 commit (시험 후 사용자가 git push 한 번)
step "8. 첫 commit 준비 (push 는 사용자가 직접)"
git add -A
git status --short
warn "⚠ 시험 후 직접 실행:"
echo "    git commit -m 'chore: initial scaffold (PRD + ARCHITECTURE + DESIGN + Atelier+ agents)'"
echo "    gh repo view ingo-lab/Guideone || gh repo create ingo-lab/Guideone --private --source=. --remote=origin"
echo "    git push -u origin main"
echo

# 9. 다음 안내
step "9. 시험 끝나고 추가 작업"
cat <<'NEXT'

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  시험 끝나고 순서대로 (1주 안에)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1. Apple Developer 등록 ($99/년) — developer.apple.com
  2. Google Play Console 등록 ($25) — play.google.com/console
  3. Supabase 프로젝트 생성 (Seoul region) — supabase.com
  4. Fly.io 계정 가입 (백엔드 호스팅) — fly.io
  5. Anthropic API key — console.anthropic.com
  6. OpenAI API key (embeddings) — platform.openai.com
  7. Sentry 프로젝트 (mobile + backend) — sentry.io
  8. Kakao Developers 등록 (SSO + 채널 봇) — developers.kakao.com

  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  1주 안에 완료 후, Claude Code 에서:

    cd "/path/to/0 Guideone"
    claude
    > /agents             # Atelier 16 agents 로드 확인
    > /new-app GuideOne   # PRD v0 → ARCHITECTURE v0 (이미 작성됨) 검토 → Phase 1 빌드 시작

  Atelier+ orchestrator 가 PRD/ARCHITECTURE/DESIGN/features.json 을 읽고 자동 진행함.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NEXT

log "GuideOne setup — 끝. 시험 잘 보세요. 🎯"
