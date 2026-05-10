# GuideOne — Database Deployment Guide

## Tri-mode overview

The backend selects its storage backend based on `DATABASE_URL`:

| `DATABASE_URL` value | Mode | Used for |
|---|---|---|
| unset or empty | `memory` | Phase 0 default — zero setup |
| `sqlite:///./guideone.db` | `sqlite` | Local development |
| `postgresql://…` | `postgres` | Phase 1 / Supabase production |

---

## Mode 1: In-memory (Phase 0 default)

No setup needed. All stores live in process memory and reset on restart.

```bash
cd backend
uvicorn main:app --reload
```

Migrations: `scripts/db-migrate.sh` exits 0 immediately with a notice.

---

## Mode 2: Local SQLite (development)

SQLite keeps a single file on disk — useful for iterating on migrations
and testing persistence across restarts without a Postgres instance.

### Setup

```bash
# From repo root
export DATABASE_URL="sqlite:///./backend/guideone.db"

# Apply migrations
bash scripts/db-migrate.sh

# Verify schema
sqlite3 backend/guideone.db ".schema"
# Expected tables: search_queries, guidelines, education_cases,
#                  education_progress, calculator_logs, notes,
#                  __schema_migrations__

# Start server
cd backend && uvicorn main:app --reload
```

### Teardown / reset

```bash
rm backend/guideone.db
```

### SQLite limitations vs Postgres

The migration runner applies a set of substitutions so the same `.sql`
files work with SQLite during development (see `backend/db/migrate.py`
`_adapt_for_sqlite()`). Key differences:

- `JSONB` columns become `TEXT` — application code must serialise/deserialise JSON.
- `TIMESTAMPTZ` columns become `TEXT` — datetimes are stored as ISO-8601 strings.
- `GIN` indexes and partial indexes (`WHERE`) are silently dropped.
- `gen_random_uuid()` is replaced with a pure SQLite expression.

These differences are acceptable in development. Never run SQLite
migrations against a production Postgres database.

---

## Mode 3: Supabase Postgres (Phase 1+)

### Prerequisites

1. Create a Supabase project at <https://supabase.com>.
2. Go to **Project Settings → Database** and copy the **Connection string**
   (URI format, pooler recommended for serverless).
3. Store the connection string as a secret (Doppler, 1Password Secrets, or
   GitHub Actions secret named `DATABASE_URL`).

### Apply migrations — recommended: RUN_ALL.sql (one shot)

Paste the entire contents of `backend/RUN_ALL.sql` into
**Supabase → SQL Editor → New query → Run**.

This runs all 4 migrations (001-004) in one transaction block and is:
- Safe against pre-existing tables or columns (Supabase template conflicts)
- Fully idempotent — running twice produces no errors
- Self-verifying — ends with a `SELECT 'Migration complete'` row showing table count

**Expected result**: `table_count = 10`

### Apply migrations — alternative: migrate.py

```bash
# Set the secret in your shell or CI environment
export DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"

# From repo root
bash scripts/db-migrate.sh
```

The runner applies `backend/migrations/001_*.sql` through `004_*.sql` in
lexicographic order, tracking applied files in `__schema_migrations__`.
It is idempotent — re-running skips already-applied files.

Note: `backend/RUN_ALL.sql` lives outside `backend/migrations/` intentionally
so that migrate.py does not pick it up as a sequential migration file.

### Failure diagnosis

If `RUN_ALL.sql` fails mid-run in Supabase SQL Editor:

1. Check the error line number — each section is marked `░░  00N  ░░`.
2. Common causes and fixes:
   - `permission denied for schema public` — your Supabase role lacks CREATE TABLE rights; use the `postgres` or `service_role` connection.
   - `duplicate_object` on a constraint — the `DO $$ ... EXCEPTION WHEN duplicate_object ...` blocks suppress these; if you see one, a prior partial run left a constraint. Run again — it will be skipped.
   - `relation "waitlist" does not exist` — migration 003 references `public.waitlist` which Supabase creates automatically in new projects. If your project is brand-new and the auth schema hasn't initialised yet, wait 30 seconds and re-run.
3. After fixing: re-paste `RUN_ALL.sql` and Run again. All statements are idempotent.

### Row Level Security (RLS)

`001_multi_tenant_rls.sql` enables RLS on all hospital-scoped tables.
The application must set the session variable before any query:

```sql
SELECT set_config('app.hospital_id', 'amc', TRUE);
```

This is done by the connection pool setup in Phase 1. The `service_role`
key bypasses RLS — use it only for admin / migration scripts.

---

## Migration ordering rules

- Migration filenames must start with a zero-padded 3-digit prefix:
  `001_`, `002_`, `003_`, …
- Migrations are applied in ascending lexicographic order.
- **Never edit an already-applied migration.** Create a new file instead.
- The `__schema_migrations__` table tracks which filenames have been applied.
- Rollback SQL should be kept as comments inside the migration file (not a
  separate file) for reference. The runner does not execute rollbacks.

### Adding a new migration

```bash
# Pick the next sequence number
ls backend/migrations/
# → 001_multi_tenant_rls.sql, 002_clinref_tables.sql

# Create the new file
touch backend/migrations/003_my_new_table.sql
# Write your SQL, test locally with SQLite, then apply to Supabase.
```

---

## Backup and restore

### pg_dump (Postgres)

```bash
# Full schema + data dump (run from CI or a secure bastion)
pg_dump "$DATABASE_URL" --format=custom --file="guideone_$(date +%Y%m%d).dump"

# Restore
pg_restore --dbname="$DATABASE_URL" --clean guideone_20260101.dump
```

Recommended schedule: daily `pg_dump`, 30-day retention, monthly restore drill.
Supabase also provides automated daily backups on Pro plan — enable in
**Project Settings → Backups**.

### SQLite

```bash
# Snapshot the SQLite file
cp backend/guideone.db "backups/guideone_$(date +%Y%m%d).db"
```

---

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | No (defaults to memory mode) | Full DB connection URI |

Never commit `DATABASE_URL` to the repository.
Use `.env` for local dev (already in `.gitignore`) and Doppler / 1Password
Secrets Automation for CI/CD.

---

## Running tests

Tests always run in memory mode (no `DATABASE_URL` set in CI) except the
`test_db_layer.py` tests which spin up an in-process `sqlite://` engine.
No external DB is needed.

```bash
cd backend
python -m pytest tests/ -v
```
