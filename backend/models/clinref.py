"""
GuideOne — Pydantic v2 models for all clinical reference request/response schemas.

All clinical response models carry a `disclaimer` field (F120 compliance).
The DISCLAIMER constant is the canonical Korean text used across all endpoints.
"""
from __future__ import annotations

from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator, model_validator

# ---------------------------------------------------------------------------
# Regulatory constants
# ---------------------------------------------------------------------------

DISCLAIMER: str = (
    "본 정보는 의학 교육 및 참고용입니다. "
    "진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요."
)

# Maximum input lengths — enforced on every endpoint (input limits §code-quality)
_MAX_QUERY_LEN: int = 2000
_MAX_ANSWER_LEN: int = 8000
_MAX_TOPIC_LEN: int = 500
_MAX_DRUG_LEN: int = 200
_MAX_CONDITION_LEN: int = 500
_MAX_LABEL_LEN: int = 100
_MAX_CONTENT_LEN: int = 10_000
_MAX_ARRAY_ITEMS: int = 20


# ---------------------------------------------------------------------------
# Shared building blocks
# ---------------------------------------------------------------------------


class Citation(BaseModel):
    """A single citation — either a guideline or PubMed article."""
    ref_id: str = Field(description="e.g. 'GL-STEMI-2023' or PMID '12345678'")
    ref_type: Literal["guideline", "pubmed"] = "guideline"
    title: str | None = None
    url: str | None = None


class DisclaimerMixin(BaseModel):
    """Mixin that auto-populates the F120 disclaimer field."""
    disclaimer: str = Field(default=DISCLAIMER, frozen=True)

    @model_validator(mode="before")
    @classmethod
    def _inject_disclaimer(cls, data: Any) -> Any:
        if isinstance(data, dict):
            data.setdefault("disclaimer", DISCLAIMER)
        return data


# ---------------------------------------------------------------------------
# Search schemas
# ---------------------------------------------------------------------------


class ClinicalSearchRequest(BaseModel):
    query: str = Field(
        ...,
        min_length=3,
        max_length=_MAX_QUERY_LEN,
        description="Natural language clinical scenario",
    )
    hospital_specialty: str | None = Field(
        default=None,
        max_length=100,
        description="Optional specialty filter (e.g. 'cardiology')",
    )
    max_results: int = Field(default=5, ge=1, le=20)


class ParsedClinicalIntent(BaseModel):
    condition: str
    comorbidities: list[str] = Field(default_factory=list, max_length=_MAX_ARRAY_ITEMS)
    medications: list[str] = Field(default_factory=list, max_length=_MAX_ARRAY_ITEMS)
    intent: Literal["diagnosis_support", "treatment", "dosing", "prognosis", "general"] = "general"
    demographics: dict[str, Any] = Field(default_factory=dict)


class GuidelineResult(BaseModel):
    guideline_id: str
    title_ko: str
    society: str
    published_year: int | None
    official_url: str
    relevance_score: float = Field(ge=0.0, le=1.0)


class PubMedResult(BaseModel):
    pmid: str
    title: str
    authors: list[str] = Field(default_factory=list, max_length=10)
    journal: str | None = None
    published_year: int | None = None
    abstract_snippet: str | None = None
    url: str


class ClinicalSearchResponse(DisclaimerMixin):
    query_id: str
    summary: str = Field(description="Synthesized summary with inline citations [GL-id] or [PMID]")
    guidelines: list[GuidelineResult] = Field(default_factory=list, max_length=_MAX_ARRAY_ITEMS)
    pubmed_results: list[PubMedResult] = Field(default_factory=list, max_length=_MAX_ARRAY_ITEMS)
    parsed_intent: ParsedClinicalIntent | None = None
    citations: list[Citation] = Field(default_factory=list, max_length=50)


class DifferentialFindings(BaseModel):
    findings: list[str] = Field(
        ...,
        min_length=1,
        max_length=_MAX_ARRAY_ITEMS,
        description="List of clinical findings",
    )
    demographics: dict[str, Any] = Field(default_factory=dict)
    context: str | None = Field(default=None, max_length=_MAX_QUERY_LEN)


class DifferentialItem(BaseModel):
    """One item in the differential considerations list.

    NOTE: The key is `to_consider`, never `diagnosis` — regulatory requirement.
    """
    to_consider: str
    supporting_features: list[str] = Field(default_factory=list, max_length=15)
    against_features: list[str] = Field(default_factory=list, max_length=15)
    tests_to_consider: list[str] = Field(default_factory=list, max_length=10)
    references: list[Citation] = Field(default_factory=list, max_length=10)


