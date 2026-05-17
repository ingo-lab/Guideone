-- 002_clinref_tables.sql
-- GuideOne — Clinical Reference tables (search, education, calculators, notes follow-up)
-- Rewritten (Round 136) to be fully idempotent and defensive against
-- pre-existing tables / columns from Supabase templates or prior partial runs.
--
-- Apply to Supabase Postgres:
--   Option A (recommended): paste RUN_ALL.sql → Run (all 4 migrations at once).
--   Option B: paste this file alone into Supabase SQL Editor → Run.
--   Option C: DATABASE_URL=<supabase-postgres-url> python -m backend.db.migrate
--
-- Prerequisites:
--   Migration 001_multi_tenant_rls.sql must already be applied (or run RUN_ALL.sql).
--   The app.hospital_id session variable must be set before any query on RLS tables.
--
-- Tables created / defended:
--   1. search_queries      — audit log of all clinical search requests
--   2. guidelines          — guideline metadata (link-only, no body content per §1.1)
--   3. education_cases     — AI-generated fictional educational cases
--   4. education_progress  — per-user case submission + grading records
--   5. calculator_logs     — calculator usage audit trail
--
-- Existing table altered:
--   notes                  — add follow-up scheduling columns
--
-- Pattern: CREATE TABLE with only PK → ALTER ADD COLUMN IF NOT EXISTS per column
-- → NOT NULL constraints applied after backfill → indexes always IF NOT EXISTS.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. search_queries
-- ═══════════════════════════════════════════════════════════════════════════════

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

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. guidelines
--    Most likely to conflict: Supabase template may have created this table
--    without tags, hospital_id, official_url, etc.
-- ═══════════════════════════════════════════════════════════════════════════════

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

-- Backfill before applying NOT NULL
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

-- GIN index on tags array for fast tag-based filtering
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

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. education_cases
-- ═══════════════════════════════════════════════════════════════════════════════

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

-- Add CHECK constraint defensively (will error if already exists — ignore)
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

-- Partial index: only published cases are served to learners
CREATE INDEX IF NOT EXISTS ix_education_cases_published
    ON education_cases (hospital_id, created_at DESC)
    WHERE is_published = TRUE;

COMMENT ON COLUMN education_cases.case_data IS
    'MUST include is_fictional=true at top level. Enforced by application layer '
    'before insert. No real patient data permitted (PIPA 23조).';

-- ═══════════════════════════════════════════════════════════════════════════════
-- 4. education_progress
-- ═══════════════════════════════════════════════════════════════════════════════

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

