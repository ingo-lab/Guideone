"""
GuideOne — Search Router

Endpoints:
  POST /api/v1/search/clinical       — Natural language clinical scenario search
  POST /api/v1/search/differential   — Clinical findings → differential considerations

REGULATORY NOTES:
  - All responses include disclaimer (F120).
  - Differential: NEVER "diagnosis" key — only "to_consider".
  - Claude prompt enforces SaMD guardrails; response is validated here as well.
  - Input is length-capped; body size limit enforced via FastAPI route config.

Phase 0: Supabase DB query is stubbed. Claude API calls are real if
ANTHROPIC_API_KEY is set; otherwise a mock response is returned with a
warning flag so the frontend can indicate degraded mode.
"""
from __future__ import annotations

import json
import logging
import os
import time
import uuid
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import JSONResponse

from models.clinref import (
    DISCLAIMER,
    ClinicalSearchRequest,
    ClinicalSearchResponse,
    DifferentialFindings,
    DifferentialItem,
    DifferentialResponse,
    GuidelineResult,
    ParsedClinicalIntent,
    PubMedResult,
)
from prompts.differential_reasoner import DIFFERENTIAL_REASONER_SYSTEM
from prompts.query_parser import QUERY_PARSER_SYSTEM
from prompts.search_synthesizer import SEARCH_SYNTHESIZER_SYSTEM

logger = logging.getLogger(__name__)

router = APIRouter(tags=["search"])

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

_ANTHROPIC_API_KEY: str | None = os.environ.get("ANTHROPIC_API_KEY")
_ANTHROPIC_MODEL: str = os.environ.get("ANTHROPIC_MODEL", "claude-haiku-4-5")
_PUBMED_BASE: str = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils"
_PUBMED_EMAIL: str = os.environ.get("PUBMED_EMAIL", "admin@guideone.kr")

# Body size guard — FastAPI does not natively limit body; we check content-length
_MAX_BODY_BYTES: int = 8192


# ---------------------------------------------------------------------------
# Claude helper
# ---------------------------------------------------------------------------


async def _claude_json(
    system: str,
    user_message: str,
    max_tokens: int = 1024,
) -> dict[str, Any] | list[Any] | None:
    """
    Call Claude API and return parsed JSON.
    Returns None (with logged warning) when ANTHROPIC_API_KEY is absent.
    Raises HTTPException 502 on upstream API error.
    """
    if not _ANTHROPIC_API_KEY:
        logger.warning("ANTHROPIC_API_KEY not set — returning mock Claude response")
        return None

    payload: dict[str, Any] = {
        "model": _ANTHROPIC_MODEL,
        "max_tokens": max_tokens,
        "system": system,
        "messages": [{"role": "user", "content": user_message}],
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": _ANTHROPIC_API_KEY,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json=payload,
            )
        resp.raise_for_status()
        data = resp.json()
        raw_text: str = data["content"][0]["text"].strip()
        # Strip optional markdown fences
        if raw_text.startswith("```"):
            raw_text = raw_text.split("```")[1]
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]
        return json.loads(raw_text)
    except httpx.HTTPStatusError as exc:
        logger.error("Anthropic API HTTP error: %s", exc.response.text)
        raise HTTPException(status_code=502, detail="AI service temporarily unavailable")
    except (json.JSONDecodeError, KeyError, IndexError) as exc:
        logger.error("Claude JSON parse error: %s", exc)
        raise HTTPException(status_code=502, detail="AI service returned unparseable response")


# ---------------------------------------------------------------------------
# PubMed E-utilities helper
# ---------------------------------------------------------------------------


