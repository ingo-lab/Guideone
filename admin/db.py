"""
Database access layer for the GuideOne LOCAL admin dashboard.

LOCAL-ONLY: connects with the Supabase service-role credentials (DATABASE_URL
or the service key), which bypass Row-Level Security and grant full DB access.
This module — and the app that imports it — must NEVER be deployed or shared.

Connection precedence:
  1. DATABASE_URL  — direct Postgres via psycopg3 (preferred; flexible SQL).
  2. SUPABASE_DB_URL — alias some dashboards label "Connection string".

All queries are parameterised (psycopg `%s` placeholders). Identifiers (table /
column names) are validated against the live catalog before being interpolated,
so untrusted text never reaches a query as SQL.
"""
from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any, Iterable, Sequence

import psycopg
from psycopg import sql

# ---------------------------------------------------------------------------
# .env loading (local developer convenience only)
# ---------------------------------------------------------------------------

try:
    from dotenv import load_dotenv

    _ENV_PATH = Path(__file__).resolve().parent / ".env"
    if _ENV_PATH.exists():
        load_dotenv(dotenv_path=str(_ENV_PATH), override=False)
except ImportError:  # pragma: no cover - dotenv is a declared dependency
    pass


class ConfigError(RuntimeError):
    """Raised when no usable database connection string is configured."""


# A conservative identifier pattern. Postgres identifiers we touch are all
# lowercase snake_case from our own schema; this is a defence-in-depth guard
# on top of the live-catalog validation in _safe_identifier().
_IDENT_RE = re.compile(r"^[a-z_][a-z0-9_]*$")


def get_dsn() -> str:
    """Resolve the Postgres DSN from the environment.

    Raises ConfigError with a clear, actionable message when nothing is set,
    so the UI can fail gracefully instead of throwing a raw psycopg error.
    """
    raw = (os.environ.get("DATABASE_URL") or os.environ.get("SUPABASE_DB_URL") or "").strip()
    if not raw:
        raise ConfigError(
            "DATABASE_URL이 설정되지 않았습니다. admin/.env 파일에 "
            "Supabase → Project Settings → Database → Connection string 값을 "
            "DATABASE_URL=... 형태로 넣어주세요."
        )
    dsn = raw
    if dsn.startswith("postgresql+psycopg://"):
        dsn = "postgresql://" + dsn[len("postgresql+psycopg://"):]
    elif dsn.startswith("postgres://"):
        dsn = "postgresql://" + dsn[len("postgres://"):]
    return dsn


def get_connection() -> psycopg.Connection:
    """Open a new short-lived psycopg3 connection.

    The caller owns the connection; use it as a context manager. A 10-second
    connect timeout keeps the UI responsive when the DB is unreachable.
    """
    dsn = get_dsn()
    return psycopg.connect(dsn, connect_timeout=10, autocommit=False)


# ---------------------------------------------------------------------------
# Read helpers
# ---------------------------------------------------------------------------


def fetch_all(query: sql.Composable | str, params: Sequence[Any] | None = None) -> list[dict[str, Any]]:
    """Run a SELECT and return rows as dicts. Read-only; no commit."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params or [])
            cols = [d.name for d in cur.description] if cur.description else []
            return [dict(zip(cols, row)) for row in cur.fetchall()]


def execute(query: sql.Composable | str, params: Sequence[Any] | None = None) -> int:
    """Run a mutating statement inside a transaction. Returns affected rowcount."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, params or [])
            affected = cur.rowcount
        conn.commit()
        return affected


# ---------------------------------------------------------------------------
# Catalog introspection — drives both table browsing and identifier safety
# ---------------------------------------------------------------------------


def list_public_tables() -> list[str]:
    """All base tables in the `public` schema, alphabetical."""
    rows = fetch_all(
        """
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name
        """
    )
    return [r["table_name"] for r in rows]


def list_columns(table: str) -> list[dict[str, Any]]:
    """Column metadata (name, type, nullable) for a public table."""
    return fetch_all(
        """
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = %s
        ORDER BY ordinal_position
        """,
        [table],
    )


def column_names(table: str) -> list[str]:
    """Just the column names for a public table."""
    return [c["column_name"] for c in list_columns(table)]


def primary_key_columns(table: str) -> list[str]:
    """Primary-key column names for a public table (empty if none)."""
    rows = fetch_all(
        """
        SELECT a.attname AS column_name
        FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY(i.indkey)
        WHERE i.indrelid = ('public.' || %s)::regclass AND i.indisprimary
        ORDER BY a.attnum
        """,
        [table],
    )
    return [r["column_name"] for r in rows]


# ---------------------------------------------------------------------------
# Identifier safety: only allow identifiers that actually exist in the catalog
# ---------------------------------------------------------------------------


def _safe_identifier(name: str, allowed: Iterable[str]) -> str:
    """Return `name` if it is a known identifier, else raise.

    Two gates: a syntactic regex, then membership in the live catalog set.
    This is what lets us build dynamic table/column SQL without injection risk.
    """
    allowed_set = set(allowed)
    if not _IDENT_RE.match(name) or name not in allowed_set:
        raise ValueError(f"허용되지 않은 식별자입니다: {name!r}")
    return name


def select_table(table: str, limit: int = 200) -> list[dict[str, Any]]:
    """SELECT * FROM <validated table> LIMIT <int>. Read-only."""
    table = _safe_identifier(table, list_public_tables())
    safe_limit = max(1, min(int(limit), 1000))
    query = sql.SQL("SELECT * FROM {} LIMIT {}").format(
        sql.Identifier("public", table),
        sql.Literal(safe_limit),
    )
    return fetch_all(query)


def delete_row_by_pk(table: str, pk_column: str, pk_value: Any) -> int:
    """DELETE one row matched by a validated PK column and a parameterised value."""
    tables = list_public_tables()
    table = _safe_identifier(table, tables)
    pk_column = _safe_identifier(pk_column, column_names(table))
    query = sql.SQL("DELETE FROM {} WHERE {} = %s").format(
        sql.Identifier("public", table),
        sql.Identifier(pk_column),
    )
    return execute(query, [pk_value])


def update_columns_by_pk(
    table: str,
    updates: dict[str, Any],
    pk_column: str,
    pk_value: Any,
) -> int:
    """UPDATE validated columns to parameterised values, matched on a PK.

    `updates` keys are validated against the live column set; values are bound
    as parameters. Used by the license / publish workflows.
    """
    tables = list_public_tables()
    table = _safe_identifier(table, tables)
    cols = column_names(table)
    pk_column = _safe_identifier(pk_column, cols)

    if not updates:
        return 0

    set_fragments: list[sql.Composable] = []
    params: list[Any] = []
    for col, value in updates.items():
        safe_col = _safe_identifier(col, cols)
        set_fragments.append(sql.SQL("{} = %s").format(sql.Identifier(safe_col)))
        params.append(value)

    query = sql.SQL("UPDATE {} SET {} WHERE {} = %s").format(
        sql.Identifier("public", table),
        sql.SQL(", ").join(set_fragments),
        sql.Identifier(pk_column),
    )
    params.append(pk_value)
    return execute(query, params)


def table_exists(table: str) -> bool:
    """True when `table` is a base table in the public schema."""
    return table in set(list_public_tables())
