"""
test_migration_002.py — Round 183 tests for 002_clinref_tables.sql additions.

Coverage:
  1.  SQL file exists and is non-empty.
  2.  New tables are present in the file: rounds_sessions, rounds_patients.
  3.  Education tables (education_cases, education_progress) have R183 additions.
  4.  Notes table has R183 additions (body, followup_at, tags).
  5.  All CREATE TABLE statements use IF NOT EXISTS (idempotency).
  6.  All CREATE INDEX statements use IF NOT EXISTS (idempotency).
  7.  All DROP POLICY statements use IF EXISTS (idempotency).
  8.  RLS is enabled for all new tables (SQL text check).
  9.  Constraint names are unique (no duplicates in non-comment SQL).
  10. SQLite adapter: new tables are created without fatal errors.
  11. Migration runner: applying 002 twice = 0 errors (idempotency simulation).
  12. PIPA compliance: education_cases has expires_at + is_fictional constraint.
  13. PHI guard constraints present: alias_len, diagnosis_len on rounds_patients.
  14. Verification query references new tables.
  15. RLS policies reference auth.uid() and join through sessions for patients.

Postgres-only tests are skipped when DATABASE_URL is not set or is SQLite.
All non-Postgres tests run with in-memory SQLite or pure Python.
"""
from __future__ import annotations

import os
import re
import sys
from pathlib import Path
from unittest.mock import patch

import pytest

# ── Path setup ──────────────────────────────────────────────────────────────

_BACKEND_ROOT = Path(__file__).resolve().parent.parent
_MIGRATION_FILE = _BACKEND_ROOT / "migrations" / "002_clinref_tables.sql"

if str(_BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(_BACKEND_ROOT))

# ── Helpers ─────────────────────────────────────────────────────────────────

DATABASE_URL: str = os.environ.get("DATABASE_URL", "").strip()
DB_MODE = (
    "memory" if not DATABASE_URL
    else "sqlite" if DATABASE_URL.startswith("sqlite")
    else "postgres"
)

_POSTGRES_ONLY = pytest.mark.skipif(
    DB_MODE != "postgres",
    reason="Postgres-only: requires DATABASE_URL pointing to a Postgres instance.",
)

_SQLITE_MEMORY_URL = "sqlite://"


def _make_sqlite_engine():
    from sqlalchemy import create_engine
    return create_engine(
        _SQLITE_MEMORY_URL,
        connect_args={"check_same_thread": False},
    )


def _read_migration_sql() -> str:
    return _MIGRATION_FILE.read_text(encoding="utf-8")


def _non_comment_sql(sql: str) -> str:
    lines = [
        line for line in sql.splitlines()
        if line.strip() and not line.strip().startswith("--")
    ]
    return "\n".join(lines)


# ── Test 1: file existence ──────────────────────────────────────────────────


class TestFileExists:
    def test_migration_file_exists(self):
        assert _MIGRATION_FILE.exists(), (
            f"Migration file not found: {_MIGRATION_FILE}"
        )

    def test_migration_file_is_substantial(self):
        content = _read_migration_sql()
        assert len(content) > 5000, (
            f"Migration file too short ({len(content)} chars) — "
            "R183 additions should make it >5 KB."
        )


# ── Test 2: new tables present in file ─────────────────────────────────────


