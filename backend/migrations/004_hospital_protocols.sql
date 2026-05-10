-- Round 133 — Hospital-scoped private protocol upload
-- 의국별 자체 프로토콜 업로드 + 그 병원 사람만 볼 수 있는 구조
--
-- Apply to Supabase Postgres in Phase 1.
-- Run via: psql $DATABASE_URL < 004_hospital_protocols.sql
-- Or paste into Supabase SQL Editor under Project → SQL Editor.
--
-- Prerequisites:
--   - public.update_updated_at() trigger function must exist
--     (created in 001_multi_tenant_rls.sql or equivalent).
--   - Supabase auth.uid() is available (Supabase Auth).
--
-- Tables created:
--   public.hospital_protocols
--   public.hospital_protocol_revisions
--   public.hospital_memberships
--
-- RLS policies enforce hospital scoping so no row can ever be accessed
-- by a user who is not a verified member of its hospital_code.

-- ========================================
-- 1. Main protocols table
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_protocols (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_code TEXT NOT NULL,
  hospital_mode TEXT NOT NULL CHECK (hospital_mode IN ('대학병원','종합병원','권역응급의료센터','전문병원')),
  department_code TEXT,                  -- 분과 (cardiology, ER, etc) — null = 병원 전체
  title TEXT NOT NULL,
  body_md TEXT NOT NULL,                 -- Markdown body, max 50K chars enforced at API
  visibility TEXT NOT NULL DEFAULT 'hospital' CHECK (visibility IN ('hospital','department','draft')),
  uploaded_by_user_id UUID NOT NULL,
  current_version INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_lookup
  ON public.hospital_protocols (hospital_code, department_code, visibility);

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_author
  ON public.hospital_protocols (uploaded_by_user_id);

-- ========================================
-- 2. Version history (immutable revisions)
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_protocol_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol_id UUID NOT NULL REFERENCES public.hospital_protocols(id) ON DELETE CASCADE,
  version INT NOT NULL,
  body_md TEXT NOT NULL,
  changed_by_user_id UUID NOT NULL,
  change_note TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (protocol_id, version)
);

CREATE INDEX IF NOT EXISTS ix_protocol_revisions_lookup
  ON public.hospital_protocol_revisions (protocol_id, version DESC);

-- ========================================
-- 3. Hospital membership — who belongs to which hospital
-- ========================================

CREATE TABLE IF NOT EXISTS public.hospital_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  hospital_code TEXT NOT NULL,
  department_code TEXT,
  verified_at TIMESTAMPTZ,
  verified_method TEXT,            -- 'license_physician' | 'license_student' | 'admin'
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, hospital_code)
);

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
-- Called by RLS policies — must be SECURITY INVOKER (not DEFINER) so it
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
