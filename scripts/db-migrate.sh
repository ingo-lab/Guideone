#!/usr/bin/env bash
# GuideOne — DB migration runner wrapper.
#
# Apply all backend/migrations/*.sql files in order.
# Mode is determined by the DATABASE_URL environment variable:
#
#   Unset / empty   → in-memory (no migrations needed)
#   sqlite:///…     → local SQLite file
#   postgresql://…  → Postgres / Supabase
#
# Usage:
#   # memory mode (default — no-op):
#   bash scripts/db-migrate.sh
#
#   # local SQLite:
#   DATABASE_URL=sqlite:///./guideone.db bash scripts/db-migrate.sh
#
#   # Supabase Postgres (set in CI/CD secrets or 1Password):
#   DATABASE_URL=postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres \
#     bash scripts/db-migrate.sh
#
# The runner is idempotent — it tracks applied migrations in
# __schema_migrations__ and skips already-applied files.

set -euo pipefail

# Resolve to repo root regardless of where this script is called from.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$REPO_ROOT"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "[db-migrate] DATABASE_URL not set — using in-memory (no migrations needed)."
  exit 0
fi

echo "[db-migrate] DATABASE_URL mode detected: ${DATABASE_URL%%:*}"
echo "[db-migrate] Running migrations from backend/migrations/ ..."

python -m backend.db.migrate
