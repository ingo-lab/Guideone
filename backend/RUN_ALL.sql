-- ╔══════════════════════════════════════════════════════════════════════════╗
-- ║  GuideOne — RUN_ALL.sql  (Round 136 — idempotent rewrite)              ║
-- ║                                                                          ║
-- ║  사용법:                                                                  ║
-- ║    Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여넣고 Run 한 번     ║
-- ║    기존 스키마가 있어도 안전 (모든 테이블·컬럼·정책이 방어적 패턴).         ║
-- ║                                                                          ║
-- ║  포함된 마이그레이션:                                                      ║
-- ║    001 — Multi-tenant RLS (workspace_channels, paging_audit,            ║
-- ║           handoff_packet, hospital_tip_cards, license_queue)             ║
-- ║    002 — Clinical reference tables (search_queries, guidelines,          ║
-- ║           education_cases, education_progress, calculator_logs, notes)   ║
-- ║    003 — Supabase linter fixes (update_updated_at search_path,          ║
-- ║           waitlist RLS hardening)                                        ║
-- ║    004 — Hospital protocols (hospital_protocols,                         ║
-- ║           hospital_protocol_revisions, hospital_memberships)             ║
-- ║                                                                          ║
-- ║  안전 보장:                                                               ║
-- ║    • CREATE TABLE IF NOT EXISTS  — 기존 테이블 있어도 오류 없음            ║
-- ║    • ALTER TABLE ADD COLUMN IF NOT EXISTS — 기존 컬럼 있어도 오류 없음     ║
-- ║    • DROP POLICY IF EXISTS → CREATE POLICY — 중복 정책 오류 없음          ║
-- ║    • CREATE OR REPLACE FUNCTION — 함수 재정의 오류 없음                   ║
-- ║    • DROP TRIGGER IF EXISTS → CREATE TRIGGER — 트리거 중복 오류 없음      ║
-- ║    • DO $$ BEGIN ... EXCEPTION WHEN ... END $$ — 제약조건 중복 오류 억제  ║
-- ║                                                                          ║
-- ║  2번 실행해도 오류 없음 (완전 idempotent).                                 ║
-- ╚══════════════════════════════════════════════════════════════════════════╝


-- ═══════════════════════════════════════════════════════════════════════════════
-- ░░  001 — Multi-tenant RLS  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── 1. workspace_channels ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS workspace_channels (
    id TEXT PRIMARY KEY
);

ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS hospital_id     TEXT;
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS name            TEXT;
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS channel_type    TEXT NOT NULL DEFAULT 'clinical';
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE workspace_channels ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ DEFAULT NOW();

UPDATE workspace_channels SET id = gen_random_uuid()::TEXT WHERE id IS NULL;
UPDATE workspace_channels SET hospital_id = 'default' WHERE hospital_id IS NULL;
UPDATE workspace_channels SET name = 'default' WHERE name IS NULL;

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

-- ── 2. paging_audit ─────────────────────────────────────────────────────────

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

-- ── 3. handoff_packet ───────────────────────────────────────────────────────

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

-- ── 4. hospital_tip_cards ───────────────────────────────────────────────────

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

-- ── 5. license_queue ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS license_queue (
    id TEXT PRIMARY KEY
);

ALTER TABLE license_queue ADD COLUMN IF NOT EXISTS hospital_id TEXT NOT NULL DEFAULT 'default';

CREATE INDEX IF NOT EXISTS ix_license_queue_hospital_id
    ON license_queue (hospital_id);

ALTER TABLE license_queue ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation ON license_queue;
CREATE POLICY tenant_isolation ON license_queue
    USING (hospital_id = current_setting('app.hospital_id', TRUE));

-- ── update_updated_at trigger function ──────────────────────────────────────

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
-- ░░  002 — Clinical reference tables  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
-- ═══════════════════════════════════════════════════════════════════════════════

