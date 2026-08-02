#!/usr/bin/env python3
"""Optional Claude Haiku 4.5 vision OCR fallback for severely garbled bodies.

Same selection logic as ocr-fallback.py (tesseract path) but uses the
Claude Vision API to re-extract Korean text from rendered PDF page images.

This is a paid path — guarded by an explicit cost ceiling. Default behaviour
is to ABORT before spending money unless the user passes `--confirm-cost`.

Estimated cost (claude-haiku-4-5, 2026 pricing snapshot — verify before run):

  ~$0.001 per 1KB image input @ 300 DPI letter-page PNG
  ~$0.001 per ~250 output tokens (Korean) per page
  → ~$0.002 / page ballpark; 150 pages ≈ $0.30; 250 pages ≈ $0.50

If the document estimate exceeds `--max-cost-usd`, abort. Estimate is
conservative; actual may be lower.

Usage:
    export ANTHROPIC_API_KEY=...
    python3 scripts/ocr-fallback-claude.py --ids C01 --max-pages 150 --confirm-cost
"""

from __future__ import annotations

import argparse
import base64
import importlib.util
import json
import os
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
BODIES_DIR = ROOT / "content" / "bodies"
ASSETS_DIR = ROOT / "content" / "assets"
OCR_CACHE_DIR = BODIES_DIR / "_ocr_cache"
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"

# Round 307 — license gate. Vision OCR recovers copyrighted prose too.
# See docs/GUIDELINE_LICENSE_TIERS.md.
sys.path.insert(0, str(ROOT / "scripts"))
from lib.license_gate import is_fulltext_allowed_for_id  # noqa: E402

DEFAULT_MODEL = os.environ.get("OCR_CLAUDE_MODEL", "claude-haiku-4-5")
DEFAULT_DPI = 200  # lower DPI for Claude — vision API tolerates less detail
DEFAULT_MAX_PAGES = 150
DEFAULT_MAX_COST_USD = 0.50
PRICE_PER_PAGE_USD = float(os.environ.get("OCR_CLAUDE_PRICE_PER_PAGE", "0.002"))
KOREAN_GAIN_THRESHOLD = 0.05

KOREAN_CHAR_RE = re.compile(r"[가-힣]")


def _load_helper(name: str, path: Path):
    spec = importlib.util.spec_from_file_location(name, path)
    if spec is None or spec.loader is None:
        return None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_EBFP = _load_helper("extract_body_from_pdf", ROOT / "scripts" / "extract-body-from-pdf.py")
_TESS = _load_helper("ocr_fallback_tess", ROOT / "scripts" / "ocr-fallback.py")


def _render_pages(pdf_path: Path, cache_dir: Path, dpi: int, max_pages: int) -> list[Path]:
    import pypdfium2 as pdfium

    cache_dir.mkdir(parents=True, exist_ok=True)
    out: list[Path] = []
    pdf = pdfium.PdfDocument(str(pdf_path))
    try:
        n = min(len(pdf), max_pages)
        scale = dpi / 72
        for i in range(n):
            p = cache_dir / f"page_{i:03d}_claude.png"
            if not p.exists():
                page = pdf[i]
                try:
                    bitmap = page.render(scale=scale)
                    bitmap.to_pil().save(p, format="PNG")
                finally:
                    page.close()
            out.append(p)
    finally:
        pdf.close()
    return out


CLAUDE_OCR_PROMPT = (
    "이 이미지는 한국어 임상 진료지침 PDF 페이지입니다. 페이지에 보이는 모든 "
    "한국어/영문 텍스트를 그대로 추출해 주세요. 다음 규칙을 지키세요:\n"
    "- 텍스트만 출력하고 설명·요약·서술은 하지 마세요.\n"
    "- 표/박스 등 시각 요소는 줄바꿈으로 자연스럽게 풀어 적습니다.\n"
    "- 추측·생성·번역하지 말고 보이는 그대로만 옮깁니다.\n"
    "- 그림이 페이지 전체일 경우 빈 문자열을 반환하세요."
)


def _ocr_with_claude(png_paths: list[Path], model: str) -> list[str]:
    try:
        from anthropic import Anthropic  # type: ignore
    except ImportError:
        print("[ocr-claude] anthropic SDK 가 필요합니다: pip install anthropic", file=sys.stderr)
        sys.exit(2)
    client = Anthropic()
    out: list[str] = []
    for i, p in enumerate(png_paths):
        try:
            data = base64.standard_b64encode(p.read_bytes()).decode("ascii")
            msg = client.messages.create(
                model=model,
                max_tokens=4096,
                messages=[{
                    "role": "user",
                    "content": [
                        {
                            "type": "image",
                            "source": {
                                "type": "base64",
                                "media_type": "image/png",
                                "data": data,
                            },
                        },
                        {"type": "text", "text": CLAUDE_OCR_PROMPT},
                    ],
                }],
            )
            text = "".join(
                blk.text for blk in msg.content if getattr(blk, "type", None) == "text"
            )
            out.append(text or "")
        except Exception as e:
            print(f"  [{p.name}] claude error: {e}", file=sys.stderr)
            out.append("")
        if (i + 1) % 10 == 0:
            print(f"  진행 {i+1}/{len(png_paths)}")
    return out


def _resolve_pdf(gid: str, doc: dict) -> Path | None:
    if _TESS is None:
        return None
    return _TESS._resolve_source_pdf(gid, doc)