-- FK to education_cases: add only if not already present
DO $$ BEGIN
  ALTER TABLE education_progress ADD CONSTRAINT education_progress_case_id_fkey
    FOREIGN KEY (case_id) REFERENCES education_cases (id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CHECK on score
DO $$ BEGIN
  ALTER TABLE education_progress ADD CONSTRAINT education_progress_score_check
    CHECK (score BETWEEN 0 AND 100);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_education_progress_user
    ON education_progress (hospital_id, user_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS ix_education_progress_case
    ON education_progress (case_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. calculator_logs
-- ═══════════════════════════════════════════════════════════════════════════════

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

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. notes — create stub if missing, then add follow-up columns
--    Every ADD COLUMN IF NOT EXISTS is already idempotent.
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid()
);

ALTER TABLE notes ADD COLUMN IF NOT EXISTS hospital_id  TEXT NOT NULL DEFAULT 'default';
ALTER TABLE notes ADD COLUMN IF NOT EXISTS user_id      TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS content      TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE notes ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Follow-up scheduling columns (original purpose of this migration for notes)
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

-- Partial index: only pending follow-ups need fast sort access
CREATE INDEX IF NOT EXISTS ix_notes_followup_pending
    ON notes (hospital_id, followup_due_at ASC)
    WHERE followup_status = 'pending';

CREATE INDEX IF NOT EXISTS ix_notes_hospital_user
    ON notes (hospital_id, user_id, updated_at DESC);

COMMENT ON COLUMN notes.patient_label IS
    'Anonymised label only — e.g. "케이스 A", "입원환자 3". '
    'No real patient names or MRNs permitted (PIPA 23조 / HIPAA).';

-- ═══════════════════════════════════════════════════════════════════════════════
-- 7. rounds_sessions — persisted Rounds sessions (Round 183)
--    Previously held in-memory in routers/rounds.py
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS rounds_sessions (
    id TEXT PRIMARY KEY
);

ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS user_id          TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS hospital_id      TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS department_code  TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS role_mode        TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS ward             TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS started_at       TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS ended_at         TIMESTAMPTZ;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS status           TEXT NOT NULL DEFAULT 'active';
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS display_status   TEXT;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS metadata         JSONB DEFAULT '{}'::jsonb;
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE rounds_sessions ADD COLUMN IF NOT EXISTS updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Backfill before NOT NULL
UPDATE rounds_sessions SET user_id         = 'unknown'  WHERE user_id         IS NULL;
UPDATE rounds_sessions SET department_code = 'unknown'  WHERE department_code IS NULL;
UPDATE rounds_sessions SET role_mode       = 'resident' WHERE role_mode       IS NULL;

DO $$ BEGIN
  ALTER TABLE rounds_sessions ALTER COLUMN user_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE rounds_sessions ALTER COLUMN department_code SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE rounds_sessions ALTER COLUMN role_mode SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE rounds_sessions ADD CONSTRAINT rounds_sessions_status_check
    CHECK (status IN ('active', 'ended', 'abandoned'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_rounds_sessions_user
    ON rounds_sessions (user_id);

CREATE INDEX IF NOT EXISTS ix_rounds_sessions_hospital
    ON rounds_sessions (hospital_id)
    WHERE hospital_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_rounds_sessions_active
    ON rounds_sessions (status)
    WHERE status = 'active';

COMMENT ON TABLE rounds_sessions IS
    'Round 183: Persisted Rounds sessions (previously in-memory). '
    'hospital_id is nullable — guest mode has no hospital affiliation.';

-- RLS: user sees only their own sessions
ALTER TABLE rounds_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rounds_sessions_select_own ON rounds_sessions;
DROP POLICY IF EXISTS rounds_sessions_insert_own ON rounds_sessions;
DROP POLICY IF EXISTS rounds_sessions_update_own ON rounds_sessions;
DROP POLICY IF EXISTS rounds_sessions_delete_own ON rounds_sessions;

CREATE POLICY rounds_sessions_select_own ON rounds_sessions
    FOR SELECT TO authenticated
    USING (user_id = auth.uid()::text);

CREATE POLICY rounds_sessions_insert_own ON rounds_sessions
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY rounds_sessions_update_own ON rounds_sessions
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid()::text)
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY rounds_sessions_delete_own ON rounds_sessions
    FOR DELETE TO authenticated
    USING (user_id = auth.uid()::text);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 8. rounds_patients — per-session patient roster (PHI-guarded aliases only)
--    Round 183: Previously in-memory patient dict
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS rounds_patients (
    id TEXT PRIMARY KEY
);

ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS session_id     TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS alias          TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS diagnosis      TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS room           TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS display_status TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS weight_kg      NUMERIC(5,2);
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS egfr           NUMERIC(5,2);
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS plan           TEXT;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS tasks          JSONB DEFAULT '[]'::jsonb;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS vitals         JSONB DEFAULT '{}'::jsonb;
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();
ALTER TABLE rounds_patients ADD COLUMN IF NOT EXISTS updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Backfill before NOT NULL
UPDATE rounds_patients SET session_id = 'unknown' WHERE session_id IS NULL;
UPDATE rounds_patients SET alias      = '환자'    WHERE alias      IS NULL;

DO $$ BEGIN
  ALTER TABLE rounds_patients ALTER COLUMN session_id SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE rounds_patients ALTER COLUMN alias SET NOT NULL;
EXCEPTION WHEN others THEN NULL; END $$;

-- FK to rounds_sessions (defensive — skip if already present)
DO $$ BEGIN
  ALTER TABLE rounds_patients ADD CONSTRAINT rounds_patients_session_id_fkey
    FOREIGN KEY (session_id) REFERENCES rounds_sessions(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- PHI guard constraints
DO $$ BEGIN
  ALTER TABLE rounds_patients ADD CONSTRAINT rounds_patients_alias_len
    CHECK (length(alias) BETWEEN 1 AND 120);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE rounds_patients ADD CONSTRAINT rounds_patients_diagnosis_len
    CHECK (length(diagnosis) <= 200);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_rounds_patients_session
    ON rounds_patients (session_id);

COMMENT ON TABLE rounds_patients IS
    'Round 183: Persisted Rounds patient roster. alias is PHI-guarded — '
    'application must call phi_guard.is_phi_safe() before any INSERT (PIPA 23조).';

COMMENT ON COLUMN rounds_patients.alias IS
    'PHI-safe short label only — e.g. "침대7 ㄱ", "602-A". '
    'Real patient names / MRNs / RRNs rejected at application layer.';

-- RLS: access via session ownership
ALTER TABLE rounds_patients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS rounds_patients_select_own ON rounds_patients;
DROP POLICY IF EXISTS rounds_patients_insert_own ON rounds_patients;
DROP POLICY IF EXISTS rounds_patients_update_own ON rounds_patients;
DROP POLICY IF EXISTS rounds_patients_delete_own ON rounds_patients;

CREATE POLICY rounds_patients_select_own ON rounds_patients
    FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM rounds_sessions s
            WHERE s.id = session_id AND s.user_id = auth.uid()::text
        )
    );

CREATE POLICY rounds_patients_insert_own ON rounds_patients
    FOR INSERT TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM rounds_sessions s
            WHERE s.id = session_id AND s.user_id = auth.uid()::text
        )
    );

