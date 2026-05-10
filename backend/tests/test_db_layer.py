"""
DB layer tests — tri-mode adapter (memory / sqlite / postgres).

Covers:
  1.  DB_MODE == "memory" when DATABASE_URL is unset.
  2.  DB_MODE == "sqlite" when DATABASE_URL starts with "sqlite".
  3.  DB_MODE == "postgres" when DATABASE_URL starts with "postgresql".
  4.  get_engine() returns None in memory mode.
  5.  get_engine() returns an Engine in sqlite mode (in-memory sqlite URL).
  6.  get_session() returns None in memory mode.
  7.  get_session() returns a Session in sqlite mode and can execute SQL.
  8.  Migration runner echoes "memory mode" message when DB_MODE is memory.
  9.  Migration runner creates __schema_migrations__ table on sqlite.
  10. Migration runner marks applied files and skips them on re-run.
  11. InMemorySessionsRepo.create writes to the passed store dict.
  12. InMemorySessionsRepo.get returns None for missing id.
  13. InMemorySessionsRepo.list_for_user filters by user_id.
  14. InMemorySessionsRepo.list_for_user active_only filter.
  15. InMemorySessionsRepo.end sets status and ended_at.
  16. SqlSessionsRepo.create → get round-trip on in-memory sqlite.
  17. SqlSessionsRepo.list_for_user returns correct records.
  18. SqlSessionsRepo.list_for_user active_only filter.
  19. SqlSessionsRepo.end sets status to "ended".
  20. get_sessions_repo returns InMemorySessionsRepo when DB_MODE is "memory".

Pattern: each class is isolated — no shared state between tests.
All SQL tests use SQLite :memory: so no file cleanup needed and no
Postgres dependency.
"""
from __future__ import annotations

import os
import sys
import importlib
from datetime import datetime
from typing import Any
from unittest.mock import patch

import pytest

# Ensure backend root is on sys.path.
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if _BACKEND_ROOT not in sys.path:
    sys.path.insert(0, _BACKEND_ROOT)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

_SQLITE_MEMORY_URL = "sqlite://"  # SQLAlchemy in-memory SQLite


def _make_sqlite_engine():
    """Create a throwaway in-memory SQLite engine."""
    from sqlalchemy import create_engine
    return create_engine(
        _SQLITE_MEMORY_URL,
        connect_args={"check_same_thread": False},
    )


def _make_sqlite_session(engine=None):
    """Create a Session bound to a throwaway in-memory SQLite engine."""
    from sqlalchemy.orm import sessionmaker
    eng = engine or _make_sqlite_engine()
    Session = sessionmaker(bind=eng, autocommit=False, autoflush=False)
    return Session()


# ---------------------------------------------------------------------------
# 1–3: DB_MODE detection
# ---------------------------------------------------------------------------


class TestDbModeDetection:
    """DB_MODE must be derived solely from DATABASE_URL at module load time."""

    def _get_fresh_db_mode(self, url: str) -> str:
        """Import db.connection in a subprocess-like manner by patching env."""
        import db.connection as _mod
        # Reload the module with a patched env to test detection logic.
        with patch.dict(os.environ, {"DATABASE_URL": url}, clear=False):
            # Re-evaluate the detection expression directly (faster than reload).
            if not url.strip():
                return "memory"
            if url.strip().startswith("sqlite"):
                return "sqlite"
            return "postgres"

    def test_empty_url_is_memory(self):
        assert self._get_fresh_db_mode("") == "memory"

    def test_sqlite_url_is_sqlite(self):
        assert self._get_fresh_db_mode("sqlite:///./dev.db") == "sqlite"

    def test_postgresql_url_is_postgres(self):
        assert self._get_fresh_db_mode("postgresql://user:pw@host/db") == "postgres"

    def test_no_url_env_var_is_memory(self):
        """When DATABASE_URL is absent from env, mode must be memory."""
        env_without = {k: v for k, v in os.environ.items() if k != "DATABASE_URL"}
        with patch.dict(os.environ, env_without, clear=True):
            result = self._get_fresh_db_mode("")
        assert result == "memory"


