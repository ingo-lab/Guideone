"""
GuideOne — Role-aware content re-ranking (PURE module).

Round 215: segment-aware ranking preferences for unified search results.

WHY THIS MODULE IS PURE (no fastapi / pydantic / supabase / sqlalchemy imports):
  The live Cloud Run API runs on Python 3.12, but the local dev box is 3.9.6
  with no venv. By keeping the core ranking logic dependency-free, it can be
  unit-tested under Python 3.9 with nothing but `pytest`, and it can never
  regress the production import graph.

DESIGN CONTRACT (zero-regression):
  rerank_by_segment(results, segment) is a *pure, stable, additive* re-rank.
    - segment is None        -> results returned UNCHANGED (same order).
    - segment is unknown     -> results returned UNCHANGED (same order).
    - segment is known       -> apply a small additive boost per item based on
                                its type / tags / subtitle / society, then sort
                                STABLY (descending boost; ties keep original
                                relevance order).
  The function NEVER drops, mutates, or reorders-within-ties the input items.
  It returns a NEW list of NEW dicts (immutable w.r.t. caller's objects).

The router only re-ranks when `segment` is explicitly supplied. When absent
(the default), the router does not call this module at all, so behaviour is
byte-identical to the pre-Round-215 endpoint for every existing client.
"""
from __future__ import annotations

from typing import Any, Dict, List, Optional

# ---------------------------------------------------------------------------
# Tuning constants — small additive boosts so role preference re-orders WITHIN
# a relevance band without ever overriding strong relevance signal entirely.
# ---------------------------------------------------------------------------

# Boost granted when an item's content `type` matches a segment-preferred type.
_TYPE_BOOST: float = 2.0

# Boost granted when a preferred *keyword* appears in the item's category-ish
# free-text fields (tags / subtitle / society / titles). Weaker than a type
# match because it is a fuzzier signal.
_KEYWORD_BOOST: float = 1.0

# A single item is capped so multiple keyword hits cannot dwarf relevance.
_MAX_KEYWORD_BOOST: float = 2.0


# ---------------------------------------------------------------------------
# SEGMENT_WEIGHTS — per-role ranking preferences.
#
# Each segment maps to:
#   "types":    content `type` values (matching SearchResultItem.type, i.e.
#               guideline / score / insurance / drug / learning) that should be
#               surfaced higher for this role.
#   "keywords": lowercase substrings matched against an item's free-text
#               category fields (tags / subtitle / society / titles). These
#               capture finer-grained intent the coarse `type` cannot.
#
# Rationale per role (defensible defaults; not medical advice — purely UX):
#   student      -> learning first. Boost education/exam/guideline-overview;
#                   they study concepts and take exams.
#   intern/r1    -> hands-on floor work. Boost clinical tools / dosing /
#                   protocols / scores they apply at the bedside.
#   r2/r3/r4     -> growing autonomy; same clinical-tools bias plus guidelines.
#   fellow       -> sub-specialist depth. Boost evidence / detailed guidelines
#                   / research alongside clinical tools.
#   attending    -> oversight + evidence. Boost detailed guidelines / evidence
#                   / research; less need for basic scores.
#   researcher   -> literature first. Boost research / pubmed / evidence.
#   private      -> outpatient/개원의. Boost outpatient / dosing / chronic-care
#                   / insurance (billing matters in private practice).
# ---------------------------------------------------------------------------

SEGMENT_WEIGHTS: Dict[str, Dict[str, List[str]]] = {
    "student": {
        "types": ["learning", "guideline"],
        "keywords": [
            "education", "학습", "교육", "exam", "시험", "overview", "개요",
            "기초", "basic", "정의", "concept",
        ],
    },
    "intern": {
        "types": ["score", "drug", "guideline"],
        "keywords": [
            "protocol", "프로토콜", "dosing", "용량", "처치", "응급",
            "tool", "도구", "checklist", "체크리스트", "ward", "병동",
        ],
    },
    "r1": {
        "types": ["score", "drug", "guideline"],
        "keywords": [
            "protocol", "프로토콜", "dosing", "용량", "응급", "처치",
            "tool", "도구", "checklist", "체크리스트", "ward", "병동",
        ],
    },
    "r2": {
        "types": ["score", "guideline", "drug"],
        "keywords": [
            "protocol", "프로토콜", "dosing", "용량", "guideline", "지침",
            "tool", "도구", "management", "관리",
        ],
    },
    "r3": {
        "types": ["guideline", "score", "drug"],
        "keywords": [
            "guideline", "지침", "management", "관리", "evidence", "근거",
            "protocol", "프로토콜", "dosing", "용량",
        ],
    },
    "r4": {
        "types": ["guideline", "score", "drug"],
        "keywords": [
            "guideline", "지침", "evidence", "근거", "management", "관리",
            "detail", "상세", "protocol", "프로토콜",
        ],
    },
    "fellow": {
        "types": ["guideline", "learning", "score"],
        "keywords": [
            "evidence", "근거", "guideline", "지침", "research", "연구",
            "detail", "상세", "subspecialty", "분과", "trial", "임상시험",
        ],
    },
    "attending": {
        "types": ["guideline", "learning"],
        "keywords": [
            "evidence", "근거", "guideline", "지침", "research", "연구",
            "detail", "상세", "review", "리뷰", "trial", "임상시험",
        ],
    },
    "researcher": {
        "types": ["learning", "guideline"],
        "keywords": [
            "research", "연구", "pubmed", "evidence", "근거", "trial",
            "임상시험", "study", "논문", "meta", "메타", "review", "리뷰",
        ],
    },
    "private": {
        "types": ["drug", "insurance", "guideline"],
        "keywords": [
            "outpatient", "외래", "개원", "dosing", "용량", "chronic", "만성",
            "insurance", "보험", "billing", "청구", "처방", "급여",
        ],
    },
}

