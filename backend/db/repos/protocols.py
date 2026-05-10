"""
Protocols repository — tri-mode implementation.

Provides a stable interface (ProtocolsRepoProtocol) so router code is
agnostic to which storage backend is active.

Implementations:
  InMemoryProtocolsRepo  — default when DATABASE_URL is unset (Phase 0).
                           Zero dependencies; all state is in module-level dicts.
  SqlProtocolsRepo       — raw SQL via SQLAlchemy Session.
                           Works with SQLite (dev) and Postgres + RLS (Phase 1).

Callers use get_protocols_repo() which picks the right implementation:

    from db.repos.protocols import get_protocols_repo
    repo = get_protocols_repo(_protocols_store, _revisions_store, _memberships_store)

Phase 1 note:
  In Postgres mode the Supabase RLS policies (004_hospital_protocols.sql)
  enforce hospital scoping automatically at the DB layer — the service
  layer does NOT need a separate ownership check because the DB rejects
  any row that auth.uid() is not authorised to see or mutate.
"""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any, Protocol, runtime_checkable


# ---------------------------------------------------------------------------
# Protocol (interface)
# ---------------------------------------------------------------------------


@runtime_checkable
class ProtocolsRepoProtocol(Protocol):
    """Stable interface for hospital protocol storage regardless of backend."""

    def create(
        self,
        hospital_code: str,
        hospital_mode: str,
        title: str,
        body_md: str,
        visibility: str,
        uploaded_by_user_id: str,
        department_code: str | None,
    ) -> dict[str, Any]:
        """Insert a new protocol (version 1) and return it as a dict."""
        ...

    def get(self, protocol_id: str) -> dict[str, Any] | None:
        """Return the protocol dict (latest version), or None if not found."""
        ...

    def list_protocols(
        self,
        hospital_code: str,
        department_code: str | None = None,
        visibility: str | None = None,
    ) -> list[dict[str, Any]]:
        """Return protocols matching the filters."""
        ...

    def update(
        self,
        protocol_id: str,
        body_md: str,
        changed_by_user_id: str,
        change_note: str | None,
        new_visibility: str | None,
        new_title: str | None,
    ) -> dict[str, Any] | None:
        """Update body + bump version, write a revision record. Returns updated dict or None."""
        ...

    def soft_delete(
        self,
        protocol_id: str,
        changed_by_user_id: str,
        note: str | None,
    ) -> dict[str, Any] | None:
        """Set visibility='draft'. Returns updated dict or None if not found."""
        ...

    def get_revisions(self, protocol_id: str) -> list[dict[str, Any]]:
        """Return revision history for protocol_id, newest first."""
        ...

    def get_memberships(self, user_id: str) -> list[dict[str, Any]]:
        """Return all hospital memberships for a user."""
        ...

    def add_membership(
        self,
        user_id: str,
        hospital_code: str,
        department_code: str | None,
        verified_method: str | None,
    ) -> dict[str, Any]:
        """Insert or return existing membership record."""
        ...


# ---------------------------------------------------------------------------
# Helper
# ---------------------------------------------------------------------------


def _now_utc() -> datetime:
    return datetime.now(tz=timezone.utc)


# ---------------------------------------------------------------------------
# In-memory implementation (Phase 0)
# ---------------------------------------------------------------------------


