"""
GuideOne — Education Router

Endpoints:
  POST /api/v1/education/case/generate          — Generate fictional educational case
  POST /api/v1/education/case/{id}/submit       — Submit answer; Claude grades it
  POST /api/v1/education/questions/generate     — MCQ generation (5 questions)
  POST /api/v1/education/tutor/ask              — Medical concept Q&A

REGULATORY NOTES:
  - is_fictional=True enforced in both Pydantic model and Claude prompt.
  - No real patient data ever stored — Pydantic validator rejects PHI patterns.
  - All responses include F120 disclaimer.
  - Textbook content never reproduced verbatim (copyright compliance).

Phase 0: education_cases and education_progress tables are stubbed in-memory.
         Claude API calls are live when ANTHROPIC_API_KEY is set.
"""
from __future__ import annotations

import json
import logging
import os
import uuid
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Path

from models.clinref import (
    DISCLAIMER,
    CaseData,
    CaseFeedback,
    CaseGenerateRequest,
    CaseGenerateResponse,
    CaseSubmitRequest,
    CaseSubmitResponse,
    MCQGenerateRequest,
    MCQGenerateResponse,
    MCQItem,
    QuestionOption,
    TutorAskRequest,
    TutorAskResponse,
)
from prompts.case_generator import (
    CASE_GENERATOR_SYSTEM,
    CASE_GRADER_SYSTEM,
    MCQ_GENERATOR_SYSTEM,
    TUTOR_SYSTEM,
)

logger = logging.getLogger(__name__)

router = APIRouter(tags=["education"])

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

_ANTHROPIC_API_KEY: str | None = os.environ.get("ANTHROPIC_API_KEY")
_ANTHROPIC_MODEL: str = os.environ.get("ANTHROPIC_MODEL", "claude-haiku-4-5")

# Phase 0 in-memory stores (Phase 1: Supabase postgres tables)
_cases_store: dict[str, dict[str, Any]] = {}
_progress_store: dict[str, dict[str, Any]] = {}


# ---------------------------------------------------------------------------
# Claude helper (local to this module to avoid circular imports)
# ---------------------------------------------------------------------------


