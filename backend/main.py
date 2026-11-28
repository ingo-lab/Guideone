"""GuideOne API — first slice.

External services (Supabase Postgres, Anthropic, OpenAI, Kakao) 는 시험 후 연결.
Phase 0 단계는 content/samples/*.json 을 in-memory 로 서빙.
"""
from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

# ─── PDF License Gate (Round 46) ──────────────────────────────────────
# Phase 0 (default): personal-use, all PDFs serve regardless of license.
# Phase 1: production. Only redistribution-safe licenses pass; UNKNOWN
#          and proprietary licenses are blocked with friendly Korean copy.
# See docs/PDF_LICENSE_GATE.md for the full migration plan.
PDF_GATE_PHASE = os.environ.get("PDF_GATE_PHASE", "0").strip()

# Licenses that ALWAYS allow PDF redistribution (Phase 0 + Phase 1).
PDF_LICENSE_ALLOWED: set[str] = {
    "cc-by",
    "cc-by-nd",
    "kogl",
    "public-domain",
    "PUBLIC_NURI",
    "PUBLIC_NURI_CANDIDATE",
}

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

# ─── HM01 — License verification sub-router ───────────────────────────────
from routers.license import router as _license_router  # noqa: E402
app.include_router(_license_router, prefix="/api/v1/license")

# ─── HM04 — Workspace (tenant-scoped example) ─────────────────────────────
from routers.workspace import router as _workspace_router  # noqa: E402
app.include_router(_workspace_router, prefix="/api/v1/workspace")

# ─── Clinical Reference routers ────────────────────────────────────────────
# R297 (E1a): search·education 은 Anthropic API 를 경유하는 유일한 라우터 —
# 무인증 공개 배포 시 LLM 비용 폭주를 막기 위해 IP rate-limit dependency 부착.
from lib.rate_limit import llm_rate_limit  # noqa: E402
from routers.search import router as _search_router  # noqa: E402
app.include_router(
    _search_router,
    prefix="/api/v1/search",
    dependencies=[Depends(llm_rate_limit)],
)

from routers.education import router as _education_router  # noqa: E402
app.include_router(
    _education_router,
    prefix="/api/v1/education",
    dependencies=[Depends(llm_rate_limit)],
)

from routers.calculators import router as _calculators_router  # noqa: E402
app.include_router(_calculators_router, prefix="/api/v1/calculators")

from routers.dosing import router as _dosing_router  # noqa: E402
app.include_router(_dosing_router, prefix="/api/v1/dosing")

from routers.notes import router as _notes_router  # noqa: E402
app.include_router(_notes_router, prefix="/api/v1/notes")

# ─── Round 116 — Rounds session sync + Unified search ──────────────────────
from routers.rounds import router as _rounds_router  # noqa: E402
app.include_router(_rounds_router, prefix="/api/v1/rounds")

from routers.unified_search import router as _unified_search_router  # noqa: E402
app.include_router(_unified_search_router, prefix="/api/v1/search")

# ─── Round 133 — Hospital-scoped private protocol upload ───────────────────
from routers.protocols import router as _protocols_router  # noqa: E402
app.include_router(_protocols_router, prefix="/api/v1/protocols")

# ─── Round 190 — Auth profile endpoints (F001/F002/F003) ───────────────────
from routers.auth import router as _auth_router  # noqa: E402
app.include_router(_auth_router, prefix="/api/v1/auth", tags=["auth"])

# ─── Round 332 — request body size guard on the AI search endpoints ────────
# Paths are spelled out here because this is where the router prefix is
# known. Scoped deliberately: /api/v1/search/unified (local, GET) and the
# larger protocol/note bodies are not covered by this 8 KiB budget.
#
# Registered BEFORE CORSMiddleware on purpose: add_middleware() prepends, so
# the last one added ends up outermost. CORS must wrap this guard, otherwise
# the 413 leaves without Access-Control-Allow-Origin and a browser client
# sees an opaque CORS failure instead of the error envelope.
from lib.body_size_limit import BodySizeLimitMiddleware  # noqa: E402

app.add_middleware(
    BodySizeLimitMiddleware,
    paths=("/api/v1/search/clinical", "/api/v1/search/differential"),
)

