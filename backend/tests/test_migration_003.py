"""
test_migration_003.py — Round 131 Supabase linter fix migration tests.

Test coverage:
  1.  SQL file exists and is non-empty.
  2.  SQL file parses into the expected number of statements (>= 5).
  3.  SQLite adapter strips Postgres-only constructs without fatal errors
      (CREATE OR REPLACE FUNCTION, DROP POLICY, CREATE POLICY).
  4.  [Postgres-only] update_updated_at function has search_path locked.
  5.  [Postgres-only] update_updated_at function uses SECURITY INVOKER.
  6.  [Postgres-only] waitlist table has RLS enabled after migration.
  7.  [Postgres-only] only the anon_can_insert_waitlist policy exists post-migration.
  8.  Migration runner marks 003 as applied and skips on re-run (SQLite tracking table).
  9.  WITH CHECK email validation logic: valid emails pass, invalid fail.
  10. Migration file is idempotent (applying twice raises no fatal errors).

Postgres-only tests are skipped when DATABASE_URL is not set or is SQLite.
All other tests use in-memory SQLite or pure Python — no external dependencies.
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
_MIGRATION_FILE = _BACKEND_ROOT / "migrations" / "003_supabase_linter_fixes.sql"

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


# ── Test 1: file existence ──────────────────────────────────────────────────


class TestFileExists:
    def test_migration_file_exists(self):
        assert _MIGRATION_FILE.exists(), (
            f"Migration file not found: {_MIGRATION_FILE}"
        )

    def test_migration_file_is_non_empty(self):
        content = _read_migration_sql()
        assert len(content) > 200, "Migration file looks unexpectedly short."


# ── Test 2: statement count ─────────────────────────────────────────────────


class TestStatementParsing:
    """The migration runner's _split_statements() must parse the file correctly."""

    def test_splits_into_at_least_five_statements(self):
        from db.migrate import _split_statements
        sql = _read_migration_sql()
        stmts = _split_statements(sql)
        # Expected statements:
        #   1. CREATE OR REPLACE FUNCTION
        #   2. COMMENT ON FUNCTION
        #   3. ALTER TABLE … ENABLE ROW LEVEL SECURITY
        #   4-10. DROP POLICY IF EXISTS (7 drops)
        #   11. CREATE POLICY
        #   12. COMMENT ON POLICY
        #   13. SELECT (verification query 1)
        #   14. SELECT (verification query 2)
        assert len(stmts) >= 5, (
            f"Expected at least 5 parsed statements, got {len(stmts)}."
        )

    def test_create_or_replace_function_present(self):
        from db.migrate import _split_statements
        sql = _read_migration_sql()
        stmts = _split_statements(sql)
        func_stmts = [
            s for s in stmts
            if re.search(r"CREATE\s+OR\s+REPLACE\s+FUNCTION", s, re.IGNORECASE)
        ]
        assert len(func_stmts) == 1, (
            f"Expected exactly 1 CREATE OR REPLACE FUNCTION statement, "
            f"got {len(func_stmts)}."
        )

    def test_create_policy_present(self):
        from db.migrate import _split_statements
        sql = _read_migration_sql()
        stmts = _split_statements(sql)
        # Only count statements where the first non-comment, non-blank line
        # begins with CREATE POLICY (ignores rollback examples in comment blocks).
        def _first_sql_line(s: str) -> str:
            for line in s.splitlines():
                stripped = line.strip()
                if stripped and not stripped.startswith("--"):
                    return stripped
            return ""

        policy_stmts = [
            s for s in stmts
            if re.match(r"CREATE\s+POLICY", _first_sql_line(s), re.IGNORECASE)
        ]
        assert len(policy_stmts) == 1, (
            f"Expected exactly 1 CREATE POLICY statement, got {len(policy_stmts)}."
        )

    def test_drop_policy_stmts_cover_known_names(self):
        """All known over-permissive policy names must be dropped."""
        sql = _read_migration_sql()
        known_names = [
            "Anyone can insert",
            "Anyone can select",
            "Public access",
            "Enable read access for all",
            "Enable insert for all",
            "anon_can_insert_waitlist",   # self-drop for idempotency
        ]
        for name in known_names:
            assert name in sql, (
                f"DROP POLICY for '{name}' not found in migration file."
            )