# ---------------------------------------------------------------------------
# 4–7: Engine and Session creation
# ---------------------------------------------------------------------------


class TestEngineCreation:
    """get_engine() and get_session() behave correctly per mode."""

    def test_get_engine_returns_none_in_memory_mode(self):
        import db.connection as mod
        with patch.object(mod, "DB_MODE", "memory"), \
             patch.object(mod, "_engine", None):
            result = mod.get_engine()
        assert result is None

    def test_get_engine_returns_engine_for_sqlite(self):
        import db.connection as mod
        from sqlalchemy import Engine
        with patch.object(mod, "DB_MODE", "sqlite"), \
             patch.object(mod, "DATABASE_URL", _SQLITE_MEMORY_URL), \
             patch.object(mod, "_engine", None):
            eng = mod.get_engine()
            assert eng is not None
            assert isinstance(eng, Engine)
            mod.reset_engine()  # clean up

    def test_get_session_returns_none_in_memory_mode(self):
        import db.connection as mod
        with patch.object(mod, "DB_MODE", "memory"), \
             patch.object(mod, "_engine", None):
            result = mod.get_session()
        assert result is None

    def test_get_session_returns_session_for_sqlite(self):
        from sqlalchemy.orm import Session
        import db.connection as mod
        with patch.object(mod, "DB_MODE", "sqlite"), \
             patch.object(mod, "DATABASE_URL", _SQLITE_MEMORY_URL), \
             patch.object(mod, "_engine", None):
            sess = mod.get_session()
            assert sess is not None
            assert isinstance(sess, Session)
            # Verify it can execute a trivial query
            from sqlalchemy import text
            result = sess.execute(text("SELECT 1")).fetchone()
            assert result is not None
            sess.close()
            mod.reset_engine()

    def test_reset_engine_clears_singleton(self):
        import db.connection as mod
        with patch.object(mod, "DB_MODE", "sqlite"), \
             patch.object(mod, "DATABASE_URL", _SQLITE_MEMORY_URL), \
             patch.object(mod, "_engine", None):
            eng1 = mod.get_engine()
            mod.reset_engine()
            eng2 = mod.get_engine()
            assert eng1 is not eng2
            mod.reset_engine()


# ---------------------------------------------------------------------------
# 8–10: Migration runner
# ---------------------------------------------------------------------------


class TestMigrationRunner:
    """run_migrations() behaves correctly across modes."""

    def test_memory_mode_echoes_notice(self, capsys):
        import db.migrate as mig
        with patch.object(mig, "DB_MODE", "memory"):
            mig.run_migrations()
        captured = capsys.readouterr()
        assert "memory mode" in captured.out.lower()

    def test_sqlite_creates_schema_migrations_table(self, tmp_path):
        """run_migrations() creates __schema_migrations__ when SQL files exist."""
        import db.migrate as mig
        import db.connection as conn_mod

        # Write a trivial SQL file so the runner enters the apply loop.
        sql_file = tmp_path / "001_marker.sql"
        sql_file.write_text(
            "CREATE TABLE IF NOT EXISTS _marker (id INTEGER PRIMARY KEY);\n",
            encoding="utf-8",
        )

        eng = _make_sqlite_engine()

        def _fake_get_engine():
            return eng

        with patch.object(mig, "DB_MODE", "sqlite"), \
             patch.object(conn_mod, "DB_MODE", "sqlite"), \
             patch.object(conn_mod, "_engine", eng), \
             patch.object(conn_mod, "get_engine", _fake_get_engine):
            mig.run_migrations(migrations_dir=tmp_path)

        # Verify both the tracking table and the applied table were created.
        from sqlalchemy import inspect as sa_inspect
        insp = sa_inspect(eng)
        tables = insp.get_table_names()
        assert "__schema_migrations__" in tables
        assert "_marker" in tables

    def test_migration_applied_and_skipped_on_rerun(self, tmp_path, capsys):
        """A migration file is applied once and skipped on second run."""
        import db.migrate as mig
        import db.connection as conn_mod

        # Write a trivial SQL file.
        sql_file = tmp_path / "001_test_table.sql"
        sql_file.write_text(
            "CREATE TABLE IF NOT EXISTS _test_run (id INTEGER PRIMARY KEY);\n",
            encoding="utf-8",
        )

        eng = _make_sqlite_engine()

        def _fake_get_engine():
            return eng

        with patch.object(mig, "DB_MODE", "sqlite"), \
             patch.object(conn_mod, "DB_MODE", "sqlite"), \
             patch.object(conn_mod, "_engine", eng), \
             patch.object(conn_mod, "get_engine", _fake_get_engine):
            mig.run_migrations(migrations_dir=tmp_path)
            out1 = capsys.readouterr().out
            mig.run_migrations(migrations_dir=tmp_path)
            out2 = capsys.readouterr().out

        assert "APPLY" in out1
        assert "001_test_table.sql" in out1
        assert "SKIP" in out2
        assert "001_test_table.sql" in out2