class InMemoryProtocolsRepo:
    """Pure in-memory implementation — no dependencies.

    The three stores are passed in by reference so the router module's
    module-level dicts and the repo share the same underlying state.
    This means zero behaviour change when existing tests access the
    stores directly.
    """

    def __init__(
        self,
        protocols_store: dict[str, dict[str, Any]],
        revisions_store: dict[str, list[dict[str, Any]]],
        memberships_store: dict[str, dict[str, Any]],
    ) -> None:
        self._p = protocols_store
        self._r = revisions_store
        self._m = memberships_store

    def create(
        self,
        hospital_code: str,
        hospital_mode: str,
        title: str,
        body_md: str,
        visibility: str,
        uploaded_by_user_id: str,
        department_code: str | None,
    ) -> dict[str, Any]:
        pid = str(uuid.uuid4())
        now = _now_utc()
        protocol: dict[str, Any] = {
            "id": pid,
            "hospital_code": hospital_code,
            "hospital_mode": hospital_mode,
            "department_code": department_code,
            "title": title,
            "body_md": body_md,
            "visibility": visibility,
            "uploaded_by_user_id": uploaded_by_user_id,
            "current_version": 1,
            "created_at": now,
            "updated_at": now,
        }
        self._p[pid] = protocol
        # First revision
        self._r[pid] = [
            {
                "id": str(uuid.uuid4()),
                "protocol_id": pid,
                "version": 1,
                "body_md": body_md,
                "changed_by_user_id": uploaded_by_user_id,
                "change_note": "initial version",
                "created_at": now,
            }
        ]
        return protocol

    def get(self, protocol_id: str) -> dict[str, Any] | None:
        return self._p.get(protocol_id)

    def list_protocols(
        self,
        hospital_code: str,
        department_code: str | None = None,
        visibility: str | None = None,
    ) -> list[dict[str, Any]]:
        results = [
            p for p in self._p.values()
            if p["hospital_code"] == hospital_code
        ]
        if department_code is not None:
            results = [p for p in results if p["department_code"] == department_code]
        if visibility is not None:
            results = [p for p in results if p["visibility"] == visibility]
        results.sort(key=lambda p: p["created_at"], reverse=True)
        return results

    def update(
        self,
        protocol_id: str,
        body_md: str,
        changed_by_user_id: str,
        change_note: str | None,
        new_visibility: str | None,
        new_title: str | None,
    ) -> dict[str, Any] | None:
        protocol = self._p.get(protocol_id)
        if protocol is None:
            return None
        now = _now_utc()
        new_version = protocol["current_version"] + 1
        protocol["body_md"] = body_md
        protocol["current_version"] = new_version
        protocol["updated_at"] = now
        if new_visibility is not None:
            protocol["visibility"] = new_visibility
        if new_title is not None:
            protocol["title"] = new_title

        revisions = self._r.setdefault(protocol_id, [])
        revisions.insert(
            0,
            {
                "id": str(uuid.uuid4()),
                "protocol_id": protocol_id,
                "version": new_version,
                "body_md": body_md,
                "changed_by_user_id": changed_by_user_id,
                "change_note": change_note,
                "created_at": now,
            },
        )
        return protocol

    def soft_delete(
        self,
        protocol_id: str,
        changed_by_user_id: str,
        note: str | None,
    ) -> dict[str, Any] | None:
        protocol = self._p.get(protocol_id)
        if protocol is None:
            return None
        now = _now_utc()
        new_version = protocol["current_version"] + 1
        protocol["visibility"] = "draft"
        protocol["current_version"] = new_version
        protocol["updated_at"] = now

        revisions = self._r.setdefault(protocol_id, [])
        revisions.insert(
            0,
            {
                "id": str(uuid.uuid4()),
                "protocol_id": protocol_id,
                "version": new_version,
                "body_md": protocol["body_md"],
                "changed_by_user_id": changed_by_user_id,
                "change_note": note or "soft deleted",
                "created_at": now,
            },
        )
        return protocol

    def get_revisions(self, protocol_id: str) -> list[dict[str, Any]]:
        return list(self._r.get(protocol_id, []))

    def get_memberships(self, user_id: str) -> list[dict[str, Any]]:
        return [m for m in self._m.values() if m["user_id"] == user_id]

    def add_membership(
        self,
        user_id: str,
        hospital_code: str,
        department_code: str | None,
        verified_method: str | None,
    ) -> dict[str, Any]:
        key = f"{user_id}::{hospital_code}"
        if key in self._m:
            return self._m[key]
        now = _now_utc()
        record: dict[str, Any] = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "hospital_code": hospital_code,
            "department_code": department_code,
            "verified_at": now,
            "verified_method": verified_method,
            "created_at": now,
        }
        self._m[key] = record
        return record


# ---------------------------------------------------------------------------
# SQL implementation (SQLite dev / Postgres Phase 1)
# ---------------------------------------------------------------------------