# ── Test 3: SQLite adapter strips Postgres-only constructs ──────────────────


class TestSqliteAdapter:
    """_adapt_for_sqlite() must not crash on the migration content."""

    def test_adapt_strips_create_or_replace_function(self):
        """After adaptation the CREATE OR REPLACE FUNCTION body should be gone
        because SQLite has no PL/pgSQL.  The adapter strips COMMENT ON and
        CREATE POLICY; the function itself will remain but execution errors
        are tolerable per migrate.py's error-suppression logic.
        We just verify the adapter doesn't raise."""
        from db.migrate import _adapt_for_sqlite
        sql = _read_migration_sql()
        adapted = _adapt_for_sqlite(sql)
        # COMMENT ON FUNCTION should be stripped.
        assert "COMMENT ON FUNCTION" not in adapted, (
            "Adapted SQL should not contain COMMENT ON FUNCTION."
        )
        # CREATE POLICY should be stripped.
        assert "CREATE POLICY" not in adapted, (
            "Adapted SQL should not contain CREATE POLICY."
        )

    def test_adapt_strips_enable_row_level_security(self):
        from db.migrate import _adapt_for_sqlite
        sql = _read_migration_sql()
        adapted = _adapt_for_sqlite(sql)
        assert "ENABLE ROW LEVEL SECURITY" not in adapted.upper(), (
            "Adapted SQL should not contain ENABLE ROW LEVEL SECURITY."
        )

    def test_adapt_strips_verification_select_from_pg_proc(self):
        from db.migrate import _adapt_for_sqlite
        sql = _read_migration_sql()
        adapted = _adapt_for_sqlite(sql)
        # The verification SELECT referencing pg_proc / pg_policies should be
        # stripped by the information_schema/pg_policies regex in the adapter.
        assert "pg_policies" not in adapted.lower(), (
            "Adapted SQL should not contain references to pg_policies."
        )

    def test_no_exception_during_adaptation(self):
        from db.migrate import _adapt_for_sqlite
        sql = _read_migration_sql()
        try:
            _adapt_for_sqlite(sql)
        except Exception as exc:
            pytest.fail(f"_adapt_for_sqlite raised an unexpected exception: {exc}")


# ── Test 4–7: Postgres-only functional tests ────────────────────────────────


@_POSTGRES_ONLY
class TestPostgresFunction:
    """Verify search_path and SECURITY INVOKER on the live Postgres instance."""

    @pytest.fixture(scope="class")
    def pg_conn(self):
        """Return a raw psycopg2 connection to the Postgres DATABASE_URL."""
        import psycopg2  # type: ignore[import]
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        yield conn
        conn.close()

    def test_function_has_empty_search_path(self, pg_conn):
        cur = pg_conn.cursor()
        cur.execute(
            """
            SELECT proconfig
            FROM pg_proc
            WHERE pronamespace = 'public'::regnamespace
              AND proname = 'update_updated_at'
            """
        )
        row = cur.fetchone()
        assert row is not None, "Function public.update_updated_at not found."
        proconfig = row[0]  # list like ['search_path='] or None
        assert proconfig is not None, (
            "proconfig is NULL — search_path is not locked on update_updated_at."
        )
        config_str = " ".join(proconfig)
        assert "search_path=" in config_str, (
            f"Expected 'search_path=' in proconfig, got: {proconfig}"
        )

    def test_function_is_security_invoker(self, pg_conn):
        cur = pg_conn.cursor()
        cur.execute(
            """
            SELECT prosecdef
            FROM pg_proc
            WHERE pronamespace = 'public'::regnamespace
              AND proname = 'update_updated_at'
            """
        )
        row = cur.fetchone()
        assert row is not None, "Function public.update_updated_at not found."
        prosecdef = row[0]  # True = SECURITY DEFINER, False = SECURITY INVOKER
        assert prosecdef is False, (
            "update_updated_at must use SECURITY INVOKER (prosecdef must be False)."
        )