async def _claude_json(
    system: str,
    user_message: str,
    max_tokens: int = 2048,
) -> dict[str, Any] | list[Any] | None:
    if not _ANTHROPIC_API_KEY:
        logger.warning("ANTHROPIC_API_KEY not set — Claude calls disabled")
        return None

    payload: dict[str, Any] = {
        "model": _ANTHROPIC_MODEL,
        "max_tokens": max_tokens,
        "system": system,
        "messages": [{"role": "user", "content": user_message}],
    }
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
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
        if raw_text.startswith("```"):
            parts = raw_text.split("```")
            raw_text = parts[1] if len(parts) > 1 else raw_text
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]
        return json.loads(raw_text.strip())
    except httpx.HTTPStatusError as exc:
        logger.error("Anthropic API error: %s", exc.response.text[:500])
        raise HTTPException(status_code=502, detail="AI service temporarily unavailable")
    except (json.JSONDecodeError, KeyError, IndexError) as exc:
        logger.error("Claude JSON parse error: %s", exc)
        raise HTTPException(status_code=502, detail="AI service returned unparseable response")


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@router.post("/case/generate", response_model=CaseGenerateResponse, status_code=201)
async def generate_case(body: CaseGenerateRequest) -> CaseGenerateResponse:
    """
    Generate a completely fictional educational clinical case via Claude.

    `case_data.is_fictional` is enforced both at the Pydantic model layer
    and in the Claude system prompt. Any case returned without is_fictional=true
    is rejected with a 502 error.

    Difficulty levels:
      - student: classic presentation, basic labs, 1-2 teaching points
      - intern: moderate complexity, some atypical features
      - resident: complex multi-system case, nuanced reasoning required
    """
    user_prompt = (
        f"난이도: {body.difficulty}\n"
        f"전문과: {body.specialty}\n"
        f"주제: {body.topic}\n"
    )
    if body.learning_objectives:
        objectives = "\n".join(f"- {o}" for o in body.learning_objectives)
        user_prompt += f"\n학습 목표:\n{objectives}"

    raw = await _claude_json(
        system=CASE_GENERATOR_SYSTEM,
        user_message=user_prompt,
        max_tokens=2500,
    )

    if raw is None:
        # Dev mode stub when Claude is unavailable
        raw = {
            "is_fictional": True,
            "chief_complaint": "[개발 모드] 60세 남성이 흉통을 주소로 내원",
            "history": (
                "API 키 미설정으로 가상 케이스입니다. "
                "과거력: 고혈압, 당뇨. 흡연력: 30갑년."
            ),
            "vitals": {
                "bp": "150/95 mmHg",
                "hr": "88 bpm",
                "rr": "18 /min",
                "temp": "36.7°C",
                "spo2": "96% (room air)",
                "extra": {},
            },
            "physical_exam": "흉통 촉진 시 재현 없음. 심잡음 없음.",
            "labs": [
                {"name": "Troponin I", "value": "2.4", "unit": "ng/mL",
                 "reference_range": "< 0.04", "flag": "critical"},
            ],
            "imaging": [{"modality": "ECG", "finding": "V1-V4 ST 상승"}],
            "teaching_points": ["ST 상승 심근경색 응급 대응 원칙 숙지"],
            "references": ["Harrison 20판 Ch.296"],
        }

    if not isinstance(raw, dict) or not raw.get("is_fictional"):
        raise HTTPException(
            status_code=502,
            detail="AI returned case without required is_fictional=True field",
        )

    # Validate via Pydantic (raises 422 if is_fictional != True)
    try:
        case_data = CaseData(**raw)
    except Exception as exc:
        logger.error("CaseData validation failed: %s", exc)
        raise HTTPException(status_code=502, detail=f"AI case data validation failed: {exc}")

    case_id = str(uuid.uuid4())
    _cases_store[case_id] = {
        "case_id": case_id,
        "difficulty": body.difficulty,
        "specialty": body.specialty,
        "topic": body.topic,
        "case_data": raw,
    }

    return CaseGenerateResponse(
        case_id=case_id,
        difficulty=body.difficulty,
        specialty=body.specialty,
        topic=body.topic,
        case_data=case_data,
    )


@router.post("/case/{case_id}/submit", response_model=CaseSubmitResponse, status_code=200)
async def submit_case_answer(
    case_id: str = Path(..., min_length=1, max_length=36),
    body: CaseSubmitRequest = ...,  # type: ignore[assignment]
) -> CaseSubmitResponse:
    """
    Submit a trainee answer for a generated case. Claude grades it and
    returns structured formative feedback. Result saved to education_progress.

    Score range: 0–100. Feedback is always formative (educational tone).
    """
    case_record = _cases_store.get(case_id)
    if case_record is None:
        raise HTTPException(status_code=404, detail=f"Case '{case_id}' not found")

    case_summary = json.dumps(case_record["case_data"], ensure_ascii=False)
    user_prompt = (
        f"케이스 정보:\n{case_summary}\n\n"
        f"수련생 답변:\n{body.answer}"
    )

    raw = await _claude_json(
        system=CASE_GRADER_SYSTEM,
        user_message=user_prompt,
        max_tokens=1200,
    )

    if raw is None:
        raw = {
            "score": 0,
            "strengths": ["[개발 모드] AI 미연결"],
            "improvements": ["ANTHROPIC_API_KEY 설정 후 실제 평가 가능"],
            "key_learning_points": [],
            "references": [],
        }

    if not isinstance(raw, dict):
        raise HTTPException(status_code=502, detail="AI returned unexpected grading format")

    score = max(0, min(100, int(raw.get("score", 0))))
    feedback = CaseFeedback(
        strengths=raw.get("strengths", [])[:4],
        improvements=raw.get("improvements", [])[:4],
        key_learning_points=raw.get("key_learning_points", [])[:5],
        references=raw.get("references", [])[:5],
    )

    progress_id = str(uuid.uuid4())
    _progress_store[progress_id] = {
        "progress_id": progress_id,
        "user_id": body.user_id,
        "case_id": case_id,
        "answer_text": body.answer,
        "score": score,
        "feedback": feedback.model_dump(),
    }

    return CaseSubmitResponse(
        progress_id=progress_id,
        case_id=case_id,
        score=score,
        feedback=feedback,
    )