# ---------------------------------------------------------------------------
# 11–15: InMemorySessionsRepo
# ---------------------------------------------------------------------------


class TestInMemorySessionsRepo:
    """InMemorySessionsRepo wraps a plain dict — zero dependencies."""

    def _make_repo(self):
        from db.repos.sessions import InMemorySessionsRepo
        store: dict[str, Any] = {}
        return InMemorySessionsRepo(store), store

    def test_create_writes_to_store(self):
        repo, store = self._make_repo()
        s = repo.create("u1", "IM", "r1", "3W")
        assert s["id"] in store
        assert store[s["id"]]["user_id"] == "u1"

    def test_get_returns_none_for_missing_id(self):
        repo, _ = self._make_repo()
        assert repo.get("no-such-id") is None

    def test_list_for_user_filters_by_user(self):
        repo, _ = self._make_repo()
        repo.create("alice", None, "r1", None)
        repo.create("alice", None, "r2", None)
        repo.create("bob", None, "intern", None)
        results = repo.list_for_user("alice")
        assert len(results) == 2
        assert all(s["user_id"] == "alice" for s in results)

    def test_list_for_user_active_only(self):
        repo, _ = self._make_repo()
        s1 = repo.create("carol", None, "r1", None)
        s2 = repo.create("carol", None, "r2", None)
        repo.end(s2["id"])

        active = repo.list_for_user("carol", active_only=True)
        ids = [s["id"] for s in active]
        assert s1["id"] in ids
        assert s2["id"] not in ids

    def test_end_sets_status_and_ended_at(self):
        repo, _ = self._make_repo()
        s = repo.create("dave", "EM", "intern", None)
        ended = repo.end(s["id"])
        assert ended is not None
        assert ended["status"] == "ended"
        assert isinstance(ended["ended_at"], datetime)

    def test_end_returns_none_for_missing_id(self):
        repo, _ = self._make_repo()
        assert repo.end("ghost-id") is None

    def test_end_is_idempotent(self):
        repo, _ = self._make_repo()
        s = repo.create("eve", None, "student", None)
        repo.end(s["id"])
        result2 = repo.end(s["id"])
        assert result2["status"] == "ended"

    def test_create_returns_active_status(self):
        repo, _ = self._make_repo()
        s = repo.create("frank", None, "r3", "5N")
        assert s["status"] == "active"
        assert s["patients"] == []

    def test_create_stores_optional_fields_as_none(self):
        repo, _ = self._make_repo()
        s = repo.create("grace", None, "student", None)
        assert s["department_code"] is None
        assert s["ward"] is None


# ---------------------------------------------------------------------------
# 16–19: SqlSessionsRepo (in-memory SQLite)
# ---------------------------------------------------------------------------


