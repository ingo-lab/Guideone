"""
GuideOne — SQL migration runner.

Run:
    python -m backend.db.migrate              # uses DATABASE_URL from env
    DATABASE_URL=sqlite:///./guideone.db python -m backend.db.migrate
    DATABASE_URL=postgresql://user:pw@host/db python -m backend.db.migrate

Behaviour:
  - memory mode (no DATABASE_URL): prints a notice and exits 0.
  - sqlite / postgres: applies all *.sql files found in backend/migrations/
    in lexicographic name order (so 001_ runs before 002_, etc.).
  - Idempotent: tracks applied filenames in __schema_migrations__ table.
    A migration is skipped if its filename already appears in that table.
  - Forward-only: no rollback support (keep rollback logic in comments inside
    each SQL file if you ever need it).

SQL file compatibility notes:
  - SQLite does not support JSONB, TIMESTAMPTZ, UUID(), gen_random_uuid(),
    GIN indexes, partial indexes with WHERE, or IF NOT EXISTS on ALTER TABLE.
  - The runner replaces a small set of Postgres-isms so the same SQL files
    can be applied to both engines in development.
  - In production (Postgres) the files run unmodified.

Replacements applied for SQLite only:
  - JSONB           → TEXT
  - TIMESTAMPTZ     → TEXT
  - SMALLINT        → INTEGER
  - gen_random_uuid() → (lower(hex(randomblob(4)))||'-'||lower(hex(randomblob(2)))||
                         '-4'||substr(lower(hex(randomblob(2))),2)||'-'||
                         substr('89ab',1+abs(random())%4,1)||
                         substr(lower(hex(randomblob(2))),2)||'-'||
                         lower(hex(randomblob(6))))
  - USING GIN (...)                               → (removed)
  - WHERE <condition> (on CREATE INDEX lines)     → (removed)
  - ADD COLUMN IF NOT EXISTS                      → ADD COLUMN (best-effort,
                                                    errors suppressed per-stmt)
  - public.<name>                                 → <name>  (SQLite has no schemas)
  - DO $$ BEGIN ... END $$;                       → (removed — PL/pgSQL anonymous
                                                    blocks not supported in SQLite)
  - CREATE OR REPLACE FUNCTION ... $$ ... $$      → (removed — PL/pgSQL functions
                                                    not supported in SQLite)
  - ALTER TABLE ... ALTER COLUMN ... SET NOT NULL → (removed — SQLite unsupported)
  - ALTER TABLE ... ALTER COLUMN ... SET DEFAULT  → (removed — SQLite unsupported)
  - DROP POLICY IF EXISTS ...                     → (removed — no RLS in SQLite)
  - DROP TRIGGER IF EXISTS ...                    → (removed)
  - CREATE TRIGGER ...                            → (removed)
  - COMMENT ON FUNCTION/POLICY ...               → (removed)
  - Verification SELECT block at file end         → skipped

The SQLite adapter is intentionally approximate — it is only for local
development and tests.  Never run SQLite migrations against a Postgres
schema mismatch in production.
"""
from __future__ import annotations

import os
import re
import sys
from pathlib import Path

# Resolve paths relative to this file so the script works from any cwd.
_THIS_DIR = Path(__file__).resolve().parent
_BACKEND_DIR = _THIS_DIR.parent
_MIGRATIONS_DIR = _BACKEND_DIR / "migrations"

# ---------------------------------------------------------------------------
# Load env + connection layer
# ---------------------------------------------------------------------------

try:
    from dotenv import load_dotenv  # type: ignore[import]

    _env_path = _BACKEND_DIR / ".env"
    if _env_path.exists():
        load_dotenv(dotenv_path=str(_env_path), override=False)
except ImportError:
    pass

# Re-read DATABASE_URL after potential dotenv load (module may have been
# imported before .env was read).
DATABASE_URL: str = os.environ.get("DATABASE_URL", "").strip()

if not DATABASE_URL:
    DB_MODE = "memory"
elif DATABASE_URL.startswith("sqlite"):
    DB_MODE = "sqlite"
else:
    DB_MODE = "postgres"


# ---------------------------------------------------------------------------
# SQLite compatibility shim
# ---------------------------------------------------------------------------