class TestNewTablesPresent:
    def test_rounds_sessions_create_table(self):
        sql = _non_comment_sql(_read_migration_sql())
        assert re.search(
            r"CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+rounds_sessions",
            sql,
            re.IGNORECASE,
        ), "rounds_sessions CREATE TABLE IF NOT EXISTS not found."

    def test_rounds_patients_create_table(self):
        sql = _non_comment_sql(_read_migration_sql())
        assert re.search(
            r"CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+rounds_patients",
            sql,
            re.IGNORECASE,
        ), "rounds_patients CREATE TABLE IF NOT EXISTS not found."

    def test_rounds_sessions_has_status_column(self):
        sql = _read_migration_sql()
        assert "rounds_sessions ADD COLUMN IF NOT EXISTS status" in sql, (
            "rounds_sessions.status column missing."
        )

    def test_rounds_sessions_has_department_code_column(self):
        sql = _read_migration_sql()
        assert "rounds_sessions ADD COLUMN IF NOT EXISTS department_code" in sql

    def test_rounds_patients_has_alias_column(self):
        sql = _read_migration_sql()
        assert "rounds_patients ADD COLUMN IF NOT EXISTS alias" in sql, (
            "rounds_patients.alias column missing."
        )

    def test_rounds_patients_has_session_id_fk(self):
        sql = _read_migration_sql()
        assert "rounds_patients_session_id_fkey" in sql or (
            "FOREIGN KEY (session_id) REFERENCES rounds_sessions" in sql
        ), "rounds_patients FK to rounds_sessions missing."


# ── Test 3: education table R183 additions ─────────────────────────────────


class TestEducationTableAdditions:
    def test_education_cases_user_id_column(self):
        sql = _read_migration_sql()
        assert "education_cases ADD COLUMN IF NOT EXISTS user_id" in sql

    def test_education_cases_case_type_column(self):
        sql = _read_migration_sql()
        assert "education_cases ADD COLUMN IF NOT EXISTS case_type" in sql

    def test_education_cases_expires_at_column(self):
        sql = _read_migration_sql()
        assert "education_cases ADD COLUMN IF NOT EXISTS expires_at" in sql, (
            "education_cases.expires_at missing (PIPA §23 retention)."
        )

    def test_education_cases_is_fictional_column(self):
        sql = _read_migration_sql()
        assert "education_cases ADD COLUMN IF NOT EXISTS is_fictional" in sql, (
            "education_cases.is_fictional missing (SaMD guard)."
        )

    def test_education_progress_answer_column(self):
        sql = _read_migration_sql()
        assert "education_progress ADD COLUMN IF NOT EXISTS answer" in sql


# ── Test 4: notes table R183 additions ─────────────────────────────────────


class TestNotesTableAdditions:
    def test_notes_body_column(self):
        sql = _read_migration_sql()
        assert "notes ADD COLUMN IF NOT EXISTS body" in sql

    def test_notes_followup_at_column(self):
        sql = _read_migration_sql()
        assert "notes ADD COLUMN IF NOT EXISTS followup_at" in sql

    def test_notes_tags_column(self):
        sql = _read_migration_sql()
        assert "notes ADD COLUMN IF NOT EXISTS tags" in sql

    def test_notes_followup_status_extended(self):
        sql = _read_migration_sql()
        assert "completed" in sql and "overdue" in sql, (
            "notes.followup_status should include 'completed' and 'overdue'."
        )


# ── Test 5: idempotency — CREATE TABLE IF NOT EXISTS ───────────────────────


class TestIdempotencyCreateTable:
    def test_all_create_table_use_if_not_exists(self):
        sql = _non_comment_sql(_read_migration_sql())
        create_table_stmts = re.findall(
            r"CREATE\s+TABLE\s+[^\(]+",
            sql,
            re.IGNORECASE,
        )
        assert len(create_table_stmts) > 0, "No CREATE TABLE statements found."
        for stmt in create_table_stmts:
            assert "IF NOT EXISTS" in stmt.upper(), (
                f"CREATE TABLE without IF NOT EXISTS: {stmt.strip()[:80]!r}"
            )


# ── Test 6: idempotency — CREATE INDEX IF NOT EXISTS ───────────────────────


class TestIdempotencyCreateIndex:
    def test_all_create_index_use_if_not_exists(self):
        sql = _non_comment_sql(_read_migration_sql())
        # Capture enough context: CREATE [UNIQUE] INDEX ... ON — stops at ON keyword
        stmts = re.findall(
            r"CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?\w+",
            sql,
            re.IGNORECASE,
        )
        assert len(stmts) > 0, "No CREATE INDEX statements found."
        for stmt in stmts:
            assert "IF NOT EXISTS" in stmt.upper(), (
                f"CREATE INDEX missing IF NOT EXISTS: {stmt.strip()[:80]!r}"
            )

    def test_rounds_sessions_indexes_present(self):
        sql = _read_migration_sql()
        for idx in ["ix_rounds_sessions_user", "ix_rounds_sessions_hospital",
                    "ix_rounds_sessions_active"]:
            assert idx in sql, f"Index {idx!r} missing."

    def test_rounds_patients_index_present(self):
        sql = _read_migration_sql()
        assert "ix_rounds_patients_session" in sql