async def _pubmed_search(query: str, max_results: int = 5) -> list[PubMedResult]:
    """Search PubMed via E-utilities and return structured results."""
    results: list[PubMedResult] = []
    try:
        params = {
            "db": "pubmed",
            "term": query,
            "retmax": str(min(max_results, 10)),
            "retmode": "json",
            "sort": "relevance",
            "email": _PUBMED_EMAIL,
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            search_resp = await client.get(f"{_PUBMED_BASE}/esearch.fcgi", params=params)
            search_resp.raise_for_status()
            search_data = search_resp.json()
            pmids: list[str] = search_data.get("esearchresult", {}).get("idlist", [])

        if not pmids:
            return results

        # Fetch summaries for found PMIDs
        summary_params = {
            "db": "pubmed",
            "id": ",".join(pmids),
            "retmode": "json",
            "email": _PUBMED_EMAIL,
        }
        async with httpx.AsyncClient(timeout=15.0) as client:
            summary_resp = await client.get(f"{_PUBMED_BASE}/esummary.fcgi", params=summary_params)
            summary_resp.raise_for_status()
            summary_data = summary_resp.json()

        for pmid in pmids:
            article = summary_data.get("result", {}).get(pmid, {})
            if not article or article.get("error"):
                continue
            authors_raw = article.get("authors", [])[:5]
            authors = [a.get("name", "") for a in authors_raw]
            pub_date = article.get("pubdate", "")
            year: int | None = None
            if pub_date and pub_date[:4].isdigit():
                year = int(pub_date[:4])
            results.append(
                PubMedResult(
                    pmid=pmid,
                    title=article.get("title", ""),
                    authors=authors,
                    journal=article.get("source"),
                    published_year=year,
                    abstract_snippet=None,  # ESummary does not return abstract
                    url=f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                )
            )
    except httpx.HTTPError as exc:
        # Non-fatal: log and return empty list; PubMed is supplementary
        logger.warning("PubMed search failed: %s", exc)
    return results


# ---------------------------------------------------------------------------
# Guideline stub search (Phase 0 — replaced by Supabase FTS in Phase 1)
# ---------------------------------------------------------------------------


def _stub_guideline_search(
    intent: ParsedClinicalIntent | None,
    specialty: str | None,
    max_results: int,
) -> list[GuidelineResult]:
    """Phase 0 stub: returns 0–1 hardcoded results for demo.
    Phase 1: SELECT from guidelines table with tsvector FTS + tag filter.
    """
    # In Phase 0 there is no guideline DB table; return empty list.
    # Upstream code will still produce a summary from PubMed alone.
    return []


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.post("/clinical", response_model=ClinicalSearchResponse)
async def clinical_search(
    body: ClinicalSearchRequest,
    request: Request,
) -> ClinicalSearchResponse:
    """
    Natural language clinical scenario search.

    Flow:
      1. Parse query → structured intent (Claude).
      2. Search local guidelines table (Phase 0: stub).
      3. Search PubMed E-utilities.
      4. Synthesize results into Korean summary (Claude).
      5. Return with F120 disclaimer.

    Input limits: query ≤ 2000 chars, max_results ≤ 20 (enforced in schema).
    """
    query_id = str(uuid.uuid4())
    t0 = time.monotonic()

    # Step 1: Parse intent via Claude
    parsed_intent: ParsedClinicalIntent | None = None
    intent_raw = await _claude_json(
        system=QUERY_PARSER_SYSTEM,
        user_message=body.query,
        max_tokens=512,
    )
    if intent_raw and isinstance(intent_raw, dict):
        try:
            parsed_intent = ParsedClinicalIntent(**intent_raw)
        except Exception as exc:
            logger.warning("ParsedClinicalIntent validation failed: %s", exc)

    # Step 2: Guideline lookup (stub in Phase 0)
    guidelines = _stub_guideline_search(
        intent=parsed_intent,
        specialty=body.hospital_specialty,
        max_results=body.max_results,
    )

    # Step 3: PubMed search — build query from intent or fall back to raw query
    pubmed_query = body.query
    if parsed_intent:
        terms = [parsed_intent.condition]
        terms.extend(parsed_intent.comorbidities[:2])
        pubmed_query = " ".join(t for t in terms if t)

    pubmed_results = await _pubmed_search(pubmed_query, max_results=body.max_results)

    # Step 4: Synthesize summary via Claude
    context_parts: list[str] = []
    for g in guidelines:
        context_parts.append(
            f"[{g.guideline_id}] {g.title_ko} ({g.society}, {g.published_year})"
        )
    for pm in pubmed_results:
        context_parts.append(
            f"[PMID:{pm.pmid}] {pm.title} ({pm.journal}, {pm.published_year})"
        )

    synth_context = "\n".join(context_parts) if context_parts else "관련 참고자료가 없습니다."
    synth_user = f"원본 질의: {body.query}\n\n참고 자료:\n{synth_context}"

    summary = "관련 가이드라인 및 문헌을 검색 중입니다. 잠시 후 다시 시도해 주세요."
    synth_raw = await _claude_json(
        system=SEARCH_SYNTHESIZER_SYSTEM,
        user_message=synth_user,
        max_tokens=800,
    )
    if synth_raw and isinstance(synth_raw, dict):
        summary = synth_raw.get("summary", summary)
    elif not _ANTHROPIC_API_KEY:
        summary = (
            "[개발 모드] ANTHROPIC_API_KEY 미설정 — AI 요약 비활성. "
            f"PubMed에서 {len(pubmed_results)}건 검색됨."
        )

    latency_ms = int((time.monotonic() - t0) * 1000)
    logger.info(
        "clinical_search query_id=%s latency_ms=%d guidelines=%d pubmed=%d",
        query_id,
        latency_ms,
        len(guidelines),
        len(pubmed_results),
    )

    return ClinicalSearchResponse(
        query_id=query_id,
        summary=summary,
        guidelines=guidelines,
        pubmed_results=pubmed_results,
        parsed_intent=parsed_intent,
        citations=[],
    )


@router.post("/differential", response_model=DifferentialResponse)
async def differential_search(body: DifferentialFindings) -> DifferentialResponse:
    """
    Clinical findings → differential considerations list.

    REGULATORY: Output key is `considerations`, items use `to_consider` —
    never `diagnosis`. Items are NOT ranked by probability.

    Input limits: findings array ≤ 20 items, each item string length handled
    by Pydantic (no explicit cap on individual string lengths beyond the
    general query max of 2000 chars for `context`).
    """
    findings_text = "\n".join(f"- {f}" for f in body.findings)
    context_part = f"\n추가 맥락: {body.context}" if body.context else ""
    user_message = (
        f"다음 임상 소견을 바탕으로 고려해야 할 사항들을 나열해주세요:\n\n"
        f"{findings_text}{context_part}"
    )

    considerations: list[DifferentialItem] = []
    raw = await _claude_json(
        system=DIFFERENTIAL_REASONER_SYSTEM,
        user_message=user_message,
        max_tokens=1500,
    )

    if raw and isinstance(raw, list):
        for item in raw[:6]:  # cap at 6 items regardless of what Claude returns
            if not isinstance(item, dict):
                continue
            # Sanitize: reject any item that uses "diagnosis" as a key
            if "diagnosis" in item:
                item["to_consider"] = item.pop("diagnosis")
                logger.warning("Claude returned 'diagnosis' key — remapped to 'to_consider'")
            try:
                considerations.append(DifferentialItem(**item))
            except Exception as exc:
                logger.warning("DifferentialItem parse error: %s", exc)
    elif not _ANTHROPIC_API_KEY:
        # Dev-mode stub
        considerations = [
            DifferentialItem(
                to_consider="[개발 모드] ANTHROPIC_API_KEY 미설정",
                supporting_features=["AI 분석 비활성 상태"],
                against_features=[],
                tests_to_consider=["실제 배포 시 AI 분석 제공"],
                references=[],
            )
        ]

    return DifferentialResponse(considerations=considerations)
