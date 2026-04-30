"""GuideOne API — first slice.

External services (Supabase Postgres, Anthropic, OpenAI, Kakao) 는 시험 후 연결.
Phase 0 단계는 content/samples/*.json 을 in-memory 로 서빙.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "content" / "samples"


def _load_seed() -> tuple[dict[str, Any], dict[str, Any], dict[str, Any]]:
    stemi = json.loads((SAMPLES / "stemi-card.json").read_text(encoding="utf-8"))
    insurance = json.loads((SAMPLES / "stemi-insurance-cards.json").read_text(encoding="utf-8"))
    guidelines_index = json.loads(
        (SAMPLES / "guidelines-index.json").read_text(encoding="utf-8")
    )
    return stemi, insurance, guidelines_index


STEMI, INSURANCE, GUIDELINES_INDEX = _load_seed()

app = FastAPI(
    title="GuideOne API",
    version="0.1.0",
    description="STEMI vertical slice API. Local seed only — no DB or AI yet.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten in prod
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
async def health() -> dict[str, Any]:
    """Health probe — mobile app uses this for the 'Backend OK' pill."""
    return {
        "status": "ok",
        "version": "0.1.0",
        "phase": "scaffold",
        "seed": {
            "guideline": STEMI["guideline"]["topic_code"],
            "cards": len(STEMI["cards"]),
            "insurance_cards": len(INSURANCE["insurance_cards"]),
            "guidelines_indexed": len(GUIDELINES_INDEX["guidelines"]),
        },
    }


@app.get("/api/v1/guidelines")
async def list_guidelines() -> dict[str, Any]:
    """Catalog of guideline metadata (link-only, no body content per spec §1.1)."""
    return {"guidelines": GUIDELINES_INDEX["guidelines"]}


@app.get("/api/v1/guidelines/{guideline_id}")
async def guideline_by_id(guideline_id: str) -> dict[str, Any]:
    if STEMI["guideline"]["id"] != guideline_id:
        raise HTTPException(status_code=404, detail="guideline not found")
    return {"guideline": STEMI["guideline"], "cards": STEMI["cards"]}


@app.get("/api/v1/cards")
async def list_cards() -> dict[str, Any]:
    return {
        "guideline": STEMI["guideline"],
        "cards": STEMI["cards"],
    }


@app.get("/api/v1/cards/{card_id}")
async def card_by_id(card_id: str) -> dict[str, Any]:
    for c in STEMI["cards"]:
        if c["id"] == card_id:
            return {"card": c, "guideline": STEMI["guideline"]}
    raise HTTPException(status_code=404, detail="card not found")


@app.get("/api/v1/insurance")
async def list_insurance() -> dict[str, Any]:
    return {"insurance_cards": INSURANCE["insurance_cards"]}


@app.get("/api/v1/insurance/{code}")
async def insurance_by_code(code: str) -> dict[str, Any]:
    # Card linkages use namespaced codes ('EDI_M6571' / 'KDC_ASA') while the
    # raw seed stores 'M6571' for EDI and 'KDC_ASA' for KDC. Try direct match
    # first, then strip the EDI_ namespace if present.
    candidates = [code]
    if code.startswith("EDI_"):
        candidates.append(code[4:])
    for ic in INSURANCE["insurance_cards"]:
        for c in candidates:
            if ic.get("edi_code") == c or ic.get("kdc_code") == c:
                return {"insurance_card": ic}
    raise HTTPException(status_code=404, detail="insurance card not found")