_CREATE_PROTOCOLS_TABLE = """
CREATE TABLE IF NOT EXISTS hospital_protocols (
    id                   TEXT PRIMARY KEY,
    hospital_code        TEXT NOT NULL,
    hospital_mode        TEXT NOT NULL,
    department_code      TEXT,
    title                TEXT NOT NULL,
    body_md              TEXT NOT NULL,
    visibility           TEXT NOT NULL DEFAULT 'hospital',
    uploaded_by_user_id  TEXT NOT NULL,
    current_version      INTEGER NOT NULL DEFAULT 1,
    created_at           TEXT NOT NULL,
    updated_at           TEXT NOT NULL
)
"""

_CREATE_REVISIONS_TABLE = """
CREATE TABLE IF NOT EXISTS hospital_protocol_revisions (
    id                   TEXT PRIMARY KEY,
    protocol_id          TEXT NOT NULL,
    version              INTEGER NOT NULL,
    body_md              TEXT NOT NULL,
    changed_by_user_id   TEXT NOT NULL,
    change_note          TEXT,
    created_at           TEXT NOT NULL,
    UNIQUE (protocol_id, version)
)
"""

_CREATE_MEMBERSHIPS_TABLE = """
CREATE TABLE IF NOT EXISTS hospital_memberships (
    id               TEXT PRIMARY KEY,
    user_id          TEXT NOT NULL,
    hospital_code    TEXT NOT NULL,
    department_code  TEXT,
    verified_at      TEXT,
    verified_method  TEXT,
    created_at       TEXT NOT NULL,
    UNIQUE (user_id, hospital_code)
)
"""

_INDEXES = [
    "CREATE INDEX IF NOT EXISTS ix_hp_lookup ON hospital_protocols (hospital_code, department_code, visibility)",
    "CREATE INDEX IF NOT EXISTS ix_hp_author ON hospital_protocols (uploaded_by_user_id)",
    "CREATE INDEX IF NOT EXISTS ix_hpr_lookup ON hospital_protocol_revisions (protocol_id, version DESC)",
    "CREATE INDEX IF NOT EXISTS ix_hm_user ON hospital_memberships (user_id)",
    "CREATE INDEX IF NOT EXISTS ix_hm_hospital ON hospital_memberships (hospital_code, verified_at)",
]