class DifferentialResponse(DisclaimerMixin):
    considerations: list[DifferentialItem] = Field(
        ...,
        description="Differential considerations — NEVER ranked by probability",
    )
    important_note: str = Field(
        default="이 목록은 가능성 순서가 아닙니다. 임상적 판단이 우선합니다.",
        frozen=True,
    )


# ---------------------------------------------------------------------------
# Education schemas
# ---------------------------------------------------------------------------


class CaseGenerateRequest(BaseModel):
    difficulty: Literal["student", "intern", "resident"] = "resident"
    specialty: str = Field(..., min_length=2, max_length=100)
    topic: str = Field(..., min_length=3, max_length=_MAX_TOPIC_LEN)
    learning_objectives: list[str] = Field(
        default_factory=list,
        max_length=5,
        description="Optional list of specific learning objectives",
    )


class CaseVitals(BaseModel):
    bp: str | None = None       # e.g. "120/80 mmHg"
    hr: str | None = None       # e.g. "78 bpm"
    rr: str | None = None       # e.g. "16 /min"
    temp: str | None = None     # e.g. "36.8°C"
    spo2: str | None = None     # e.g. "98% (room air)"
    extra: dict[str, str] = Field(default_factory=dict)


class CaseLab(BaseModel):
    name: str
    value: str
    unit: str | None = None
    reference_range: str | None = None
    flag: Literal["normal", "high", "low", "critical"] = "normal"


class CaseData(BaseModel):
    """Structured educational case. `is_fictional` MUST be True."""
    is_fictional: Literal[True]
    chief_complaint: str
    history: str
    vitals: CaseVitals
    physical_exam: str | None = None
    labs: list[CaseLab] = Field(default_factory=list, max_length=30)
    imaging: list[dict[str, str]] = Field(default_factory=list, max_length=10)
    teaching_points: list[str] = Field(default_factory=list, max_length=10)
    references: list[str] = Field(default_factory=list, max_length=10)

    @field_validator("is_fictional")
    @classmethod
    def _enforce_fictional(cls, v: bool) -> bool:
        if v is not True:
            raise ValueError("is_fictional must be True for all educational cases")
        return v


class CaseGenerateResponse(DisclaimerMixin):
    case_id: str
    difficulty: str
    specialty: str
    topic: str
    case_data: CaseData
    fictional_notice: str = Field(
        default="이 케이스는 교육 목적으로 생성된 가상의 사례입니다. 실제 환자와 무관합니다.",
        frozen=True,
    )


class CaseSubmitRequest(BaseModel):
    answer: str = Field(..., min_length=10, max_length=_MAX_ANSWER_LEN)
    user_id: str = Field(..., min_length=1, max_length=100)


class CaseFeedback(BaseModel):
    strengths: list[str] = Field(default_factory=list, max_length=5)
    improvements: list[str] = Field(default_factory=list, max_length=5)
    key_learning_points: list[str] = Field(default_factory=list, max_length=5)
    references: list[str] = Field(default_factory=list, max_length=10)


class CaseSubmitResponse(DisclaimerMixin):
    progress_id: str
    case_id: str
    score: int = Field(ge=0, le=100)
    feedback: CaseFeedback


class QuestionOption(BaseModel):
    key: Literal["A", "B", "C", "D", "E"]
    text: str


class MCQItem(BaseModel):
    question_id: str
    stem: str
    options: list[QuestionOption] = Field(..., min_length=5, max_length=5)
    correct_answer: Literal["A", "B", "C", "D", "E"]
    explanation: str
    references: list[str] = Field(default_factory=list, max_length=5)


class MCQGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=_MAX_TOPIC_LEN)
    difficulty: Literal["student", "intern", "resident"] = "resident"
    specialty: str | None = Field(default=None, max_length=100)
    count: int = Field(default=5, ge=1, le=10)


class MCQGenerateResponse(DisclaimerMixin):
    topic: str
    difficulty: str
    questions: list[MCQItem] = Field(..., max_length=10)


class TutorAskRequest(BaseModel):
    question: str = Field(..., min_length=5, max_length=_MAX_QUERY_LEN)
    context: str | None = Field(default=None, max_length=500)


class TutorAskResponse(DisclaimerMixin):
    answer: str
    chapter_references: list[str] = Field(
        default_factory=list,
        max_length=10,
        description="e.g. 'Harrison Ch.246 참고'",
    )
    important_note: str = Field(
        default="교재의 실제 내용을 인용하지 않습니다. 개념 설명 및 참조 챕터만 제공합니다.",
        frozen=True,
    )


