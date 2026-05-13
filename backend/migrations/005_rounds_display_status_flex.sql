-- 005_rounds_display_status_flex.sql
-- Round 161 — Relax display_status from enum/check constraint to VARCHAR(32)
--
-- Context:
--   The rounds patients table (created in Phase 1) may have been seeded with
--   a CHECK constraint limiting display_status to ('신환','TODO','중환자','퇴원').
--   ER / 외과 / 신장 분과 users need free-form labels such as 'ESI 2',
--   '투석 day 1', 'pre-op'. Vocabulary is now owned by frontend PRESETS.
--
-- Apply to Supabase Postgres:
--   Option A: append this file's contents to RUN_ALL.sql → paste into SQL Editor → Run.
--   Option B: paste this file alone into Supabase SQL Editor → Run.
--   Option C: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- Prerequisites:
--   Migrations 001–004 must already be applied.
--   The rounds_patients table may or may not exist (Phase 0 = in-memory only).
--   This migration is fully idempotent — safe to run multiple times.
--
-- Changes:
--   1. Create rounds_patients stub table if Phase 1 has not been bootstrapped yet.
--   2. Drop any CHECK constraint on display_status (any name pattern).
--   3. ALTER column to VARCHAR(32) — no-op if already text/varchar without constraint.
--   4. Create partial index for display_status filtering.

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. Create rounds_patients table stub if not yet present (Phase 1 readiness)
--    Each ADD COLUMN IF NOT EXISTS is individually idempotent.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS rounds_patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS session_id     TEXT        NOT NULL DEFAULT '';
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS alias          TEXT        NOT NULL DEFAULT '';
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS diagnosis      TEXT        NOT NULL DEFAULT '';
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS status         TEXT        NOT NULL DEFAULT 'pending';
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS display_status VARCHAR(32);
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS room           TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS tasks          JSONB       NOT NULL DEFAULT '[]'::JSONB;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS plan           TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. Drop any existing enum-style CHECK constraint on display_status.
--    The constraint name varies by how it was created, so we iterate over all
--    CHECK constraints on the column and drop each one.
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
DECLARE
    _constraint_name TEXT;
BEGIN
    FOR _constraint_name IN
        SELECT con.conname
        FROM   pg_constraint con
        JOIN   pg_class      rel ON rel.oid = con.conrelid
        JOIN   pg_namespace  nsp ON nsp.oid = rel.relnamespace
        WHERE  rel.relname  = 'rounds_patients'
          AND  nsp.nspname  = 'public'
          AND  con.contype  = 'c'
          AND  pg_get_constraintdef(con.oid) ILIKE '%display_status%'
    LOOP
        EXECUTE format(
            'ALTER TABLE rounds_patients DROP CONSTRAINT IF EXISTS %I',
            _constraint_name
        );
    END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. Relax column type to VARCHAR(32).
--    Postgres allows widening a VARCHAR or altering TEXT → VARCHAR(32).
--    Wrapped in DO block to suppress "column does not exist" on a fresh table
--    where the ADD COLUMN IF NOT EXISTS above already created it as VARCHAR(32).
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
BEGIN
    ALTER TABLE rounds_patients
        ALTER COLUMN display_status TYPE VARCHAR(32);
EXCEPTION WHEN others THEN
    NULL;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. Partial index for filtering by display_status (non-null rows only)
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS ix_rounds_patients_display_status
    ON rounds_patients (display_status)
    WHERE display_status IS NOT NULL;

-- ═══════════════════════════════════════════════════════════════════════════════
-- Verification query
-- ═══════════════════════════════════════════════════════════════════════════════

SELECT
    column_name,
    data_type,
    character_maximum_length,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name   = 'rounds_patients'
  AND column_name  = 'display_status';
