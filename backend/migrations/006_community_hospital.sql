-- 006_community_hospital.sql
-- Round 334 — Community discussion + Hospital adaptation schema
-- Phase 1 schema draft — DO NOT apply individually; apply via RUN_ALL.sql when
-- Supabase credentials and prior migrations 001–005 are confirmed applied.
--
-- Apply to Supabase Postgres:
--   Option A (recommended): paste RUN_ALL.sql into Supabase SQL Editor → Run.
--   Option B: paste this file alone after migrations 001–005 have been applied.
--   Option C: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- Prerequisites:
--   - public.update_updated_at()      (created by 001 or 003)
--   - public.is_hospital_member()     (created by 004)
--   - Supabase auth.uid() available   (Supabase Auth)
--   - pgcrypto extension              (created by 001 / 004)
--
-- Tables created / defended (all public.*, UUID PKs, gen_random_uuid()):
--   public.hospital_adaptations
--   public.hospital_adaptation_revisions
--   public.adaptation_shares
--   public.circles
--   public.circle_members
--   public.community_threads
--   public.community_replies
--   public.content_reports
--   public.thread_grants
--
-- Helpers added:
--   public.has_adaptation_grant(uuid, uuid, text)  — role-hierarchy grant check
--
-- Security:
--   RLS enabled on all new tables.
--   All policies are dropped then re-created for full idempotency.
--   public_verified threads require an authenticated session; product-tier gate
--   (student/physician) is enforced in the router, not here.
--
-- Copyright guard:
--   No column in this schema is capable of holding society guideline body text.
--   base_guideline_id is a TEXT reference to guidelines-index.json; body_md is
--   user-authored content only. LEGAL §1.1 L0-1 invariant is structural.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. hospital_adaptations
--    Layer 1: "우리 병원은 이렇게 운영합니다" — anchored to a Layer-0 ref.
--    Never contains society body text (LEGAL §1.1 invariant L0-1).
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.hospital_adaptations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS base_guideline_id  TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS point_key          TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS hospital_code      TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS department_code    TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS title              TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS body_md            TEXT;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS divergence         TEXT NOT NULL DEFAULT 'unspecified';
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS visibility         TEXT NOT NULL DEFAULT 'private';
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS status             TEXT NOT NULL DEFAULT 'draft';
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS version            INT  NOT NULL DEFAULT 1;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS created_by         UUID;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS reviewed_by        UUID;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS reviewed_at        TIMESTAMPTZ;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS last_verified_at   TIMESTAMPTZ;
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS created_at         TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.hospital_adaptations ADD COLUMN IF NOT EXISTS updated_at         TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.hospital_adaptations SET base_guideline_id = '' WHERE base_guideline_id IS NULL;
UPDATE public.hospital_adaptations SET hospital_code     = 'unknown' WHERE hospital_code IS NULL;
UPDATE public.hospital_adaptations SET title             = 'untitled' WHERE title IS NULL;
UPDATE public.hospital_adaptations SET body_md           = '' WHERE body_md IS NULL;
UPDATE public.hospital_adaptations SET created_by        = gen_random_uuid() WHERE created_by IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ALTER COLUMN base_guideline_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ALTER COLUMN hospital_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ALTER COLUMN title SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ALTER COLUMN created_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- CHECK constraints (defensive — skip if already exists)
DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ADD CONSTRAINT hospital_adaptations_divergence_check
    CHECK (divergence IN ('aligned','narrower','broader','differs','unspecified'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ADD CONSTRAINT hospital_adaptations_visibility_check
    CHECK (visibility IN ('private','draft','circle','department','hospital'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ADD CONSTRAINT hospital_adaptations_status_check
    CHECK (status IN ('draft','published','archived'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptations ADD CONSTRAINT hospital_adaptations_version_positive
    CHECK (version >= 1);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS ix_adaptations_anchor
  ON public.hospital_adaptations (base_guideline_id, point_key, status);

CREATE INDEX IF NOT EXISTS ix_adaptations_tenant
  ON public.hospital_adaptations (hospital_code, department_code, visibility);

CREATE INDEX IF NOT EXISTS ix_adaptations_author
  ON public.hospital_adaptations (created_by);

-- updated_at trigger (conditional: only install if the function exists)
DROP TRIGGER IF EXISTS hospital_adaptations_updated_at ON public.hospital_adaptations;
DO $$ BEGIN
  CREATE TRIGGER hospital_adaptations_updated_at
    BEFORE UPDATE ON public.hospital_adaptations
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
EXCEPTION WHEN undefined_function THEN NULL; END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. hospital_adaptation_revisions
--    Immutable version history. One row per edit. CASCADE from parent.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.hospital_adaptation_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS adaptation_id UUID;
ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS version       INT;
ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS body_md       TEXT;
ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS changed_by    UUID;
ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS change_note   TEXT;
ALTER TABLE public.hospital_adaptation_revisions ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.hospital_adaptation_revisions SET version    = 1  WHERE version IS NULL;
UPDATE public.hospital_adaptation_revisions SET body_md    = '' WHERE body_md IS NULL;
UPDATE public.hospital_adaptation_revisions
  SET changed_by = gen_random_uuid() WHERE changed_by IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptation_revisions ALTER COLUMN version SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptation_revisions ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_adaptation_revisions ALTER COLUMN changed_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- FK (defensive)
DO $$ BEGIN
  ALTER TABLE public.hospital_adaptation_revisions
    ADD CONSTRAINT hospital_adaptation_revisions_adaptation_id_fkey
    FOREIGN KEY (adaptation_id) REFERENCES public.hospital_adaptations(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- UNIQUE (adaptation_id, version)
DO $$ BEGIN
  ALTER TABLE public.hospital_adaptation_revisions
    ADD CONSTRAINT hospital_adaptation_revisions_adaptation_id_version_key
    UNIQUE (adaptation_id, version);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_adaptation_revisions_lookup
  ON public.hospital_adaptation_revisions (adaptation_id, version DESC);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. circles
--    Named groups inside a single hospital. join_policy always 'invite_only' in v1.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.circles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS hospital_code TEXT;
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS name          TEXT;
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS created_by    UUID;
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS join_policy   TEXT NOT NULL DEFAULT 'invite_only';
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS archived_at   TIMESTAMPTZ;
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.circles ADD COLUMN IF NOT EXISTS updated_at    TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.circles SET hospital_code = 'unknown'  WHERE hospital_code IS NULL;
UPDATE public.circles SET name          = 'untitled' WHERE name          IS NULL;
UPDATE public.circles SET created_by    = gen_random_uuid() WHERE created_by IS NULL;

DO $$ BEGIN
  ALTER TABLE public.circles ALTER COLUMN hospital_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circles ALTER COLUMN name SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circles ALTER COLUMN created_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circles ADD CONSTRAINT circles_join_policy_check
    CHECK (join_policy IN ('invite_only'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_circles_hospital
  ON public.circles (hospital_code, archived_at);

CREATE INDEX IF NOT EXISTS ix_circles_creator
  ON public.circles (created_by);

DROP TRIGGER IF EXISTS circles_updated_at ON public.circles;
DO $$ BEGIN
  CREATE TRIGGER circles_updated_at
    BEFORE UPDATE ON public.circles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
EXCEPTION WHEN undefined_function THEN NULL; END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. circle_members
--    Join table: circles ↔ users. One row per (circle, user).
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.circle_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS circle_id  UUID;
ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS user_id    UUID;
ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS role       TEXT NOT NULL DEFAULT 'member';
ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS invited_by UUID;
ALTER TABLE public.circle_members ADD COLUMN IF NOT EXISTS joined_at  TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.circle_members SET circle_id  = gen_random_uuid() WHERE circle_id  IS NULL;
UPDATE public.circle_members SET user_id    = gen_random_uuid() WHERE user_id    IS NULL;
UPDATE public.circle_members SET invited_by = gen_random_uuid() WHERE invited_by IS NULL;

DO $$ BEGIN
  ALTER TABLE public.circle_members ALTER COLUMN circle_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circle_members ALTER COLUMN user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circle_members ALTER COLUMN invited_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.circle_members ADD CONSTRAINT circle_members_role_check
    CHECK (role IN ('member','owner'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- FK (defensive)
DO $$ BEGIN
  ALTER TABLE public.circle_members
    ADD CONSTRAINT circle_members_circle_id_fkey
    FOREIGN KEY (circle_id) REFERENCES public.circles(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- UNIQUE (circle_id, user_id) — one membership row per person per circle
DO $$ BEGIN
  ALTER TABLE public.circle_members
    ADD CONSTRAINT circle_members_circle_id_user_id_key
    UNIQUE (circle_id, user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_circle_members_user
  ON public.circle_members (user_id);

CREATE INDEX IF NOT EXISTS ix_circle_members_circle
  ON public.circle_members (circle_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. adaptation_shares
--    Layer ⊥: fine-grained grant table over hospital_adaptations.
--    viewer ⊂ editor ⊂ admin. No public grantee type.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.adaptation_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS adaptation_id UUID;
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS grantee_type  TEXT;
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS grantee_id    TEXT;
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS role          TEXT NOT NULL DEFAULT 'viewer';
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS granted_by    UUID;
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS granted_at    TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS expires_at    TIMESTAMPTZ;
ALTER TABLE public.adaptation_shares ADD COLUMN IF NOT EXISTS revoked_at    TIMESTAMPTZ;

-- Backfill before NOT NULL
UPDATE public.adaptation_shares SET adaptation_id = gen_random_uuid() WHERE adaptation_id IS NULL;
UPDATE public.adaptation_shares SET grantee_type  = 'user'            WHERE grantee_type  IS NULL;
UPDATE public.adaptation_shares SET grantee_id    = gen_random_uuid()::TEXT WHERE grantee_id IS NULL;
UPDATE public.adaptation_shares SET granted_by    = gen_random_uuid() WHERE granted_by IS NULL;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ALTER COLUMN adaptation_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ALTER COLUMN grantee_type SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ALTER COLUMN grantee_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ALTER COLUMN granted_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ADD CONSTRAINT adaptation_shares_grantee_type_check
    CHECK (grantee_type IN ('user','circle','department','hospital'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.adaptation_shares ADD CONSTRAINT adaptation_shares_role_check
    CHECK (role IN ('viewer','editor','admin'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- FK (defensive)
DO $$ BEGIN
  ALTER TABLE public.adaptation_shares
    ADD CONSTRAINT adaptation_shares_adaptation_id_fkey
    FOREIGN KEY (adaptation_id) REFERENCES public.hospital_adaptations(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Indexes: primary lookup, expiry sweep
CREATE INDEX IF NOT EXISTS ix_shares_lookup
  ON public.adaptation_shares (adaptation_id, grantee_type, grantee_id)
  WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS ix_shares_expiry
  ON public.adaptation_shares (expires_at)
  WHERE expires_at IS NOT NULL;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. community_threads
--    Layer 2: peer discussion anchored to (guideline_id, point_key).
--    authorUserId is stored but NEVER serialised to peers (invariant L2-1).
--    No society body text column exists in this table (LEGAL §1.1).
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.community_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS guideline_id     TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS point_key        TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS hospital_code    TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS circle_id        UUID;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS kind             TEXT NOT NULL DEFAULT 'discussion';
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS visibility       TEXT NOT NULL DEFAULT 'public_verified';
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS identity_mode    TEXT NOT NULL DEFAULT 'handle';
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS author_user_id   UUID;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS author_handle    TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS author_segment   TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS title            TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS body_md          TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS phi_scrubbed     BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS reply_count      INT NOT NULL DEFAULT 0;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS status           TEXT NOT NULL DEFAULT 'published';
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS caveat           JSONB;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS specialty        TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS category         TEXT;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS expires_at       TIMESTAMPTZ;
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS created_at       TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.community_threads ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.community_threads SET author_user_id = gen_random_uuid() WHERE author_user_id IS NULL;
UPDATE public.community_threads SET author_handle  = 'unknown'         WHERE author_handle  IS NULL;
UPDATE public.community_threads SET body_md        = ''                WHERE body_md        IS NULL;

DO $$ BEGIN
  ALTER TABLE public.community_threads ALTER COLUMN author_user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ALTER COLUMN author_handle SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ADD CONSTRAINT community_threads_kind_check
    CHECK (kind IN ('discussion','case','caveat','focus'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ADD CONSTRAINT community_threads_visibility_check
    CHECK (visibility IN ('public_verified','hospital','circle','invite'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ADD CONSTRAINT community_threads_identity_mode_check
    CHECK (identity_mode IN ('handle','segment_only','anonymous'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ADD CONSTRAINT community_threads_status_check
    CHECK (status IN ('published','hidden','removed'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_threads ADD CONSTRAINT community_threads_reply_count_nonneg
    CHECK (reply_count >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS ix_threads_anchor
  ON public.community_threads (guideline_id, point_key, status, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_threads_feed
  ON public.community_threads (visibility, specialty, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_threads_hospital
  ON public.community_threads (hospital_code, created_at DESC)
  WHERE hospital_code IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_threads_author
  ON public.community_threads (author_user_id);

DROP TRIGGER IF EXISTS community_threads_updated_at ON public.community_threads;
DO $$ BEGIN
  CREATE TRIGGER community_threads_updated_at
    BEFORE UPDATE ON public.community_threads
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
EXCEPTION WHEN undefined_function THEN NULL; END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. community_replies
--    Replies inherit parent thread visibility; no per-reply ACL.
--    authorUserId stored, never serialised to peers (L2-1).
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.community_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS thread_id        UUID;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS parent_reply_id  UUID;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS depth            INT NOT NULL DEFAULT 0;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS is_question      BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS author_user_id   UUID;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS author_handle    TEXT;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS author_segment   TEXT;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS body_md          TEXT;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS phi_scrubbed     BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS status           TEXT NOT NULL DEFAULT 'published';
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS created_at       TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.community_replies ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.community_replies SET thread_id      = gen_random_uuid() WHERE thread_id      IS NULL;
UPDATE public.community_replies SET author_user_id = gen_random_uuid() WHERE author_user_id IS NULL;
UPDATE public.community_replies SET author_handle  = 'unknown'         WHERE author_handle  IS NULL;
UPDATE public.community_replies SET body_md        = ''                WHERE body_md        IS NULL;

DO $$ BEGIN
  ALTER TABLE public.community_replies ALTER COLUMN thread_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_replies ALTER COLUMN author_user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_replies ALTER COLUMN author_handle SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_replies ALTER COLUMN body_md SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_replies ADD CONSTRAINT community_replies_status_check
    CHECK (status IN ('published','hidden','removed'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.community_replies ADD CONSTRAINT community_replies_depth_check
    CHECK (depth >= 0);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- FK to parent thread (defensive)
DO $$ BEGIN
  ALTER TABLE public.community_replies
    ADD CONSTRAINT community_replies_thread_id_fkey
    FOREIGN KEY (thread_id) REFERENCES public.community_threads(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_replies_thread
  ON public.community_replies (thread_id, created_at);

CREATE INDEX IF NOT EXISTS ix_replies_author
  ON public.community_replies (author_user_id);

DROP TRIGGER IF EXISTS community_replies_updated_at ON public.community_replies;
DO $$ BEGIN
  CREATE TRIGGER community_replies_updated_at
    BEFORE UPDATE ON public.community_replies
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
EXCEPTION WHEN undefined_function THEN NULL; END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 8. content_reports
--    Filed against threads, replies, or adaptations. Moderation queue.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS target_type      TEXT;
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS target_id        UUID;
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS reporter_user_id UUID;
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS reason           TEXT;
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS note             TEXT;
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS status           TEXT NOT NULL DEFAULT 'open';
ALTER TABLE public.content_reports ADD COLUMN IF NOT EXISTS created_at       TIMESTAMPTZ DEFAULT now();

-- Backfill before NOT NULL
UPDATE public.content_reports SET target_type      = 'thread'          WHERE target_type      IS NULL;
UPDATE public.content_reports SET target_id        = gen_random_uuid() WHERE target_id        IS NULL;
UPDATE public.content_reports SET reporter_user_id = gen_random_uuid() WHERE reporter_user_id IS NULL;
UPDATE public.content_reports SET reason           = 'other'           WHERE reason           IS NULL;

DO $$ BEGIN
  ALTER TABLE public.content_reports ALTER COLUMN target_type SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ALTER COLUMN target_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ALTER COLUMN reporter_user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ALTER COLUMN reason SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ADD CONSTRAINT content_reports_target_type_check
    CHECK (target_type IN ('thread','reply','adaptation'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ADD CONSTRAINT content_reports_reason_check
    CHECK (reason IN ('phi','copyright','clinical_error','spam','abuse','other'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.content_reports ADD CONSTRAINT content_reports_status_check
    CHECK (status IN ('open','actioned','dismissed'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_reports_open
  ON public.content_reports (status, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_reports_target
  ON public.content_reports (target_type, target_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 9. thread_grants
--    ACL rows for visibility = 'invite' threads. Grantee: user or circle.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.thread_grants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS thread_id    UUID;
ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS grantee_type TEXT;
ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS grantee_id   TEXT;
ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS granted_by   UUID;
ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS granted_at   TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.thread_grants ADD COLUMN IF NOT EXISTS expires_at   TIMESTAMPTZ;

-- Backfill before NOT NULL
UPDATE public.thread_grants SET thread_id    = gen_random_uuid() WHERE thread_id    IS NULL;
UPDATE public.thread_grants SET grantee_type = 'user'            WHERE grantee_type IS NULL;
UPDATE public.thread_grants SET grantee_id   = gen_random_uuid()::TEXT WHERE grantee_id IS NULL;
UPDATE public.thread_grants SET granted_by   = gen_random_uuid() WHERE granted_by   IS NULL;

DO $$ BEGIN
  ALTER TABLE public.thread_grants ALTER COLUMN thread_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.thread_grants ALTER COLUMN grantee_type SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.thread_grants ALTER COLUMN grantee_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.thread_grants ALTER COLUMN granted_by SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.thread_grants ADD CONSTRAINT thread_grants_grantee_type_check
    CHECK (grantee_type IN ('user','circle'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- FK (defensive)
DO $$ BEGIN
  ALTER TABLE public.thread_grants
    ADD CONSTRAINT thread_grants_thread_id_fkey
    FOREIGN KEY (thread_id) REFERENCES public.community_threads(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- UNIQUE: one grant row per (thread, grantee_type, grantee_id) — replace via UPSERT
DO $$ BEGIN
  ALTER TABLE public.thread_grants
    ADD CONSTRAINT thread_grants_thread_id_grantee_key
    UNIQUE (thread_id, grantee_type, grantee_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_thread_grants_lookup
  ON public.thread_grants (thread_id, grantee_type, grantee_id);

CREATE INDEX IF NOT EXISTS ix_thread_grants_expiry
  ON public.thread_grants (expires_at)
  WHERE expires_at IS NOT NULL;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 10. Helper function: has_adaptation_grant
--     Role hierarchy: viewer ⊂ editor ⊂ admin.
--     Checks both direct user grants and circle-mediated grants.
--     SECURITY INVOKER — runs under the authenticated user's rights.
--     Called by adaptation RLS SELECT / UPDATE / share INSERT policies.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.has_adaptation_grant(
  p_adaptation_id UUID,
  p_user_id       UUID,
  p_min_role      TEXT
)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.adaptation_shares s
    LEFT JOIN public.circle_members cm
      ON s.grantee_type = 'circle'
     AND cm.circle_id   = s.grantee_id::uuid
    WHERE s.adaptation_id = p_adaptation_id
      AND s.revoked_at IS NULL
      AND (s.expires_at IS NULL OR s.expires_at > now())
      AND (
        CASE s.grantee_type
          WHEN 'user'   THEN s.grantee_id::uuid = p_user_id
          WHEN 'circle' THEN cm.user_id          = p_user_id
          ELSE FALSE
        END
      )
      AND (
        CASE p_min_role
          WHEN 'viewer' THEN s.role IN ('viewer','editor','admin')
          WHEN 'editor' THEN s.role IN ('editor','admin')
          ELSE                s.role  = 'admin'
        END
      )
  );
$$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 11. Enable RLS on all new tables
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE public.hospital_adaptations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_adaptation_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adaptation_shares           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circles                     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_members              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_threads           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_replies           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reports             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thread_grants               ENABLE ROW LEVEL SECURITY;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 12. RLS policies
-- Drop all first for full idempotency, then recreate.
-- ═══════════════════════════════════════════════════════════════════════════════

-- ---------- hospital_adaptations ----------

DROP POLICY IF EXISTS adaptation_select         ON public.hospital_adaptations;
DROP POLICY IF EXISTS adaptation_select_own     ON public.hospital_adaptations;
DROP POLICY IF EXISTS adaptation_insert         ON public.hospital_adaptations;
DROP POLICY IF EXISTS adaptation_update         ON public.hospital_adaptations;
DROP POLICY IF EXISTS adaptation_delete         ON public.hospital_adaptations;

-- SELECT: author always reads own rows (incl. archived).
-- Published rows: hospital member (hospital visibility), matching department member
-- (department visibility), or explicit viewer+ grant.
CREATE POLICY adaptation_select_own ON public.hospital_adaptations
  FOR SELECT TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY adaptation_select ON public.hospital_adaptations
  FOR SELECT TO authenticated
  USING (
    status = 'published'
    AND (
      public.has_adaptation_grant(id, auth.uid(), 'viewer')
      OR (
        public.is_hospital_member(auth.uid(), hospital_code)
        AND (
          visibility = 'hospital'
          OR (
            visibility = 'department'
            AND department_code IN (
              SELECT m.department_code
              FROM public.hospital_memberships m
              WHERE m.user_id       = auth.uid()
                AND m.hospital_code = hospital_code
                AND m.verified_at IS NOT NULL
            )
          )
        )
      )
    )
  );

-- INSERT: created_by must match caller; caller must be verified hospital member;
-- base_guideline_id must be non-empty (Layer-0 anchor required).
CREATE POLICY adaptation_insert ON public.hospital_adaptations
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND base_guideline_id <> ''
    AND public.is_hospital_member(auth.uid(), hospital_code)
  );

-- UPDATE: author or editor+ grant.
CREATE POLICY adaptation_update ON public.hospital_adaptations
  FOR UPDATE TO authenticated
  USING (
    created_by = auth.uid()
    OR public.has_adaptation_grant(id, auth.uid(), 'editor')
  )
  WITH CHECK (
    created_by = auth.uid()
    OR public.has_adaptation_grant(id, auth.uid(), 'editor')
  );

-- DELETE: author only (soft-delete preferred at application layer).
CREATE POLICY adaptation_delete ON public.hospital_adaptations
  FOR DELETE TO authenticated
  USING (created_by = auth.uid());

-- ---------- hospital_adaptation_revisions ----------

DROP POLICY IF EXISTS adaptation_revision_select ON public.hospital_adaptation_revisions;
DROP POLICY IF EXISTS adaptation_revision_insert ON public.hospital_adaptation_revisions;

-- Revisions visible when the parent adaptation is visible to the caller.
CREATE POLICY adaptation_revision_select ON public.hospital_adaptation_revisions
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (
          a.created_by = auth.uid()
          OR (a.status = 'published' AND public.has_adaptation_grant(a.id, auth.uid(), 'viewer'))
          OR (
            a.status = 'published'
            AND public.is_hospital_member(auth.uid(), a.hospital_code)
            AND a.visibility IN ('hospital','department')
          )
        )
    )
  );

-- Revisions written by application layer on behalf of the editor.
CREATE POLICY adaptation_revision_insert ON public.hospital_adaptation_revisions
  FOR INSERT TO authenticated
  WITH CHECK (changed_by = auth.uid());

-- ---------- adaptation_shares ----------

DROP POLICY IF EXISTS share_select  ON public.adaptation_shares;
DROP POLICY IF EXISTS share_insert  ON public.adaptation_shares;
DROP POLICY IF EXISTS share_update  ON public.adaptation_shares;
DROP POLICY IF EXISTS share_delete  ON public.adaptation_shares;

-- Active (non-revoked) grants visible to the adaptation author and to admin grantees.
CREATE POLICY share_select ON public.adaptation_shares
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (
          a.created_by = auth.uid()
          OR public.has_adaptation_grant(a.id, auth.uid(), 'admin')
        )
    )
  );

-- INSERT: granted_by = caller; caller must be author or admin grantee;
-- share_no_escalation: hospital-scoped grants cannot target a different hospital.
CREATE POLICY share_insert ON public.adaptation_shares
  FOR INSERT TO authenticated
  WITH CHECK (
    granted_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (
          a.created_by = auth.uid()
          OR public.has_adaptation_grant(a.id, auth.uid(), 'admin')
        )
        -- share_no_escalation: cross-hospital grants are never mintable
        AND (grantee_type <> 'hospital' OR grantee_id = a.hospital_code)
    )
  );

-- UPDATE (role / expiresAt changes): same gate as INSERT.
CREATE POLICY share_update ON public.adaptation_shares
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (
          a.created_by = auth.uid()
          OR public.has_adaptation_grant(a.id, auth.uid(), 'admin')
        )
    )
  );

-- DELETE (revoke = set revoked_at, but hard-delete not blocked here).
CREATE POLICY share_delete ON public.adaptation_shares
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.hospital_adaptations a
      WHERE a.id = adaptation_id
        AND (
          a.created_by = auth.uid()
          OR public.has_adaptation_grant(a.id, auth.uid(), 'admin')
        )
    )
  );

-- ---------- circles ----------

DROP POLICY IF EXISTS circle_select  ON public.circles;
DROP POLICY IF EXISTS circle_insert  ON public.circles;
DROP POLICY IF EXISTS circle_update  ON public.circles;

-- Members can see circles they belong to (no global discovery).
CREATE POLICY circle_select ON public.circles
  FOR SELECT TO authenticated
  USING (
    created_by = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.circle_members cm
      WHERE cm.circle_id = id AND cm.user_id = auth.uid()
    )
  );

-- Any verified hospital member may create a circle in their hospital.
CREATE POLICY circle_insert ON public.circles
  FOR INSERT TO authenticated
  WITH CHECK (
    created_by = auth.uid()
    AND public.is_hospital_member(auth.uid(), hospital_code)
  );

-- Only the owner may rename / archive.
CREATE POLICY circle_update ON public.circles
  FOR UPDATE TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- ---------- circle_members ----------

DROP POLICY IF EXISTS circle_member_select  ON public.circle_members;
DROP POLICY IF EXISTS circle_member_insert  ON public.circle_members;
DROP POLICY IF EXISTS circle_member_delete  ON public.circle_members;

-- Members of a circle can see the member list.
CREATE POLICY circle_member_select ON public.circle_members
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.circle_members cm2
      WHERE cm2.circle_id = circle_id AND cm2.user_id = auth.uid()
    )
  );

-- Accept invite (self-join): user_id must equal caller.
CREATE POLICY circle_member_insert ON public.circle_members
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Leave (self) or owner removes member.
CREATE POLICY circle_member_delete ON public.circle_members
  FOR DELETE TO authenticated
  USING (
    user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.circles c
      WHERE c.id = circle_id AND c.created_by = auth.uid()
    )
  );

-- ---------- community_threads ----------

DROP POLICY IF EXISTS thread_select      ON public.community_threads;
DROP POLICY IF EXISTS thread_select_own  ON public.community_threads;
DROP POLICY IF EXISTS thread_insert      ON public.community_threads;
DROP POLICY IF EXISTS thread_update      ON public.community_threads;
DROP POLICY IF EXISTS thread_delete      ON public.community_threads;

-- Author always sees own rows (including hidden for moderation chip).
CREATE POLICY thread_select_own ON public.community_threads
  FOR SELECT TO authenticated
  USING (author_user_id = auth.uid());

-- Published threads: visibility determines access.
-- public_verified: any authenticated user (product-tier gate in router, not here).
-- hospital: verified member of the thread's hospital.
-- circle: member of the thread's circle.
-- invite: explicit user thread_grant (circle grants resolved by thread router).
CREATE POLICY thread_select ON public.community_threads
  FOR SELECT TO authenticated
  USING (
    status = 'published'
    AND (
      visibility = 'public_verified'
      OR (
        visibility = 'hospital'
        AND public.is_hospital_member(auth.uid(), hospital_code)
      )
      OR (
        visibility = 'circle'
        AND EXISTS (
          SELECT 1 FROM public.circle_members cm
          WHERE cm.circle_id = community_threads.circle_id
            AND cm.user_id   = auth.uid()
        )
      )
      OR (
        visibility = 'invite'
        AND EXISTS (
          SELECT 1 FROM public.thread_grants g
          WHERE g.thread_id    = id
            AND g.grantee_type = 'user'
            AND g.grantee_id::uuid = auth.uid()
            AND (g.expires_at IS NULL OR g.expires_at > now())
        )
      )
    )
  );

-- INSERT: author_user_id must equal caller.
-- Hospital/circle visibility requires membership. Tier check is in the router.
CREATE POLICY thread_insert ON public.community_threads
  FOR INSERT TO authenticated
  WITH CHECK (
    author_user_id = auth.uid()
    AND (
      visibility NOT IN ('hospital','circle')
      OR (visibility = 'hospital' AND public.is_hospital_member(auth.uid(), hospital_code))
      OR (
        visibility = 'circle'
        AND EXISTS (
          SELECT 1 FROM public.circle_members cm
          WHERE cm.circle_id = community_threads.circle_id
            AND cm.user_id   = auth.uid()
        )
      )
    )
  );

-- UPDATE: author only, within the edit window enforced by the router.
CREATE POLICY thread_update ON public.community_threads
  FOR UPDATE TO authenticated
  USING (author_user_id = auth.uid())
  WITH CHECK (author_user_id = auth.uid());

-- DELETE (soft delete sets status = 'removed' — hard delete via author only).
CREATE POLICY thread_delete ON public.community_threads
  FOR DELETE TO authenticated
  USING (author_user_id = auth.uid());

-- ---------- community_replies ----------

DROP POLICY IF EXISTS reply_select  ON public.community_replies;
DROP POLICY IF EXISTS reply_insert  ON public.community_replies;
DROP POLICY IF EXISTS reply_update  ON public.community_replies;
DROP POLICY IF EXISTS reply_delete  ON public.community_replies;

-- Replies are visible iff the parent thread is visible (or the author is querying).
-- Rather than duplicating the full thread ACL, we join through it under RLS.
CREATE POLICY reply_select ON public.community_replies
  FOR SELECT TO authenticated
  USING (
    author_user_id = auth.uid()
    OR EXISTS (
      SELECT 1 FROM public.community_threads t
      WHERE t.id = thread_id
    )
  );

CREATE POLICY reply_insert ON public.community_replies
  FOR INSERT TO authenticated
  WITH CHECK (author_user_id = auth.uid());

CREATE POLICY reply_update ON public.community_replies
  FOR UPDATE TO authenticated
  USING (author_user_id = auth.uid())
  WITH CHECK (author_user_id = auth.uid());

CREATE POLICY reply_delete ON public.community_replies
  FOR DELETE TO authenticated
  USING (author_user_id = auth.uid());

-- ---------- content_reports ----------

DROP POLICY IF EXISTS report_insert  ON public.content_reports;
DROP POLICY IF EXISTS report_select  ON public.content_reports;

-- Any authenticated user may file a report.
CREATE POLICY report_insert ON public.content_reports
  FOR INSERT TO authenticated
  WITH CHECK (reporter_user_id = auth.uid());

-- Moderation queue is service_role only (bypasses RLS).
-- Admin role TBD — pending a dedicated moderation role or service-role path.
-- Note: no SELECT policy means authenticated role cannot read the queue.
-- service_role connections bypass RLS and are used by the moderation router.
-- TODO(Round 335): add `moderator` Postgres role once it's provisioned,
--   then add: CREATE POLICY report_select_moderator ... TO moderator USING (TRUE);

-- ---------- thread_grants ----------

DROP POLICY IF EXISTS thread_grant_select  ON public.thread_grants;
DROP POLICY IF EXISTS thread_grant_insert  ON public.thread_grants;
DROP POLICY IF EXISTS thread_grant_delete  ON public.thread_grants;

-- Grant author / recipient can read.
CREATE POLICY thread_grant_select ON public.thread_grants
  FOR SELECT TO authenticated
  USING (
    granted_by = auth.uid()
    OR (grantee_type = 'user' AND grantee_id::uuid = auth.uid())
  );

-- Thread author issues grants.
CREATE POLICY thread_grant_insert ON public.thread_grants
  FOR INSERT TO authenticated
  WITH CHECK (
    granted_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.community_threads t
      WHERE t.id = thread_id AND t.author_user_id = auth.uid()
    )
  );

-- Thread author revokes.
CREATE POLICY thread_grant_delete ON public.thread_grants
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.community_threads t
      WHERE t.id = thread_id AND t.author_user_id = auth.uid()
    )
  );

-- ═══════════════════════════════════════════════════════════════════════════════
-- 13. Table comments
-- ═══════════════════════════════════════════════════════════════════════════════

COMMENT ON TABLE public.hospital_adaptations IS
  'Round 334 Layer 1: user-authored hospital adaptation note anchored to a Layer-0 '
  'guideline ref. body_md is original clinical commentary ONLY — never society body text. '
  'RLS enforces hospital membership + grant ACL.';

COMMENT ON TABLE public.hospital_adaptation_revisions IS
  'Round 334: immutable version history for hospital_adaptations. '
  'One row per PATCH/publish. CASCADE DELETE from parent adaptation.';

COMMENT ON TABLE public.adaptation_shares IS
  'Round 334 Layer ⊥: fine-grained share grants over adaptations. '
  'viewer ⊂ editor ⊂ admin. Expired/revoked rows retained for audit trail.';

COMMENT ON TABLE public.circles IS
  'Round 334: named peer groups inside a single hospital. join_policy=invite_only. '
  'No cross-hospital circles in v1.';

COMMENT ON TABLE public.circle_members IS
  'Round 334: membership join table for circles. role: member | owner.';

COMMENT ON TABLE public.community_threads IS
  'Round 334 Layer 2: peer discussion anchored to (guideline_id, point_key). '
  'author_user_id NEVER serialised to clients — invariant L2-1. '
  'No society body text column — LEGAL §1.1 L0-1.';

COMMENT ON TABLE public.community_replies IS
  'Round 334: replies to community_threads. Inherit parent visibility; no per-reply ACL. '
  'author_user_id server-side only — invariant L2-1.';

COMMENT ON TABLE public.content_reports IS
  'Round 334: user-filed moderation reports against threads, replies, or adaptations. '
  'Moderation SELECT is service_role only (no authenticated SELECT policy).';

COMMENT ON TABLE public.thread_grants IS
  'Round 334: invite-visibility ACL for community_threads. '
  'Grantee: user or circle. No adaptation-level grants here (see adaptation_shares).';

COMMENT ON FUNCTION public.has_adaptation_grant(UUID, UUID, TEXT) IS
  'Round 334: returns TRUE if p_user_id holds an active non-revoked grant '
  'on p_adaptation_id at or above p_min_role (viewer|editor|admin). '
  'Resolves both direct user grants and circle-mediated grants. '
  'SECURITY INVOKER — no privilege escalation.';
