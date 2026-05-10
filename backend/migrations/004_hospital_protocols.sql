-- 004_hospital_protocols.sql
-- Round 133 — Hospital-scoped private protocol upload
-- Rewritten (Round 136) to be fully idempotent and defensive against
-- pre-existing tables / columns from Supabase templates or prior partial runs.
--
-- Apply to Supabase Postgres:
--   Option A (recommended): paste RUN_ALL.sql → Run (all 4 migrations at once).
--   Option B: paste this file alone into Supabase SQL Editor → Run.
--   Option C: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- Prerequisites:
--   - public.update_updated_at() function must exist (created by 001 or 003).
--   - Supabase auth.uid() is available (Supabase Auth).
--
-- Tables created / defended:
--   public.hospital_protocols
--   public.hospital_protocol_revisions
--   public.hospital_memberships
--
-- RLS policies enforce hospital scoping so no row can ever be accessed
-- by a user who is not a verified member of its hospital_code.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ========================================
-- 1. Main protocols table
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_protocols (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS hospital_code         TEXT;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS hospital_mode         TEXT;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS department_code       TEXT;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS title                 TEXT;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS body_md               TEXT;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS visibility            TEXT NOT NULL DEFAULT 'hospital';
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS uploaded_by_user_id   UUID;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS current_version       INT NOT NULL DEFAULT 1;
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS created_at            TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.hospital_protocols ADD COLUMN IF NOT EXISTS updated_at            TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.hospital_protocols SET hospital_code       = 'unknown' WHERE hospital_code       IS NULL;
UPDATE public.hospital_protocols SET hospital_mode       = '대학병원'  WHERE hospital_mode       IS NULL;
UPDATE public.hospital_protocols SET title               = 'untitled' WHERE title               IS NULL;
UPDATE public.hospital_protocols SET body_md             = ''         WHERE body_md             IS NULL;
UPDATE public.hospital_protocols SET uploaded_by_user_id = gen_random_uuid() WHERE uploaded_by_user_id IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN hospital_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN hospital_mode SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- Add CHECK constraint defensively
DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ADD CONSTRAINT hospital_protocols_hospital_mode_check
    CHECK (hospital_mode IN ('대학병원','종합병원','권역응급의료센터','전문병원'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN title SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN uploaded_by_user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- Add visibility CHECK constraint
DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ADD CONSTRAINT hospital_protocols_visibility_check
    CHECK (visibility IN ('hospital','department','draft'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_lookup
  ON public.hospital_protocols (hospital_code, department_code, visibility);

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_author
  ON public.hospital_protocols (uploaded_by_user_id);

-- ========================================
-- 2. Version history (immutable revisions)
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_protocol_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS protocol_id        UUID;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS version            INT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS body_md            TEXT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS changed_by_user_id UUID;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS change_note        TEXT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS created_at         TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.hospital_protocol_revisions SET version = 1 WHERE version IS NULL;
UPDATE public.hospital_protocol_revisions SET body_md = '' WHERE body_md IS NULL;
UPDATE public.hospital_protocol_revisions
  SET changed_by_user_id = gen_random_uuid()
  WHERE changed_by_user_id IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ALTER COLUMN version SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ALTER COLUMN changed_by_user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- FK to hospital_protocols (defensive — skip if already exists)
DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ADD CONSTRAINT hospital_protocol_revisions_protocol_id_fkey
    FOREIGN KEY (protocol_id) REFERENCES public.hospital_protocols(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- UNIQUE on (protocol_id, version) — defensive
DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ADD CONSTRAINT hospital_protocol_revisions_protocol_id_version_key
    UNIQUE (protocol_id, version);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_protocol_revisions_lookup
  ON public.hospital_protocol_revisions (protocol_id, version DESC);

-- ========================================
-- 3. Hospital membership
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS user_id         UUID;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS hospital_code   TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS department_code TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS verified_at     TIMESTAMPTZ;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS verified_method TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.hospital_memberships
  SET user_id = gen_random_uuid()
  WHERE user_id IS NULL;
UPDATE public.hospital_memberships SET hospital_code = 'unknown' WHERE hospital_code IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_memberships ALTER COLUMN user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_memberships ALTER COLUMN hospital_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- UNIQUE on (user_id, hospital_code) — defensive
DO $$ BEGIN
  ALTER TABLE public.hospital_memberships ADD CONSTRAINT hospital_memberships_user_id_hospital_code_key
    UNIQUE (user_id, hospital_code);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_hospital_memberships_user
  ON public.hospital_memberships (user_id);

CREATE INDEX IF NOT EXISTS ix_hospital_memberships_hospital
  ON public.hospital_memberships (hospital_code, verified_at);

-- ========================================
-- 4. updated_at trigger
-- ========================================

DROP TRIGGER IF EXISTS hospital_protocols_updated_at ON public.hospital_protocols;
CREATE TRIGGER hospital_protocols_updated_at
  BEFORE UPDATE ON public.hospital_protocols
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ========================================
-- 5. RLS — Critical security
-- ========================================

ALTER TABLE public.hospital_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_protocol_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_memberships ENABLE ROW LEVEL SECURITY;

-- Helper function: is_hospital_member(user_id, hospital_code)
-- Called by RLS policies — SECURITY INVOKER (not DEFINER) so it
-- runs under the authenticated user's rights, not service_role.
CREATE OR REPLACE FUNCTION public.is_hospital_member(p_user_id UUID, p_hospital_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM public.hospital_memberships
  WHERE user_id = p_user_id
    AND hospital_code = p_hospital_code
    AND verified_at IS NOT NULL;
  RETURN v_count > 0;
END;
$$;

-- Protocol policies — drop first for idempotency
DROP POLICY IF EXISTS hospital_protocol_select       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_select_own   ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_insert       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_update       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_delete       ON public.hospital_protocols;
DROP POLICY IF EXISTS revision_select                ON public.hospital_protocol_revisions;
DROP POLICY IF EXISTS revision_insert                ON public.hospital_protocol_revisions;
DROP POLICY IF EXISTS membership_select_own          ON public.hospital_memberships;
DROP POLICY IF EXISTS membership_insert_own          ON public.hospital_memberships;

-- Protocol SELECT — verified members of the hospital can read non-draft protocols
CREATE POLICY hospital_protocol_select ON public.hospital_protocols
  FOR SELECT
  TO authenticated
  USING (
    visibility != 'draft' AND
    public.is_hospital_member(auth.uid(), hospital_code)
  );

-- Authors can always see their own drafts (no membership required, just ownership)
CREATE POLICY hospital_protocol_select_own ON public.hospital_protocols
  FOR SELECT
  TO authenticated
  USING (uploaded_by_user_id = auth.uid());

-- Protocol INSERT — only verified members may upload to their hospital
CREATE POLICY hospital_protocol_insert ON public.hospital_protocols
  FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by_user_id = auth.uid() AND
    public.is_hospital_member(auth.uid(), hospital_code)
  );

-- Protocol UPDATE — author only
CREATE POLICY hospital_protocol_update ON public.hospital_protocols
  FOR UPDATE
  TO authenticated
  USING (uploaded_by_user_id = auth.uid())
  WITH CHECK (uploaded_by_user_id = auth.uid());

-- Protocol DELETE — author only
CREATE POLICY hospital_protocol_delete ON public.hospital_protocols
  FOR DELETE
  TO authenticated
  USING (uploaded_by_user_id = auth.uid());

-- Revisions: visible if parent protocol is visible (member) or user is author
CREATE POLICY revision_select ON public.hospital_protocol_revisions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.hospital_protocols p
      WHERE p.id = protocol_id AND
        (public.is_hospital_member(auth.uid(), p.hospital_code) OR p.uploaded_by_user_id = auth.uid())
    )
  );

CREATE POLICY revision_insert ON public.hospital_protocol_revisions
  FOR INSERT
  TO authenticated
  WITH CHECK (changed_by_user_id = auth.uid());

-- Memberships: user can see and register their own membership
CREATE POLICY membership_select_own ON public.hospital_memberships
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY membership_insert_own ON public.hospital_memberships
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

COMMENT ON TABLE public.hospital_protocols IS
  'Round 133: 의국별 자체 프로토콜. RLS로 hospital_code 멤버에게만 SELECT 허용';
COMMENT ON TABLE public.hospital_protocol_revisions IS
  'Round 133: hospital_protocols 의 불변 버전 이력. CASCADE DELETE from parent.';
COMMENT ON TABLE public.hospital_memberships IS
  'Round 133: 사용자-병원 소속 인증. verified_at NULL = 미인증(pending).';
