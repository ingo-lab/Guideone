#!/usr/bin/env python3
"""Round 49f — Mark `_audit_decision` and `_re_ingested_at` on Tier 1 bodies.

Round 49e auto-applied 11 HIGH PDF-source mismatches. This pass handles the
11 MEDIUM and a 5-case LOW spot-check, recording the human decision per id.

The decisions live as constants below — `apply()` is idempotent: if a body
already carries a matching `_audit_decision`, it's skipped. Rerunning is safe.

Decision values (Korean comments map to verdict):
  - 'swap-canonical'      : Recommended PDF is the canonical CPG; swap done.
  - 'swap-canonical-thin' : Swap done but recommended is short (e.g. press
                            release, 1-2p). Body content is thin — flag for
                            content-curator follow-up.
  - 'keep-current'        : Audit was a false positive; current PDF is correct.
  - 'both-wrong'          : Neither current nor recommended is the canonical
                            CPG. Real source is paywalled or absent from the
                            asset manifest. Flag for legal-counsel.
  - 'flag-needs-review'   : Uncertain; defer to next round.

This script does NOT re-extract or modify `_source_pdf` — that's the audit
script's job. This only writes decision metadata.

사용:
    python3 scripts/mark-audit-decisions.py
    python3 scripts/mark-audit-decisions.py --dry-run
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BODIES_DIR = ROOT / "content" / "bodies"

REINGEST_TAG = "2026-05-03-medium-pass"

# (id, decision, reason)
DECISIONS: list[tuple[str, str, str]] = [
    # MEDIUM — swapped (re-extraction completed by audit-pdf-source.py)
    ("C02", "swap-canonical",
     "버전 일치: 카탈로그 version=2022, 추천 PDF=제5판 2022 (현재는 제4판 2018)"),
    ("C074", "swap-canonical-thin",
     "추천은 USPSTF 2024 권고 발표 보도자료 (2 페이지). 현재는 1쪽 인포그래픽. "
     "둘 다 권고 본문은 아니지만 추천이 텍스트가 더 진료지침에 가까움. content-curator 추후 보강 필요"),
    ("I04", "swap-canonical",
     "주제 불일치: 제목=요로감염 항생제, 현재=성매개감염(STI) 2016 요약본. "
     "추천=요로 감염 항생제사용지침 2018 — 제목·버전 정확 일치"),
    ("INT_C62", "swap-canonical",
     "현재=SCCM 2019 컨퍼런스 프로그램 (가이드라인 무관). "
     "추천=PADIS-Guidelines-Korean.pdf 공식 한글 번역본 — 정확"),
    ("INT_H07", "swap-canonical",
     "현재=ASH 'Understanding SCD' 인포그래픽. "
     "추천=ASH 2020 SCD Pain Educational Slide Set — 제목·버전 일치"),
    ("INT_I06", "swap-canonical",
     "현재=clinical-question-1-supplementary-material.pdf (명시적 supplementary). "
     "추천=clinical-question-1.pdf (IDSA 2025 cUTI 본문)"),
    # MEDIUM — keep current (audit false positive)
    ("INT_I17", "keep-current",
     "양쪽 다 IDSA COVID-19 부속자료. 현재=tables-and-figures Version 11.0.0 "
     "(누적 마스터 부속). 추천=mild-to-moderate antiviral 단일 질문 supplementary. "
     "현재 v11.0.0이 더 종합적이라 유지. 본문 자체는 별도 issue (실제 narrative guideline은 "
     "manifest 미수록). content-curator 후속 검토 필요"),
    # MEDIUM — both wrong (flag for legal-counsel)
    ("I08", "both-wrong",
     "양쪽 모두 패혈증 개별 연구논문 (Phenylephrine 2008, Korea sepsis epi 2019). "
     "Korean Sepsis Alliance 2024 가이드라인 본문은 manifest 부재. "
     "legal-counsel + content-curator 재수집 필요"),
    ("INT_C63", "both-wrong",
     "manifest에는 SCCM 컨퍼런스 프로그램(CON19/20)·Pocket Pal·VisualAbstract 인포그래픽만 존재. "
     "PADIS 2025 부분 업데이트 본문 부재. content-curator 재수집 필요"),
    ("INT_R02", "both-wrong",
     "현재=ATS 2022 Annual Report (가이드라인 무관). "
     "추천=IPF Part 3 환자교육 fact sheet (-3 pdf-text-factsheet 페널티). "
     "ATS/ERS 2022 IPF Clinical Practice Guideline 본문은 manifest 부재. "
     "content-curator 재수집 필요"),
    ("INT_W05", "both-wrong",
     "manifest에는 AWaRe 책의 챕터 차이 요약문(Meningitis, Children's infections, STI) + "
     "corrigendum만 있음. WHO AWaRe 항생제 핸드북 본문 부재. "
     "content-curator 재수집 필요"),
    # LOW spot-check
    ("INT_R04", "swap-canonical",
     "버전 불일치: 카탈로그 title='2025 GOLD COPD 보고서', 현재=GOLD-REPORT-2026, "
     "추천=GOLD-2025-Report — 제목과 정확히 일치 (R49e LOW skip이었지만 명백)"),
    ("INT_C61", "both-wrong",
     "양쪽 다 SCCM 컨퍼런스 프로그램(CON19/CON20). "
     "SCCM 2026 소아 패혈증 가이드라인 본문 부재. content-curator 재수집 필요"),
    ("KR_GER01", "flag-needs-review",
     "양쪽 다 AGMR 학술지 issue 통권 PDF (v24n4 vs v27n1). "
     "근감소증 CPG는 issue 내부 한 article — 현재 monolithic 추출은 issue 전체. "
     "page-level 추출 또는 단일 article PDF 확보 필요. 현재 유지하고 후속 라운드"),
    ("KR_PED01", "flag-needs-review",
     "양쪽 다 CKD(Childhood Kidney Disease) 학술지 issue PDF. "
     "소아 UTI 2차 개정 CPG는 단일 article. 현재 유지하고 후속 라운드"),
    ("KR_RH02", "both-wrong",
     "현재=MedlinePlus Summer 2013 Skin Cancer 매거진(완전 무관). "
     "추천=kjm-96-3-225-suppl2 (RA 권고 evidence 등급 supplementary 1쪽). "
     "대한류마티스학회 RA 치료지침 본문 부재. legal-counsel + content-curator 재수집 필요"),
]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true", help="변경 미적용, 차이만 표시")
    args = ap.parse_args()

    counts = {"applied": 0, "already-set": 0, "missing-body": 0, "errors": 0}
    for gid, decision, reason in DECISIONS:
        body_path = BODIES_DIR / f"{gid}.json"
        if not body_path.exists():
            print(f"[{gid}] no body file — skip")
            counts["missing-body"] += 1
            continue
        try:
            body = json.loads(body_path.read_text(encoding="utf-8"))
        except Exception as exc:
            print(f"[{gid}] read error: {exc}")
            counts["errors"] += 1
            continue
        existing_decision = body.get("_audit_decision")
        existing_tag = body.get("_re_ingested_at")
        # Idempotent: skip if decision matches AND timestamp matches
        if existing_decision == decision and existing_tag == REINGEST_TAG:
            counts["already-set"] += 1
            continue
        body["_audit_decision"] = decision
        body["_audit_reason"] = reason
        # Only set the medium-pass tag when this entry was actually re-ingested
        # (swap variants). For keep / both-wrong / flag we still mark the audit
        # round so re-runs are idempotent.
        body["_re_ingested_at"] = REINGEST_TAG
        if args.dry_run:
            print(f"[dry] {gid}: {decision} ({reason[:60]}…)")
        else:
            body_path.write_text(
                json.dumps(body, ensure_ascii=False, indent=2), encoding="utf-8"
            )
            print(f"[ok ] {gid}: {decision}")
            counts["applied"] += 1
    print()
    print("=== Summary ===")
    for k, v in counts.items():
        print(f"  {k}: {v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
