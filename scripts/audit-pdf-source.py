#!/usr/bin/env python3
"""Round 53 — Tier 1 PDF source audit.

문제: Round 24 의 `extract-body-from-pdf.py` 휴리스틱이 manifest 안에서 "가장
큰 PDF" 를 골랐다. 그 결과 C01 같이 fact sheet (15 MB) 가 진료지침 (5.5 MB)
보다 크면 fact sheet 가 본문으로 ingest 되는 사고. (사용자 보고: "고혈압
진료지침이라고 되어 있는 건 fact sheet 가 올라와 있는디")

이 스크립트는:
  1. 모든 Tier 1 body 에 대해 새 휴리스틱 (extract-body-from-pdf.py 의
     score_pdf_candidate) 으로 manifest 안 PDF 들을 재채점.
  2. 현재 `_source_pdf` 와 새 추천이 다르면 mismatch 로 보고.
  3. mismatch 의 confidence (HIGH / MEDIUM / LOW) 를 점수 격차 + anchor /
     PDF 본문 marker 기반으로 분류.
  4. `docs/PDF_SOURCE_AUDIT.md` 로 결과 출력.

이 스크립트는 본문이나 manifest 를 변경하지 않는다 — 순수 audit.
재추출은 `--apply` (high-confidence 만) 또는 `extract-body-from-pdf.py
--id <ID> --force` 로 수동 실행.

사용:
    python3 scripts/audit-pdf-source.py
    python3 scripts/audit-pdf-source.py --apply       # high-conf 만 재추출
    python3 scripts/audit-pdf-source.py --apply-id C01
    python3 scripts/audit-pdf-source.py --limit 10
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import sys
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "content" / "assets"
BODIES_DIR = ROOT / "content" / "bodies"
DOCS_DIR = ROOT / "docs"
AUDIT_OUT = DOCS_DIR / "PDF_SOURCE_AUDIT.md"


def _load_extractor():
    spec = importlib.util.spec_from_file_location(
        "ebfp", ROOT / "scripts" / "extract-body-from-pdf.py"
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


_EX = _load_extractor()


def _label_for(item: dict) -> str:
    """Short anchor-text label for reporting (truncated)."""
    txt = (item.get("text") or "").strip()
    # Drop bare URL prefix when present
    if txt.startswith("http"):
        return "(URL only)"
    if "·" in txt:
        txt = txt.split("·")[0].strip()
    if len(txt) > 60:
        txt = txt[:57] + "…"
    return txt or "—"


SWEET_SPOT_BYTES = 4_000_000
SMALL_FILE_PENALTY_BYTES = 200_000


def _tiebreak(size: int) -> int:
    """Match extract-body-from-pdf.py picker: prefer files near 4MB sweet spot.
    Files <200KB get heavy penalty (likely figure/snapshot)."""
    if size < SMALL_FILE_PENALTY_BYTES:
        return SWEET_SPOT_BYTES * 10
    return abs(size - SWEET_SPOT_BYTES)


def score_manifest(gid: str, catalog_version: str | None = None) -> list[dict]:
    """Score every downloaded PDF in <gid>'s manifest.

    Returns list of dicts:
      { filename, label, category, score, reasons, size_bytes, tie, item }
    Sorted by score desc, then sweet-spot tiebreak asc (matches picker).
    """
    manifest_path = ASSETS_DIR / gid / "manifest.json"
    if not manifest_path.exists():
        return []
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except Exception:
        return []
    out: list[dict] = []
    for item in manifest.get("items", []):
        if not item.get("downloaded") or not item.get("filename"):
            continue
        p = ASSETS_DIR / gid / item["filename"]
        if not p.exists():
            continue
        score, reasons = _EX.score_pdf_candidate(
            item, p, catalog_version=catalog_version
        )
        size = item.get("size_bytes") or p.stat().st_size
        out.append(
            {
                "filename": item["filename"],
                "label": _label_for(item),
                "category": item.get("category", ""),
                "score": score,
                "reasons": reasons,
                "size_bytes": size,
                "tie": _tiebreak(size),
                "item": item,
            }
        )
    out.sort(key=lambda x: (-x["score"], x["tie"]))
    return out


def classify_confidence(top: dict, current: dict | None) -> str:
    """HIGH / MEDIUM / LOW based on score gap and marker reasons.

    HIGH: gap ≥ 5 AND (top has +1 pdf-text-cpg OR current has -3
          pdf-text-factsheet OR current is anchor-factsheet)
    MEDIUM: gap ≥ 3 (but not HIGH)
    MEDIUM: gap ≥ 2 AND top has +2 version-YYYY-text-match (strong signal)
    LOW: gap < 3
    """
    if current is None:
        return "HIGH" if top["score"] >= 5 else "MEDIUM"
    gap = top["score"] - current["score"]
    top_has_cpg = "+1 pdf-text-cpg" in top["reasons"]
    cur_factsheet = (
        "-3 pdf-text-factsheet" in current["reasons"]
        or "anchor-factsheet" in current["reasons"]
    )
    top_has_version_text_match = any(
        "version-" in r and "text-match" in r for r in top["reasons"]
    )
    if gap >= 5 and (top_has_cpg or cur_factsheet):
        return "HIGH"
    if gap >= 3:
        return "MEDIUM"
    if gap >= 2 and top_has_version_text_match:
        return "MEDIUM"
    return "LOW"


def reason_summary(top: dict, current: dict | None) -> str:
    """Human-readable Korean explanation for the audit table."""
    bits = []
    if current is None:
        bits.append("body 에 _source_pdf 기록 없음")
    if "anchor-factsheet" in (current or {}).get("reasons", []):
        bits.append("현재 anchor 가 fact sheet")
    if "-3 pdf-text-factsheet" in (current or {}).get("reasons", []):
        bits.append("현재 PDF 본문에 FACT SHEET 마커")
    if "+1 pdf-text-cpg" in top["reasons"]:
        bits.append("추천은 진료지침 마커 포함")
    if "+5 root-href" in top["reasons"]:
        bits.append("추천은 official_url 직접")
    if "+3 category=pdf" in top["reasons"]:
        bits.append("추천 category=pdf")
    if not bits:
        bits.append(f"score gap = {top['score'] - (current or {}).get('score', 0)}")
    return ", ".join(bits)


def audit_one(gid: str, body: dict) -> dict | None:
    """Audit a single Tier 1 body. Returns mismatch record or None.

    Round 51 — respect manual override file (`source-pdf-overrides.json`).
    If `gid` is overridden and current `_source_pdf` matches, skip mismatch
    reporting — the override is intentional.
    """
    # Check override first — if applied, current file is canonical-by-decree.
    overrides = getattr(_EX, "_SOURCE_OVERRIDES", {}) or {}
    override_filename = overrides.get(gid)
    if override_filename and body.get("_source_pdf") == override_filename:
        return None
    candidates = score_manifest(gid, catalog_version=str(body.get("version") or ""))
    if not candidates:
        return None
    top = candidates[0]
    current_filename = body.get("_source_pdf")
    current = next((c for c in candidates if c["filename"] == current_filename), None)
    if top["filename"] == current_filename:
        return None  # already correct
    # Mismatch found
    confidence = classify_confidence(top, current)
    return {
        "id": gid,
        "current": current,
        "current_filename": current_filename,
        "recommended": top,
        "confidence": confidence,
        "reason": reason_summary(top, current),
        "all_candidates": candidates,
    }


def collect_tier1_bodies() -> list[tuple[str, dict]]:
    """Return [(id, body)] for all Tier 1 bodies (sorted by id)."""
    out: list[tuple[str, dict]] = []
    for f in sorted(BODIES_DIR.glob("*.json")):
        try:
            b = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if b.get("tier") == 1:
            out.append((f.stem, b))
    return out


def _collect_recently_reingested(today: str) -> list[dict]:
    """Find all bodies with _re_ingested_at == today. Reports persistent state
    (so re-running audit even after a prior session still shows recent fixes)."""
    out: list[dict] = []
    for f in sorted(BODIES_DIR.glob("*.json")):
        try:
            b = json.loads(f.read_text(encoding="utf-8"))
        except Exception:
            continue
        if b.get("_re_ingested_at") == today and b.get("tier") == 1:
            out.append(
                {
                    "id": f.stem,
                    "filename": b.get("_source_pdf", "?"),
                    "title": b.get("title_ko") or b.get("title_en", ""),
                }
            )
    return out


def render_md(
    mismatches: list[dict], total_t1: int, applied: list[dict] | None = None
) -> str:
    """Build the docs/PDF_SOURCE_AUDIT.md content."""
    applied = applied or []
    # Augment with persistent re-ingested-today list so MD reflects both this
    # session and prior sessions on the same day.
    today = date.today().isoformat()
    persistent = _collect_recently_reingested(today)
    if persistent and not applied:
        # No fresh apply this run, but bodies were reingested today.
        applied = [
            {
                "id": p["id"],
                "before_filename": "(prior round)",
                "before_label": "—",
                "after_filename": p["filename"],
                "after_label": p["title"][:40],
            }
            for p in persistent
        ]
    high = [m for m in mismatches if m["confidence"] == "HIGH"]
    med = [m for m in mismatches if m["confidence"] == "MEDIUM"]
    low = [m for m in mismatches if m["confidence"] == "LOW"]

    lines: list[str] = []
    lines.append("# PDF Source Audit — Tier 1 Bodies")
    lines.append("")
    lines.append(f"_생성일: {date.today().isoformat()} (Round 53)_")
    lines.append("")
    lines.append("## 요약")
    lines.append("")
    lines.append(f"- Tier 1 총 {total_t1}개 중 **{len(mismatches)}개 mismatch** 발견.")
    lines.append(f"  - HIGH confidence: {len(high)} (자동 재추출 권장)")
    lines.append(f"  - MEDIUM confidence: {len(med)} (수동 검토)")
    lines.append(f"  - LOW confidence: {len(low)} (보류)")
    if applied:
        lines.append(f"- 이번 라운드에 재추출된 entry: **{len(applied)}개**")
    lines.append("")
    lines.append("**원인**: Round 24 picker 가 manifest 안에서 가장 큰 PDF 를 골랐음.")
    lines.append("Fact sheet (인포그래픽, 15MB+) 가 실제 진료지침 (1–10MB) 보다 큰 경우")
    lines.append("자주 잘못 ingest 됨. Round 53 picker 는 anchor / category / PDF 본문")
    lines.append("마커 점수로 결정.")
    lines.append("")
    if applied:
        lines.append("## 이번 라운드 재추출 (Top 5 sample fixes)")
        lines.append("")
        lines.append("| id | before (이전) | after (적용됨) |")
        lines.append("|---|---|---|")
        for a in applied[:5]:
            lines.append(
                f"| `{a['id']}` | {a['before_label']} — `{a['before_filename']}` | "
                f"{a['after_label']} — `{a['after_filename']}` |"
            )
        lines.append("")

    lines.append("## Top 5 sample fixes (잔여 mismatches 기준)")
    lines.append("")
    sample = high[:5] if len(high) >= 5 else (high + med)[:5]
    if sample:
        lines.append("| id | before (현재) | after (추천) |")
        lines.append("|---|---|---|")
        for m in sample:
            cur = m.get("current")
            cur_lbl = (cur["label"] if cur else "(unknown)") + " — " + (
                m.get("current_filename") or "?"
            )
            rec = m["recommended"]
            rec_lbl = rec["label"] + " — " + rec["filename"]
            lines.append(f"| `{m['id']}` | {cur_lbl} | {rec_lbl} |")
    else:
        lines.append("(no remaining mismatches)")
    lines.append("")

    def render_table(title: str, items: list[dict]) -> None:
        lines.append(f"## {title}")
        lines.append("")
        if not items:
            lines.append("(none)")
            lines.append("")
            return
        lines.append(
            "| id | 현재 file (label) | 추천 file (label) | 사유 | conf |"
        )
        lines.append("|---|---|---|---|---|")
        for m in items:
            cur = m.get("current")
            cur_lbl = (cur["label"] if cur else "(unknown)") + (
                f" — `{m.get('current_filename') or '?'}`"
            )
            rec = m["recommended"]
            rec_lbl = f"{rec['label']} — `{rec['filename']}`"
            cur_score = (cur or {}).get("score", "—")
            rec_score = rec["score"]
            reason = m["reason"]
            lines.append(
                f"| `{m['id']}` | {cur_lbl} (s={cur_score}) | "
                f"{rec_lbl} (s={rec_score}) | {reason} | {m['confidence']} |"
            )
        lines.append("")

    render_table("HIGH confidence — 재추출 권장", high)
    render_table("MEDIUM confidence — 수동 검토 필요", med)
    render_table("LOW confidence — 보류", low)

    lines.append("---")
    lines.append("")
    lines.append("## 재추출 방법")
    lines.append("")
    lines.append("```bash")
    lines.append("# 단일")
    lines.append("python3 scripts/extract-body-from-pdf.py --id C01 --force")
    lines.append("# audit 가 권장한 HIGH 모두")
    lines.append("python3 scripts/audit-pdf-source.py --apply")
    lines.append("```")
    lines.append("")
    return "\n".join(lines) + "\n"


def apply_reextract(
    mismatches: list[dict], *, force_all: bool = False
) -> tuple[dict, list[dict]]:
    """Re-run extract-body-from-pdf.py for HIGH confidence (or all if forced).

    body 에 `_re_ingested_at: <today>` 마커 추가. extract-body-from-pdf 이
    이미 file 을 새로 쓰니까, 우리는 그 후 마커만 달면 됨.

    Returns (counts dict, applied list).
    """
    catalog = json.loads(
        (ROOT / "content" / "samples" / "guidelines-index.json").read_text(
            encoding="utf-8"
        )
    )
    by_id = {g["id"]: g for g in catalog.get("guidelines", [])}

    counts = {"applied": 0, "skipped-low-conf": 0, "skipped-no-entry": 0, "errors": 0}
    applied: list[dict] = []
    today = date.today().isoformat()
    for m in mismatches:
        if not force_all and m["confidence"] != "HIGH":
            counts["skipped-low-conf"] += 1
            continue
        gid = m["id"]
        entry = by_id.get(gid)
        if entry is None:
            counts["skipped-no-entry"] += 1
            continue
        try:
            print(f"[apply] {gid} → {m['recommended']['filename']}")
            before = m.get("current") or {}
            status = _EX.process_entry(entry, force=True)
            print(f"   {status}")
            # Mark _re_ingested_at on the body
            body_path = BODIES_DIR / f"{gid}.json"
            if body_path.exists():
                b = json.loads(body_path.read_text(encoding="utf-8"))
                b["_re_ingested_at"] = today
                # Update pdf_url if it points at /static/assets/<gid>/<old>
                new_fname = b.get("_source_pdf")
                if new_fname:
                    b["pdf_url"] = f"/static/assets/{gid}/{new_fname}"
                body_path.write_text(
                    json.dumps(b, ensure_ascii=False, indent=2), encoding="utf-8"
                )
            counts["applied"] += 1
            applied.append(
                {
                    "id": gid,
                    "before_filename": m.get("current_filename") or "?",
                    "before_label": before.get("label", "?"),
                    "after_filename": m["recommended"]["filename"],
                    "after_label": m["recommended"]["label"],
                }
            )
        except Exception as exc:
            print(f"   error: {type(exc).__name__}: {exc}")
            counts["errors"] += 1
    return counts, applied


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--apply", action="store_true", help="HIGH confidence mismatch 재추출"
    )
    ap.add_argument(
        "--apply-all",
        action="store_true",
        help="HIGH + MEDIUM + LOW 까지 모두 재추출 (위험)",
    )
    ap.add_argument(
        "--apply-id", type=str, help="특정 id 만 재추출 (confidence 무시)"
    )
    ap.add_argument(
        "--limit", type=int, help="처음 N 개만 audit (스모크)"
    )
    ap.add_argument(
        "--no-write", action="store_true", help="docs/PDF_SOURCE_AUDIT.md 갱신 안 함"
    )
    args = ap.parse_args()

    bodies = collect_tier1_bodies()
    if args.limit:
        bodies = bodies[: args.limit]
    print(f"Auditing {len(bodies)} Tier 1 bodies …")

    mismatches: list[dict] = []
    for gid, body in bodies:
        try:
            m = audit_one(gid, body)
        except Exception as exc:
            print(f"  [{gid}] error: {type(exc).__name__}: {exc}")
            continue
        if m:
            mismatches.append(m)
            print(
                f"  [{gid}] mismatch: {body.get('_source_pdf')} → "
                f"{m['recommended']['filename']} ({m['confidence']})"
            )

    print()
    print("=== Summary ===")
    print(f"Total Tier 1: {len(bodies)}")
    print(f"Mismatches:   {len(mismatches)}")
    by_conf: dict[str, int] = {}
    for m in mismatches:
        by_conf[m["confidence"]] = by_conf.get(m["confidence"], 0) + 1
    for k in ("HIGH", "MEDIUM", "LOW"):
        if k in by_conf:
            print(f"  {k}: {by_conf[k]}")

    # Apply re-extraction if requested (BEFORE writing the MD so the MD
    # captures both the now-applied list and the residual mismatches)
    applied: list[dict] = []
    if args.apply_id:
        target = next((m for m in mismatches if m["id"] == args.apply_id), None)
        if target is None:
            print(f"[apply-id] {args.apply_id} not in mismatches")
        else:
            counts, applied = apply_reextract([target], force_all=True)
            print("apply counts:", counts)
    elif args.apply or args.apply_all:
        counts, applied = apply_reextract(mismatches, force_all=args.apply_all)
        print("apply counts:", counts)

    # Re-audit after apply so MD reflects post-apply state
    if applied:
        post_mismatches: list[dict] = []
        for gid, _body in bodies:
            body = json.loads(
                (BODIES_DIR / f"{gid}.json").read_text(encoding="utf-8")
            )
            try:
                m = audit_one(gid, body)
            except Exception:
                continue
            if m:
                post_mismatches.append(m)
        mismatches = post_mismatches

    # Write audit MD (unless suppressed)
    if not args.no_write:
        DOCS_DIR.mkdir(parents=True, exist_ok=True)
        AUDIT_OUT.write_text(
            render_md(mismatches, len(bodies), applied=applied), encoding="utf-8"
        )
        print(f"→ wrote {AUDIT_OUT}")

    return 0


if __name__ == "__main__":
    sys.exit(main())