CREATE POLICY rounds_patients_update_own ON rounds_patients
    FOR UPDATE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM rounds_sessions s
            WHERE s.id = session_id AND s.user_id = auth.uid()::text
        )
    );

CREATE POLICY rounds_patients_delete_own ON rounds_patients
    FOR DELETE TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM rounds_sessions s
            WHERE s.id = session_id AND s.user_id = auth.uid()::text
        )
    );

-- ═══════════════════════════════════════════════════════════════════════════════
-- 9. notes — Round 183 column additions
--    Base table was created in section 6 above (patient_label, followup_due_at,
--    followup_status, followup_type, reminder_at already present).
--    Add: body, followup_at (canonical alias), tags, and extend status check.
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE notes ADD COLUMN IF NOT EXISTS body        TEXT;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS followup_at TIMESTAMPTZ;
ALTER TABLE notes ADD COLUMN IF NOT EXISTS tags        JSONB DEFAULT '[]'::jsonb;

-- Body size limit (50 KB)
DO $$ BEGIN
  ALTER TABLE notes ADD CONSTRAINT notes_body_len
    CHECK (length(COALESCE(body, content, '')) <= 50000);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Extend followup_status to include 'completed' and 'overdue' (R183 spec)
DO $$ BEGIN
  ALTER TABLE notes DROP CONSTRAINT notes_followup_status_check;
EXCEPTION WHEN undefined_object THEN NULL; END $$;

DO $$ BEGIN
  ALTER TABLE notes ADD CONSTRAINT notes_followup_status_check
    CHECK (followup_status IN ('pending', 'done', 'dismissed', 'completed', 'overdue'));
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- RLS: notes are user-scoped
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notes_select_own ON notes;
DROP POLICY IF EXISTS notes_insert_own ON notes;
DROP POLICY IF EXISTS notes_update_own ON notes;
DROP POLICY IF EXISTS notes_delete_own ON notes;

CREATE POLICY notes_select_own ON notes
    FOR SELECT TO authenticated
    USING (user_id = auth.uid()::text);

