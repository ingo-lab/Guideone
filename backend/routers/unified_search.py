"""
GuideOne — Unified Search Router

Round 116: Cross-content-type search endpoint for the guidelines tab.

Endpoint:
  GET /api/v1/search/unified?q=&type=&limit=

Searches across:
  - guideline    → content/samples/guidelines-index.json
  - score        → calculator registry in routers/calculators.py
  - insurance    → content/samples/insurance-multi.json
  - drug         → drug list from routers/dosing.py
  - learning     → stub (returns empty, wired in Phase 1)

Algorithm: case-insensitive substring scoring:
  Title match:    10 pts
  Society match:   5 pts
  Tag/keyword:     3 pts
  Subtitle/desc:   1 pt

Type diversity bias: when type=all, cap same-type results so at most
~60% of top-20 are from a single source. This prevents guidelines
(665 entries) from drowning out scores/drugs (10-15 entries).

F120: disclaimer present on every response.
No AI calls — pure local data for fast response.
"""
from __future__ import annotations

import json
import logging
import os
from pathlib import Path
from typing import Any, Literal

from fastapi import APIRouter, Query

from lib.role_ranking import rerank_by_segment
from models.clinref import DISCLAIMER, DisclaimerMixin
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

router = APIRouter(tags=["search"])

# ---------------------------------------------------------------------------
# Seed data loading
# ---------------------------------------------------------------------------

_ROOT = Path(__file__).resolve().parent.parent.parent
_SAMPLES = _ROOT / "content" / "samples"


def _load_guidelines() -> list[dict[str, Any]]:
    path = _SAMPLES / "guidelines-index.json"
    if not path.exists():
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("guidelines", [])


def _load_insurance() -> list[dict[str, Any]]:
    # Union of legacy stemi-insurance-cards + insurance-multi
    out: list[dict[str, Any]] = []
    seen: set[str] = set()
    for fname in ("stemi-insurance-cards.json", "insurance-multi.json"):
        p = _SAMPLES / fname
        if p.exists():
            data = json.loads(p.read_text(encoding="utf-8"))
            for card in data.get("insurance_cards", []):
                cid = card.get("id", "")
                if cid not in seen:
                    out.append(card)
                    seen.add(cid)
    return out


# Calculator registry (import lazily to avoid circular import at module level)
def _load_calculators() -> list[dict[str, Any]]:
    """Build a lightweight list from the calculators registry."""
    from routers.calculators import _CALCULATORS  # noqa: PLC0415
    out: list[dict[str, Any]] = []
    for calc_id, meta in _CALCULATORS.items():
        out.append({
            "id": calc_id,
            "name_ko": meta.name_ko,
            "name_en": meta.name_en,
            "description_ko": meta.description_ko,
            "specialty": meta.specialty,
        })
    return out


def _load_drugs() -> list[dict[str, Any]]:
    """Build a lightweight list from the dosing drug database."""
    from routers.dosing import _DOSING_DB  # noqa: PLC0415
    out: list[dict[str, Any]] = []
    for key, entries in _DOSING_DB.items():
        if not entries:
            continue
        e = entries[0]
        out.append({
            "id": f"drug_{key}",
            "key": key,
            "name_ko": e.drug_name_ko,
            "name_en": e.drug_name_en,
            "indication": e.indication,
        })
    return out


# Pre-load at import time (fast — all in-memory / local JSON)
_GUIDELINES: list[dict[str, Any]] = _load_guidelines()
_INSURANCE: list[dict[str, Any]] = _load_insurance()

# ---------------------------------------------------------------------------
# Response models
# ---------------------------------------------------------------------------

SearchType = Literal["all", "guideline", "score", "insurance", "drug", "learning"]

ContentSource = Literal["local", "partial", "full"]


class SearchResultItem(BaseModel):
    id: str
    type: str
    title_ko: str
    title_en: str | None = None
    subtitle: str | None = None
    society: str | None = None
    year: int | None = None
    tags: list[str] = Field(default_factory=list)
    score_tier: str | None = None
    href: str | None = None


class UnifiedSearchResponse(DisclaimerMixin):
    results: list[SearchResultItem]
    total: int
    source: ContentSource = "local"
    query: str
    type_filter: str