# ── Test 7: idempotency — DROP POLICY IF EXISTS ────────────────────────────


class TestIdempotencyDropPolicy:
    def test_all_drop_policy_use_if_exists(self):
        sql = _non_comment_sql(_read_migration_sql())
        drop_stmts = re.findall(
            r"DROP\s+POLICY\s+.*?;",
            sql,
            re.IGNORECASE | re.DOTALL,
        )
        assert len(drop_stmts) >= 8, (
            f"Expected >=8 DROP POLICY IF EXISTS for new tables, got {len(drop_stmts)}."
        )
        for stmt in drop_stmts:
            assert "IF EXISTS" in stmt.upper(), (
                f"DROP POLICY missing IF EXISTS: {stmt.strip()[:80]!r}"
            )


# ── Test 8: RLS enabled for new tables ─────────────────────────────────────


class TestRLSEnabled:
    _TABLES = [
        "rounds_sessions",
        "rounds_patients",
        "notes",
        "education_cases",
        "education_progress",
    ]

    def test_rls_enable_statements_present(self):
        sql = _read_migration_sql()
        for table in self._TABLES:
            pattern = rf"ALTER\s+TABLE\s+{re.escape(table)}\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY"
            assert re.search(pattern, sql, re.IGNORECASE), (
                f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY not found."
            )

    def test_rounds_sessions_four_policies_defined(self):
        sql = _read_migration_sql()
        for op in ["select", "insert", "update", "delete"]:
            assert f"rounds_sessions_{op}_own" in sql.lower(), (
                f"rounds_sessions_{op}_own policy missing."
            )

    def test_rounds_patients_four_policies_defined(self):
        sql = _read_migration_sql()
        for op in ["select", "insert", "update", "delete"]:
            assert f"rounds_patients_{op}_own" in sql.lower(), (
                f"rounds_patients_{op}_own policy missing."
            )

    def test_notes_four_policies_defined(self):
        sql = _read_migration_sql()
        for op in ["select", "insert", "update", "delete"]:
            assert f"notes_{op}_own" in sql.lower(), (
                f"notes_{op}_own policy missing."
            )


# ── Test 9: constraint names unique ────────────────────────────────────────


class TestConstraintNames:
    def test_no_duplicate_constraint_names(self):
        sql = _non_comment_sql(_read_migration_sql())
        # Only count ADD CONSTRAINT occurrences — DROP CONSTRAINT reuses the name
        # intentionally (drop-then-recreate idempotency pattern).
        add_names = re.findall(
            r"ADD\s+CONSTRAINT\s+(\w+)",
            sql,
            re.IGNORECASE,
        )
        seen: dict[str, int] = {}
        for name in add_names:
            seen[name] = seen.get(name, 0) + 1
        duplicates = {k: v for k, v in seen.items() if v > 1}
        assert not duplicates, (
            f"Duplicate ADD CONSTRAINT names: {duplicates}. "
            "Each constraint must have a unique name (DROP+ADD is fine)."
        )

    def test_phi_constraints_present(self):
        sql = _read_migration_sql()
        assert "rounds_patients_alias_len" in sql
        assert "rounds_patients_diagnosis_len" in sql

    def test_status_check_constraint_present(self):
        sql = _read_migration_sql()
        assert "rounds_sessions_status_check" in sql, (
            "rounds_sessions_status_check constraint missing."
        )


# ── Test 10: SQLite adapter ─────────────────────────────────────────────────


