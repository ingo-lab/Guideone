"""
DB connection layer — selects backend based on DATABASE_URL env var.

Modes:
  - DATABASE_URL unset / empty → "memory"   (Phase 0 default)
  - DATABASE_URL=sqlite:///…   → "sqlite"   (local dev)
  - DATABASE_URL=postgresql://… → "postgres" (Phase 1 / Supabase)

Phase 0 callers use _sessions_store dicts directly.  Phase 1 callers swap
to repo.sessions.* — same interface, different backend.

Usage:
    from db.connection import DB_MODE, get_engine, get_session

    eng = get_engine()   # None when DB_MODE == "memory"
    db  = get_session()  # None when DB_MODE == "memory"

SQLite connect_args:
  check_same_thread=False is required for SQLite when the same connection may
  be used from multiple threads (FastAPI with Starlette's threadpool).

Postgres connect_args:
  None needed — psycopg3 handles connection pooling natively.
"""
from __future__ import annotations

import os
from pathlib import Path

# Load .env if python-dotenv is installed and a .env file exists.
# This is purely a developer convenience; CI/CD should set vars natively.
try:
    from dotenv import load_dotenv  # type: ignore[import]

    _env_path = Path(__file__).resolve().parent.parent / ".env"
    if _env_path.exists():
        load_dotenv(dotenv_path=str(_env_path), override=False)
except ImportError:
    pass

from sqlalchemy import create_engine, Engine, text
from sqlalchemy.orm import sessionmaker, Session

# ---------------------------------------------------------------------------
# Mode detection
# ---------------------------------------------------------------------------

DATABASE_URL: str = os.environ.get("DATABASE_URL", "").strip()

if not DATABASE_URL:
    DB_MODE = "memory"
elif DATABASE_URL.startswith("sqlite"):
    DB_MODE = "sqlite"
else:
    DB_MODE = "postgres"

# ---------------------------------------------------------------------------
# Engine singleton
# ---------------------------------------------------------------------------

_engine: Engine | None = None


def get_engine() -> Engine | None:
    """Return the SQLAlchemy engine, or None in memory mode.

    The engine is created lazily on first call and cached as a module-level
    singleton.  Subsequent calls return the same instance.

    connect_args:
      - SQLite: check_same_thread=False (required for FastAPI's threadpool).
      - Postgres: empty dict (psycopg3 handles multi-threading natively).
    """
    global _engine

    if DB_MODE == "memory":
        return None

    if _engine is None:
        if DB_MODE == "sqlite":
            _engine = create_engine(
                DATABASE_URL,
                connect_args={"check_same_thread": False},
                pool_pre_ping=True,
            )
        else:
            # Postgres / Supabase via psycopg3.
            # SQLAlchemy 2.x defaults to psycopg2 for plain `postgresql://`. Rewrite
            # to `postgresql+psycopg://` so the installed psycopg3 driver is used.
            # R186: discovered during first real Supabase wiring — fresh installs
            # don't have psycopg2, only psycopg[binary]==3.x per requirements.txt.
            postgres_url = DATABASE_URL
            if postgres_url.startswith("postgresql://"):
                postgres_url = "postgresql+psycopg://" + postgres_url[len("postgresql://"):]
            elif postgres_url.startswith("postgres://"):
                # Heroku-style alias — also normalize.
                postgres_url = "postgresql+psycopg://" + postgres_url[len("postgres://"):]
            _engine = create_engine(
                postgres_url,
                pool_pre_ping=True,
            )

    return _engine


def get_session() -> Session | None:
    """Return a new SQLAlchemy Session, or None in memory mode.

    Callers are responsible for closing the session.  Prefer using it as a
    context manager or calling db.close() in a finally block.

    Example:
        db = get_session()
        if db is not None:
            try:
                db.execute(text("SELECT 1"))
            finally:
                db.close()
    """
    eng = get_engine()
    if eng is None:
        return None

    SessionLocal = sessionmaker(
        bind=eng,
        autocommit=False,
        autoflush=False,
    )
    return SessionLocal()


def reset_engine() -> None:
    """Dispose and reset the cached engine.

    Used in tests to swap DATABASE_URL mid-session without leaking connections.
    Do NOT call in production code.
    """
    global _engine
    if _engine is not None:
        _engine.dispose()
        _engine = None