# ---------------------------------------------------------------------------
# Scoring helpers
# ---------------------------------------------------------------------------

_MAX_LIMIT = 50


def _score_match(haystack: str, needle: str) -> int:
    """Return match score for needle against haystack (case-insensitive)."""
    if not needle or not haystack:
        return 0
    return 10 if needle in haystack.lower() else 0


def _search_score(item: dict[str, Any], q: str) -> int:
    """Compute relevance score for a unified search item."""
    ql = q.strip().lower()
    score = 0

    title_ko = item.get("title_ko", "").lower()
    title_en = (item.get("title_en") or "").lower()
    subtitle = (item.get("subtitle") or "").lower()
    society = (item.get("society") or "").lower()
    tags = " ".join(item.get("tags", [])).lower()

    if ql in title_ko or ql in title_en:
        score += 10
    if ql in society:
        score += 5
    if ql in tags:
        score += 3
    if ql in subtitle:
        score += 1

    return score


# ---------------------------------------------------------------------------
# Per-source search functions
# ---------------------------------------------------------------------------


def _search_guidelines(q: str, limit: int) -> list[SearchResultItem]:
    ql = q.strip().lower()
    scored: list[tuple[int, dict[str, Any]]] = []

    for g in _GUIDELINES:
        society_obj = g.get("society", {})
        society_name = ""
        if isinstance(society_obj, dict):
            society_name = society_obj.get("name_ko", "") + " " + society_obj.get("name_en", "")
        elif isinstance(society_obj, str):
            society_name = society_obj

        keywords_ko = g.get("keywords_ko", [])
        tags_text = " ".join(keywords_ko).lower()

        item_score = 0
        title_ko = g.get("title_ko", "").lower()
        title_en = (g.get("title_en") or "").lower()
        specialty_ko = (g.get("specialty_ko") or "").lower()
        specialty = (g.get("specialty") or "").lower()

        if ql:
            if ql in title_ko or ql in title_en:
                item_score += 10
            if ql in society_name.lower():
                item_score += 5
            if ql in tags_text:
                item_score += 3
            if ql in specialty_ko or ql in specialty:
                item_score += 1

            if item_score == 0:
                continue  # no match — skip
        else:
            # Empty query: return featured (high-priority) items
            item_score = g.get("priority", 0)

        scored.append((item_score, g))

    scored.sort(key=lambda x: -x[0])

    results: list[SearchResultItem] = []
    for _s, g in scored[:limit]:
        society_obj = g.get("society", {})
        if isinstance(society_obj, dict):
            society_str = society_obj.get("name_ko")
        else:
            society_str = str(society_obj)

        results.append(SearchResultItem(
            id=g["id"],
            type="guideline",
            title_ko=g.get("title_ko", ""),
            title_en=g.get("title_en"),
            subtitle=g.get("specialty_ko"),
            society=society_str,
            year=g.get("publication_year"),
            tags=g.get("keywords_ko", [])[:5],
            href=g.get("official_url"),
        ))

    return results


def _search_scores(q: str, limit: int) -> list[SearchResultItem]:
    ql = q.strip().lower()
    calcs = _load_calculators()

    scored: list[tuple[int, dict[str, Any]]] = []
    for c in calcs:
        item_score = 0
        name_ko = c.get("name_ko", "").lower()
        name_en = c.get("name_en", "").lower()
        desc = c.get("description_ko", "").lower()
        specialty = c.get("specialty", "").lower()

        if ql:
            if ql in name_ko or ql in name_en:
                item_score += 10
            if ql in specialty:
                item_score += 5
            if ql in desc:
                item_score += 1
            if item_score == 0:
                continue
        else:
            item_score = 1  # return all calculators on empty query

        scored.append((item_score, c))

    scored.sort(key=lambda x: -x[0])

    return [
        SearchResultItem(
            id=c["id"],
            type="score",
            title_ko=c["name_ko"],
            title_en=c["name_en"],
            subtitle=c.get("description_ko"),
            society=None,
            year=None,
            tags=[c.get("specialty", "")],
            score_tier=c["id"],
            href=f"/api/v1/calculators/{c['id']}/compute",
        )
        for _, c in scored[:limit]
    ]