-- ── 1. search_queries ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS search_queries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS hospital_id   TEXT;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS user_id       TEXT;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS query_text    TEXT;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS parsed_intent JSONB;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS result_count  INTEGER DEFAULT 0;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS sources       JSONB DEFAULT '[]'::JSONB;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS latency_ms    INTEGER;
ALTER TABLE search_queries ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE search_queries SET hospital_id = 'default' WHERE hospital_id IS NULL;
UPDATE search_queries SET query_text  = ''        WHERE query_text  IS NULL;

DO $$ BEGIN
  ALTER TABLE search_queries ALTER COLUMN hospital_id SET DEFAULT 'default';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE search_queries ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE search_queries ALTER COLUMN query_text SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_search_queries_hospital_id
    ON search_queries (hospital_id);

CREATE INDEX IF NOT EXISTS ix_search_queries_created_at
    ON search_queries (created_at DESC);

COMMENT ON TABLE search_queries IS
    'Audit log for all /api/v1/search/* requests. No PHI stored — query text '
    'must be anonymised by the application layer before insertion.';

-- ── 2. guidelines ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS guidelines (
    id TEXT PRIMARY KEY
);

ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS hospital_id      TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS title_ko         TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS title_en         TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS society          TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS published_year   SMALLINT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS version          TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS specialty        TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS tags             TEXT[] DEFAULT '{}';
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS official_url     TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS license_type     TEXT DEFAULT 'UNKNOWN';
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS summary_ko       TEXT;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS is_active        BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS last_verified_at TIMESTAMPTZ;
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE guidelines ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE guidelines SET hospital_id  = 'default' WHERE hospital_id  IS NULL;
UPDATE guidelines SET title_ko     = ''        WHERE title_ko     IS NULL;
UPDATE guidelines SET society      = 'unknown' WHERE society      IS NULL;
UPDATE guidelines SET specialty    = 'general' WHERE specialty    IS NULL;
UPDATE guidelines SET official_url = ''        WHERE official_url IS NULL;
UPDATE guidelines SET license_type = 'UNKNOWN' WHERE license_type IS NULL;
UPDATE guidelines SET tags         = '{}'      WHERE tags         IS NULL;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN hospital_id  SET DEFAULT 'default';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN title_ko SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN society SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN specialty SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN official_url SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN license_type SET DEFAULT 'UNKNOWN';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN license_type SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN tags SET DEFAULT '{}';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE guidelines ALTER COLUMN tags SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_guidelines_tags
    ON guidelines USING GIN (tags);

CREATE INDEX IF NOT EXISTS ix_guidelines_hospital_specialty
    ON guidelines (hospital_id, specialty);

CREATE INDEX IF NOT EXISTS ix_guidelines_is_active
    ON guidelines (is_active) WHERE is_active = TRUE;

COMMENT ON TABLE guidelines IS
    '가이드라인 메타데이터 전용 테이블. 본문·요약·권고문 등 저작권 소재 콘텐츠는 '
    '절대 저장하지 않음 (docs/LEGAL.md §1.1). official_url 딥링크만 보유.';

COMMENT ON COLUMN guidelines.official_url IS
    'Deep link to the guideline on the issuing society website. '
    'This is the only content URL stored — no body text. See LEGAL.md §1.1.';

