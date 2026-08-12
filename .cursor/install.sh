#!/usr/bin/env bash
# GuideOne Cloud Agent install — idempotent dependency bootstrap.
#
# Prepares all three sub-projects for local development:
#   - backend/  FastAPI (Python venv, in-memory demo mode, no external DB)
#   - mobile/   Expo SDK 54 app (npm ci against package-lock.json)
#   - web/      Next.js marketing/legal site (npm ci)
#
# Safe to run repeatedly. No dev servers are started here (see terminals).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

echo "== GuideOne install: $ROOT =="

# --- System dependency: python venv module (missing from the base image) -----
# The snapshot this build boots from already contains it; this guard keeps the
# script correct on a bare default image too.
if ! python3 -c "import ensurepip" >/dev/null 2>&1; then
  echo "== installing python3-venv =="
  sudo apt-get update -qq
  sudo apt-get install -y -qq python3.12-venv
fi

# --- Backend: Python virtualenv + deps ---------------------------------------
echo "== backend: venv + pip install =="
cd "$ROOT/backend"
if [ ! -x ".venv/bin/python" ]; then
  python3 -m venv .venv
fi
# shellcheck disable=SC1091
source .venv/bin/activate
pip install --upgrade pip -q
pip install -q -r requirements.txt -r requirements-dev.txt
deactivate

# --- Mobile: Expo app deps ----------------------------------------------------
echo "== mobile: npm ci =="
cd "$ROOT/mobile"
npm ci

# --- Web: Next.js site deps ---------------------------------------------------
echo "== web: npm ci =="
cd "$ROOT/web"
npm ci

echo "== GuideOne install complete =="
