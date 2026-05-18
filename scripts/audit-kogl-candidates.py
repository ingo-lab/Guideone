#!/usr/bin/env python3
"""
audit-kogl-candidates.py — R193 Phase 1.

Audits the `PUBLIC_NURI_CANDIDATE` entries in guidelines-index.json to
determine which are actually KOGL Type 1 (공공누리 제1유형: 출처표시).

KOGL Type 1 is the only public-license tier that allows GuideOne to:
  - host the PDF body
  - redistribute the body content
  - serve it from our own CDN (Cloudflare R2)

Provided we comply with the 4 mandatory display rules:
  1. Indicate source ("출처: {기관명}")
  2. Indicate any modifications (we make none)
  3. Display the license label ("공공누리 제1유형")
  4. Never represent the work as government-endorsed

For each candidate the script:
  1. Reads the entry from guidelines-index.json
  2. If `official_url` ends in `.pdf`, downloads it and scans the first
     5 pages of text for the KOGL marker keywords.
  3. Otherwise (landing page), prints manual-check instructions.
  4. Generates `docs/kogl-license-audit.md` with checkboxes and a
     recommended `license_type` value for each entry.

Usage:
    python3 scripts/audit-kogl-candidates.py

Dependencies:
    pypdf (already installed in the dev env)
    urllib (stdlib)
"""

from __future__ import annotations

import json
import sys
import urllib.request
import urllib.error
from io import BytesIO
from pathlib import Path

try:
    from pypdf import PdfReader
except ImportError:
    print("[fatal] pypdf is required: pip install pypdf", file=sys.stderr)
    sys.exit(2)

REPO_ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = REPO_ROOT / "content" / "samples" / "guidelines-index.json"
OUTPUT_PATH = REPO_ROOT / "docs" / "kogl-license-audit.md"

# Keywords that strongly indicate KOGL Type 1 in the PDF text.
KOGL_KEYWORDS = {
    "type1_strong": [
        "공공누리 제1유형",
        "공공누리(제1유형)",
        "KOGL 제1유형",
        "OpenAttribution",  # English KOGL Type 1 mark
    ],
    "type1_weak": [
        "공공누리",  # license family — could be 2/3/4 too
        "출처표시",
    ],
    "type2_indicator": ["제2유형", "상업적 이용 금지"],
    "type3_indicator": ["제3유형", "변경 금지"],
    "type4_indicator": ["제4유형"],
}

USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)


def fetch_pdf_text(url: str, max_pages: int = 5) -> tuple[str, str | None]:
    """
    Returns (text, error). text='' when error is not None.
    Only attempts download when URL ends in .pdf.
    """
    if not url.lower().endswith(".pdf"):
        return "", "not_a_pdf_url"

    try:
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as e:
        return "", f"fetch_failed: {e}"

    try:
        reader = PdfReader(BytesIO(data))
        pages = reader.pages[: min(max_pages, len(reader.pages))]
        return "\n".join(p.extract_text() or "" for p in pages), None
    except Exception as e:  # noqa: BLE001 — pypdf throws many subclasses
        return "", f"pdf_parse_failed: {e}"


def classify_text(text: str) -> tuple[str, list[str], list[str]]:
    """
    Returns (classification, hits, evidence).
    classification ∈ {KOGL_TYPE_1, KOGL_TYPE_2, KOGL_TYPE_3, KOGL_TYPE_4,
                       UNCLEAR, NONE}.
    """
    hits: list[str] = []
    for category, keywords in KOGL_KEYWORDS.items():
        for kw in keywords:
            if kw in text:
                hits.append(f"{category}: {kw}")

    strong = [h for h in hits if h.startswith("type1_strong")]
    if strong:
        return "KOGL_TYPE_1", hits, strong

    has_weak = any(h.startswith("type1_weak") for h in hits)
    type_2 = any(h.startswith("type2_indicator") for h in hits)
    type_3 = any(h.startswith("type3_indicator") for h in hits)
    type_4 = any(h.startswith("type4_indicator") for h in hits)

    if type_4:
        return "KOGL_TYPE_4", hits, [h for h in hits if "type4" in h]
    if type_3:
        return "KOGL_TYPE_3", hits, [h for h in hits if "type3" in h]
    if type_2:
        return "KOGL_TYPE_2", hits, [h for h in hits if "type2" in h]
    if has_weak:
        return "UNCLEAR", hits, [h for h in hits if "type1_weak" in h]
    return "NONE", hits, []


def confidence_tier(entry: dict) -> str:
    """Heuristic confidence based on publisher."""
    soc = entry.get("society") or {}
    name = (soc.get("name_ko") or "").strip()
    if name in {"질병관리청", "국립암센터", "보건복지부", "식품의약품안전처"}:
        return "A"
    if "국립" in name or "질병관리청" in name:
        return "A"
    if "보건복지부" in name and ("학회" in name or "KSHPC" in name):
        return "B"
    if "대한의학회" in name or "KAMS" in name or "보건의료연구원" in name or "NECA" in name:
        return "C"
    if "학회" in name:
        return "C"
    return "B"