def process(
    gid: str,
    *,
    model: str,
    dpi: int,
    max_pages: int,
    dry_run: bool,
    force: bool,
) -> tuple[str, dict]:
    body_path = BODIES_DIR / f"{gid}.json"
    if not body_path.exists():
        return "skip-no-body", {}

    # Round 307 license gate — refuse before spending vision-API tokens on
    # prose we are not allowed to store.
    if not is_fulltext_allowed_for_id(gid, CATALOG):
        return "skip-license", {"reason": "license_type not Tier 1 (link-only)"}

    doc = json.loads(body_path.read_text(encoding="utf-8"))
    if doc.get("_ocr_attempted") and not force:
        return "skip-already-attempted", {"_ocr_quality": doc.get("_ocr_quality")}
    if _TESS is None:
        return "fail-helper", {}
    eligible, reason = _TESS.is_candidate(doc)
    if not eligible and not force:
        return "skip-not-eligible", {"reason": reason}

    pdf = _resolve_pdf(gid, doc)
    if pdf is None or not pdf.exists():
        return "skip-no-pdf", {}

    cache = OCR_CACHE_DIR / gid
    print(f"[{gid}] {pdf.name} → render @ {dpi} DPI, max {max_pages} pages")
    pngs = _render_pages(pdf, cache_dir=cache, dpi=dpi, max_pages=max_pages)
    print(f"  → {len(pngs)} pages rendered")

    raw_sections = (doc.get("_raw") or {}).get("sections") or doc.get("sections") or []
    korean_before = _TESS.korean_char_ratio_from_sections(raw_sections)

    if dry_run:
        print(f"  [dry-run] would call {model} on {len(pngs)} pages")
        return "dry-run", {"pages": len(pngs)}

    pages_text = _ocr_with_claude(pngs, model=model)
    korean_after = _TESS.korean_char_ratio_from_pages(pages_text)
    gain = korean_after - korean_before

    if _EBFP is None:
        return "fail-helper", {}
    sections = _EBFP.split_into_sections(pages_text)
    print(
        f"  → 한글 비율: {korean_before*100:.1f}% → {korean_after*100:.1f}% "
        f"(Δ {gain*100:+.1f}pp), {len(sections)} sections"
    )

    quality = "good" if (gain >= KOREAN_GAIN_THRESHOLD and sections) else (
        "insufficient" if sections else "failed"
    )
    upgrade = bool(doc.get("_garbled_downgrade"))

    if quality == "good":
        doc["_raw"] = {"sections": json.loads(json.dumps(sections))}
        doc["sections"] = sections
        doc.pop("_clean_pass", None)
        if upgrade:
            doc["tier"] = 1
            doc["is_embed"] = False
            doc.pop("embed_url", None)
            doc["_garbled_downgrade"] = False
        doc["_extraction_method"] = "ocr-claude"
        doc["_re_ingested_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    doc["_ocr_attempted"] = True
    doc["_ocr_attempted_at"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    doc["_ocr_korean_ratio_before"] = round(korean_before, 4)
    doc["_ocr_korean_ratio_after"] = round(korean_after, 4)
    doc["_ocr_engine_version"] = f"claude-vision/{model}"
    doc["_ocr_pages_processed"] = len(pngs)
    doc["_ocr_quality"] = quality

    body_path.write_text(json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8")

    if quality == "good":
        print("  → 후속 파이프라인 재실행")
        _TESS._rerun_pipeline(gid)
        return ("ok-upgraded" if upgrade else "ok-replace"), {"gain_pp": gain * 100}
    return f"ok-{quality}", {"gain_pp": gain * 100}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--ids", type=str, default="")
    ap.add_argument("--all-garbled", action="store_true")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--model", type=str, default=DEFAULT_MODEL)
    ap.add_argument("--dpi", type=int, default=DEFAULT_DPI)
    ap.add_argument("--max-pages", type=int, default=DEFAULT_MAX_PAGES)
    ap.add_argument(
        "--max-cost-usd",
        type=float,
        default=DEFAULT_MAX_COST_USD,
        help="Abort if estimated cost exceeds this. Override with --confirm-cost.",
    )
    ap.add_argument(
        "--confirm-cost",
        action="store_true",
        help="Bypass cost guard. Required for runs estimated above --max-cost-usd.",
    )
    args = ap.parse_args()

    if not os.environ.get("ANTHROPIC_API_KEY"):
        print("[ocr-claude] ANTHROPIC_API_KEY 환경변수가 없습니다.", file=sys.stderr)
        return 2

    if args.ids:
        ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    elif args.all_garbled:
        if _TESS is None:
            print("[ocr-claude] helper not available", file=sys.stderr)
            return 2
        ids = _TESS.discover_all_garbled()
    else:
        ap.error("--ids 또는 --all-garbled 중 하나를 지정해야 합니다.")
        return 2

    # Cost estimate: max_pages * len(ids) * PRICE_PER_PAGE_USD
    est = args.max_pages * len(ids) * PRICE_PER_PAGE_USD
    print(
        f"[ocr-claude] 비용 추정: {len(ids)} entry × ≤{args.max_pages}p "
        f"× ${PRICE_PER_PAGE_USD:.4f}/p ≈ ${est:.2f}"
    )
    if est > args.max_cost_usd and not args.confirm_cost:
        print(
            f"[ocr-claude] 추정 비용 ${est:.2f} > 한계 ${args.max_cost_usd:.2f}. "
            "--confirm-cost 또는 --max-pages 축소 후 재시도하세요.",
            file=sys.stderr,
        )
        return 2

    OCR_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    counts: dict[str, int] = {}
    for gid in ids:
        try:
            status, info = process(
                gid,
                model=args.model,
                dpi=args.dpi,
                max_pages=args.max_pages,
                dry_run=args.dry_run,
                force=args.force,
            )
        except Exception as e:
            status = f"error-{type(e).__name__}"
            info = {"error": str(e)}
        counts[status] = counts.get(status, 0) + 1
        print(f"[{gid}] → {status}  {info}")

    print("\n=== Summary ===")
    for k, v in sorted(counts.items(), key=lambda x: -x[1]):
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