class TestSqliteAdapter:
    def test_adapt_does_not_raise(self):
        from db.migrate import _adapt_for_sqlite
        sql = _read_migration_sql()
        try:
            adapted = _adapt_for_sqlite(sql)
        except Exception as exc:
            pytest.fail(f"_adapt_for_sqlite raised: {exc}")
        assert adapted

    def test_adapted_strips_rls(self):
        from db.migrate import _adapt_for_sqlite
        adapted = _adapt_for_sqlite(_read_migration_sql())
        assert "ENABLE ROW LEVEL SECURITY" not in adapted.upper()
        assert "CREATE POLICY" not in adapted.upper()


# ── Test 11: migration runner idempotency ───────────────────────────────────


class TestMigrationIdempotency:
    def test_002_applied_once_and_skipped(self, tmp_path, capsys):
        import db.migrate as mig
        import db.connection as conn_mod

        (tmp_path / "002_clinref_tables.sql").write_text(
            _read_migration_sql(), encoding="utf-8"
        )
        eng = _make_sqlite_engine()

        def _fake_get_engine():
            return eng

        with (
            patch.object(mig, "DB_MODE", "sqlite"),
            patch.object(conn_mod, "DB_MODE", "sqlite"),
            patch.object(conn_mod, "_engine", eng),
            patch.object(conn_mod, "get_engine", _fake_get_engine),
        ):
            mig.run_migrations(migrations_dir=tmp_path)
            out1 = capsys.readouterr().out
            mig.run_migrations(migrations_dir=tmp_path)
            out2 = capsys.readouterr().out

        assert "APPLY" in out1 and "002_clinref_tables.sql" in out1, (
            f"First run should apply 002. Got: {out1!r}"
        )
        assert "SKIP" in out2 and "002_clinref_tables.sql" in out2, (
            f"Second run should skip 002. Got: {out2!r}"
        )


# ── Test 12: PIPA compliance ────────────────────────────────────────────────


class TestPIPACompliance:
    def test_expires_at_backfill_present(self):
        sql = _read_migration_sql()
        assert "expires_at" in sql and "30 days" in sql.lower(), (
            "expires_at column and 30-day backfill must be present (PIPA §23)."
        )

    def test_is_fictional_true_constraint(self):
        sql = _read_migration_sql()
        assert "education_cases_is_fictional_true" in sql

    def test_phi_alias_comment_present(self):
        sql = _read_migration_sql()
        assert "PHI" in sql or "phi" in sql.lower(), (
            "PHI guard documentation must appear in migration."
        )


# ── Test 13: verification query updated ─────────────────────────────────────


class TestVerificationQuery:
    def test_rounds_sessions_in_verification_query(self):
        sql = _read_migration_sql()
        assert "'rounds_sessions'" in sql, (
            "Trailing verification SELECT must include 'rounds_sessions'."
        )

    def test_rounds_patients_in_verification_query(self):
        sql = _read_migration_sql()
        assert "'rounds_patients'" in sql, (
            "Trailing verification SELECT must include 'rounds_patients'."
        )


# ── Test 14: RLS ownership patterns ─────────────────────────────────────────


class TestRLSOwnershipPatterns:
    def test_rounds_sessions_policies_use_uid(self):
        sql = _read_migration_sql()
        section = re.search(
            r"(rounds_sessions_select_own.*?)(?=-- ═|$)",
            sql,
            re.DOTALL | re.IGNORECASE,
        )
        assert section, "rounds_sessions RLS policy block not found."
        assert "auth.uid()" in section.group(1), (
            "rounds_sessions RLS policies must use auth.uid()."
        )

    def test_rounds_patients_policies_join_sessions(self):
        sql = _read_migration_sql()
        section = re.search(
            r"(rounds_patients_select_own.*?)(?=-- ═|$)",
            sql,
            re.DOTALL | re.IGNORECASE,
        )
        assert section, "rounds_patients RLS policy block not found."
        block = section.group(1)
        assert "rounds_sessions" in block, (
            "rounds_patients RLS must join through rounds_sessions."
        )
        assert "auth.uid()" in block, (
            "rounds_patients RLS must reference auth.uid()."
        )