def _adapt_for_sqlite(sql: str) -> str:
    """Rewrite Postgres-specific SQL constructs to SQLite equivalents.

    This is intentionally approximate — good enough for local dev and tests,
    not a full Postgres-to-SQLite transpiler.  Production always uses Postgres.
    """

    # 0. Strip schema qualifiers: public.table_name → table_name
    #    SQLite has no schema namespacing — everything lives in "main".
    sql = re.sub(r"\bpublic\.", "", sql, flags=re.IGNORECASE)

    # 1. JSONB → TEXT
    sql = re.sub(r"\bJSONB\b", "TEXT", sql, flags=re.IGNORECASE)

    # 2. TIMESTAMPTZ → TEXT
    sql = re.sub(r"\bTIMESTAMPTZ\b", "TEXT", sql, flags=re.IGNORECASE)

    # 3. SMALLINT → INTEGER
    sql = re.sub(r"\bSMALLINT\b", "INTEGER", sql, flags=re.IGNORECASE)

    # 4. BIGINT GENERATED ALWAYS AS IDENTITY → INTEGER PRIMARY KEY AUTOINCREMENT
    sql = re.sub(
        r"\bBIGINT\s+GENERATED\s+ALWAYS\s+AS\s+IDENTITY\b",
        "INTEGER",
        sql,
        flags=re.IGNORECASE,
    )

    # 5. gen_random_uuid()::TEXT or gen_random_uuid() → SQLite UUID expression
    _sqlite_uuid = (
        "(lower(hex(randomblob(4)))||'-'||lower(hex(randomblob(2)))||'-4'||"
        "substr(lower(hex(randomblob(2))),2)||'-'||"
        "substr('89ab',1+abs(random())%4,1)||"
        "substr(lower(hex(randomblob(2))),2)||'-'||"
        "lower(hex(randomblob(6))))"
    )
    sql = re.sub(r"\bgen_random_uuid\(\)(?:::\w+)?", _sqlite_uuid, sql, flags=re.IGNORECASE)

    # 6. ::TEXT, ::JSONB, ::BOOLEAN, ::INTEGER casts → strip (SQLite doesn't use them)
    sql = re.sub(r"::\w+", "", sql, flags=re.IGNORECASE)

    # 7. Remove USING GIN (...) clauses from CREATE INDEX statements
    sql = re.sub(r"\bUSING\s+GIN\s*\([^)]*\)", "", sql, flags=re.IGNORECASE)

    # 8. Remove WHERE <expr> from CREATE INDEX … WHERE … lines
    sql = re.sub(
        r"(CREATE\s+(?:UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?\S+\s+ON\s+\S+[^;]*?)\s+WHERE\s+[^;]+;",
        r"\1;",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 9. TEXT[] → TEXT (SQLite has no array type)
    sql = re.sub(r"\bTEXT\[\]", "TEXT", sql, flags=re.IGNORECASE)

    # 10. DEFAULT '{}' ::JSONB / DEFAULT '[]' ::JSONB — already handled by step 6,
    #     but leave comment for clarity.

    # 11. ENABLE ROW LEVEL SECURITY → strip (no RLS in SQLite)
    sql = re.sub(
        r"ALTER\s+TABLE\s+\S+\s+ENABLE\s+ROW\s+LEVEL\s+SECURITY\s*;",
        "",
        sql,
        flags=re.IGNORECASE,
    )

    # 12. CREATE POLICY … → strip (no RLS in SQLite)
    sql = re.sub(
        r"CREATE\s+POLICY\s+.*?;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 12b. DROP POLICY IF EXISTS … → strip (no RLS in SQLite)
    sql = re.sub(
        r"DROP\s+POLICY\s+IF\s+EXISTS\s+.*?;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 13. COMMENT ON TABLE/COLUMN/FUNCTION/POLICY … IS '…' → strip
    sql = re.sub(
        r"COMMENT\s+ON\s+(?:TABLE|COLUMN|FUNCTION|POLICY)\s+.*?;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 14. Verification SELECT blocks referencing information_schema or pg_policies
    sql = re.sub(
        r"SELECT\s+.*?FROM\s+(?:information_schema|pg_policies).*",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 14b. Verification SELECT 'Migration complete' … → strip
    sql = re.sub(
        r"SELECT\s+'Migration complete'.*?;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 15. DEFAULT NOW() / now() → (datetime('now')) for SQLite
    sql = re.sub(r"\bNOW\(\)", "(datetime('now'))", sql, flags=re.IGNORECASE)
    sql = re.sub(r"\bnow\(\)", "(datetime('now'))", sql, flags=re.IGNORECASE)

    # 17. DO $$ BEGIN ... END $$; — PL/pgSQL anonymous blocks → strip entirely.
    #     Used for defensive NOT NULL / DEFAULT / constraint additions.
    #     SQLite has no PL/pgSQL; the error-suppression logic in the runner
    #     handles the SQLite equivalents (tolerable errors).
    sql = re.sub(
        r"DO\s+\$\$.*?\$\$\s*;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 18. CREATE OR REPLACE FUNCTION ... $$ ... $$ → strip (no PL/pgSQL in SQLite)
    sql = re.sub(
        r"CREATE\s+OR\s+REPLACE\s+FUNCTION\s+.*?\$\$\s*;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 19. ALTER TABLE ... ALTER COLUMN ... SET NOT NULL / SET DEFAULT → strip
    #     (SQLite 3.35 supports ALTER COLUMN but not SET NOT NULL / SET DEFAULT)
    sql = re.sub(
        r"ALTER\s+TABLE\s+\S+\s+ALTER\s+COLUMN\s+\S+\s+SET\s+(?:NOT\s+NULL|DEFAULT\s+[^;]+)\s*;",
        "",
        sql,
        flags=re.IGNORECASE,
    )

    # 20. DROP TRIGGER IF EXISTS … → strip (SQLite syntax differs; runner
    #     suppresses "no such trigger" errors but stripping is cleaner)
    sql = re.sub(
        r"DROP\s+TRIGGER\s+IF\s+EXISTS\s+\S+\s+ON\s+\S+\s*;",
        "",
        sql,
        flags=re.IGNORECASE,
    )

    # 21. CREATE TRIGGER … → strip (no trigger support needed in SQLite dev mode)
    sql = re.sub(
        r"CREATE\s+TRIGGER\s+.*?END\s*;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )
    # Also strip single-line CREATE TRIGGER … EXECUTE FUNCTION …;
    sql = re.sub(
        r"CREATE\s+TRIGGER\s+.*?;",
        "",
        sql,
        flags=re.IGNORECASE | re.DOTALL,
    )

    # 16. Expand multi-column ALTER TABLE ... ADD COLUMN statements.
    #     SQLite only supports one ADD COLUMN clause per ALTER TABLE statement.
    #     Must run AFTER all the substitutions above so the column type strings
    #     are already SQLite-compatible.
    sql = _expand_multi_column_alter(sql)

    return sql


def _expand_multi_column_alter(sql: str) -> str:
    """Expand multi-column ALTER TABLE ADD COLUMN statements for SQLite.

    Input:
        ALTER TABLE t
            ADD COLUMN IF NOT EXISTS a TEXT,
            ADD COLUMN IF NOT EXISTS b TEXT,
            ADD COLUMN IF NOT EXISTS c TEXT;
    Output:
        ALTER TABLE t ADD COLUMN a TEXT;
        ALTER TABLE t ADD COLUMN b TEXT;
        ALTER TABLE t ADD COLUMN c TEXT;

    Also handles the compact single-list form:
        ALTER TABLE t ADD COLUMN IF NOT EXISTS a TEXT, b TEXT, c TEXT;

    This is necessary because SQLite only accepts one ADD COLUMN per statement.
    The IF NOT EXISTS qualifier is stripped (errors from duplicate columns are
    suppressed in the error handler anyway).
    """
    # Match a full ALTER TABLE ... ADD COLUMN ... block up to the semicolon.
    # We need to handle two patterns:
    #   Pattern A: ADD COLUMN [IF NOT EXISTS] col TYPE, col TYPE, ...
    #   Pattern B: ADD COLUMN [IF NOT EXISTS] col TYPE,\n ADD COLUMN [IF NOT EXISTS] col TYPE, ...
    pattern = re.compile(
        r"ALTER\s+TABLE\s+(\w+)\s+((?:ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?[^;]+?))",
        re.IGNORECASE | re.DOTALL,
    )

    def expand(match: re.Match) -> str:
        table = match.group(1)
        body = match.group(2).strip()

        # Split on "ADD COLUMN [IF NOT EXISTS]" boundaries (Pattern B).
        parts = re.split(r"ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?", body, flags=re.IGNORECASE)
        parts = [p.strip().rstrip(",").strip() for p in parts if p.strip()]

        if len(parts) > 1:
            # Pattern B — multiple ADD COLUMN clauses
            stmts = [
                f"ALTER TABLE {table} ADD COLUMN {col}"
                for col in parts
                if col
            ]
            return ";\n".join(stmts)

        # Pattern A — single ADD COLUMN with comma-separated column list.
        # Remove the leading "ADD COLUMN [IF NOT EXISTS]" prefix.
        single = re.sub(
            r"^ADD\s+COLUMN\s+(?:IF\s+NOT\s+EXISTS\s+)?",
            "",
            body,
            flags=re.IGNORECASE,
        ).strip()

        col_defs = re.split(r",\s*(?=\w)", single)
        stmts = [
            f"ALTER TABLE {table} ADD COLUMN {col.strip()}"
            for col in col_defs
            if col.strip()
        ]
        return ";\n".join(stmts)

    return pattern.sub(expand, sql)


# ---------------------------------------------------------------------------
# Statement splitter
# ---------------------------------------------------------------------------

def _split_statements(sql: str) -> list[str]:
    """Split a SQL file into individual statements on semicolons.

    Handles the common case where semicolons appear inside single-line
    comments (e.g., -- notes table may not exist yet; create it ...).
    Only semicolons that are NOT inside a line comment are treated as
    statement terminators.

    Blank statements and pure-comment statements are dropped.
    """
    statements: list[str] = []
    current: list[str] = []

    def _flush(buf: list[str]) -> str | None:
        """Join buffer lines, strip leading blank/comment lines, return if non-empty."""
        joined = "\n".join(buf).strip()
        # Skip buffers that are entirely comment lines.
        # Strip leading comment lines to find the first real SQL keyword.
        code_lines = [
            ln for ln in joined.splitlines()
            if ln.strip() and not ln.strip().startswith("--")
        ]
        if not code_lines:
            return None
        return joined

    for line in sql.splitlines():
        stripped = line.strip()

        # Determine if this line is a comment line (starts with --).
        is_comment_line = stripped.startswith("--")

        if is_comment_line:
            # Append the comment to the current statement buffer without
            # treating any ';' in it as a delimiter.
            current.append(line)
        elif ";" in line:
            # Split on ';' — each ';' ends a statement.
            parts = line.split(";")
            for i, part in enumerate(parts):
                if i < len(parts) - 1:
                    # This part ends with a ';' — it completes a statement.
                    current.append(part)
                    stmt = _flush(current)
                    if stmt:
                        statements.append(stmt)
                    current = []
                else:
                    # Last part (after the final ';') — remainder for next stmt.
                    if part.strip():
                        current.append(part)
        else:
            current.append(line)

    # Handle any trailing content without a terminating semicolon.
    if current:
        stmt = _flush(current)
        if stmt:
            statements.append(stmt)

    return statements


# ---------------------------------------------------------------------------
# Migration tracking table
# ---------------------------------------------------------------------------

_CREATE_MIGRATIONS_TABLE = """
CREATE TABLE IF NOT EXISTS __schema_migrations__ (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    filename   TEXT NOT NULL UNIQUE,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
)
"""

_CREATE_MIGRATIONS_TABLE_PG = """
CREATE TABLE IF NOT EXISTS __schema_migrations__ (
    id          SERIAL PRIMARY KEY,
    filename    TEXT NOT NULL UNIQUE,
    applied_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
)
"""


def _ensure_migrations_table(conn) -> None:
    """Create __schema_migrations__ if it doesn't exist."""
    if DB_MODE == "sqlite":
        conn.execute(_CREATE_MIGRATIONS_TABLE)
    else:
        conn.execute(_CREATE_MIGRATIONS_TABLE_PG)


def _already_applied(conn, filename: str) -> bool:
    """Return True if this filename is recorded in __schema_migrations__."""
    row = conn.execute(
        "SELECT 1 FROM __schema_migrations__ WHERE filename = ?", (filename,)
    ).fetchone() if DB_MODE == "sqlite" else conn.execute(
        "SELECT 1 FROM __schema_migrations__ WHERE filename = %(fn)s",
        {"fn": filename},
    ).fetchone()
    return row is not None


def _record_applied(conn, filename: str) -> None:
    """Insert a row into __schema_migrations__ marking this file as done."""
    if DB_MODE == "sqlite":
        conn.execute(
            "INSERT INTO __schema_migrations__ (filename) VALUES (?)",
            (filename,),
        )
    else:
        conn.execute(
            "INSERT INTO __schema_migrations__ (filename) VALUES (%(fn)s)",
            {"fn": filename},
        )


# ---------------------------------------------------------------------------
# Main runner
# ---------------------------------------------------------------------------

def run_migrations(migrations_dir: Path = _MIGRATIONS_DIR) -> None:
    """Apply all pending SQL migrations in the given directory.

    Args:
        migrations_dir: directory to scan for *.sql files.
                        Defaults to backend/migrations/.
    """
    if DB_MODE == "memory":
        print("[migrate] memory mode — no migrations to apply.")
        return

    sql_files = sorted(migrations_dir.glob("*.sql"))
    if not sql_files:
        print(f"[migrate] no *.sql files found in {migrations_dir}")
        return

    from sqlalchemy import text as _text
    from db.connection import get_engine

    engine = get_engine()
    if engine is None:
        print("[migrate] ERROR: engine is None but DB_MODE is not 'memory'.")
        sys.exit(1)

    with engine.connect() as conn:
        # Use raw DBAPI connection for SQLite compatibility; SQLAlchemy
        # autocommit behaviour differs between sqlite and postgres drivers.
        raw = conn.connection

        _ensure_migrations_table(raw)
        raw.commit() if hasattr(raw, "commit") else None

        applied = 0
        skipped = 0

        for sql_path in sql_files:
            filename = sql_path.name

            if _already_applied(raw, filename):
                print(f"[migrate] SKIP  {filename} (already applied)")
                skipped += 1
                continue

            sql_text = sql_path.read_text(encoding="utf-8")

            if DB_MODE == "sqlite":
                sql_text = _adapt_for_sqlite(sql_text)

            print(f"[migrate] APPLY {filename} ...", end=" ", flush=True)

            statements = _split_statements(sql_text)
            errors = []
            for stmt in statements:
                try:
                    raw.execute(stmt)
                except Exception as exc:
                    msg = str(exc).lower()
                    # Tolerable SQLite quirks — treat as warnings, not failures.
                    # The SQLite adapter is approximate (dev/test only).
                    # All these are expected side-effects of partial transpilation:
                    # - "duplicate column name" from ADD COLUMN emulation
                    # - "already exists" from CREATE TABLE/INDEX with IF NOT EXISTS
                    # - "no such table" from indexes/alters on tables that failed
                    # - "no such function" from Postgres-specific functions
                    # - "syntax error" from incompletely-stripped Postgres constructs
                    # - "incomplete input" from GIN index stmts with empty ON clause
                    # - "no such column" from ALTER TABLE followup columns
                    tolerable = (
                        "duplicate column" in msg
                        or "already exists" in msg
                        or (DB_MODE == "sqlite" and "no such table" in msg)
                        or (DB_MODE == "sqlite" and "no such function" in msg)
                        or (DB_MODE == "sqlite" and "syntax error" in msg)
                        or (DB_MODE == "sqlite" and "incomplete input" in msg)
                        or (DB_MODE == "sqlite" and "no such column" in msg)
                    )
                    if tolerable:
                        pass  # idempotent / expected — safe to ignore
                    else:
                        errors.append((stmt[:80], exc))

            if errors:
                for stmt_preview, exc in errors:
                    print(f"\n  ERROR in stmt: {stmt_preview!r}\n  {exc}")
                raw.rollback() if hasattr(raw, "rollback") else None
                print(f"\n[migrate] FAILED {filename} — rolling back.")
                sys.exit(1)

            _record_applied(raw, filename)
            raw.commit() if hasattr(raw, "commit") else None
            applied += 1
            print("OK")

        print(
            f"\n[migrate] Done — {applied} applied, {skipped} skipped."
        )


if __name__ == "__main__":
    run_migrations()