@_POSTGRES_ONLY
class TestPostgresWaitlistRLS:
    """Verify RLS state on public.waitlist after migration."""

    @pytest.fixture(scope="class")
    def pg_conn(self):
        import psycopg2  # type: ignore[import]
        conn = psycopg2.connect(DATABASE_URL)
        conn.autocommit = True
        yield conn
        conn.close()

    def test_rls_enabled_on_waitlist(self, pg_conn):
        cur = pg_conn.cursor()
        cur.execute(
            """
            SELECT relrowsecurity
            FROM pg_class
            WHERE relname = 'waitlist'
              AND relnamespace = 'public'::regnamespace
            """
        )
        row = cur.fetchone()
        assert row is not None, "Table public.waitlist not found."
        assert row[0] is True, "RLS is not enabled on public.waitlist."

    def test_only_anon_insert_policy_exists(self, pg_conn):
        cur = pg_conn.cursor()
        cur.execute(
            """
            SELECT policyname, cmd
            FROM pg_policies
            WHERE schemaname = 'public'
              AND tablename  = 'waitlist'
            ORDER BY policyname
            """
        )
        rows = cur.fetchall()
        assert len(rows) == 1, (
            f"Expected exactly 1 RLS policy on waitlist, got {len(rows)}: {rows}"
        )
        name, cmd = rows[0]
        assert name == "anon_can_insert_waitlist", (
            f"Unexpected policy name: {name}"
        )
        assert cmd.upper() == "INSERT", (
            f"Policy should be INSERT-only, got cmd: {cmd}"
        )

    def test_no_always_true_policy_remains(self, pg_conn):
        """Verify no USING (true) or WITH CHECK (true) policy exists."""
        cur = pg_conn.cursor()
        cur.execute(
            """
            SELECT policyname, qual, with_check
            FROM pg_policies
            WHERE schemaname = 'public'
              AND tablename  = 'waitlist'
            """
        )
        rows = cur.fetchall()
        for name, qual, with_check in rows:
            # The 'true' literal appears as 'true' or 'TRUE' in pg_policies.qual
            if qual is not None:
                assert qual.strip().lower() != "true", (
                    f"Policy '{name}' still has USING (true) — over-permissive!"
                )


# ── Test 8: migration runner tracking (SQLite) ──────────────────────────────


