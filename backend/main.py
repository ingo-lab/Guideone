"""GuideOne API — first slice.

External services (Supabase Postgres, Anthropic, OpenAI, Kakao) 는 시험 후 연결.
Phase 0 단계는 content/samples/*.json 을 in-memory 로 서빙.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

ROOT = Path(__file__).resolve().parent.parent
SAMPLES = ROOT / "content" / "samples"


def _load_seed() -> tuple[
    dict[str, Any],
    dict[str, Any],
    dict[str, Any],
    dict[str, Any],
    dict[str, Any],
]:
    """Load all seeds. Round 21 expansion:
    - cards-multi.json: 8 가이드라인 + 30+ 카드 (다중 분과)
    - insurance-multi.json: 28 보험 entries (항생제/항응고제/심혈관/당뇨/...)
    Legacy STEMI / INSURANCE 5장 seed 도 함께 로드 → merge.
    """
    stemi = json.loads((SAMPLES / "stemi-card.json").read_text(encoding="utf-8"))
    insurance = json.loads((SAMPLES / "stemi-insurance-cards.json").read_text(encoding="utf-8"))
    guidelines_index = json.loads(
        (SAMPLES / "guidelines-index.json").read_text(encoding="utf-8")
    )
    cards_multi_path = SAMPLES / "cards-multi.json"
    insurance_multi_path = SAMPLES / "insurance-multi.json"
    cards_multi = (
        json.loads(cards_multi_path.read_text(encoding="utf-8"))
        if cards_multi_path.exists()
        else {"guidelines": [], "cards": []}
    )
    insurance_multi = (
        json.loads(insurance_multi_path.read_text(encoding="utf-8"))
        if insurance_multi_path.exists()
        else {"insurance_cards": []}
    )
    return stemi, insurance, guidelines_index, cards_multi, insurance_multi


STEMI, INSURANCE, GUIDELINES_INDEX, CARDS_MULTI, INSURANCE_MULTI = _load_seed()


def _all_card_guidelines() -> list[dict[str, Any]]:
    """Union of STEMI guideline + cards-multi guidelines."""
    out: list[dict[str, Any]] = [STEMI["guideline"]]
    for g in CARDS_MULTI.get("guidelines", []):
        if g["id"] != STEMI["guideline"]["id"]:
            out.append(g)
    return out


def _all_cards() -> list[dict[str, Any]]:
    """Union of STEMI cards + cards-multi cards. STEMI cards get a guideline_id
    backfill so frontend can group uniformly."""
    out: list[dict[str, Any]] = []
    stemi_gid = STEMI["guideline"]["id"]
    for c in STEMI["cards"]:
        out.append({**c, "guideline_id": c.get("guideline_id", stemi_gid)})
    for c in CARDS_MULTI.get("cards", []):
        out.append(c)
    return out


def _all_insurance() -> list[dict[str, Any]]:
    """Union of insurance entries — legacy STEMI + multi expansion."""
    out: list[dict[str, Any]] = list(INSURANCE.get("insurance_cards", []))
    seen = {ic.get("id") for ic in out}
    for ic in INSURANCE_MULTI.get("insurance_cards", []):
        if ic.get("id") not in seen:
            out.append(ic)
            seen.add(ic.get("id"))
    return out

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
        "version": "0.2.0",
        "phase": "scaffold",
        "seed": {
            "guideline": STEMI["guideline"]["topic_code"],
            "cards": len(_all_cards()),
            "card_guidelines": len(_all_card_guidelines()),
            "insurance_cards": len(_all_insurance()),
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


_BODIES_DIR = ROOT / "content" / "bodies"
_ASSETS_DIR = ROOT / "content" / "assets"

# Static-mount assets dir so downloaded PDFs are served at /static/assets/<id>/<file>.pdf
_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static/assets", StaticFiles(directory=str(_ASSETS_DIR)), name="assets")


@app.get("/api/v1/guidelines/{guideline_id}/assets")
async def guideline_assets(guideline_id: str) -> dict[str, Any]:
    """Round 23 — assets manifest for a guideline.

    Items have:
      - url:       original href on the society site
      - text:      anchor label (truncated)
      - category:  pdf | drive | factsheet | algorithm
      - downloaded: true/false (PDFs only)
      - filename:  if downloaded, available at /static/assets/<id>/<filename>
      - size_bytes
      - status:    downloaded | already-cached | link-only | failed: ...
    """
    manifest_path = _ASSETS_DIR / guideline_id / "manifest.json"
    if not manifest_path.exists():
        return {
            "guideline_id": guideline_id,
            "html_status": "not-crawled",
            "items": [],
        }
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    # Add local download URLs for items that have a filename
    for item in manifest.get("items", []):
        if item.get("downloaded") and item.get("filename"):
            item["local_url"] = f"/static/assets/{guideline_id}/{item['filename']}"
    return manifest


@app.get("/api/v1/guidelines/{guideline_id}/pdf-url")
async def guideline_pdf_url(guideline_id: str, request: Request) -> dict[str, Any]:
    """Round 44 — Return the absolute PDF URL for a guideline.

    Scans the assets manifest for the first downloaded PDF item.
    Returns 404 if no PDF is available for this guideline.

    Response shape:
        { guideline_id, pdf_url, filename }
    """
    manifest_path = _ASSETS_DIR / guideline_id / "manifest.json"
    if not manifest_path.exists():
        raise HTTPException(status_code=404, detail="no assets manifest for this guideline")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    pdf_item = next(
        (
            item
            for item in manifest.get("items", [])
            if item.get("downloaded") and item.get("filename")
            and item.get("category") in ("pdf", "drive")
        ),
        None,
    )
    if pdf_item is None:
        raise HTTPException(status_code=404, detail="no downloaded PDF for this guideline")

    filename = pdf_item["filename"]
    # Build absolute URL from the incoming request base URL
    base_url = str(request.base_url).rstrip("/")
    pdf_url = f"{base_url}/static/assets/{guideline_id}/{filename}"

    return {
        "guideline_id": guideline_id,
        "pdf_url": pdf_url,
        "filename": filename,
    }


@app.get("/api/v1/guidelines/{guideline_id}/body")
async def guideline_body(guideline_id: str) -> dict[str, Any]:
    """Return the stored body for a guideline (Round 22 — license gate dropped).

    저작권 pivot (개인 사용) 적용으로 license-tier 게이트는 제거.
    body 파일이 있으면 표시, 없으면 404.

    docs/LEGAL.md §1.1 기본값 (link-only) 은 면책에서 유지하되 인앱 본문은
    허용한다. 분배 시점에 다시 게이트 활성 가능 (env BODY_GATE_ENABLED=1).
    """
    # Find the catalog entry — for metadata pass-through (license, source url)
    entry = next(
        (g for g in GUIDELINES_INDEX["guidelines"] if g["id"] == guideline_id),
        None,
    )
    if entry is None:
        raise HTTPException(status_code=404, detail="guideline not in catalog")

    license_type = entry.get("license_type", "UNKNOWN")

    body_path = _BODIES_DIR / f"{guideline_id}.json"
    if not body_path.exists():
        raise HTTPException(
            status_code=404,
            detail={
                "reason": "body-not-ingested",
                "license_type": license_type,
                "message": "본문이 아직 ingestion 안 됨. scripts/generate-body-stubs.py 실행 필요.",
                "official_url": entry.get("official_url"),
            },
        )

    body = json.loads(body_path.read_text(encoding="utf-8"))
    return {
        "guideline_id": guideline_id,
        "license_type": license_type,
        "official_url": entry.get("official_url"),
        "body": body,
    }


@app.get("/api/v1/cards")
async def list_cards() -> dict[str, Any]:
    """All cards across all guidelines. Each card carries `guideline_id`;
    `guidelines` array gives metadata for grouping. STEMI is preserved as
    `guideline` (legacy single-guideline shape) for backwards compat."""
    return {
        "guideline": STEMI["guideline"],
        "guidelines": _all_card_guidelines(),
        "cards": _all_cards(),
    }


@app.get("/api/v1/cards/{card_id}")
async def card_by_id(card_id: str) -> dict[str, Any]:
    for c in _all_cards():
        if c["id"] == card_id:
            gid = c.get("guideline_id", STEMI["guideline"]["id"])
            guideline = next(
                (g for g in _all_card_guidelines() if g["id"] == gid),
                STEMI["guideline"],
            )
            return {"card": c, "guideline": guideline}
    raise HTTPException(status_code=404, detail="card not found")


@app.get("/api/v1/insurance")
async def list_insurance() -> dict[str, Any]:
    return {"insurance_cards": _all_insurance()}


@app.get("/api/v1/insurance/{code}")
async def insurance_by_code(code: str) -> dict[str, Any]:
    # Card linkages use namespaced codes ('EDI_M6571' / 'KDC_ASA') while the
    # raw seed stores 'M6571' for EDI and 'KDC_ASA' for KDC. Try direct match
    # first, then strip the EDI_ namespace if present. Also try matching
    # by entry id (e.g. 'ins_apixaban') for direct linking from cards.
    candidates = [code]
    if code.startswith("EDI_"):
        candidates.append(code[4:])
    for ic in _all_insurance():
        if ic.get("id") == code:
            return {"insurance_card": ic}
        for c in candidates:
            if ic.get("edi_code") == c or ic.get("kdc_code") == c:
                return {"insurance_card": ic}
    raise HTTPException(status_code=404, detail="insurance card not found")
