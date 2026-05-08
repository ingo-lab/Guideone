-- HM04 — Multi-tenant RLS migration
-- Apply to Supabase Postgres in Phase 1.
-- Run via: psql $DATABASE_URL < 001_multi_tenant_rls.sql
-- Or paste into Supabase SQL Editor under Project → SQL Editor.
--
-- This migration:
--   1. Creates the hospital-scoped tables with hospital_id columns.
--   2. Enables Row Level Security on each.
--   3. Creates the tenant_isolation policy (per-row filter by hospital_id).
--
-- Prerequisites:
--   - The Supabase connection pool must set app.hospital_id via:
--       SELECT set_config('app.hospital_id', $1, TRUE);
--     before any query on these tables.
--   - The service_role key bypasses RLS — use only for admin cross-tenant queries.

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. workspace_channels
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS workspace_channels (
    id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    hospital_id     TEXT NOT NULL,
    name            TEXT NOT NULL,
    channel_type    TEXT NOT NULL DEFAULT 'clinical',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_workspace_channels_hospital_id
    ON workspace_channels (hospital_id);

ALTER TABLE workspace_channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON workspace_channels
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. paging_audit
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS paging_audit (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    hospital_id     TEXT NOT NULL,
    pager_code      TEXT NOT NULL,
    triggered_by    TEXT,               -- user id (anonymous in Phase 0)
    triggered_at    TIMESTAMPTZ DEFAULT NOW(),
    resolved_at     TIMESTAMPTZ,
    notes           TEXT
);

CREATE INDEX IF NOT EXISTS ix_paging_audit_hospital_id
    ON paging_audit (hospital_id);

ALTER TABLE paging_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON paging_audit
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. handoff_packet
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS handoff_packet (
    id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    hospital_id     TEXT NOT NULL,
    patient_anon_id TEXT NOT NULL,      -- anonymised patient reference (no PHI stored)
    content         TEXT NOT NULL,      -- structured handoff text (anonymised)
    created_by      TEXT,               -- user id
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    expires_at      TIMESTAMPTZ         -- auto-delete after retention window
);

CREATE INDEX IF NOT EXISTS ix_handoff_packet_hospital_id
    ON handoff_packet (hospital_id);

ALTER TABLE handoff_packet ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON handoff_packet
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. hospital_tip_cards
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS hospital_tip_cards (
    id              TEXT PRIMARY KEY DEFAULT gen_random_uuid()::TEXT,
    hospital_id     TEXT NOT NULL,
    card_id         TEXT,               -- FK to global cards table (nullable)
    title_ko        TEXT NOT NULL,
    content_ko      TEXT NOT NULL,
    reviewed_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_hospital_tip_cards_hospital_id
    ON hospital_tip_cards (hospital_id);

ALTER TABLE hospital_tip_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON hospital_tip_cards
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. license_queue — add hospital_id column if not already present
--    (Phase 0 schema doesn't have it; this migration adds it with a default.)
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE license_queue
    ADD COLUMN IF NOT EXISTS hospital_id TEXT NOT NULL DEFAULT 'default';

CREATE INDEX IF NOT EXISTS ix_license_queue_hospital_id
    ON license_queue (hospital_id);

ALTER TABLE license_queue ENABLE ROW LEVEL SECURITY;

-- Note: license_queue uses a looser policy — admins can see all pending entries
-- regardless of hospital. The service_role connection is used for admin queries.
CREATE POLICY tenant_isolation ON license_queue
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ═══════════════════════════════════════════════════════════════════════════════
-- Verification query — run after migration to confirm all policies are in place.
-- ═══════════════════════════════════════════════════════════════════════════════

-- Expected output: 5 rows, one per TENANT_TABLE.
SELECT
    tablename,
    policyname,
    permissive,
    cmd
FROM pg_policies
WHERE policyname = 'tenant_isolation'
ORDER BY tablename;
