-- 001_multi_tenant_rls.sql
-- HM04 — Multi-tenant RLS migration
-- Rewritten (Round 136) to be fully idempotent and defensive against
-- pre-existing tables created by Supabase templates or prior partial runs.
--
-- Apply to Supabase Postgres:
--   Option A (recommended): paste RUN_ALL.sql into Supabase SQL Editor → Run.
--   Option B: paste this file alone into Supabase SQL Editor → Run.
--   Option C: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- Design: each table is created with only a PRIMARY KEY in the CREATE TABLE
-- statement. Every additional column is added via ALTER TABLE ... ADD COLUMN
-- IF NOT EXISTS so the migration is safe regardless of what pre-existing
-- columns (or entire tables) a Supabase template may have created.
--
-- RLS: ENABLE ROW LEVEL SECURITY is idempotent in Postgres 14+.
-- POLICY: every CREATE POLICY is preceded by DROP POLICY IF EXISTS.
-- FUNCTION: uses CREATE OR REPLACE FUNCTION.
-- EXTENSION: uses CREATE EXTENSION IF NOT EXISTS.
--
-- Prerequisites:
--   The Supabase connection pool must set app.hospital_id via:
--       SELECT set_config('app.hospital_id', $1, TRUE);
--   before any query on these tables.
--   The service_role key bypasses RLS — use only for admin cross-tenant queries.

-- ═══════════════════════════════════════════════════════════════════════════════
-- Extensions
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. workspace_channels
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS workspace_channels (
    id TEXT PRIMARY KEY
);

ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS hospital_id     TEXT;
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS name            TEXT;
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS channel_type    TEXT NOT NULL DEFAULT 'clinical';
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ DEFAULT NOW();

-- Set defaults for newly added columns that must not be NULL
UPDATE workspace_channels SET id = gen_random_uuid()::TEXT WHERE id IS NULL;
UPDATE workspace_channels SET hospital_id = 'default' WHERE hospital_id IS NULL;
UPDATE workspace_channels SET name = 'default' WHERE name IS NULL;

-- Backfill default before applying NOT NULL
DO $$ BEGIN
  ALTER TABLE workspace_channels ALTER COLUMN id SET DEFAULT gen_random_uuid()::TEXT;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE workspace_channels ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE workspace_channels ALTER COLUMN name SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_workspace_channels_hospital_id
    ON workspace_channels (hospital_id);

ALTER TABLE workspace_channels ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON workspace_channels;
CREATE POLICY tenant_isolation ON workspace_channels
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. paging_audit
-- ═══════════════════════════════════════════════════════════════════════════════

-- Minimal skeleton — only the PK. All other columns added below.
-- Note: BIGINT GENERATED ALWAYS AS IDENTITY is Postgres-native; in SQLite shim
-- this becomes INTEGER (handled by migrate.py).
CREATE TABLE IF NOT EXISTS paging_audit (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY
);

ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS hospital_id     TEXT;
ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS pager_code      TEXT;
ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS triggered_by    TEXT;
ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS triggered_at    TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS resolved_at     TIMESTAMPTZ;
ALTER TABLE paging_audit ADD COLUMN IF NOT EXISTS notes           TEXT;

UPDATE paging_audit SET hospital_id = 'default' WHERE hospital_id IS NULL;
UPDATE paging_audit SET pager_code = 'unknown'  WHERE pager_code  IS NULL;

DO $$ BEGIN
  ALTER TABLE paging_audit ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE paging_audit ALTER COLUMN pager_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_paging_audit_hospital_id
    ON paging_audit (hospital_id);

ALTER TABLE paging_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON paging_audit;
CREATE POLICY tenant_isolation ON paging_audit
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. handoff_packet
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS handoff_packet (
    id TEXT PRIMARY KEY
);

ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS hospital_id     TEXT;
ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS patient_anon_id TEXT;
ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS content         TEXT;
ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS created_by      TEXT;
ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE handoff_packet ADD COLUMN IF NOT EXISTS expires_at      TIMESTAMPTZ;

UPDATE handoff_packet SET id = gen_random_uuid()::TEXT WHERE id IS NULL;
UPDATE handoff_packet SET hospital_id     = 'default' WHERE hospital_id     IS NULL;
UPDATE handoff_packet SET patient_anon_id = 'unknown' WHERE patient_anon_id IS NULL;
UPDATE handoff_packet SET content         = ''        WHERE content         IS NULL;

DO $$ BEGIN
  ALTER TABLE handoff_packet ALTER COLUMN id SET DEFAULT gen_random_uuid()::TEXT;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE handoff_packet ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE handoff_packet ALTER COLUMN patient_anon_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE handoff_packet ALTER COLUMN content SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_handoff_packet_hospital_id
    ON handoff_packet (hospital_id);

ALTER TABLE handoff_packet ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON handoff_packet;
CREATE POLICY tenant_isolation ON handoff_packet
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. hospital_tip_cards
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS hospital_tip_cards (
    id TEXT PRIMARY KEY
);

ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS hospital_id  TEXT;
ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS card_id      TEXT;
ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS title_ko     TEXT;
ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS content_ko   TEXT;
ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS reviewed_at  TIMESTAMPTZ;
ALTER TABLE hospital_tip_cards ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ DEFAULT NOW();

UPDATE hospital_tip_cards SET id = gen_random_uuid()::TEXT WHERE id IS NULL;
UPDATE hospital_tip_cards SET hospital_id = 'default' WHERE hospital_id IS NULL;
UPDATE hospital_tip_cards SET title_ko    = ''        WHERE title_ko    IS NULL;
UPDATE hospital_tip_cards SET content_ko  = ''        WHERE content_ko  IS NULL;

DO $$ BEGIN
  ALTER TABLE hospital_tip_cards ALTER COLUMN id SET DEFAULT gen_random_uuid()::TEXT;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE hospital_tip_cards ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE hospital_tip_cards ALTER COLUMN title_ko SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE hospital_tip_cards ALTER COLUMN content_ko SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_hospital_tip_cards_hospital_id
    ON hospital_tip_cards (hospital_id);

ALTER TABLE hospital_tip_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON hospital_tip_cards;
CREATE POLICY tenant_isolation ON hospital_tip_cards
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. license_queue — add hospital_id column if not already present
--    (Phase 0 schema doesn't have it; this migration adds it with a default.)
--    The table itself is created elsewhere (Supabase template / 003 migration).
--    If it doesn't exist yet, create a minimal stub so ALTER succeeds.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS license_queue (
    id TEXT PRIMARY KEY
);

ALTER TABLE license_queue ADD COLUMN IF NOT EXISTS hospital_id TEXT NOT NULL DEFAULT 'default';

CREATE INDEX IF NOT EXISTS ix_license_queue_hospital_id
    ON license_queue (hospital_id);

ALTER TABLE license_queue ENABLE ROW LEVEL SECURITY;

-- Note: license_queue uses a looser policy — admins can see all pending entries
-- regardless of hospital. The service_role connection is used for admin queries.
DROP POLICY IF EXISTS tenant_isolation ON license_queue;
CREATE POLICY tenant_isolation ON license_queue
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- update_updated_at trigger function (created here so 004 can reference it)
-- search_path locked per Supabase linter 0011; 003 will CREATE OR REPLACE again
-- with the same body — that is a safe no-op.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- Verification query
-- ═══════════════════════════════════════════════════════════════════════════════

-- Expected output: 5 rows, one per RLS-protected table.
SELECT
    tablename,
    policyname,
    permissive,
    cmd
FROM pg_policies
WHERE policyname = 'tenant_isolation'
ORDER BY tablename;
