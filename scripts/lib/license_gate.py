#!/usr/bin/env python3
"""Round 307 — license gate for guideline body ingest.

Single choke point that decides whether extracted **full text** may be written
to `content/bodies/<id>.json`.

Policy source of truth: `docs/GUIDELINE_LICENSE_TIERS.md`.

    Tier 1 (fulltext OK)  — PUBLIC_NURI / CC_BY / CC_BY_ND / US gov public domain
    Tier 2 (negotiate)    — UNKNOWN Korean society works, CC_BY_NC*
    Tier 3 (link-only)    — ACC/AHA, ESC, IDSA, ASH … commercial societies

Why this module exists
----------------------
Round 24 ingested full PDF text for ACC/AHA entries (`INT_ACC01..04`), which
are named in the policy as Tier 3 "link-only forever". No code path consulted
`license_type` at any point — `ingest-all-bodies.py` has its own unrelated
"Tier 1/2/3" ladder that means *content access method* (PDF / iframe / link),
not *licensing rights*. The two ladders collide on the same word, which is how
a Tier-3-licensed guideline got ingested by a function called `try_tier1`.

Scope of the gate
-----------------
This gate blocks **full text only**. Metadata-only stubs (title, society, year,
official_url, "본문 추가 예정" placeholders) carry no copyrighted expression and
stay legal for every entry regardless of license. Blocking those too would turn
the whole ingest pipeline into a no-op, since the catalog currently holds zero
Tier 1 entries.

Usage
-----
    from lib.license_gate import is_fulltext_allowed, assert_fulltext_allowed

    if not is_fulltext_allowed(entry.get("license_type")):
        return None          # fall through to a metadata-only stub

    assert_fulltext_allowed(gid, entry.get("license_type"))  # raises
"""
from __future__ import annotations

import json
from pathlib import Path

#: Repo root, derived from this file's location (scripts/lib/license_gate.py).
_ROOT = Path(__file__).resolve().parent.parent.parent
DEFAULT_CATALOG = _ROOT / "content" / "samples" / "guidelines-index.json"


class LicenseGateError(RuntimeError):
    """Raised when a caller tries to persist full text for a non-Tier-1 entry."""


#: Tokens whose full text may be stored and displayed in-app.
#: Mirrors `docs/GUIDELINE_LICENSE_TIERS.md` Tier 1 and the `LicenseType` union
#: in `mobile/src/lib/api.ts`. Keep the three in sync when adding a token.
#:
#: Deliberately EXCLUDED:
#:   - PUBLIC_NURI_CANDIDATE — policy §Tier 1 requires clinical-validator +
#:     legal-counsel promotion to PUBLIC_NURI first. "Candidate" is not consent.
#:   - CC_BY_NC / CC_BY_NC_ND — non-commercial restriction; Tier 2, negotiate.
#:   - PROPRIETARY / UNKNOWN — Tier 3 / unassessed.
FULLTEXT_ALLOWED_LICENSES: frozenset[str] = frozenset(
    {
        "PUBLIC_NURI",
        "CC_BY",
        "CC_BY_ND",
        "PUBLIC_DOMAIN_US_GOV",
    }
)

#: Publisher-name fragments that are Tier 3 by policy regardless of the license
#: token currently recorded. Used by the audit sweep and as a belt-and-braces
#: check when `license_type` is still UNKNOWN because nobody has assessed it.
#: Matching is case-insensitive substring against the entry's society name.
TIER3_PUBLISHER_MARKERS: tuple[str, ...] = (
    "ACC / AHA",
    "ACC/AHA",
    "AHA",
    "ESC",
    "IDSA",
    "ASH",
    "ATS",
    "ADA",
    "JAMA",
    "KDIGO",
    "SCCM",
    "GOLD",
    "GINA",
)

#: `_status` values that indicate a body holds extracted full text rather than
#: a metadata-only placeholder.
FULLTEXT_BODY_STATUSES: frozenset[str] = frozenset({"ingested-pdf", "ingested-html"})


def is_fulltext_allowed(license_type: str | None) -> bool:
    """True when this license permits storing/displaying extracted full text.

    A missing or empty license is treated as NOT allowed — unassessed content is
    unassessed risk, and the catalog defaults to `UNKNOWN`.
    """
    if not license_type:
        return False
    return license_type in FULLTEXT_ALLOWED_LICENSES


def assert_fulltext_allowed(guideline_id: str, license_type: str | None) -> None:
    """Raise `LicenseGateError` unless full text may be persisted for this entry.

    Use at any point that is about to write extracted prose to disk.
    """
    if is_fulltext_allowed(license_type):
        return
    raise LicenseGateError(
        f"[license-gate] refusing to write full text for {guideline_id!r}: "
        f"license_type={license_type or 'UNKNOWN'!r} is not Tier 1. "
        f"Allowed: {sorted(FULLTEXT_ALLOWED_LICENSES)}. "
        f"See docs/GUIDELINE_LICENSE_TIERS.md — Tier 2 needs a signed society "
        f"licence, Tier 3 is link-only permanently."
    )


def looks_like_tier3_publisher(society_name: str | None) -> bool:
    """Heuristic: does this society name belong to a known Tier 3 publisher?

    Advisory only — drives audit reporting, never silently rewrites a license.
    """
    if not society_name:
        return False
    haystack = society_name.upper()
    return any(marker.upper() in haystack for marker in TIER3_PUBLISHER_MARKERS)


_LICENSE_INDEX_CACHE: dict[str, dict[str, str]] = {}


def load_license_index(catalog_path: Path | None = None) -> dict[str, str]:
    """Map guideline id → license_type, read from the catalog. Cached per path.

    Entries missing a `license_type` are recorded as "UNKNOWN" so callers get a
    closed-by-default answer rather than a KeyError.
    """
    path = Path(catalog_path) if catalog_path else DEFAULT_CATALOG
    key = str(path)
    cached = _LICENSE_INDEX_CACHE.get(key)
    if cached is not None:
        return cached
    data = json.loads(path.read_text(encoding="utf-8"))
    index = {
        g["id"]: (g.get("license_type") or "UNKNOWN")
        for g in data.get("guidelines", [])
        if g.get("id")
    }
    _LICENSE_INDEX_CACHE[key] = index
    return index


def is_fulltext_allowed_for_id(
    guideline_id: str, catalog_path: Path | None = None
) -> bool:
    """Licence check by guideline id, for callers that don't hold the entry dict.

    An id absent from the catalog is NOT allowed — if we can't prove the licence,
    we don't write the text.
    """
    return is_fulltext_allowed(load_license_index(catalog_path).get(guideline_id))


def body_holds_fulltext(body: dict) -> bool:
    """True when a loaded body dict contains extracted full text.

    Two independent signals, either sufficient:
      1. `_status` marks it as ingested from a source document.
      2. It carries PDF-extraction provenance (`_source_pdf` / `_pages_extracted`).
    """
    if body.get("_status") in FULLTEXT_BODY_STATUSES:
        return True
    return bool(body.get("_source_pdf") or body.get("_pages_extracted"))