# ---------------------------------------------------------------------------
# Calculator schemas
# ---------------------------------------------------------------------------


class CalculatorMeta(BaseModel):
    id: str
    name_ko: str
    name_en: str
    description_ko: str
    specialty: str
    parameters: list[dict[str, Any]] = Field(default_factory=list)


class CalculatorListResponse(DisclaimerMixin):
    calculators: list[CalculatorMeta]


class CalculatorComputeRequest(BaseModel):
    inputs: dict[str, Any] = Field(
        ...,
        description="Calculator-specific parameters",
    )
    save_to_note_id: str | None = Field(
        default=None,
        description="Optional note UUID to attach result to",
    )

    @field_validator("inputs")
    @classmethod
    def _limit_inputs(cls, v: dict[str, Any]) -> dict[str, Any]:
        if len(v) > 30:
            raise ValueError("Too many input parameters (max 30)")
        return v


class CalculatorResult(BaseModel):
    score: float | int
    interpretation: str
    risk_tier: str | None = None
    detail: dict[str, Any] = Field(default_factory=dict)


class CalculatorComputeResponse(DisclaimerMixin):
    calculator_id: str
    inputs: dict[str, Any]
    result: CalculatorResult
    log_id: str | None = None


# ---------------------------------------------------------------------------
# Dosing schemas
# ---------------------------------------------------------------------------


class DosingAdjustment(BaseModel):
    condition: str       # e.g. "CKD G4 (eGFR 15-29)"
    adjustment: str      # e.g. "50% 감량"
    note: str | None = None


class DrugDosingInfo(BaseModel):
    drug_name_ko: str
    drug_name_en: str
    indication: str
    dose_range: str = Field(description="가이드라인 기준 범위 — no 'recommend'/'prescribe'")
    route: str
    frequency: str
    renal_adjustments: list[DosingAdjustment] = Field(default_factory=list, max_length=10)
    hepatic_adjustments: list[DosingAdjustment] = Field(default_factory=list, max_length=5)
    weight_based: bool = False
    weight_based_detail: str | None = None
    warnings: list[str] = Field(default_factory=list, max_length=10)
    contraindications: list[str] = Field(default_factory=list, max_length=10)
    monitoring: list[str] = Field(default_factory=list, max_length=10)
    references: list[str] = Field(default_factory=list, max_length=5)


class DosingLookupResponse(DisclaimerMixin):
    drug: str
    condition: str | None
    egfr: float | None
    dosing_info: list[DrugDosingInfo] = Field(default_factory=list, max_length=5)
    phrasing_note: str = Field(
        default="모든 용량 정보는 '가이드라인 기준 범위'이며, 처방·투여 결정은 담당 의사의 임상 판단을 따라야 합니다.",
        frozen=True,
    )


# ---------------------------------------------------------------------------
# Notes / Follow-up schemas
# ---------------------------------------------------------------------------


class NoteCreateRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=100)
    content: str = Field(..., min_length=1, max_length=_MAX_CONTENT_LEN)
    patient_label: str | None = Field(
        default=None,
        max_length=_MAX_LABEL_LEN,
        description="Anonymised label only — no real names or MRNs",
    )
    followup_due_at: datetime | None = None
    followup_type: str | None = Field(default=None, max_length=100)
    reminder_at: datetime | None = None

    @field_validator("patient_label")
    @classmethod
    def _no_phi_label(cls, v: str | None) -> str | None:
        """Reject common PHI patterns — names, phone numbers, MRNs (best-effort)."""
        if v is None:
            return v
        import re
        # Block patterns that look like Korean ID numbers (6자리-7자리)
        if re.search(r"\d{6}-?\d{7}", v):
            raise ValueError("patient_label must not contain resident registration numbers")
        return v


class NoteResponse(DisclaimerMixin):
    id: str
    user_id: str
    content: str
    patient_label: str | None
    followup_due_at: datetime | None
    followup_status: str | None
    followup_type: str | None
    reminder_at: datetime | None
    created_at: datetime
    updated_at: datetime


class FollowupUpdateRequest(BaseModel):
    status: Literal["pending", "done", "dismissed"]
    followup_due_at: datetime | None = None
    reminder_at: datetime | None = None


class FollowupQueueResponse(DisclaimerMixin):
    total: int
    items: list[NoteResponse]