def main() -> None:
    data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    candidates = [
        g for g in data.get("guidelines", [])
        if g.get("license_type") == "PUBLIC_NURI_CANDIDATE"
    ]
    print(f"[audit] {len(candidates)} PUBLIC_NURI_CANDIDATE entries\n")

    results: list[dict] = []
    for entry in candidates:
        url = entry.get("official_url") or ""
        text, err = fetch_pdf_text(url)
        classification, hits, evidence = classify_text(text)
        results.append({
            "entry": entry,
            "tier": confidence_tier(entry),
            "fetch_error": err,
            "classification": classification,
            "evidence": evidence,
        })

        soc_ko = (entry.get("society") or {}).get("name_ko") or "—"
        status = err or classification
        print(f"  [{entry.get('id'):<12}] {soc_ko:<35} {status}")

    # Render markdown
    lines: list[str] = []
    lines.append("# KOGL 1유형 후보 검증 — R193 Phase 1\n\n")
    lines.append(f"**생성일**: {__import__('datetime').date.today()}\n\n")
    lines.append(f"**대상**: `license_type == 'PUBLIC_NURI_CANDIDATE'` {len(candidates)}개\n\n")
    lines.append("**목적**: GuideOne 백엔드/스토리지에 본문 업로드 가능한 항목 확정\n\n")

    lines.append("## 사용 방법\n\n")
    lines.append("1. 각 entry 를 본인이 직접 학회 사이트 또는 PDF 첫 페이지에서 확인\n")
    lines.append("2. PDF 첫 페이지 또는 마지막 페이지에 \"공공누리 제1유형: 출처표시\" 또는 KOGL 마크 확인\n")
    lines.append("3. 확인 결과를 체크박스로 표시 + `license_type` 컬럼에 최종 값 기입\n")
    lines.append("4. 모든 entry 확정 후 R193 Phase 2 라운드에서 `license_type` 일괄 update\n")
    lines.append("5. KOGL_TYPE_1 으로 확정된 PDF 만 Cloudflare R2 업로드 + 인앱 본문 렌더링 활성화\n\n")

    lines.append("## 가능한 license_type 값\n\n")
    lines.append("- `KOGL_TYPE_1` — 공공누리 1유형 (출처표시) ✅ **인앱 본문 가능**\n")
    lines.append("- `KOGL_TYPE_2` — 공공누리 2유형 (출처표시 + 상업적이용금지) ⚠️ GuideOne 비영리 베타 한정\n")
    lines.append("- `KOGL_TYPE_3` — 공공누리 3유형 (출처표시 + 변경금지) ⚠️ 본문 가능, 가공/요약 불가\n")
    lines.append("- `KOGL_TYPE_4` — 공공누리 4유형 (모두 금지) ❌ Tier 3 (link-out 만)\n")
    lines.append("- `GOVT_PUBLIC` — KOGL 외 공공저작물 (법령 등) ✅\n")
    lines.append("- `CC_BY` / `CC_BY_NC_ND` — 별도 라이선스 (학회 협의 필요)\n")
    lines.append("- `PROPRIETARY` — 학회 저작권 ❌ Tier 3 만\n")
    lines.append("- `UNKNOWN` — 미확인 ❌ Tier 3 만 (안전 디폴트)\n\n")

    for tier_label, tier_desc in [
        ("A", "Tier A — 정부기관 단독 발간 (KOGL 1유형 거의 확정)"),
        ("B", "Tier B — 정부+학회 협업 (검증 필요)"),
        ("C", "Tier C — 학회 협업 우세 (별도 라이선스 가능성)"),
    ]:
        tier_items = [r for r in results if r["tier"] == tier_label]
        if not tier_items:
            continue
        lines.append(f"## {tier_desc} — {len(tier_items)}개\n\n")
        for r in tier_items:
            e = r["entry"]
            soc = (e.get("society") or {}).get("name_ko") or "—"
            lines.append(f"### `{e.get('id')}` {e.get('title_ko')}\n\n")
            lines.append(f"- 발간기관: **{soc}** ({e.get('publication_year')})\n")
            lines.append(f"- 분과: {e.get('specialty_ko')}\n")
            lines.append(f"- official_url: <{e.get('official_url')}>\n")
            if r["fetch_error"]:
                lines.append(f"- 자동 검증: ❌ `{r['fetch_error']}` (landing page — 수동 확인 필요)\n")
            else:
                lines.append(f"- 자동 검증: 텍스트 분석 결과 → **{r['classification']}**\n")
                if r["evidence"]:
                    lines.append(f"  - 근거 키워드: {', '.join(r['evidence'])}\n")
            lines.append("- 수동 확인 체크리스트:\n")
            lines.append("  - [ ] PDF 다운로드 (위 URL → 학회 사이트 → PDF 링크)\n")
            lines.append("  - [ ] 첫 페이지 또는 표지 KOGL 마크 확인\n")
            lines.append("  - [ ] 라이선스 라벨 정확히 기재: ___________________________\n")
            lines.append("  - [ ] 발간기관 단독인지 확인 (학회 공동발간 시 별도 동의)\n")
            lines.append("  - [ ] 가장 최근 버전인지 확인 (구버전이면 swap)\n")
            lines.append("- **확정 license_type**: ☐ KOGL_TYPE_1 ☐ KOGL_TYPE_2 ☐ KOGL_TYPE_3 ☐ KOGL_TYPE_4 ☐ GOVT_PUBLIC ☐ UNKNOWN ☐ 학회 동의 필요\n\n")

    lines.append("---\n\n## 검증 후 다음 단계 (R193 Phase 2)\n\n")
    lines.append("- KOGL_TYPE_1 으로 확정된 entry만 Cloudflare R2 업로드\n")
    lines.append("- backend `GET /api/v1/guidelines/{id}/body` endpoint 활성화\n")
    lines.append("- mobile 3-tier license system 의 `kind: 'body'` 분기 사용\n")
    lines.append("- 모든 본문 화면에 attribution footer 강제 (`docs/LEGAL_KOGL.md` 참고)\n")
    lines.append("- Tier C 항목은 학회 메일 (`docs/society-intro-email-template.md`) 발송\n")

    OUTPUT_PATH.parent.mkdir(exist_ok=True)
    OUTPUT_PATH.write_text("".join(lines), encoding="utf-8")
    print(f"\n[audit] wrote {OUTPUT_PATH} ({OUTPUT_PATH.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
