"""
GuideOne — DB package.

Exports the tri-mode connection layer so routers can import from a single place:

    from db import DB_MODE, get_engine, get_session

Modes (set by DATABASE_URL env var):
  - unset / empty  → "memory"   (Phase 0 default — no DB needed)
  - sqlite:///...  → "sqlite"   (local dev)
  - postgresql://… → "postgres" (Phase 1 / Supabase)
"""

from db.connection import DB_MODE, get_engine, get_session

__all__ = ["DB_MODE", "get_engine", "get_session"]