-- ── 3. education_cases ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS education_cases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS hospital_id   TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS created_by    TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS difficulty    TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS specialty     TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS topic         TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS case_data     JSONB;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS model_version TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS is_published  BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE education_cases SET hospital_id = 'default'  WHERE hospital_id IS NULL;
UPDATE education_cases SET difficulty  = 'resident' WHERE difficulty  IS NULL;
UPDATE education_cases SET specialty   = 'general'  WHERE specialty   IS NULL;
UPDATE education_cases SET topic       = 'unknown'  WHERE topic       IS NULL;
UPDATE education_cases SET case_data   = '{}'::JSONB WHERE case_data  IS NULL;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN hospital_id SET DEFAULT 'default';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN difficulty SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ADD CONSTRAINT education_cases_difficulty_check
    CHECK (difficulty IN ('student', 'intern', 'resident'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN specialty SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN topic SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN case_data SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_education_cases_hospital_specialty
    ON education_cases (hospital_id, specialty);

CREATE INDEX IF NOT EXISTS ix_education_cases_difficulty
    ON education_cases (difficulty);

CREATE INDEX IF NOT EXISTS ix_education_cases_published
    ON education_cases (hospital_id, created_at DESC)
    WHERE is_published = TRUE;

COMMENT ON COLUMN education_cases.case_data IS
    'MUST include is_fictional=true at top level. Enforced by application layer '
    'before insert. No real patient data permitted (PIPA 23조).';

-- ── 4. education_progress ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS education_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS hospital_id   TEXT;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS user_id       TEXT;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS case_id       UUID;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS answer_text   TEXT;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS score         SMALLINT;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS feedback      JSONB;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS model_version TEXT;
ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS submitted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE education_progress SET hospital_id  = 'default' WHERE hospital_id  IS NULL;
UPDATE education_progress SET user_id      = 'unknown' WHERE user_id      IS NULL;
UPDATE education_progress SET answer_text  = ''        WHERE answer_text  IS NULL;

DO $$ BEGIN
  ALTER TABLE education_progress ALTER COLUMN hospital_id SET DEFAULT 'default';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_progress ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_progress ALTER COLUMN user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_progress ALTER COLUMN answer_text SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_progress ADD CONSTRAINT education_progress_case_id_fkey
    FOREIGN KEY (case_id) REFERENCES education_cases (id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE education_progress ADD CONSTRAINT education_progress_score_check
    CHECK (score BETWEEN 0 AND 100);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_education_progress_user
    ON education_progress (hospital_id, user_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS ix_education_progress_case
    ON education_progress (case_id);

-- ── 5. calculator_logs ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS calculator_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS hospital_id    TEXT;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS user_id        TEXT;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS calculator_id  TEXT;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS inputs         JSONB;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS result         JSONB;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS note_id        UUID;
ALTER TABLE calculator_logs ADD COLUMN IF NOT EXISTS created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE calculator_logs SET hospital_id   = 'default' WHERE hospital_id   IS NULL;
UPDATE calculator_logs SET calculator_id = 'unknown' WHERE calculator_id IS NULL;
UPDATE calculator_logs SET inputs        = '{}'::JSONB WHERE inputs       IS NULL;
UPDATE calculator_logs SET result        = '{}'::JSONB WHERE result       IS NULL;

DO $$ BEGIN
  ALTER TABLE calculator_logs ALTER COLUMN hospital_id SET DEFAULT 'default';
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE calculator_logs ALTER COLUMN hospital_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE calculator_logs ALTER COLUMN calculator_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE calculator_logs ALTER COLUMN inputs SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE calculator_logs ALTER COLUMN result SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_calculator_logs_hospital_id
    ON calculator_logs (hospital_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_calculator_logs_calculator_id
    ON calculator_logs (calculator_id);

COMMENT ON TABLE calculator_logs IS
    'Immutable audit log for calculator usage. inputs/result contain no PHI — '
    'the application layer must strip any patient identifiers before insertion.';

-- ── 6. notes ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE notes ADD COLUMN IF NOT EXISTS hospital_id  TEXT NOT NULL DEFAULT 'default';
ALTER TABLE notes ADD COLUMN IF NOT EXISTS user_id      TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS content      TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE notes ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE notes ADD COLUMN IF NOT EXISTS followup_due_at    TIMESTAMPTZ;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS followup_status    TEXT
    CHECK (followup_status IN ('pending', 'done', 'dismissed'));
ALTER TABLE notes ADD COLUMN IF NOT EXISTS followup_type      TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS reminder_at        TIMESTAMPTZ;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS patient_label      TEXT;

UPDATE notes SET user_id  = 'unknown' WHERE user_id  IS NULL;
UPDATE notes SET content  = ''        WHERE content   IS NULL;

DO $$ BEGIN
  ALTER TABLE notes ALTER COLUMN user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE notes ALTER COLUMN content SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_notes_followup_pending
    ON notes (hospital_id, followup_due_at ASC)
    WHERE followup_status = 'pending';

CREATE INDEX IF NOT EXISTS ix_notes_hospital_user
    ON notes (hospital_id, user_id, updated_at DESC);

COMMENT ON COLUMN notes.patient_label IS
    'Anonymised label only — e.g. "케이스 A", "입원환자 3". '
    'No real patient names or MRNs permitted (PIPA 23조 / HIPAA).';


-- ═══════════════════════════════════════════════════════════════════════════════
-- ░░  003 — Supabase linter fixes  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
-- ═══════════════════════════════════════════════════════════════════════════════

-- Fix #1: public.update_updated_at — search_path 고정 (linter 0011)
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

COMMENT ON FUNCTION public.update_updated_at IS
  'Auto-update updated_at timestamp on row UPDATE. '
  'search_path locked to empty string per Supabase linter 0011 (Round 131). '
  'SECURITY INVOKER to prevent privilege escalation.';

-- Fix #2: public.waitlist — RLS 정책 교체 (linter 0016)
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert"           ON public.waitlist;
DROP POLICY IF EXISTS "Anyone can select"           ON public.waitlist;
DROP POLICY IF EXISTS "Public access"               ON public.waitlist;
DROP POLICY IF EXISTS "Enable read access for all"  ON public.waitlist;
DROP POLICY IF EXISTS "Enable insert for all"       ON public.waitlist;
DROP POLICY IF EXISTS "anon_can_insert_waitlist"    ON public.waitlist;

CREATE POLICY "anon_can_insert_waitlist"
  ON public.waitlist
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(email) >= 6
    AND char_length(email) <= 255
    AND email LIKE '%@%.%'
  );

COMMENT ON POLICY "anon_can_insert_waitlist" ON public.waitlist IS
  'Round 131: anon + authenticated 은 이메일 형식 검증을 통과한 INSERT 만 허용. '
  'SELECT / UPDATE / DELETE 는 service_role (RLS bypass) 만 가능.';


-- ═══════════════════════════════════════════════════════════════════════════════
-- ░░  004 — Hospital protocols  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
-- ═══════════════════════════════════════════════════════════════════════════════

-- ── 1. hospital_protocols ───────────────────────────────────────────────────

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

UPDATE public.hospital_protocols SET hospital_code       = 'unknown' WHERE hospital_code       IS NULL;
UPDATE public.hospital_protocols SET hospital_mode       = '대학병원'  WHERE hospital_mode       IS NULL;
UPDATE public.hospital_protocols SET title               = 'untitled' WHERE title               IS NULL;
UPDATE public.hospital_protocols SET body_md             = ''         WHERE body_md             IS NULL;
UPDATE public.hospital_protocols
  SET uploaded_by_user_id = gen_random_uuid()
  WHERE uploaded_by_user_id IS NULL;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN hospital_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ALTER COLUMN hospital_mode SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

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

DO $$ BEGIN
  ALTER TABLE public.hospital_protocols ADD CONSTRAINT hospital_protocols_visibility_check
    CHECK (visibility IN ('hospital','department','draft'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_lookup
  ON public.hospital_protocols (hospital_code, department_code, visibility);

CREATE INDEX IF NOT EXISTS ix_hospital_protocols_author
  ON public.hospital_protocols (uploaded_by_user_id);

-- ── 2. hospital_protocol_revisions ──────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.hospital_protocol_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS protocol_id        UUID;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS version            INT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS body_md            TEXT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS changed_by_user_id UUID;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS change_note        TEXT;
ALTER TABLE public.hospital_protocol_revisions ADD COLUMN IF NOT EXISTS created_at         TIMESTAMPTZ DEFAULT now();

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

DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ADD CONSTRAINT hospital_protocol_revisions_protocol_id_fkey
    FOREIGN KEY (protocol_id) REFERENCES public.hospital_protocols(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE public.hospital_protocol_revisions ADD CONSTRAINT hospital_protocol_revisions_protocol_id_version_key
    UNIQUE (protocol_id, version);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_protocol_revisions_lookup
  ON public.hospital_protocol_revisions (protocol_id, version DESC);

-- ── 3. hospital_memberships ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.hospital_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS user_id         UUID;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS hospital_code   TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS department_code TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS verified_at     TIMESTAMPTZ;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS verified_method TEXT;
ALTER TABLE public.hospital_memberships ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ DEFAULT now();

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

DO $$ BEGIN
  ALTER TABLE public.hospital_memberships ADD CONSTRAINT hospital_memberships_user_id_hospital_code_key
    UNIQUE (user_id, hospital_code);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_hospital_memberships_user
  ON public.hospital_memberships (user_id);

CREATE INDEX IF NOT EXISTS ix_hospital_memberships_hospital
  ON public.hospital_memberships (hospital_code, verified_at);

-- ── updated_at trigger ───────────────────────────────────────────────────────

DROP TRIGGER IF EXISTS hospital_protocols_updated_at ON public.hospital_protocols;
CREATE TRIGGER hospital_protocols_updated_at
  BEFORE UPDATE ON public.hospital_protocols
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ── RLS ──────────────────────────────────────────────────────────────────────

ALTER TABLE public.hospital_protocols ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_protocol_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_memberships ENABLE ROW LEVEL SECURITY;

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

DROP POLICY IF EXISTS hospital_protocol_select       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_select_own   ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_insert       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_update       ON public.hospital_protocols;
DROP POLICY IF EXISTS hospital_protocol_delete       ON public.hospital_protocols;
DROP POLICY IF EXISTS revision_select                ON public.hospital_protocol_revisions;
DROP POLICY IF EXISTS revision_insert                ON public.hospital_protocol_revisions;
DROP POLICY IF EXISTS membership_select_own          ON public.hospital_memberships;
DROP POLICY IF EXISTS membership_insert_own          ON public.hospital_memberships;

CREATE POLICY hospital_protocol_select ON public.hospital_protocols
  FOR SELECT
  TO authenticated
  USING (
    visibility != 'draft' AND
    public.is_hospital_member(auth.uid(), hospital_code)
  );

CREATE POLICY hospital_protocol_select_own ON public.hospital_protocols
  FOR SELECT
  TO authenticated
  USING (uploaded_by_user_id = auth.uid());

CREATE POLICY hospital_protocol_insert ON public.hospital_protocols
  FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by_user_id = auth.uid() AND
    public.is_hospital_member(auth.uid(), hospital_code)
  );

CREATE POLICY hospital_protocol_update ON public.hospital_protocols
  FOR UPDATE
  TO authenticated
  USING (uploaded_by_user_id = auth.uid())
  WITH CHECK (uploaded_by_user_id = auth.uid());

CREATE POLICY hospital_protocol_delete ON public.hospital_protocols
  FOR DELETE
  TO authenticated
  USING (uploaded_by_user_id = auth.uid());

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


-- ═══════════════════════════════════════════════════════════════════════════════
-- ░░  Verification  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
-- ═══════════════════════════════════════════════════════════════════════════════

SELECT 'Migration complete' AS status,
  (SELECT COUNT(*) FROM information_schema.tables
   WHERE table_schema = 'public'
     AND table_name IN (
       'guidelines', 'search_queries', 'education_cases',
       'education_progress', 'calculator_logs', 'notes',
       'hospital_protocols', 'hospital_protocol_revisions',
       'hospital_memberships', 'license_queue'
     )
  ) AS table_count;
