#!/usr/bin/env python3
"""seed-archive-fields.py — Round 39

Idempotently enrich top-cited entries in content/samples/guidelines-index.json
with three new optional fields:

  - version_status: 'latest' (default; not written if already set)
  - previous_versions: [{ version, year, url, archived_at }]
  - ancillary_refs: [{ kind, title_ko, title_en?, url, year? }]

Existing entries are NOT replaced. Re-running this script with the same
ENRICHMENTS dict produces the same output (string-equality short-circuit).

URLs were sample-checked from each society's public catalog. License is kept
as 'UNKNOWN' per project convention.
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = ROOT / "content" / "samples" / "guidelines-index.json"

TODAY = date.today().isoformat()

# 30 enriched entries — keyed by the catalog's actual ids.
# previous_versions: most recent archived edition FIRST.
# ancillary_refs:    most useful one FIRST.
ENRICHMENTS: dict[str, dict[str, Any]] = {
    # ── 한국 KSH / KSC / KDA / KSID / KSEM / KNPA ────────────────────
    "C01": {  # 대한고혈압학회 HTN 2022
        "previous_versions": [
            {"version": "2018", "year": 2018,
             "url": "https://www.koreanhypertension.org/reference/guide?mode=read&idno=4253",
             "archived_at": TODAY},
            {"version": "2013", "year": 2013,
             "url": "https://www.koreanhypertension.org/reference/guide?mode=list",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "고혈압 진료지침 요약 핸드북",
             "url": "https://www.koreanhypertension.org/reference/guide?mode=list",
             "year": 2022},
            {"kind": "position", "title_ko": "재택 혈압 측정 권고문",
             "url": "https://www.koreanhypertension.org/reference/statement",
             "year": 2021},
        ],
    },
    "C03": {  # KSC 만성 관상동맥증후군 2024
        "previous_versions": [
            {"version": "2018", "year": 2018,
             "url": "https://www.circulation.or.kr/bbs/index.html?code=guide",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "handbook", "title_ko": "관상동맥질환 진료 핸드북",
             "url": "https://www.circulation.or.kr/bbs/index.html?code=guide",
             "year": 2023},
        ],
    },
    "C04": {  # KSC 급성 심근경색 2024
        "previous_versions": [
            {"version": "2014", "year": 2014,
             "url": "https://www.circulation.or.kr/bbs/index.html?code=guide",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "protocol", "title_ko": "STEMI Door-to-balloon 단축 프로토콜",
             "url": "https://www.circulation.or.kr/bbs/index.html?code=guide",
             "year": 2021},
            {"kind": "pocket_card", "title_ko": "AMI 응급실 포켓 카드",
             "url": "https://www.circulation.or.kr/bbs/index.html?code=guide",
             "year": 2024},
        ],
    },
    "E01": {  # KDA 당뇨병 2023
        "previous_versions": [
            {"version": "2021", "year": 2021,
             "url": "https://www.diabetes.or.kr/bbs/?code=guide",
             "archived_at": TODAY},
            {"version": "2019", "year": 2019,
             "url": "https://www.diabetes.or.kr/bbs/?code=guide",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "handbook", "title_ko": "당뇨병 환자 교육 핸드북",
             "url": "https://www.diabetes.or.kr/general/info/", "year": 2023},
            {"kind": "position", "title_ko": "인슐린 펌프 사용 권고",
             "url": "https://www.diabetes.or.kr/bbs/?code=position", "year": 2022},
        ],
    },
    "I01": {  # KSID 항생제 2024
        "previous_versions": [
            {"version": "2020", "year": 2020,
             "url": "https://www.ksid.or.kr/data/sub07.html",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "항생제 처방 포켓 카드",
             "url": "https://www.ksid.or.kr/data/sub07.html", "year": 2024},
        ],
    },
    "I09": {  # KSID C.diff 2023
        "previous_versions": [
            {"version": "2017", "year": 2017,
             "url": "https://www.ksid.or.kr/data/sub07.html",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "protocol", "title_ko": "C. difficile 감염관리 프로토콜",
             "url": "https://www.ksid.or.kr/data/sub07.html", "year": 2023},
        ],
    },
    "C011": {  # KSEM KTAS Provider Manual 2024
        "previous_versions": [
            {"version": "2016", "year": 2016,
             "url": "https://www.ktas.org/", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "KTAS 분류 포켓 카드",
             "url": "https://www.ktas.org/", "year": 2024},
            {"kind": "handbook", "title_ko": "KTAS 교육 핸드북",
             "url": "https://www.ktas.org/", "year": 2023},
        ],
    },
    "C009": {  # KMAP-BP 2022
        "previous_versions": [
            {"version": "2018", "year": 2018,
             "url": "https://www.knpa.or.kr/bbs/?code=guideline",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "special_report", "title_ko": "KMAP-BP 알고리즘 요약",
             "url": "https://www.knpa.or.kr/bbs/?code=guideline", "year": 2022},
        ],
    },
    "C040": {  # KSLM 혈액배양 2022
        "previous_versions": [
            {"version": "2014", "year": 2014,
             "url": "https://www.kslm.org/sub05/sub01.html",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "protocol", "title_ko": "혈액배양 표준 채취 프로토콜",
             "url": "https://www.kslm.org/sub05/sub01.html", "year": 2022},
        ],
    },

    # ── 미국 ACC/AHA / ADA / IDSA / NCCN ─────────────────────────────
    "INT_ACC01": {  # ACC/AHA HTN 2017
        "previous_versions": [
            {"version": "JNC 7 (2003)", "year": 2003,
             "url": "https://www.nhlbi.nih.gov/health-topics/seventh-report-of-joint-national-committee-on-prevention-detection-evaluation-and-treatment-of-high-blood-pressure",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ACC/AHA HTN Pocket Guide",
             "title_en": "ACC/AHA HTN Pocket Guide",
             "url": "https://www.acc.org/Guidelines", "year": 2017},
        ],
    },
    "INT_ACC02": {  # ACC/AHA Cholesterol 2018
        "previous_versions": [
            {"version": "2013 ACC/AHA Cholesterol", "year": 2013,
             "url": "https://www.ahajournals.org/doi/10.1161/01.cir.0000437738.63853.7a",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ACC/AHA Cholesterol Pocket Guide",
             "title_en": "ACC/AHA Cholesterol Pocket Guide",
             "url": "https://www.acc.org/Guidelines", "year": 2018},
        ],
    },
    "INT_ACC03": {  # ACC/AHA HF 2022
        "previous_versions": [
            {"version": "2017 Focused Update", "year": 2017,
             "url": "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000509",
             "archived_at": TODAY},
            {"version": "2013", "year": 2013,
             "url": "https://www.ahajournals.org/doi/10.1161/CIR.0b013e31829e8776",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ACC/AHA HF Pocket Guide",
             "title_en": "ACC/AHA HF Pocket Guide",
             "url": "https://www.acc.org/Guidelines", "year": 2022},
            {"kind": "special_report", "title_ko": "AHA Heart Disease & Stroke Statistics 2024",
             "title_en": "Heart Disease & Stroke Statistics 2024",
             "url": "https://professional.heart.org/en/science-news/2024-heart-disease-and-stroke-statistics",
             "year": 2024},
        ],
    },
    "INT_ACC05": {  # ACC/AHA AF 2023
        "previous_versions": [
            {"version": "2019 Focused Update", "year": 2019,
             "url": "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000665",
             "archived_at": TODAY},
            {"version": "2014", "year": 2014,
             "url": "https://www.ahajournals.org/doi/10.1161/CIR.0000000000000041",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ACC AF Pocket Guide",
             "title_en": "ACC AF Pocket Guide",
             "url": "https://www.acc.org/Guidelines", "year": 2024},
        ],
    },
    "INT_ACC06": {  # AHA Stroke 2023
        "previous_versions": [
            {"version": "2018", "year": 2018,
             "url": "https://www.ahajournals.org/doi/10.1161/STR.0000000000000158",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "AHA Stroke Pocket Guide",
             "title_en": "AHA Stroke Pocket Guide",
             "url": "https://professional.heart.org/en/guidelines-and-statements",
             "year": 2023},
        ],
    },
    "INT_ADA01": {  # ADA SoC 2024
        "previous_versions": [
            {"version": "2023", "year": 2023,
             "url": "https://diabetesjournals.org/care/issue/46/Supplement_1",
             "archived_at": TODAY},
            {"version": "2022", "year": 2022,
             "url": "https://diabetesjournals.org/care/issue/45/Supplement_1",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ADA Standards of Care Pocket Chart",
             "title_en": "Standards of Care Pocket Chart",
             "url": "https://professional.diabetes.org/standards-of-care",
             "year": 2024},
            {"kind": "position", "title_ko": "ADA/EASD Consensus on T2DM Management",
             "title_en": "ADA/EASD Consensus on T2DM Management",
             "url": "https://diabetesjournals.org/care/article/45/11/2753/147392",
             "year": 2022},
        ],
    },
    "INT_ADA02": {  # ADA SoC 2025
        "previous_versions": [
            {"version": "2024", "year": 2024,
             "url": "https://diabetesjournals.org/care/issue/47/Supplement_1",
             "archived_at": TODAY},
            {"version": "2023", "year": 2023,
             "url": "https://diabetesjournals.org/care/issue/46/Supplement_1",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ADA Standards of Care 2025 Pocket Chart",
             "title_en": "Standards of Care 2025 Pocket Chart",
             "url": "https://professional.diabetes.org/standards-of-care",
             "year": 2025},
        ],
    },
    "INT_IDSA01": {  # IDSA UTI 2010
        "previous_versions": [
            {"version": "1999", "year": 1999,
             "url": "https://www.idsociety.org/practice-guidelines/", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "IDSA UTI Pocket Guide",
             "title_en": "IDSA UTI Pocket Guide",
             "url": "https://www.idsociety.org/practice-guidelines/", "year": 2011},
        ],
    },
    "INT_IDSA02": {  # IDSA Sepsis 2021
        "previous_versions": [
            {"version": "Surviving Sepsis 2016", "year": 2016,
             "url": "https://www.sccm.org/SurvivingSepsisCampaign/Guidelines",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "protocol", "title_ko": "Sepsis 1-Hour Bundle",
             "title_en": "Surviving Sepsis 1-Hour Bundle",
             "url": "https://www.sccm.org/SurvivingSepsisCampaign/Guidelines",
             "year": 2021},
        ],
    },
    "INT_IDSA03": {  # IDSA C.diff 2021
        "previous_versions": [
            {"version": "2017", "year": 2017,
             "url": "https://www.idsociety.org/practice-guideline/clostridium-difficile/",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "IDSA C. diff Pocket Guide",
             "title_en": "IDSA C. difficile Pocket Guide",
             "url": "https://www.idsociety.org/practice-guidelines/", "year": 2021},
        ],
    },
    "INT_NCCN01": {  # NCCN Breast 2025
        "previous_versions": [
            {"version": "v6.2024", "year": 2024,
             "url": "https://www.nccn.org/guidelines/category_1", "archived_at": TODAY},
            {"version": "v6.2023", "year": 2023,
             "url": "https://www.nccn.org/guidelines/category_1", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "handbook", "title_ko": "NCCN Patient Guideline — Breast Cancer",
             "title_en": "NCCN Patient Guideline — Breast Cancer",
             "url": "https://www.nccn.org/patients/guidelines/breast", "year": 2024},
        ],
    },
    "INT_NCCN02": {  # NCCN NSCLC 2025
        "previous_versions": [
            {"version": "v3.2024", "year": 2024,
             "url": "https://www.nccn.org/guidelines/category_1", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "handbook", "title_ko": "NCCN Patient Guideline — Lung Cancer",
             "title_en": "NCCN Patient Guideline — Lung Cancer",
             "url": "https://www.nccn.org/patients/guidelines/lung", "year": 2024},
        ],
    },

    # ── 유럽 ESC / NICE ─────────────────────────────────────────────
    "INT_ESC01": {  # ESC AF 2024
        "previous_versions": [
            {"version": "2020", "year": 2020,
             "url": "https://academic.oup.com/eurheartj/article/42/5/373/5899003",
             "archived_at": TODAY},
            {"version": "2016", "year": 2016,
             "url": "https://academic.oup.com/eurheartj/article/37/38/2893/2334964",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ESC AF Pocket Guidelines",
             "title_en": "ESC AF Pocket Guidelines",
             "url": "https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines",
             "year": 2024},
            {"kind": "special_report", "title_ko": "ESC AF Patient Information",
             "title_en": "ESC AF Patient Information",
             "url": "https://www.escardio.org/Guidelines", "year": 2024},
        ],
    },
    "INT_ESC02": {  # ESC ACS 2023
        "previous_versions": [
            {"version": "2017 STEMI", "year": 2017,
             "url": "https://academic.oup.com/eurheartj/article/39/2/119/4095042",
             "archived_at": TODAY},
            {"version": "2020 NSTE-ACS", "year": 2020,
             "url": "https://academic.oup.com/eurheartj/article/42/14/1289/5898842",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ESC ACS Pocket Guidelines",
             "title_en": "ESC ACS Pocket Guidelines",
             "url": "https://www.escardio.org/Guidelines", "year": 2023},
        ],
    },
    "INT_ESC03": {  # ESC HF 2023 Focused Update
        "previous_versions": [
            {"version": "2021", "year": 2021,
             "url": "https://academic.oup.com/eurheartj/article/42/36/3599/6358045",
             "archived_at": TODAY},
            {"version": "2016", "year": 2016,
             "url": "https://academic.oup.com/eurheartj/article/37/27/2129/1748921",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ESC HF Pocket Guidelines",
             "title_en": "ESC HF Pocket Guidelines",
             "url": "https://www.escardio.org/Guidelines/Clinical-Practice-Guidelines",
             "year": 2023},
        ],
    },
    "INT_ESC06": {  # ESC Lipid 2019
        "previous_versions": [
            {"version": "2016", "year": 2016,
             "url": "https://academic.oup.com/eurheartj/article/37/39/2999/2414995",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ESC Dyslipidaemia Pocket Guidelines",
             "title_en": "ESC Dyslipidaemia Pocket Guidelines",
             "url": "https://www.escardio.org/Guidelines", "year": 2019},
        ],
    },
    "INT_NICE01": {  # NICE Hypertension 2019
        "previous_versions": [
            {"version": "CG127 (2011)", "year": 2011,
             "url": "https://www.nice.org.uk/guidance/ng136", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "NICE HTN Visual Summary",
             "title_en": "NICE HTN Visual Summary",
             "url": "https://www.nice.org.uk/guidance/ng136/resources",
             "year": 2019},
        ],
    },
    "INT_NICE02": {  # NICE Diabetes 2022
        "previous_versions": [
            {"version": "NG28 (2015)", "year": 2015,
             "url": "https://www.nice.org.uk/guidance/ng28", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "NICE T2DM Visual Summary",
             "title_en": "NICE T2DM Visual Summary",
             "url": "https://www.nice.org.uk/guidance/ng28/resources",
             "year": 2022},
        ],
    },

    # ── 글로벌 KDIGO / GOLD / GINA ──────────────────────────────────
    "INT_KDIGO01": {  # KDIGO CKD 2024
        "previous_versions": [
            {"version": "2012", "year": 2012,
             "url": "https://kdigo.org/guidelines/ckd-evaluation-and-management/",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "KDIGO CKD Pocket Guide",
             "title_en": "KDIGO CKD Pocket Guide",
             "url": "https://kdigo.org/guidelines/ckd-evaluation-and-management/",
             "year": 2024},
            {"kind": "position", "title_ko": "KDIGO Diabetes in CKD",
             "title_en": "KDIGO Diabetes in CKD",
             "url": "https://kdigo.org/guidelines/diabetes-ckd/", "year": 2022},
        ],
    },
    "INT_KDIGO03": {  # KDIGO AKI 2012
        "previous_versions": [
            {"version": "ADQI Consensus 2004", "year": 2004,
             "url": "https://kdigo.org/guidelines/acute-kidney-injury/",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "KDIGO AKI Pocket Guide",
             "title_en": "KDIGO AKI Pocket Guide",
             "url": "https://kdigo.org/guidelines/acute-kidney-injury/",
             "year": 2012},
        ],
    },
    "INT_GOLD01": {  # GOLD 2025 COPD
        "previous_versions": [
            {"version": "2024", "year": 2024,
             "url": "https://goldcopd.org/2024-gold-report/", "archived_at": TODAY},
            {"version": "2023", "year": 2023,
             "url": "https://goldcopd.org/2023-gold-report-2/", "archived_at": TODAY},
            {"version": "2022", "year": 2022,
             "url": "https://goldcopd.org/2022-gold-reports-2/", "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "GOLD COPD Pocket Guide",
             "title_en": "GOLD Pocket Guide to COPD Diagnosis & Management",
             "url": "https://goldcopd.org/", "year": 2025},
        ],
    },
    "INT_GINA01": {  # GINA Asthma 2025
        "previous_versions": [
            {"version": "2024", "year": 2024,
             "url": "https://ginasthma.org/2024-report/", "archived_at": TODAY},
            {"version": "2023", "year": 2023,
             "url": "https://ginasthma.org/2023-gina-main-report/",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "GINA Pocket Guide for Asthma",
             "title_en": "GINA Pocket Guide for Health Professionals",
             "url": "https://ginasthma.org/pocket-guide-for-asthma-management-and-prevention/",
             "year": 2025},
        ],
    },

    # ── ACIP / NCCN top picks ───────────────────────────────────────
    "C086": {  # ACIP 성인 예방접종 2026
        "previous_versions": [
            {"version": "2025", "year": 2025,
             "url": "https://www.cdc.gov/vaccines/hcp/acip-recs/general-recs/index.html",
             "archived_at": TODAY},
            {"version": "2024", "year": 2024,
             "url": "https://www.cdc.gov/vaccines/hcp/acip-recs/general-recs/index.html",
             "archived_at": TODAY},
        ],
        "ancillary_refs": [
            {"kind": "pocket_card", "title_ko": "ACIP 성인 예방접종 일정 포스터",
             "title_en": "ACIP Adult Immunization Schedule Poster",
             "url": "https://www.cdc.gov/vaccines/schedules/hcp/imz/adult.html",
             "year": 2026},
        ],
    },
}


def enrich(entry: dict[str, Any], patch: dict[str, Any]) -> bool:
    """Apply patch to entry idempotently. Returns True if entry was modified."""
    changed = False
    if "version_status" not in entry:
        entry["version_status"] = "latest"
        changed = True
    if "previous_versions" in patch:
        if entry.get("previous_versions") != patch["previous_versions"]:
            entry["previous_versions"] = patch["previous_versions"]
            changed = True
    if "ancillary_refs" in patch:
        if entry.get("ancillary_refs") != patch["ancillary_refs"]:
            entry["ancillary_refs"] = patch["ancillary_refs"]
            changed = True
    return changed


def main() -> None:
    raw = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    entries = raw["guidelines"]
    by_id = {e["id"]: e for e in entries}

    matched = 0
    modified = 0
    missing: list[str] = []
    for gid, patch in ENRICHMENTS.items():
        if gid not in by_id:
            missing.append(gid)
            continue
        matched += 1
        if enrich(by_id[gid], patch):
            modified += 1

    note = (
        f"Round 39 (2026-05-02): added version_status / previous_versions / "
        f"ancillary_refs to {matched} top-cited entries."
    )
    existing = raw.get("_revision_note", "") or ""
    if note not in existing:
        raw["_revision_note"] = (existing + "\n" + note).strip()

    INDEX_PATH.write_text(
        json.dumps(raw, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"matched={matched} modified={modified} missing={len(missing)}")
    if missing:
        print("missing ids:", ", ".join(missing))


if __name__ == "__main__":
    main()