@router.post("/questions/generate", response_model=MCQGenerateResponse, status_code=201)
async def generate_questions(body: MCQGenerateRequest) -> MCQGenerateResponse:
    """
    Generate multiple-choice questions (MCQs) for a given medical topic.

    Always generates exactly 5 questions (or up to body.count, max 10).
    Each question has 5 options (A–E), one correct answer, and an explanation
    with textbook chapter references (no verbatim content).
    """
    user_prompt = (
        f"주제: {body.topic}\n"
        f"난이도: {body.difficulty}\n"
        f"문제 수: {body.count}개\n"
    )
    if body.specialty:
        user_prompt += f"전문과: {body.specialty}\n"

    raw = await _claude_json(
        system=MCQ_GENERATOR_SYSTEM,
        user_message=user_prompt,
        max_tokens=3000,
    )

    questions: list[MCQItem] = []

    if raw is None:
        # Dev mode stub
        stub_q = MCQItem(
            question_id=str(uuid.uuid4()),
            stem=(
                "[개발 모드] ANTHROPIC_API_KEY 미설정. "
                "다음 중 급성 심근경색의 전형적인 심전도 소견은?"
            ),
            options=[
                QuestionOption(key="A", text="PR 연장"),
                QuestionOption(key="B", text="ST 상승"),
                QuestionOption(key="C", text="QT 단축"),
                QuestionOption(key="D", text="P파 소실"),
                QuestionOption(key="E", text="델타파"),
            ],
            correct_answer="B",
            explanation="ST 상승은 STEMI의 전형적 소견. Harrison 20판 Ch.296 참고.",
            references=["Harrison 20판 Ch.296"],
        )
        questions = [stub_q]
    elif isinstance(raw, list):
        for q_raw in raw[: body.count]:
            if not isinstance(q_raw, dict):
                continue
            try:
                options = [
                    QuestionOption(key=o["key"], text=o["text"])
                    for o in q_raw.get("options", [])
                ]
                q = MCQItem(
                    question_id=q_raw.get("question_id") or str(uuid.uuid4()),
                    stem=q_raw["stem"],
                    options=options,
                    correct_answer=q_raw["correct_answer"],
                    explanation=q_raw["explanation"],
                    references=q_raw.get("references", []),
                )
                questions.append(q)
            except Exception as exc:
                logger.warning("MCQItem parse error: %s | raw: %s", exc, q_raw)

    return MCQGenerateResponse(
        topic=body.topic,
        difficulty=body.difficulty,
        questions=questions,
    )


@router.post("/tutor/ask", response_model=TutorAskResponse, status_code=200)
async def tutor_ask(body: TutorAskRequest) -> TutorAskResponse:
    """
    Medical concept Q&A tutor.

    Claude explains medical concepts and cites textbook chapter references
    (e.g., "Harrison Ch.246 참고"). Never reproduces copyrighted textbook text.
    Never provides diagnosis or treatment plans for specific patients.
    """
    user_msg = body.question
    if body.context:
        user_msg = f"맥락: {body.context}\n\n질문: {body.question}"

    raw = await _claude_json(
        system=TUTOR_SYSTEM,
        user_message=user_msg,
        max_tokens=1200,
    )

    if raw is None:
        return TutorAskResponse(
            answer=(
                "[개발 모드] ANTHROPIC_API_KEY 미설정으로 AI 튜터를 사용할 수 없습니다. "
                "환경 변수를 설정한 후 다시 시도해 주세요."
            ),
            chapter_references=[],
        )

    if not isinstance(raw, dict):
        raise HTTPException(status_code=502, detail="AI returned unexpected tutor response format")

    return TutorAskResponse(
        answer=raw.get("answer", ""),
        chapter_references=raw.get("chapter_references", [])[:10],
    )
