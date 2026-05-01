#!/usr/bin/env python3
"""Round 22 — auto-generate body stubs for ALL guidelines in the catalog.

저작권 pivot (개인 사용) 으로 license-tier 게이트가 풀림. 본 스크립트는
content/samples/guidelines-index.json 의 271 entry 전부에 대해
content/bodies/<id>.json 을 placeholder 로 생성한다.

각 stub 은:
- title / society / year / official_url 을 catalog 에서 끌어옴
- 4개 sections (개요 / 핵심 권고 / 한국 임상 적용 / 참고)
- _status: "stub-auto" (PoC 와 구분)
- _generated_at: 오늘 날짜
- references_external 에 학회 공식 URL 1개

기존 수동 작성된 body file (예: KR_KAMS01.json) 은 덮어쓰지 않음.
"""
from __future__ import annotations

import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content" / "samples" / "guidelines-index.json"
BODIES_DIR = ROOT / "content" / "bodies"


def make_stub(entry: dict) -> dict:
    """Honest, lean placeholder. 개인 공부 앱이라는 정체성에 맞춰 'go to
    society page' framing 제거. 본문 ingest 라운드 전까지는 catalog 메타만
    표시하고, 카드/보험/연구 탭 deep link 로 실제 학습 surface 로 유도."""
    title_ko = entry.get("title_ko", "(제목 없음)")
    title_en = entry.get("title_en")
    society_ko = (entry.get("society") or {}).get("name_ko", "—")
    year = entry.get("publication_year")
    version = entry.get("version", "")
    keywords = entry.get("keywords_ko") or []

    overview_paragraphs = [
        f"{society_ko} · {year} · {version}".strip(" ·"),
    ]
    if title_en:
        overview_paragraphs.append(title_en)
    if keywords:
        overview_paragraphs.append("키워드: " + ", ".join(keywords[:8]))

    return {
        "_status": "stub-auto",
        "_comment": (
            "Round 22 자동 생성 stub. 본문은 Round 23+ ingest 에서 PDF/HTML 자동 추출 예정. "
            "그 전까지는 메타데이터만 표시 — 실제 학습은 카드/보험/연구 탭으로."
        ),
        "_generated_at": date.today().isoformat(),
        "title_ko": title_ko,
        "title_en": title_en,
        "publisher": society_ko,
        "version": str(version),
        "sections": [
            {
                "heading": "한 줄 요약",
                "level": 2,
                "paragraphs": overview_paragraphs,
            },
            {
                "heading": "본문 추가 예정",
                "level": 2,
                "paragraphs": [
                    "이 가이드라인 본문은 아직 ingest 되지 않았습니다.",
                    "본문 추출 라운드 (Round 23+) 에서 PDF / HTML 에서 권고 등급, 알고리즘, 약물 용량을 구조화해서 채울 예정입니다.",
                ],
            },
        ],
        "references_external": [],
    }


def main() -> int:
    if not CATALOG.exists():
        print(f"[err] catalog missing: {CATALOG}", file=sys.stderr)
        return 1
    BODIES_DIR.mkdir(parents=True, exist_ok=True)

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    entries = catalog.get("guidelines", [])
    if not entries:
        print("[err] no guidelines in catalog", file=sys.stderr)
        return 1

    written = 0
    skipped_existing = 0
    for entry in entries:
        gid = entry.get("id")
        if not gid:
            continue
        path = BODIES_DIR / f"{gid}.json"
        if path.exists():
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
            except Exception:
                data = {}
            # Skip only if NOT auto-generated (preserve PoC / hand-curated bodies).
            if data.get("_status") != "stub-auto":
                skipped_existing += 1
                continue
        stub = make_stub(entry)
        path.write_text(json.dumps(stub, ensure_ascii=False, indent=2), encoding="utf-8")
        written += 1

    print(f"Generated {written} stubs into {BODIES_DIR}")
    print(f"Skipped {skipped_existing} hand-curated bodies (preserved).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