# Common aliases callers / clients may send. Mapped to a canonical key above.
# Defensive: keeps unknown -> unchanged, but recognises obvious synonyms.
_SEGMENT_ALIASES: Dict[str, str] = {
    "resident": "r1",          # bare "resident" -> treat as junior resident
    "pgy1": "intern",
    "pgy-1": "intern",
    "physician": "attending",
    "doctor": "attending",
    "개원의": "private",
    "개원": "private",
    "professor": "attending",
    "교수": "attending",
    "fellowship": "fellow",
}


# ---------------------------------------------------------------------------
# Field extraction helpers — defensive: any missing field -> empty / zero.
# ---------------------------------------------------------------------------


def _safe_str(value: Any) -> str:
    """Coerce a value to a lowercase string; None/non-str -> ''."""
    if value is None:
        return ""
    if isinstance(value, str):
        return value.lower()
    return str(value).lower()


def _keyword_haystack(item: Dict[str, Any]) -> str:
    """Build one lowercase blob from an item's category-ish free-text fields.

    Keys are read defensively: each missing key contributes nothing. Never
    raises, regardless of the shape of `item`.
    """
    parts: List[str] = []

    # tags may be a list[str]; coerce element-wise.
    tags = item.get("tags")
    if isinstance(tags, (list, tuple)):
        parts.extend(_safe_str(t) for t in tags)
    elif tags is not None:
        parts.append(_safe_str(tags))

    for key in ("subtitle", "society", "title_ko", "title_en", "category", "specialty"):
        parts.append(_safe_str(item.get(key)))

    return " ".join(p for p in parts if p)


def _normalize_segment(segment: Optional[str]) -> Optional[str]:
    """Return a canonical SEGMENT_WEIGHTS key, or None if unknown/blank."""
    if not isinstance(segment, str):
        return None
    key = segment.strip().lower()
    if not key:
        return None
    if key in SEGMENT_WEIGHTS:
        return key
    return _SEGMENT_ALIASES.get(key)


def _segment_boost(item: Dict[str, Any], prefs: Dict[str, List[str]]) -> float:
    """Compute the additive boost for one item under one segment's prefs.

    Pure + defensive: missing fields contribute zero, never raises.
    """
    boost = 0.0

    # Type match (coarse, strong signal).
    item_type = _safe_str(item.get("type"))
    preferred_types = [t.lower() for t in prefs.get("types", [])]
    if item_type and item_type in preferred_types:
        boost += _TYPE_BOOST

    # Keyword match (fuzzy, capped).
    haystack = _keyword_haystack(item)
    if haystack:
        keyword_boost = 0.0
        for kw in prefs.get("keywords", []):
            if kw and kw in haystack:
                keyword_boost += _KEYWORD_BOOST
                if keyword_boost >= _MAX_KEYWORD_BOOST:
                    keyword_boost = _MAX_KEYWORD_BOOST
                    break
        boost += keyword_boost

    return boost


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------


def rerank_by_segment(
    results: List[Dict[str, Any]],
    segment: Optional[str],
) -> List[Dict[str, Any]]:
    """Stably re-rank `results` by the given user `segment`.

    Args:
        results: a list of result dicts. Each item is expected to look like a
            serialized SearchResultItem (keys: type, tags, subtitle, society,
            title_ko, title_en, ...). Items may be missing any of these keys —
            missing fields are treated as zero boost.
        segment: the user's role segment (student / intern / r1..r4 / fellow /
            attending / researcher / private), or None.

    Returns:
        A NEW list of NEW dicts.

        - If `segment` is None or unknown: a shallow copy of the input list
          containing shallow copies of each dict, in the SAME order. (Order and
          values are identical to the input — behaviour is unchanged.)
        - Otherwise: the items re-sorted by descending segment boost, with a
          STABLE sort so items with equal boost keep their original relative
          (relevance) order. No item is added, dropped, or value-mutated.

    The input list and its dicts are never mutated.
    """
    if not isinstance(results, list):
        # Defensive: never raise on bad input — give caller back what it gave us.
        return results

    # Always return new dict objects so the caller's data is never aliased.
    copied: List[Dict[str, Any]] = [
        dict(item) if isinstance(item, dict) else item for item in results
    ]

    canonical = _normalize_segment(segment)
    if canonical is None:
        # None / unknown segment -> unchanged order, new objects.
        return copied

    prefs = SEGMENT_WEIGHTS[canonical]

    # Decorate-sort-undecorate with the original index to guarantee a stable
    # sort even on Python implementations whose sort is not documented stable
    # for our comparator. (CPython's sort IS stable, but we are explicit.)
    decorated = []
    for index, item in enumerate(copied):
        boost = _segment_boost(item, prefs) if isinstance(item, dict) else 0.0
        decorated.append((boost, index, item))

    # Sort by: boost DESC, then original index ASC (stable tie-break).
    decorated.sort(key=lambda triple: (-triple[0], triple[1]))

    return [item for _boost, _index, item in decorated]
