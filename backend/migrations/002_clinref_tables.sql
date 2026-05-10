-- 002_clinref_tables.sql
-- GuideOne — Clinical Reference tables (search, education, calculators, notes follow-up)
-- Run via: psql $DATABASE_URL < 002_clinref_tables.sql
-- Or paste into Supabase SQL Editor → Project → SQL Editor.
--
-- Prerequisites:
--   Migration 001_multi_tenant_rls.sql must already be applied.
--   The app.hospital_id session variable must be set before any query on RLS tables.
--
-- Tables created:
--   1. search_queries      — audit log of all clinical search requests
--   2. guidelines          — guideline metadata (link-only, no body content per §1.1)
--   3. education_cases     — AI-generated fictional educational cases
--   4. education_progress  — per-user case submission + grading records
--   5. calculator_logs     — calculator usage audit trail
--
-- Existing table altered:
--   notes                  — add follow-up scheduling columns

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. search_queries
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS search_queries (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id     TEXT NOT NULL DEFAULT 'default',
    user_id         TEXT,                           -- anonymous in Phase 0
    query_text      TEXT NOT NULL,
    parsed_intent   JSONB,                          -- Claude-parsed structured intent
    -- { condition, comorbidities[], medications[], intent, demographics }
    result_count    INTEGER DEFAULT 0,
    sources         JSONB DEFAULT '[]'::JSONB,      -- [{ type: "guideline"|"pubmed", id, title }]
    latency_ms      INTEGER,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_search_queries_hospital_id
    ON search_queries (hospital_id);

CREATE INDEX IF NOT EXISTS ix_search_queries_created_at
    ON search_queries (created_at DESC);

COMMENT ON TABLE search_queries IS
    'Audit log for all /api/v1/search/* requests. No PHI stored — query text '
    'must be anonymised by the application layer before insertion.';

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. guidelines
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS guidelines (
    id                  TEXT PRIMARY KEY,           -- e.g. 'GL-STEMI-2023'
    hospital_id         TEXT NOT NULL DEFAULT 'default',
    title_ko            TEXT NOT NULL,
    title_en            TEXT,
    society             TEXT NOT NULL,              -- issuing society, e.g. '대한심장학회'
    published_year      SMALLINT,
    version             TEXT,
    specialty           TEXT NOT NULL,              -- 'cardiology', 'neurology', etc.
    tags                TEXT[] NOT NULL DEFAULT '{}',
    official_url        TEXT NOT NULL,              -- deep link to society page (REQUIRED)
    license_type        TEXT NOT NULL DEFAULT 'UNKNOWN',
    summary_ko          TEXT,                       -- brief non-copyrighted description
    is_active           BOOLEAN NOT NULL DEFAULT TRUE,
    last_verified_at    TIMESTAMPTZ,                -- last time the deep link was checked
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id     TEXT NOT NULL DEFAULT 'default',
    created_by      TEXT,                           -- user_id of requester
    difficulty      TEXT NOT NULL                   -- 'student' | 'intern' | 'resident'
                        CHECK (difficulty IN ('student', 'intern', 'resident')),
    specialty       TEXT NOT NULL,
    topic           TEXT NOT NULL,
    case_data       JSONB NOT NULL,
    -- MUST contain: is_fictional=true, chief_complaint, history, vitals, labs,
    --               imaging, teaching_points[], references[]
    model_version   TEXT,                           -- Claude model snapshot used
    is_published    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id     TEXT NOT NULL DEFAULT 'default',
    user_id         TEXT NOT NULL,
    case_id         UUID NOT NULL REFERENCES education_cases (id) ON DELETE CASCADE,
    answer_text     TEXT NOT NULL,
    score           SMALLINT CHECK (score BETWEEN 0 AND 100),
    feedback        JSONB,
    -- { strengths[], improvements[], key_learning_points[], references[] }
    model_version   TEXT,
    submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_education_progress_user
    ON education_progress (hospital_id, user_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS ix_education_progress_case
    ON education_progress (case_id);

-- ═══════════════════════════════════════════════════════════════════════════════
-- 5. calculator_logs
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS calculator_logs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id     TEXT NOT NULL DEFAULT 'default',
    user_id         TEXT,                           -- anonymous in Phase 0
    calculator_id   TEXT NOT NULL,                  -- e.g. 'cha2ds2vasc', 'meld'
    inputs          JSONB NOT NULL,                 -- { param_name: value, ... }
    result          JSONB NOT NULL,                 -- { score, interpretation, tier }
    note_id         UUID,                           -- FK to notes if saved to chart
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_calculator_logs_hospital_id
    ON calculator_logs (hospital_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_calculator_logs_calculator_id
    ON calculator_logs (calculator_id);

COMMENT ON TABLE calculator_logs IS
    'Immutable audit log for calculator usage. inputs/result contain no PHI — '
    'the application layer must strip any patient identifiers before insertion.';

-- ═══════════════════════════════════════════════════════════════════════════════
-- 6. notes — add follow-up scheduling columns
--    Guard each column with IF NOT EXISTS to make migration idempotent.
-- ═══════════════════════════════════════════════════════════════════════════════

-- notes table may not exist yet in Phase 0; create it as a stub so the ALTER
-- statements below always succeed.
CREATE TABLE IF NOT EXISTS notes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id     TEXT NOT NULL DEFAULT 'default',
    user_id         TEXT NOT NULL,
    content         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE notes
    ADD COLUMN IF NOT EXISTS followup_due_at    TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS followup_status    TEXT
        CHECK (followup_status IN ('pending', 'done', 'dismissed')),
    ADD COLUMN IF NOT EXISTS followup_type      TEXT,    -- 'lab_review', 'clinic_visit', etc.
    ADD COLUMN IF NOT EXISTS reminder_at        TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS patient_label      TEXT;    -- anonymised label, NO PHI names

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
      'notes'
  )
ORDER BY table_name;