CREATE POLICY notes_insert_own ON notes
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY notes_update_own ON notes
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid()::text)
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY notes_delete_own ON notes
    FOR DELETE TO authenticated
    USING (user_id = auth.uid()::text);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 10. education_cases — Round 183 column additions
--     Base table created in section 3. Add: user_id, case_type, payload,
--     is_fictional constraint, expires_at (PIPA §23 30-day retention).
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS user_id      TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS case_type    TEXT;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS payload      JSONB;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS is_fictional BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE education_cases ADD COLUMN IF NOT EXISTS expires_at   TIMESTAMPTZ;

-- Backfill expires_at for existing rows (PIPA 23조: 30-day retention)
UPDATE education_cases
SET expires_at = created_at + INTERVAL '30 days'
WHERE expires_at IS NULL;

DO $$ BEGIN
  ALTER TABLE education_cases ALTER COLUMN expires_at
    SET DEFAULT NOW() + INTERVAL '30 days';
EXCEPTION WHEN others THEN NULL; END $$;

-- All education cases must be fictional — SaMD avoidance
DO $$ BEGIN
  ALTER TABLE education_cases ADD CONSTRAINT education_cases_is_fictional_true
    CHECK (is_fictional = TRUE);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE INDEX IF NOT EXISTS ix_education_cases_user
    ON education_cases (user_id)
    WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_education_cases_expiry
    ON education_cases (expires_at);

COMMENT ON COLUMN education_cases.is_fictional IS
    'Must always be TRUE — DB constraint enforced. SaMD-avoidance: no real patient data.';

COMMENT ON COLUMN education_cases.expires_at IS
    'PIPA 23조 retention: rows expire 30 days post-creation. '
    'Periodic DELETE WHERE expires_at < NOW() required by application layer.';

-- RLS: education_cases user-scoped
ALTER TABLE education_cases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS education_cases_select_own ON education_cases;
DROP POLICY IF EXISTS education_cases_insert_own ON education_cases;
DROP POLICY IF EXISTS education_cases_update_own ON education_cases;
DROP POLICY IF EXISTS education_cases_delete_own ON education_cases;

CREATE POLICY education_cases_select_own ON education_cases
    FOR SELECT TO authenticated
    USING (user_id = auth.uid()::text OR user_id IS NULL);

CREATE POLICY education_cases_insert_own ON education_cases
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY education_cases_update_own ON education_cases
    FOR UPDATE TO authenticated
    USING (user_id = auth.uid()::text)
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY education_cases_delete_own ON education_cases
    FOR DELETE TO authenticated
    USING (user_id = auth.uid()::text);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 11. education_progress — Round 183: add answer (JSONB) column + RLS
--     Base table created in section 4 with answer_text (TEXT).
-- ═══════════════════════════════════════════════════════════════════════════════

ALTER TABLE education_progress ADD COLUMN IF NOT EXISTS answer JSONB;

-- RLS: education_progress user-scoped
ALTER TABLE education_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS education_progress_select_own ON education_progress;
DROP POLICY IF EXISTS education_progress_insert_own ON education_progress;
DROP POLICY IF EXISTS education_progress_delete_own ON education_progress;

CREATE POLICY education_progress_select_own ON education_progress
    FOR SELECT TO authenticated
    USING (user_id = auth.uid()::text);

CREATE POLICY education_progress_insert_own ON education_progress
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid()::text);

CREATE POLICY education_progress_delete_own ON education_progress
    FOR DELETE TO authenticated
    USING (user_id = auth.uid()::text);

-- ═══════════════════════════════════════════════════════════════════════════════
-- Verification query — run after migration to confirm tables exist.
-- ═══════════════════════════════════════════════════════════════════════════════

SELECT
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns c
     WHERE c.table_name = t.table_name
       AND c.table_schema = 'public') AS column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name IN (
      'search_queries',
      'guidelines',
      'education_cases',
      'education_progress',
      'calculator_logs',
      'notes',
      'rounds_sessions',
      'rounds_patients'
  )
ORDER BY table_name;