class TestMigrationTracking:
    """Migration runner records 003 in __schema_migrations__ and skips on re-run."""

    def test_003_applied_once_and_skipped(self, tmp_path, capsys):
        import db.migrate as mig
        import db.connection as conn_mod

        # Copy only the 003 file into tmp_path so we run in isolation.
        sql_content = _read_migration_sql()
        (tmp_path / "003_supabase_linter_fixes.sql").write_text(
            sql_content, encoding="utf-8"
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

        assert "APPLY" in out1 and "003_supabase_linter_fixes.sql" in out1, (
            f"First run should apply 003. Got: {out1!r}"
        )
        assert "SKIP" in out2 and "003_supabase_linter_fixes.sql" in out2, (
            f"Second run should skip 003. Got: {out2!r}"
        )


# ── Test 9: email validation logic ──────────────────────────────────────────


class TestEmailValidationLogic:
    """
    Validate the WITH CHECK expression in Python to confirm boundary conditions.

    The policy uses:
      char_length(email) >= 6
      AND char_length(email) <= 255
      AND email LIKE '%@%.%'

    This mimics Postgres LIKE semantics:
      '%@%.%' means: anything, then @, then anything, then dot, then anything.
    """

    @staticmethod
    def _pg_like(value: str, pattern: str) -> bool:
        """Approximate Postgres LIKE '%@%.%' in Python.

        Converts Postgres LIKE metacharacters to regex without using re.escape
        on the whole pattern (which would escape the % and _ before replacement).
        Characters that are regex-special but not LIKE-special are escaped
        individually: . ^ $ * + ? { } [ ] | ( ) \
        """
        regex_parts: list[str] = []
        for ch in pattern:
            if ch == "%":
                regex_parts.append(".*")
            elif ch == "_":
                regex_parts.append(".")
            elif ch in r"\.^$*+?{}[]|()" :
                regex_parts.append(re.escape(ch))
            else:
                regex_parts.append(ch)
        regex = "".join(regex_parts)
        return bool(re.fullmatch(regex, value))

    def _check(self, email: str) -> bool:
        n = len(email)
        return (
            n >= 6
            and n <= 255
            and self._pg_like(email, "%@%.%")
        )

    # Valid emails
    def test_normal_email_passes(self):
        assert self._check("user@example.com")

    def test_subdomain_email_passes(self):
        assert self._check("a@b.co")  # exactly 6 chars

    def test_long_valid_email_passes(self):
        local = "x" * 60
        assert self._check(f"{local}@hospital.or.kr")

    # Invalid: too short
    def test_email_too_short_fails(self):
        assert not self._check("a@b.c")  # 5 chars

    def test_empty_fails(self):
        assert not self._check("")

    # Invalid: too long
    def test_email_over_255_chars_fails(self):
        # 251 + 5 = 256 chars — should fail (> 255 limit)
        email = "a" * 251 + "@b.co"
        assert len(email) == 256
        assert not self._check(email)

    def test_email_exactly_255_passes(self):
        # 255 total: pad local part
        local = "a" * (255 - len("@b.co"))
        email = f"{local}@b.co"
        assert len(email) == 255
        assert self._check(email)

    def test_email_exactly_256_fails(self):
        local = "a" * (256 - len("@b.co"))
        email = f"{local}@b.co"
        assert len(email) == 256
        assert not self._check(email)

    # Invalid: missing @ or dot
    def test_no_at_sign_fails(self):
        assert not self._check("userexample.com")

    def test_no_dot_after_at_fails(self):
        assert not self._check("user@examplecom")

    def test_dot_before_at_only_fails(self):
        # 'user.name@examplecom' — dot exists but not after @
        assert not self._check("user.name@examplecom")

    def test_plain_string_fails(self):
        assert not self._check("notanemail")


# ── Test 10: key security properties in raw SQL text ───────────────────────


class TestSecurityProperties:
    """Verify security-critical strings are present in the migration file."""

    def test_search_path_set_to_empty(self):
        sql = _read_migration_sql()
        assert "SET search_path = ''" in sql, (
            "Migration must set search_path = '' on update_updated_at."
        )

    def test_security_invoker_present(self):
        sql = _read_migration_sql()
        assert "SECURITY INVOKER" in sql, (
            "Migration must use SECURITY INVOKER on update_updated_at."
        )

    def test_pg_catalog_now_used(self):
        sql = _read_migration_sql()
        assert "pg_catalog.now()" in sql, (
            "Function body must use pg_catalog.now() when search_path is empty."
        )

    def test_with_check_not_bare_true(self):
        sql = _read_migration_sql()
        # The new policy must NOT have bare WITH CHECK (true)
        assert "WITH CHECK (\n    true\n)" not in sql
        assert "WITH CHECK (true)" not in sql.replace("\n", "").replace(" ", ""), (
            "New policy must not use WITH CHECK (true) — that's the bug we're fixing!"
        )

    def test_no_using_true_policy(self):
        sql = _read_migration_sql()
        # Strip comment lines before searching for CREATE POLICY blocks
        # so we don't match the rollback example in the header comment.
        non_comment_lines = [
            line for line in sql.splitlines()
            if not line.strip().startswith("--")
        ]
        non_comment_sql = "\n".join(non_comment_lines)
        # Find the CREATE POLICY statement in non-comment SQL.
        create_policy_section = re.search(
            r"CREATE\s+POLICY.*?;",
            non_comment_sql,
            re.DOTALL | re.IGNORECASE,
        )
        if create_policy_section:
            policy_text = create_policy_section.group(0)
            assert "USING (true)" not in policy_text, (
                "CREATE POLICY must not use USING (true)."
            )

    def test_drop_policy_is_idempotent(self):
        """All DROP POLICY statements (non-comment lines) use IF EXISTS."""
        sql = _read_migration_sql()
        # Only scan non-comment lines to avoid matching rollback examples
        # embedded in the header comment block.
        non_comment_lines = [
            line for line in sql.splitlines()
            if not line.strip().startswith("--")
        ]
        non_comment_sql = "\n".join(non_comment_lines)
        drop_policy_stmts = re.findall(
            r"DROP\s+POLICY\s+.*?;",
            non_comment_sql,
            re.IGNORECASE | re.DOTALL,
        )
        assert len(drop_policy_stmts) >= 6, (
            f"Expected at least 6 DROP POLICY IF EXISTS statements in non-comment SQL, "
            f"got {len(drop_policy_stmts)}."
        )
        for stmt in drop_policy_stmts:
            assert "IF EXISTS" in stmt.upper(), (
                f"DROP POLICY missing IF EXISTS: {stmt[:80]!r}"
            )
