"""
HM04 — Multi-tenant scaffolding: hospital_id mixin + RLS policy helpers.

Phase 0: patterns established, no live Postgres yet.
Phase 1: activate RLS_POLICY_SQL migration against Supabase Seoul.

Usage:

    from db.multi_tenant import HospitalScopedMixin, VALID_HOSPITAL_CODES

    class WorkspaceChannel(HospitalScopedMixin, Base):
        __tablename__ = "workspace_channels"
        id = Column(String, primary_key=True)
        name = Column(String, nullable=False)

The mixin automatically adds:
  - hospital_id: String(32), NOT NULL, indexed
  - A composite index ix_<tablename>_hospital_id

See backend/docs/MULTI_TENANT.md for the full architecture description.
"""

from __future__ import annotations

from typing import Any

# ---------------------------------------------------------------------------
# Valid hospital codes (single source of truth for backend).
# Must stay in sync with mobile/src/stores/hospitalConfig.ts HospitalCode.
# ---------------------------------------------------------------------------

VALID_HOSPITAL_CODES: frozenset[str] = frozenset(
    {
        "default",
        "amc",
        "snuh",
        "smc",
        "severance",
        "cmcseoul",
    }
)

# ---------------------------------------------------------------------------
# RLS policy SQL template.
#
# Applied per-table in Phase 1 (Supabase Seoul).
# The TRUE argument to current_setting() means: return NULL if unset (instead
# of raising an error). Combined with NOT NULL on hospital_id, an unset session
# variable cannot match any row — safe default-deny.
# ---------------------------------------------------------------------------

RLS_POLICY_SQL = """
-- Enable RLS on all hospital-scoped tables.
-- Replace {table} with the actual table name before executing.
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON {table}
    USING (hospital_id = current_setting('app.hospital_id', TRUE));
"""

# ---------------------------------------------------------------------------
# Tables that require hospital_id + RLS (used by CI lint check in Phase 1).
# ---------------------------------------------------------------------------

TENANT_TABLES: list[str] = [
    "workspace_channels",
    "paging_audit",
    "handoff_packet",
    "hospital_tip_cards",
    "license_queue",
]

# ---------------------------------------------------------------------------
# Global (non-tenant) tables — no hospital_id needed.
# ---------------------------------------------------------------------------

GLOBAL_TABLES: list[str] = [
    "guidelines",
    "card_guidelines",
    "cards",
    "insurance_cards",
    "score_definitions",
    "drug_catalog",
]

# ---------------------------------------------------------------------------
# SQLAlchemy mixin (optional — only imported when SQLAlchemy is available).
#
# Phase 0 backend does not use SQLAlchemy (FastAPI + in-memory seed only).
# The mixin is provided so that when Phase 1 models are written they can
# import it immediately without any changes here.
# ---------------------------------------------------------------------------

try:
    from sqlalchemy import Column, Index, String  # type: ignore[import]
    from sqlalchemy.orm import declared_attr  # type: ignore[import]

    class HospitalScopedMixin:
        """
        SQLAlchemy mixin for tables that are scoped to a specific hospital tenant.

        Adds:
          - hospital_id: String(32), NOT NULL, simple index
          - A composite index named ix_<tablename>_hospital_id

        Tables that include this mixin correspond to the TENANT_TABLES list and
        must have an RLS policy applied in Phase 1 (see RLS_POLICY_SQL).

        Example:
            class WorkspaceChannel(HospitalScopedMixin, Base):
                __tablename__ = "workspace_channels"
                id = Column(String, primary_key=True)
                name = Column(String, nullable=False)
        """

        @declared_attr
        def hospital_id(cls) -> Any:  # noqa: N805
            return Column(String(32), nullable=False, index=True)

        @declared_attr
        def __table_args__(cls) -> tuple:  # noqa: N805
            # Guard against duplicate index if subclass also defines __table_args__
            return (
                Index(f"ix_{cls.__tablename__}_hospital_id", "hospital_id"),
            )

except ImportError:
    # SQLAlchemy not installed in Phase 0 — mixin not available, that is fine.
    class HospitalScopedMixin:  # type: ignore[no-redef]
        """
        Stub for environments without SQLAlchemy.
        Import the real mixin after `pip install sqlalchemy`.
        """


# ---------------------------------------------------------------------------
# Pydantic base model for hospital-scoped request bodies (Phase 0 usable).
# ---------------------------------------------------------------------------

try:
    from pydantic import BaseModel, Field, field_validator  # type: ignore[import]

    class HospitalScopedBody(BaseModel):
        """
        Pydantic base for request bodies that carry hospital_id.

        The hospital_id here is the value already validated by the
        get_hospital_id() FastAPI dependency — it should not be trusted
        directly from client JSON. Include it in the body only when you
        need to pass it further down the call stack (e.g., to a repo).
        """

        hospital_id: str = Field(
            ...,
            min_length=1,
            max_length=32,
            description="Validated hospital tenant code (e.g. 'amc', 'snuh').",
        )

        @field_validator("hospital_id")
        @classmethod
        def must_be_valid_code(cls, v: str) -> str:
            if v not in VALID_HOSPITAL_CODES:
                raise ValueError(
                    f"Unknown hospital_id '{v}'. "
                    f"Valid codes: {sorted(VALID_HOSPITAL_CODES)}"
                )
            return v

except ImportError:
    # Pydantic not installed — skip.
    pass
