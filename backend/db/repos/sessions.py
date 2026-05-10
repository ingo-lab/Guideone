"""
Sessions repository — tri-mode implementation.

Provides a stable interface (SessionsRepoProtocol) so router code is
agnostic to which storage backend is active.

Implementations:
  InMemorySessionsRepo  — wraps the Phase 0 _sessions_store dict.
                          Zero dependencies; default when DATABASE_URL is unset.
  SqlSessionsRepo       — uses raw SQL via a SQLAlchemy Session.
                          Works with SQLite (dev) and Postgres (Phase 1).

Callers (routers) should use get_sessions_repo() which picks the right one:

    from db.repos.sessions import get_sessions_repo
    repo = get_sessions_repo(_sessions_store)
    session = repo.create(user_id="u1", department_code="IM",
                          role_mode="r1", ward="3W")

Schema (sessions table — created by migration when DB is active):
    id              TEXT PRIMARY KEY
    user_id         TEXT NOT NULL
    department_code TEXT
    role_mode       TEXT NOT NULL
    ward            TEXT
    status          TEXT NOT NULL DEFAULT 'active'
    started_at      TEXT NOT NULL   -- ISO-8601 UTC
    ended_at        TEXT            -- NULL until session ends
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any, Protocol, runtime_checkable


# ---------------------------------------------------------------------------
# Protocol — the interface every implementation must satisfy
# ---------------------------------------------------------------------------

@runtime_checkable
class SessionsRepoProtocol(Protocol):
    """Stable interface for session storage regardless of backend."""

    def create(
        self,
        user_id: str,
        department_code: str | None,
        role_mode: str,
        ward: str | None,
    ) -> dict[str, Any]:
        """Insert a new active session and return it as a dict."""
        ...

    def get(self, session_id: str) -> dict[str, Any] | None:
        """Return the session dict, or None if not found."""
        ...

    def list_for_user(
        self,
        user_id: str,
        active_only: bool = False,
    ) -> list[dict[str, Any]]:
        """Return all sessions for user_id, optionally filtered to active."""
        ...

    def end(self, session_id: str) -> dict[str, Any] | None:
        """Mark session as ended and set ended_at.  Returns updated dict or None."""
        ...


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------

def _now_utc() -> datetime:
    return datetime.now(tz=timezone.utc)


# ---------------------------------------------------------------------------
# In-memory implementation (Phase 0)
# ---------------------------------------------------------------------------

class InMemorySessionsRepo:
    """Wraps the existing _sessions_store dict from routers/rounds.py.

    The store is passed in by reference so both the router's direct dict
    access and repo calls share the same underlying data during Phase 0.
    This means zero behaviour change for existing tests.
    """

    def __init__(self, store: dict[str, dict[str, Any]]) -> None:
        self._store = store

    def create(
        self,
        user_id: str,
        department_code: str | None,
        role_mode: str,
        ward: str | None,
    ) -> dict[str, Any]:
        session_id = str(uuid.uuid4())
        now = _now_utc()
        session: dict[str, Any] = {
            "id": session_id,
            "user_id": user_id,
            "department_code": department_code,
            "role_mode": role_mode,
            "ward": ward,
            "status": "active",
            "started_at": now,
            "ended_at": None,
            "patients": [],
        }
        self._store[session_id] = session
        return session

    def get(self, session_id: str) -> dict[str, Any] | None:
        return self._store.get(session_id)

    def list_for_user(
        self,
        user_id: str,
        active_only: bool = False,
    ) -> list[dict[str, Any]]:
        sessions = [s for s in self._store.values() if s["user_id"] == user_id]
        if active_only:
            sessions = [s for s in sessions if s["status"] == "active"]
        return sessions

    def end(self, session_id: str) -> dict[str, Any] | None:
        session = self._store.get(session_id)
        if session is None:
            return None
        if session["status"] != "ended":
            session["status"] = "ended"
            session["ended_at"] = _now_utc()
        return session


# ---------------------------------------------------------------------------
# SQL implementation (SQLite dev / Postgres Phase 1)
# ---------------------------------------------------------------------------

_CREATE_SESSIONS_TABLE = """
CREATE TABLE IF NOT EXISTS sessions (
    id              TEXT PRIMARY KEY,
    user_id         TEXT NOT NULL,
    department_code TEXT,
    role_mode       TEXT NOT NULL,
    ward            TEXT,
    status          TEXT NOT NULL DEFAULT 'active',
    started_at      TEXT NOT NULL,
    ended_at        TEXT
)
"""

_CREATE_SESSIONS_INDEX_USER = """
CREATE INDEX IF NOT EXISTS ix_sessions_user_id ON sessions (user_id)
"""

_CREATE_SESSIONS_INDEX_STATUS = """
CREATE INDEX IF NOT EXISTS ix_sessions_status ON sessions (status)
"""


class SqlSessionsRepo:
    """Uses a SQLAlchemy Session to persist sessions in SQLite or Postgres.

    Raw SQL is used intentionally — no ORM models needed yet.  The table
    is created on first instantiation via _ensure_table() so dev/test
    environments work without running the full migration.

    patients are NOT stored here — they live in the in-memory list on the
    session dict in Phase 0.  Phase 1 will add a patients table and
    this repo will grow a patients sub-repo or the sessions table will
    carry a JSONB column for them.
    """

    def __init__(self, db_session) -> None:
        """
        Args:
            db_session: SQLAlchemy Session object (from get_session()).
        """
        self._db = db_session
        self._ensure_table()

    def _ensure_table(self) -> None:
        """Create sessions table + indexes if they don't exist yet."""
        from sqlalchemy import text
        self._db.execute(text(_CREATE_SESSIONS_TABLE))
        self._db.execute(text(_CREATE_SESSIONS_INDEX_USER))
        self._db.execute(text(_CREATE_SESSIONS_INDEX_STATUS))
        self._db.commit()

    def _row_to_dict(self, row) -> dict[str, Any]:
        """Convert a SQLAlchemy Row to the standard session dict shape."""
        started_at = row.started_at
        ended_at = row.ended_at

        # Parse ISO strings back to datetime objects if stored as text (SQLite)
        if isinstance(started_at, str):
            started_at = datetime.fromisoformat(started_at)
        if isinstance(ended_at, str):
            ended_at = datetime.fromisoformat(ended_at)

        return {
            "id": row.id,
            "user_id": row.user_id,
            "department_code": row.department_code,
            "role_mode": row.role_mode,
            "ward": row.ward,
            "status": row.status,
            "started_at": started_at,
            "ended_at": ended_at,
            "patients": [],  # Phase 0: no persistent patient storage yet
        }

    def create(
        self,
        user_id: str,
        department_code: str | None,
        role_mode: str,
        ward: str | None,
    ) -> dict[str, Any]:
        from sqlalchemy import text
        session_id = str(uuid.uuid4())
        now = _now_utc()
        now_str = now.isoformat()

        self._db.execute(
            text(
                "INSERT INTO sessions (id, user_id, department_code, role_mode, "
                "ward, status, started_at, ended_at) "
                "VALUES (:id, :user_id, :dept, :role, :ward, 'active', :started, NULL)"
            ),
            {
                "id": session_id,
                "user_id": user_id,
                "dept": department_code,
                "role": role_mode,
                "ward": ward,
                "started": now_str,
            },
        )
        self._db.commit()

        return {
            "id": session_id,
            "user_id": user_id,
            "department_code": department_code,
            "role_mode": role_mode,
            "ward": ward,
            "status": "active",
            "started_at": now,
            "ended_at": None,
            "patients": [],
        }

    def get(self, session_id: str) -> dict[str, Any] | None:
        from sqlalchemy import text
        row = self._db.execute(
            text("SELECT * FROM sessions WHERE id = :id"),
            {"id": session_id},
        ).fetchone()
        if row is None:
            return None
        return self._row_to_dict(row)

    def list_for_user(
        self,
        user_id: str,
        active_only: bool = False,
    ) -> list[dict[str, Any]]:
        from sqlalchemy import text
        if active_only:
            rows = self._db.execute(
                text(
                    "SELECT * FROM sessions WHERE user_id = :uid AND status = 'active' "
                    "ORDER BY started_at DESC"
                ),
                {"uid": user_id},
            ).fetchall()
        else:
            rows = self._db.execute(
                text(
                    "SELECT * FROM sessions WHERE user_id = :uid "
                    "ORDER BY started_at DESC"
                ),
                {"uid": user_id},
            ).fetchall()
        return [self._row_to_dict(r) for r in rows]

    def end(self, session_id: str) -> dict[str, Any] | None:
        from sqlalchemy import text
        existing = self.get(session_id)
        if existing is None:
            return None
        if existing["status"] == "ended":
            return existing

        now_str = _now_utc().isoformat()
        self._db.execute(
            text(
                "UPDATE sessions SET status = 'ended', ended_at = :ended "
                "WHERE id = :id"
            ),
            {"ended": now_str, "id": session_id},
        )
        self._db.commit()
        return self.get(session_id)


# ---------------------------------------------------------------------------
# Factory — used by routers
# ---------------------------------------------------------------------------

def get_sessions_repo(
    memory_store: dict[str, dict[str, Any]],
) -> SessionsRepoProtocol:
    """Return the appropriate SessionsRepo based on DB_MODE.

    Args:
        memory_store: the _sessions_store dict from the router module.
                      Ignored when DB_MODE is not "memory".

    Returns:
        InMemorySessionsRepo in memory mode,
        SqlSessionsRepo with a live SQLAlchemy session otherwise.
    """
    from db.connection import DB_MODE, get_session

    if DB_MODE == "memory":
        return InMemorySessionsRepo(memory_store)

    db = get_session()
    if db is None:
        # Defensive: fall back to memory if session creation fails
        return InMemorySessionsRepo(memory_store)

    return SqlSessionsRepo(db)
