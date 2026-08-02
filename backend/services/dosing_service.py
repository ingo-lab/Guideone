"""
GuideOne — Dosing Reference Service

Pure business logic for the guideline-based drug dosing lookup, extracted
from routers/dosing.py (Round M1 service-layer extraction — see
docs/SPEC_MCP_API.md §4-5).

REGULATORY LANGUAGE RULES (enforced in code + data):
  - NEVER use "recommend", "prescribe", "권고합니다", "처방하세요".
  - All dose ranges are described as "가이드라인 기준 ... 범위".
  - Warning copy uses "주의", "참고" — not action verbs.
  - F120 disclaimer injected via DosingLookupResponse (DisclaimerMixin).

Data: 10 commonly used drugs with renal/hepatic adjustment notes.
Source: publicly available prescribing information summaries (non-copyrighted
        dose range facts). No verbatim text from any drug label is reproduced.

Phase 0: static in-memory data. Phase 1: PostgreSQL drug_dosing table with
         full CRUD and HIRA generic code linkage.
"""
from __future__ import annotations

import logging

from models.clinref import DosingLookupResponse
from services.dosing_data import DOSING_DB, DRUG_ALIASES

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# Domain exceptions — routers/MCP tools translate these to transport errors.
# ---------------------------------------------------------------------------


class DrugNotFoundError(Exception):
    """Raised when a drug query does not resolve to a known drug key."""

    def __init__(self, drug: str, available_drugs: list[str]) -> None:
        self.drug = drug
        self.available_drugs = available_drugs
        super().__init__(f"drug not found: {drug}")


def _resolve_drug(drug_query: str) -> str | None:
    """Resolve a drug query string to a canonical key."""
    normalized = drug_query.strip().lower()
    return DRUG_ALIASES.get(normalized) or DRUG_ALIASES.get(drug_query.strip())


# ---------------------------------------------------------------------------
# Public service API
# ---------------------------------------------------------------------------


def lookup(
    drug: str,
    condition: str | None = None,
    egfr: float | None = None,
) -> DosingLookupResponse:
    """
    Guideline-based dosing reference lookup.

    Returns dose ranges and adjustment notes. Language is strictly
    '가이드라인 기준 범위' — no "recommend" or "prescribe". Raises
    DrugNotFoundError when `drug` does not resolve to a known entry —
    callers translate this to a transport-specific error (e.g. HTTP 404).

    Phase 0: static data. Phase 1: PostgreSQL drug_dosing table with HIRA
    generic code linkage and quarterly update workflow.
    """
    key = _resolve_drug(drug)
    if key is None:
        raise DrugNotFoundError(drug, available_drugs=sorted(set(DRUG_ALIASES.values())))

    dosing_entries = DOSING_DB.get(key, [])

    # Filter by condition if provided (simple keyword match — Phase 1: FTS)
    if condition:
        cond_lower = condition.lower()
        filtered = [
            d for d in dosing_entries
            if cond_lower in d.indication.lower()
            or cond_lower in d.drug_name_ko.lower()
            or cond_lower in d.drug_name_en.lower()
        ]
        # Fall back to all entries if no condition match found
        dosing_entries = filtered or dosing_entries

    logger.info("dosing_lookup drug=%s key=%s egfr=%s", drug, key, egfr)

    return DosingLookupResponse(
        drug=drug,
        condition=condition,
        egfr=egfr,
        dosing_info=dosing_entries[:5],
    )