# R297 (E1a): CORS 화이트리스트. 이전 allow_origins=["*"] 는 감사 P0-1.
# - 웹(guideone.pages.dev) + 로컬 dev 만 브라우저 교차출처 허용.
# - 네이티브 앱(iOS/Android)은 Origin 헤더를 안 보내므로 CORS 무관 (차단 안 됨).
# - 배포별 오버라이드: CORS_ALLOW_ORIGINS="https://a.com,https://b.com"
_DEFAULT_CORS_ORIGINS = (
    "https://guideone.pages.dev,http://localhost:8081,http://localhost:3000"
)
_cors_origins = [
    o.strip()
    for o in os.environ.get("CORS_ALLOW_ORIGINS", _DEFAULT_CORS_ORIGINS).split(",")
    if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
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
async def guideline_pdf_url(guideline_id: str, request: Request):
    """Round 44 — Return the absolute PDF URL for a guideline.

    Round 46 — license gate. PDF redistribution exposes us to learned-society
    cease-and-desist + DMCA. Gate behavior depends on `PDF_GATE_PHASE`:

      • Phase 0 (default, personal use): allow ALL PDFs regardless of license,
        but still mark the response header `X-PDF-License`.
      • Phase 1 (production): only allow licenses in PDF_LICENSE_ALLOWED.
        UNKNOWN and proprietary licenses → 403 with Korean copy + redirect
        the user to the official society page.

    Response shape (200):
        { guideline_id, pdf_url, filename, license_type, phase, gated }
    Response shape (403):
        { reason, message, official_url, license_type, phase }

    See docs/PDF_LICENSE_GATE.md for the full migration plan.
    """
    # Catalog lookup — needed for license metadata + official_url fallback
    entry = next(
        (g for g in GUIDELINES_INDEX["guidelines"] if g["id"] == guideline_id),
        None,
    )
    license_type = (entry or {}).get("license_type", "UNKNOWN")
    official_url = (entry or {}).get("official_url")

    # ── License gate decision ────────────────────────────────────────
    license_allowed = license_type in PDF_LICENSE_ALLOWED
    is_phase_1 = PDF_GATE_PHASE == "1"
    is_unknown = license_type == "UNKNOWN"

    # Block when in Phase 1 AND license is not on the allowlist.
    # Phase 0 lets everything through (personal use exemption).
    if is_phase_1 and not license_allowed:
        if is_unknown:
            payload = {
                "reason": "license-unknown",
                "message": (
                    "본 PDF 의 재배포 라이선스 검토 중입니다. "
                    "학회 공식 페이지에서 열람하세요."
                ),
                "official_url": official_url,
                "license_type": license_type,
                "phase": 1,
            }
        else:
            payload = {
                "reason": "license-proprietary",
                "message": (
                    "본 PDF 는 재배포가 제한된 자료입니다. "
                    "학회 공식 페이지에서 직접 열람해주세요."
                ),
                "official_url": official_url,
                "license_type": license_type,
                "phase": 1,
            }
        return JSONResponse(
            status_code=403,
            content=payload,
            headers={"X-PDF-License": license_type},
        )

    # ── Asset lookup (only after gate passes) ────────────────────────
    manifest_path = _ASSETS_DIR / guideline_id / "manifest.json"
    if not manifest_path.exists():
        raise HTTPException(status_code=404, detail="no assets manifest for this guideline")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))

    # Round 53 — honor body._source_pdf when present. The Tier 1 audit
    # (scripts/audit-pdf-source.py) re-extracts bodies from the canonical PDF
    # in each manifest, then writes that filename into the body. The /pdf-url
    # endpoint MUST serve the same file the body was extracted from — otherwise
    # users see the body content from one PDF and the "PDF 보기" button opens
    # a different PDF (e.g. a fact sheet instead of the 진료지침).
    body_source_filename: str | None = None
    body_path = _BODIES_DIR / f"{guideline_id}.json" if "_BODIES_DIR" in globals() else None
    try:
        # Late-binding: derive the bodies dir from _ASSETS_DIR's parent
        bodies_dir = _ASSETS_DIR.parent / "bodies"
        body_path = bodies_dir / f"{guideline_id}.json"
        if body_path.exists():
            body = json.loads(body_path.read_text(encoding="utf-8"))
            body_source_filename = body.get("_source_pdf")
    except Exception:
        body_source_filename = None

    pdf_item: dict | None = None
    if body_source_filename:
        # First preference: exact match on body's _source_pdf
        pdf_item = next(
            (
                item
                for item in manifest.get("items", [])
                if item.get("downloaded")
                and item.get("filename") == body_source_filename
            ),
            None,
        )
    if pdf_item is None:
        # Fallback: first downloaded pdf/drive (legacy behavior)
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

    # gated=true means the gate logic ran but allowed the request through
    # (license on allowlist). gated=false means Phase 0 short-circuit.
    gated = is_phase_1 and license_allowed

    return JSONResponse(
        content={
            "guideline_id": guideline_id,
            "pdf_url": pdf_url,
            "filename": filename,
            "license_type": license_type,
            "phase": int(PDF_GATE_PHASE) if PDF_GATE_PHASE.isdigit() else 0,
            "gated": gated,
        },
        headers={"X-PDF-License": license_type},
    )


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
