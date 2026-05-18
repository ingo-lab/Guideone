#!/usr/bin/env python3
"""
generate-pdf-checklist.py — Build a clickable Markdown checklist of all 665
guidelines for personal PDF download.

Output: docs/pdf-download-checklist.md (gitignored — personal use only)

Usage:
    python3 scripts/generate-pdf-checklist.py

Why: official_url in guidelines-index.json points to society landing pages
(not direct PDFs). User clicks each in browser, navigates to the download,
and ticks the checkbox. Tracks progress without needing a separate app.

Output structure:
- Grouped by specialty_ko → society → guideline
- Priority badge (★★★/★★/★) for sort hint within specialty
- Includes previous_versions + ancillary_refs (pocket cards etc.)
- Checkbox per URL for progress tracking

Copyright safety: This script reads metadata only and produces a Markdown
file. No guideline bodies are touched. The output is a personal browsing
aid, not redistribution.
"""

from __future__ import annotations

import json
from collections import defaultdict
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = REPO_ROOT / "content" / "samples" / "guidelines-index.json"
OUTPUT_PATH = REPO_ROOT / "docs" / "pdf-download-checklist.md"


def priority_badge(p: int | None) -> str:
    """Star rating from priority (1=highest, 3=lowest). Default = 2 stars."""
    if p is None:
        return "★★"
    return {1: "★★★", 2: "★★", 3: "★"}.get(p, "★★")


def render_entry(g: dict) -> list[str]:
    """Render one guideline entry as a Markdown sub-section."""
    lines: list[str] = []
    title = g.get("title_ko") or g.get("title_en") or g.get("id")
    society = g.get("society") or {}
    society_ko = society.get("name_ko") or society.get("code") or "—"
    year = g.get("publication_year") or g.get("version") or "—"
    badge = priority_badge(g.get("priority"))
    icd10 = g.get("icd10_codes") or []
    icd10_str = ", ".join(icd10) if icd10 else ""

    lines.append(f"### {badge} `{g.get('id', '?')}` {title}")
    lines.append("")
    meta_bits = [f"**{society_ko}**", f"{year}"]
    if icd10_str:
        meta_bits.append(f"ICD-10: `{icd10_str}`")
    lines.append(" · ".join(meta_bits))
    lines.append("")

    # Primary URL
    official = g.get("official_url")
    if official:
        lines.append(f"- [ ] **Latest ({year})** — [{official}]({official})")

    # Previous versions
    for pv in g.get("previous_versions") or []:
        pv_year = pv.get("year") or pv.get("version") or "?"
        pv_url = pv.get("url")
        if pv_url:
            lines.append(f"  - [ ] Older ({pv_year}) — [{pv_url}]({pv_url})")

    # Ancillary refs (pocket cards, summaries)
    for anc in g.get("ancillary_refs") or []:
        kind = anc.get("kind") or "ref"
        anc_title = anc.get("title_ko") or anc.get("title_en") or kind
        anc_url = anc.get("url")
        if anc_url:
            lines.append(f"  - [ ] _{kind}_: {anc_title} — [{anc_url}]({anc_url})")

    lines.append("")
    return lines


def main() -> None:
    data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    guidelines: list[dict] = data.get("guidelines", [])
    print(f"[gen] read {len(guidelines)} guidelines from {INDEX_PATH.name}")

    # Group: specialty_ko → society_ko → [entries]
    grouped: dict[str, dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for g in guidelines:
        specialty = g.get("specialty_ko") or g.get("specialty") or "기타"
        society_ko = (g.get("society") or {}).get("name_ko") or "기타"
        grouped[specialty][society_ko].append(g)

    # Sort within each society: priority asc (1=top), then year desc
    for soc_dict in grouped.values():
        for entries in soc_dict.values():
            entries.sort(
                key=lambda x: (
                    x.get("priority") or 9,
                    -(x.get("publication_year") or 0),
                )
            )

    # Render
    out: list[str] = []
    out.append("# 가이드라인 PDF 다운로드 체크리스트")
    out.append("")
    out.append(f"총 **{len(guidelines)}** 개 가이드라인 · 분과별 그룹 · 우선순위 정렬")
    out.append("")
    out.append("> ⚠️ **저작권 안전선**: 이 체크리스트는 학회 landing page 링크만 모은 것입니다.")
    out.append("> PDF 본문을 본 repo / DB / 코드에 commit 하지 마세요 (Rule C). 본인 컴퓨터의")
    out.append("> 개인 학습용 폴더에만 저장하세요.")
    out.append("")
    out.append("**별 표시**: ★★★ = priority 1 (필수) · ★★ = priority 2 · ★ = priority 3")
    out.append("")
    out.append("---")
    out.append("")

    # TOC
    out.append("## 목차")
    out.append("")
    for specialty in sorted(grouped.keys()):
        count = sum(len(v) for v in grouped[specialty].values())
        anchor = specialty.replace(" ", "-").lower()
        out.append(f"- [{specialty} ({count})](#{anchor})")
    out.append("")
    out.append("---")
    out.append("")

    # Body
    for specialty in sorted(grouped.keys()):
        soc_dict = grouped[specialty]
        total_in_specialty = sum(len(v) for v in soc_dict.values())
        out.append(f"## {specialty}")
        out.append("")
        out.append(f"_{total_in_specialty}개 가이드라인_")
        out.append("")
        for society_ko in sorted(soc_dict.keys()):
            entries = soc_dict[society_ko]
            out.append(f"### {society_ko} ({len(entries)})")
            out.append("")
            for g in entries:
                out.extend(render_entry(g))
        out.append("---")
        out.append("")

    OUTPUT_PATH.parent.mkdir(exist_ok=True)
    OUTPUT_PATH.write_text("\n".join(out), encoding="utf-8")
    print(f"[gen] wrote {OUTPUT_PATH} ({OUTPUT_PATH.stat().st_size:,} bytes)")
    print(f"[gen] open in editor or VS Code preview to start clicking")


if __name__ == "__main__":
    main()