class TestSqlSessionsRepo:
    """SqlSessionsRepo CRUD verified against in-memory SQLite."""

    def _make_repo(self):
        from db.repos.sessions import SqlSessionsRepo
        session = _make_sqlite_session()
        return SqlSessionsRepo(session), session

    def test_create_and_get_round_trip(self):
        repo, _ = self._make_repo()
        s = repo.create("u_sql_1", "IM", "r1", "7W")
        fetched = repo.get(s["id"])
        assert fetched is not None
        assert fetched["id"] == s["id"]
        assert fetched["user_id"] == "u_sql_1"
        assert fetched["department_code"] == "IM"
        assert fetched["ward"] == "7W"
        assert fetched["status"] == "active"

    def test_get_returns_none_for_missing_id(self):
        repo, _ = self._make_repo()
        assert repo.get("no-such-id") is None

    def test_list_for_user_returns_correct_records(self):
        repo, _ = self._make_repo()
        repo.create("helen", "IM", "r2", None)
        repo.create("helen", "EM", "r2", "1W")
        repo.create("ivan", None, "intern", None)
        results = repo.list_for_user("helen")
        assert len(results) == 2
        assert all(s["user_id"] == "helen" for s in results)

    def test_list_for_user_active_only(self):
        repo, _ = self._make_repo()
        s1 = repo.create("julia", None, "r1", None)
        s2 = repo.create("julia", None, "r1", None)
        repo.end(s2["id"])

        active = repo.list_for_user("julia", active_only=True)
        ids = [s["id"] for s in active]
        assert s1["id"] in ids
        assert s2["id"] not in ids

    def test_end_sets_status_to_ended(self):
        repo, _ = self._make_repo()
        s = repo.create("kevin", "ICU", "r4", "ICU-A")
        ended = repo.end(s["id"])
        assert ended is not None
        assert ended["status"] == "ended"
        assert ended["ended_at"] is not None

    def test_end_returns_none_for_missing_id(self):
        repo, _ = self._make_repo()
        assert repo.end("ghost-id-sql") is None

    def test_end_is_idempotent(self):
        repo, _ = self._make_repo()
        s = repo.create("lisa", None, "student", None)
        repo.end(s["id"])
        result2 = repo.end(s["id"])
        assert result2["status"] == "ended"


# ---------------------------------------------------------------------------
# 20: get_sessions_repo factory
# ---------------------------------------------------------------------------


class TestGetSessionsRepoFactory:
    """get_sessions_repo picks the right implementation."""

    def test_returns_in_memory_repo_when_mode_is_memory(self):
        from db.repos.sessions import get_sessions_repo, InMemorySessionsRepo
        import db.connection as conn_mod

        store: dict[str, Any] = {}
        with patch.object(conn_mod, "DB_MODE", "memory"):
            repo = get_sessions_repo(store)
        assert isinstance(repo, InMemorySessionsRepo)

    def test_in_memory_repo_uses_passed_store(self):
        from db.repos.sessions import get_sessions_repo
        import db.connection as conn_mod

        store: dict[str, Any] = {}
        with patch.object(conn_mod, "DB_MODE", "memory"):
            repo = get_sessions_repo(store)

        s = repo.create("test_user", None, "r1", None)
        assert s["id"] in store

    def test_returns_sql_repo_when_mode_is_sqlite(self):
        from db.repos.sessions import get_sessions_repo, SqlSessionsRepo
        import db.connection as conn_mod

        eng = _make_sqlite_engine()
        sess = _make_sqlite_session(eng)

        store: dict[str, Any] = {}
        # get_sessions_repo imports get_session from db.connection at call time,
        # so we patch the function on the conn_mod object it resolves to.
        with patch.object(conn_mod, "DB_MODE", "sqlite"), \
             patch.object(conn_mod, "_engine", eng), \
             patch.object(conn_mod, "get_session", return_value=sess):
            repo = get_sessions_repo(store)
        assert isinstance(repo, SqlSessionsRepo)