def _search_insurance(q: str, limit: int) -> list[SearchResultItem]:
    ql = q.strip().lower()
    scored: list[tuple[int, dict[str, Any]]] = []

    for card in _INSURANCE:
        item_score = 0
        name_ko = card.get("name_ko", "").lower()
        name_en = (card.get("name_en") or "").lower()
        category = (card.get("category_ko") or "").lower()
        edi = (card.get("edi_code") or "").lower()
        kdc = (card.get("kdc_code") or "").lower()

        if ql:
            if ql in name_ko or ql in name_en:
                item_score += 10
            if ql in category:
                item_score += 5
            if ql in edi or ql in kdc:
                item_score += 3
            if item_score == 0:
                continue
        else:
            item_score = 1

        scored.append((item_score, card))

    scored.sort(key=lambda x: -x[0])

    return [
        SearchResultItem(
            id=card["id"],
            type="insurance",
            title_ko=card.get("name_ko", ""),
            title_en=card.get("name_en"),
            subtitle=card.get("category_ko"),
            society=None,
            year=None,
            tags=[
                t for t in [card.get("coverage_class"), card.get("category_ko")] if t
            ],
            href=f"/api/v1/insurance/{card['id']}",
        )
        for _, card in scored[:limit]
    ]


def _search_drugs(q: str, limit: int) -> list[SearchResultItem]:
    ql = q.strip().lower()
    drugs = _load_drugs()
    scored: list[tuple[int, dict[str, Any]]] = []

    for d in drugs:
        item_score = 0
        name_ko = d.get("name_ko", "").lower()
        name_en = d.get("name_en", "").lower()
        indication = (d.get("indication") or "").lower()

        if ql:
            if ql in name_ko or ql in name_en:
                item_score += 10
            if ql in indication:
                item_score += 3
            if item_score == 0:
                continue
        else:
            item_score = 1

        scored.append((item_score, d))

    scored.sort(key=lambda x: -x[0])

    return [
        SearchResultItem(
            id=d["id"],
            type="drug",
            title_ko=d["name_ko"],
            title_en=d["name_en"],
            subtitle=d.get("indication"),
            href=f"/api/v1/dosing/lookup?drug={d['key']}",
        )
        for _, d in scored[:limit]
    ]


def _search_learning(_q: str, _limit: int) -> list[SearchResultItem]:
    """Phase 0 stub — learning content index wired in Phase 1."""
    return []


# ---------------------------------------------------------------------------
# Main search dispatcher
# ---------------------------------------------------------------------------


def _run_search(
    q: str,
    type_filter: SearchType,
    limit: int,
) -> list[SearchResultItem]:
    """Run search across requested content types and return ranked results."""

    if type_filter == "guideline":
        return _search_guidelines(q, limit)
    if type_filter == "score":
        return _search_scores(q, limit)
    if type_filter == "insurance":
        return _search_insurance(q, limit)
    if type_filter == "drug":
        return _search_drugs(q, limit)
    if type_filter == "learning":
        return _search_learning(q, limit)

    # type_filter == "all" — collect from all sources then merge + diversity-rank
    per_source_limit = max(limit, 30)  # over-fetch so diversity bias has room

    all_results: list[SearchResultItem] = (
        _search_guidelines(q, per_source_limit)
        + _search_scores(q, per_source_limit)
        + _search_insurance(q, per_source_limit)
        + _search_drugs(q, per_source_limit)
        + _search_learning(q, per_source_limit)
    )

    if not q.strip():
        # Empty query: interleave a few from each type for discovery
        return _interleave_by_type(all_results, limit)

    # Diversity bias: score items already penalises by relevance.
    # Additionally cap same-type dominance: max 60% of top-N from one type.
    return _diversity_cap(all_results, limit, cap_fraction=0.6)


