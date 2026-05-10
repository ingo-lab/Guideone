-- 003_supabase_linter_fixes.sql
-- Round 131 — Supabase Database Linter 경고 2건 수정
--
-- 적용 방법:
--   Option A (권장): Supabase 대시보드 → SQL Editor → 이 파일 내용 붙여넣고 실행.
--   Option B: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- 전제:
--   이 마이그레이션은 Postgres 전용입니다. SQLite 테스트에서는 자동으로 무시됩니다.
--   (migrate.py 의 SQLite 어댑터가 CREATE OR REPLACE FUNCTION / DROP POLICY 를 제거)
--
-- 경고 1: Function Search Path Mutable (lint 0011)
--   public.update_updated_at 함수의 search_path 가 고정되지 않아
--   search_path injection 공격에 노출될 수 있음.
--   → SET search_path = '' 로 고정, 내부 참조를 pg_catalog.now() 로 fully-qualified.
--
-- 경고 2: RLS Policy Always True (lint 0016)
--   public.waitlist 테이블에 USING (true) 또는 WITH CHECK (true) 정책이 존재하여
--   인증 없는 전체 SELECT / DELETE / UPDATE 가 가능한 상태.
--   → INSERT 만 anon/authenticated 에게 허용, 나머지는 service_role 전용.
--
-- Rollback (필요시):
--   WARNING: 롤백 시 보안이 이전 상태로 돌아갑니다.
--   -- 함수 복구 (search_path 제거):
--   CREATE OR REPLACE FUNCTION public.update_updated_at()
--   RETURNS TRIGGER LANGUAGE plpgsql AS $$
--   BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;
--   -- waitlist 정책 복구 (과거 over-permissive):
--   DROP POLICY IF EXISTS "anon_can_insert_waitlist" ON public.waitlist;
--   CREATE POLICY "Public access" ON public.waitlist USING (true) WITH CHECK (true);


-- ═══════════════════════════════════════════════════════════════════════════════
-- Fix #1: public.update_updated_at — search_path 고정
-- Supabase 가이드: https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
-- SECURITY INVOKER: 호출자 권한으로 실행. SECURITY DEFINER 를 피해 권한 상승 방지.
-- SET search_path = '': 빈 search_path → 모든 객체 참조가 반드시 스키마 수식자 포함.
-- pg_catalog.now() 로 fully-qualified — search_path 가 '' 여도 안전하게 해결됨.
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.update_updated_at IS
  'Auto-update updated_at timestamp on row UPDATE. '
  'search_path locked to empty string per Supabase linter 0011 (Round 131). '
  'SECURITY INVOKER to prevent privilege escalation.';


-- ═══════════════════════════════════════════════════════════════════════════════
-- Fix #2: public.waitlist — RLS 정책 교체
-- 현재 상태: USING (true) / WITH CHECK (true) → 모든 역할에 전체 접근 허용.
-- 목표: 익명 INSERT 만 허용 (이메일 형식 검증 포함), 나머지 서비스 역할 전용.
-- ═══════════════════════════════════════════════════════════════════════════════

-- Step 1: RLS 활성화 (이미 활성화돼 있으면 noop).
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Step 2: 기존 over-permissive 정책 제거.
-- 대시보드에서 만들어진 정책명이 다양할 수 있으므로 알려진 패턴을 모두 DROP.
DROP POLICY IF EXISTS "Anyone can insert"           ON public.waitlist;
DROP POLICY IF EXISTS "Anyone can select"           ON public.waitlist;
DROP POLICY IF EXISTS "Public access"               ON public.waitlist;
DROP POLICY IF EXISTS "Enable read access for all"  ON public.waitlist;
DROP POLICY IF EXISTS "Enable insert for all"       ON public.waitlist;
DROP POLICY IF EXISTS "anon_can_insert_waitlist"    ON public.waitlist;

-- Step 3: 안전한 INSERT 전용 정책 생성.
-- TO anon, authenticated: 미인증(anon) + 인증된 사용자 모두 신청 가능.
-- WITH CHECK 조건:
--   - 이메일 최소 길이 6자 (a@b.co)
--   - 이메일 최대 길이 255자 (RFC 5321)
--   - '@' 와 '.' 을 포함하는 최소 패턴 (LIKE '%@%.%')
-- 참고: 정확한 이메일 regex 검증은 애플리케이션 레이어(FastAPI) 에서 추가 수행.
CREATE POLICY "anon_can_insert_waitlist"
  ON public.waitlist
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(email) >= 6
    AND char_length(email) <= 255
    AND email LIKE '%@%.%'
  );

-- SELECT / UPDATE / DELETE: service_role 은 RLS 를 무시하므로 별도 정책 불필요.
-- Supabase service_role 키로만 대시보드 + 백엔드 관리 쿼리 수행 가능.

COMMENT ON POLICY "anon_can_insert_waitlist" ON public.waitlist IS
  'Round 131: anon + authenticated 은 이메일 형식 검증을 통과한 INSERT 만 허용. '
  'SELECT / UPDATE / DELETE 는 service_role (RLS bypass) 만 가능.';


-- ═══════════════════════════════════════════════════════════════════════════════
-- 검증 쿼리 — 마이그레이션 적용 후 실행해서 결과 확인
-- ═══════════════════════════════════════════════════════════════════════════════

-- 기대 결과 1: update_updated_at 함수의 prosecdef = false (SECURITY INVOKER)
--              proconfig 에 search_path='' 포함
SELECT
    proname,
    prosecdef,                                       -- false = SECURITY INVOKER
    proconfig                                        -- ['search_path='] 포함 여부
FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
  AND proname = 'update_updated_at';

-- 기대 결과 2: waitlist 에 정책 1개 (anon_can_insert_waitlist, INSERT 전용)
SELECT
    policyname,
    cmd,
    roles
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename  = 'waitlist'
ORDER BY policyname;