class SqlProtocolsRepo:
    """Raw SQL implementation — SQLite (dev) or Postgres (Phase 1).

    In Phase 1 (Postgres + Supabase RLS):
      - The RLS policies from 004_hospital_protocols.sql enforce hospital
        scoping at the DB layer. No service-layer ownership check is needed
        for SELECT because the DB silently filters non-member rows.
      - INSERT and UPDATE ownership is enforced by both RLS (uploaded_by_user_id
        = auth.uid()) and the service layer.
    """

    def __init__(self, db_session: Any) -> None:
        self._db = db_session
        self._ensure_tables()

    def _ensure_tables(self) -> None:
        from sqlalchemy import text
        for stmt in [_CREATE_PROTOCOLS_TABLE, _CREATE_REVISIONS_TABLE, _CREATE_MEMBERSHIPS_TABLE] + _INDEXES:
            self._db.execute(text(stmt))
        self._db.commit()

    def _row_to_protocol(self, row: Any) -> dict[str, Any]:
        created = row.created_at
        updated = row.updated_at
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        if isinstance(updated, str):
            updated = datetime.fromisoformat(updated)
        return {
            "id": row.id,
            "hospital_code": row.hospital_code,
            "hospital_mode": row.hospital_mode,
            "department_code": row.department_code,
            "title": row.title,
            "body_md": row.body_md,
            "visibility": row.visibility,
            "uploaded_by_user_id": row.uploaded_by_user_id,
            "current_version": row.current_version,
            "created_at": created,
            "updated_at": updated,
        }

    def _row_to_revision(self, row: Any) -> dict[str, Any]:
        created = row.created_at
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        return {
            "id": row.id,
            "protocol_id": row.protocol_id,
            "version": row.version,
            "body_md": row.body_md,
            "changed_by_user_id": row.changed_by_user_id,
            "change_note": row.change_note,
            "created_at": created,
        }

    def _row_to_membership(self, row: Any) -> dict[str, Any]:
        created = row.created_at
        verified = row.verified_at
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        if isinstance(verified, str):
            verified = datetime.fromisoformat(verified)
        return {
            "id": row.id,
            "user_id": row.user_id,
            "hospital_code": row.hospital_code,
            "department_code": row.department_code,
            "verified_at": verified,
            "verified_method": row.verified_method,
            "created_at": created,
        }

    def create(
        self,
        hospital_code: str,
        hospital_mode: str,
        title: str,
        body_md: str,
        visibility: str,
        uploaded_by_user_id: str,
        department_code: str | None,
    ) -> dict[str, Any]:
        from sqlalchemy import text
        pid = str(uuid.uuid4())
        now = _now_utc()
        now_str = now.isoformat()
        self._db.execute(
            text(
                "INSERT INTO hospital_protocols "
                "(id, hospital_code, hospital_mode, department_code, title, body_md, "
                " visibility, uploaded_by_user_id, current_version, created_at, updated_at) "
                "VALUES (:id, :hc, :hm, :dc, :title, :body, :vis, :uid, 1, :now, :now)"
            ),
            {
                "id": pid, "hc": hospital_code, "hm": hospital_mode,
                "dc": department_code, "title": title, "body": body_md,
                "vis": visibility, "uid": uploaded_by_user_id, "now": now_str,
            },
        )
        rev_id = str(uuid.uuid4())
        self._db.execute(
            text(
                "INSERT INTO hospital_protocol_revisions "
                "(id, protocol_id, version, body_md, changed_by_user_id, change_note, created_at) "
                "VALUES (:id, :pid, 1, :body, :uid, 'initial version', :now)"
            ),
            {"id": rev_id, "pid": pid, "body": body_md, "uid": uploaded_by_user_id, "now": now_str},
        )
        self._db.commit()
        return {
            "id": pid,
            "hospital_code": hospital_code,
            "hospital_mode": hospital_mode,
            "department_code": department_code,
            "title": title,
            "body_md": body_md,
            "visibility": visibility,
            "uploaded_by_user_id": uploaded_by_user_id,
            "current_version": 1,
            "created_at": now,
            "updated_at": now,
        }

    def get(self, protocol_id: str) -> dict[str, Any] | None:
        from sqlalchemy import text
        row = self._db.execute(
            text("SELECT * FROM hospital_protocols WHERE id = :id"),
            {"id": protocol_id},
        ).fetchone()
        return self._row_to_protocol(row) if row else None

    def list_protocols(
        self,
        hospital_code: str,
        department_code: str | None = None,
        visibility: str | None = None,
    ) -> list[dict[str, Any]]:
        from sqlalchemy import text
        conditions = ["hospital_code = :hc"]
        params: dict[str, Any] = {"hc": hospital_code}
        if department_code is not None:
            conditions.append("department_code = :dc")
            params["dc"] = department_code
        if visibility is not None:
            conditions.append("visibility = :vis")
            params["vis"] = visibility
        where = " AND ".join(conditions)
        rows = self._db.execute(
            text(f"SELECT * FROM hospital_protocols WHERE {where} ORDER BY created_at DESC"),
            params,
        ).fetchall()
        return [self._row_to_protocol(r) for r in rows]

    def update(
        self,
        protocol_id: str,
        body_md: str,
        changed_by_user_id: str,
        change_note: str | None,
        new_visibility: str | None,
        new_title: str | None,
    ) -> dict[str, Any] | None:
        from sqlalchemy import text
        existing = self.get(protocol_id)
        if existing is None:
            return None
        now = _now_utc()
        now_str = now.isoformat()
        new_version = existing["current_version"] + 1
        vis = new_visibility if new_visibility is not None else existing["visibility"]
        title = new_title if new_title is not None else existing["title"]
        self._db.execute(
            text(
                "UPDATE hospital_protocols SET body_md=:body, current_version=:ver, "
                "visibility=:vis, title=:title, updated_at=:now WHERE id=:id"
            ),
            {"body": body_md, "ver": new_version, "vis": vis, "title": title, "now": now_str, "id": protocol_id},
        )
        rev_id = str(uuid.uuid4())
        self._db.execute(
            text(
                "INSERT INTO hospital_protocol_revisions "
                "(id, protocol_id, version, body_md, changed_by_user_id, change_note, created_at) "
                "VALUES (:id, :pid, :ver, :body, :uid, :note, :now)"
            ),
            {"id": rev_id, "pid": protocol_id, "ver": new_version, "body": body_md,
             "uid": changed_by_user_id, "note": change_note, "now": now_str},
        )
        self._db.commit()
        return self.get(protocol_id)

    def soft_delete(
        self,
        protocol_id: str,
        changed_by_user_id: str,
        note: str | None,
    ) -> dict[str, Any] | None:
        from sqlalchemy import text
        existing = self.get(protocol_id)
        if existing is None:
            return None
        now_str = _now_utc().isoformat()
        new_version = existing["current_version"] + 1
        self._db.execute(
            text(
                "UPDATE hospital_protocols SET visibility='draft', "
                "current_version=:ver, updated_at=:now WHERE id=:id"
            ),
            {"ver": new_version, "now": now_str, "id": protocol_id},
        )
        rev_id = str(uuid.uuid4())
        self._db.execute(
            text(
                "INSERT INTO hospital_protocol_revisions "
                "(id, protocol_id, version, body_md, changed_by_user_id, change_note, created_at) "
                "VALUES (:id, :pid, :ver, :body, :uid, :note, :now)"
            ),
            {"id": rev_id, "pid": protocol_id, "ver": new_version, "body": existing["body_md"],
             "uid": changed_by_user_id, "note": note or "soft deleted", "now": now_str},
        )
        self._db.commit()
        return self.get(protocol_id)

    def get_revisions(self, protocol_id: str) -> list[dict[str, Any]]:
        from sqlalchemy import text
        rows = self._db.execute(
            text(
                "SELECT * FROM hospital_protocol_revisions "
                "WHERE protocol_id = :pid ORDER BY version DESC"
            ),
            {"pid": protocol_id},
        ).fetchall()
        return [self._row_to_revision(r) for r in rows]

    def get_memberships(self, user_id: str) -> list[dict[str, Any]]:
        from sqlalchemy import text
        rows = self._db.execute(
            text("SELECT * FROM hospital_memberships WHERE user_id = :uid"),
            {"uid": user_id},
        ).fetchall()
        return [self._row_to_membership(r) for r in rows]

    def add_membership(
        self,
        user_id: str,
        hospital_code: str,
        department_code: str | None,
        verified_method: str | None,
    ) -> dict[str, Any]:
        from sqlalchemy import text
        existing = self._db.execute(
            text("SELECT * FROM hospital_memberships WHERE user_id=:uid AND hospital_code=:hc"),
            {"uid": user_id, "hc": hospital_code},
        ).fetchone()
        if existing:
            return self._row_to_membership(existing)
        mid = str(uuid.uuid4())
        now = _now_utc()
        now_str = now.isoformat()
        self._db.execute(
            text(
                "INSERT INTO hospital_memberships "
                "(id, user_id, hospital_code, department_code, verified_at, verified_method, created_at) "
                "VALUES (:id, :uid, :hc, :dc, :vat, :vm, :now)"
            ),
            {"id": mid, "uid": user_id, "hc": hospital_code, "dc": department_code,
             "vat": now_str, "vm": verified_method, "now": now_str},
        )
        self._db.commit()
        return {
            "id": mid, "user_id": user_id, "hospital_code": hospital_code,
            "department_code": department_code, "verified_at": now,
            "verified_method": verified_method, "created_at": now,
        }


# ---------------------------------------------------------------------------
# Factory — used by routers
# ---------------------------------------------------------------------------


def get_protocols_repo(
    protocols_store: dict[str, dict[str, Any]],
    revisions_store: dict[str, list[dict[str, Any]]],
    memberships_store: dict[str, dict[str, Any]],
) -> ProtocolsRepoProtocol:
    """Return the appropriate ProtocolsRepo based on DB_MODE.

    Args:
        protocols_store:  the _protocols_store dict from the router module.
        revisions_store:  the _revisions_store dict.
        memberships_store: the _memberships_store dict.
        All three are ignored when DB_MODE is not "memory".

    Returns:
        InMemoryProtocolsRepo  in memory mode,
        SqlProtocolsRepo       with a live SQLAlchemy session otherwise.
    """
    from db.connection import DB_MODE, get_session

    if DB_MODE == "memory":
        return InMemoryProtocolsRepo(protocols_store, revisions_store, memberships_store)

    db = get_session()
    if db is None:
        return InMemoryProtocolsRepo(protocols_store, revisions_store, memberships_store)

    return SqlProtocolsRepo(db)