def _interleave_by_type(
    items: list[SearchResultItem],
    limit: int,
) -> list[SearchResultItem]:
    """For empty-query discovery: interleave up to 3 items per type."""
    buckets: dict[str, list[SearchResultItem]] = {}
    for item in items:
        buckets.setdefault(item.type, []).append(item)

    out: list[SearchResultItem] = []
    per_type = max(3, limit // max(len(buckets), 1))
    for _type, bucket in buckets.items():
        out.extend(bucket[:per_type])

    return out[:limit]


def _diversity_cap(
    items: list[SearchResultItem],
    limit: int,
    cap_fraction: float,
) -> list[SearchResultItem]:
    """Return top-`limit` items with type diversity bias.

    No single type contributes more than `cap_fraction` of the total output.
    Items are processed in their existing order (already relevance-sorted).
    """
    max_per_type = max(1, int(limit * cap_fraction))
    type_counts: dict[str, int] = {}
    out: list[SearchResultItem] = []

    for item in items:
        cnt = type_counts.get(item.type, 0)
        if cnt >= max_per_type:
            continue
        out.append(item)
        type_counts[item.type] = cnt + 1
        if len(out) >= limit:
            break

    # If diversity cap left us short, fill remaining from overflow
    if len(out) < limit:
        seen_ids = {i.id for i in out}
        for item in items:
            if len(out) >= limit:
                break
            if item.id not in seen_ids:
                out.append(item)
                seen_ids.add(item.id)

    return out[:limit]


# ---------------------------------------------------------------------------
# Role-aware re-ranking (Round 215)
# ---------------------------------------------------------------------------


def _apply_segment_rerank(
    results: list[SearchResultItem],
    segment: str | None,
) -> list[SearchResultItem]:
    """Stably re-order `results` by the caller's role `segment`.

    Delegates ordering to the pure, dependency-free `rerank_by_segment`. The
    pure module operates on plain dicts; here we serialize each item to a dict
    (with a stable index marker), let the pure reranker compute the new order,
    then reorder the ORIGINAL pydantic objects accordingly. The objects
    themselves are never re-validated or mutated.

    When `segment` is None or unknown, the pure reranker returns the dicts in
    their original order, so the original list is returned unchanged.
    """
    if segment is None:
        # Fast path: byte-identical to pre-Round-215 behaviour. No re-rank call.
        return results

    indexed = [{"__idx": i, "type": r.type, "tags": r.tags,
                "subtitle": r.subtitle, "society": r.society,
                "title_ko": r.title_ko, "title_en": r.title_en}
               for i, r in enumerate(results)]
    reranked = rerank_by_segment(indexed, segment)
    return [results[d["__idx"]] for d in reranked]


# ---------------------------------------------------------------------------
# Route
# ---------------------------------------------------------------------------


@router.get("/unified", response_model=UnifiedSearchResponse)
def unified_search(
    q: str = Query(default="", max_length=500, description="Search query (empty = featured items)"),
    type: SearchType = Query(default="all", description="Content type filter"),
    limit: int = Query(default=20, ge=1, le=_MAX_LIMIT, description="Maximum results"),
    segment: str | None = Query(
        default=None,
        max_length=50,
        description=(
            "Optional user role segment (student / intern / r1..r4 / fellow / "
            "attending / researcher / private). When provided, results are "
            "stably re-ranked to surface role-relevant content. Omit (default) "
            "for the standard relevance ordering — behaviour is unchanged."
        ),
    ),
) -> UnifiedSearchResponse:
    """
    Unified cross-content search.

    Searches across guidelines, scores, insurance cards, drugs, and (Phase 1)
    learning content. Pure local search — no AI calls. Fast.

    Returns results ranked by relevance with type diversity bias when type=all.
    When the optional `segment` param is supplied, results are additionally
    re-ranked (stably) by role preference; when omitted the ordering is the
    standard relevance ordering (no behaviour change for existing clients).
    Disclaimer (F120) is always included in the response.
    """
    results = _run_search(q=q, type_filter=type, limit=limit)
    results = _apply_segment_rerank(results, segment)

    logger.info(
        "unified_search q=%r type=%s limit=%d segment=%s results=%d",
        q,
        type,
        limit,
        segment,
        len(results),
    )

    return UnifiedSearchResponse(
        results=results,
        total=len(results),
        source="local",
        query=q,
        type_filter=type,
    )
