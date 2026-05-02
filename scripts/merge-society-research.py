#!/usr/bin/env python3
"""
Round 35 — agent 의 docs/research/societies-{region}.md 를 catalog 로 merge.

각 region agent 가 다른 schema 를 만들어 반환하므로 normalize 를 region 별
로 처리:

- KR: ```json fence per society, line-per-object. society=dict. priority="P0"/"P1".
- US: ```json fence per society, line-per-object. society=dict. priority="P0"/"P1".
- EU: ```json fence per society, JSON array. society=str (code only). flat
       schema: title_en/year/url. society_full=str. specialty=str.
- JP: markdown 테이블 | J-NEW-XXX | 日本語 | romaji | English | year | url |

모두 catalog schema (id/title_ko/title_en/society{code,name_ko,name_en}/
specialty/specialty_ko/publication_year/version/official_url/priority/
icd10_codes/keywords_ko/region/license_type) 로 통일.

중복 (official_url 또는 (society.code, title_en)) skip. ID 는 catalog 의 다음
CXXX 로 재할당.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "content/samples/guidelines-index.json"
RESEARCH_DIR = ROOT / "docs/research"

PRIORITY_MAP = {"P0": 3, "P1": 2, "P2": 1, "p0": 3, "p1": 2, "p2": 1}
SPECIALTY_KO = {
    "cardiology": "순환기", "pulmonology": "호흡기", "nephrology": "신장",
    "endocrinology": "내분비", "gastroenterology": "소화기", "hepatology": "간",
    "neurology": "신경", "psychiatry": "정신건강의학", "oncology": "종양",
    "hematology": "혈액", "infectious_disease": "감염", "infection": "감염",
    "rheumatology": "류마티스", "dermatology": "피부", "ophthalmology": "안과",
    "otolaryngology": "이비인후", "orthopedics": "정형외과", "urology": "비뇨기",
    "obstetrics": "산부인과", "gynecology": "부인과", "obgyn": "산부인과",
    "pediatrics": "소아청소년", "anesthesia": "마취", "emergency": "응급",
    "critical_care": "중환자", "preventive": "예방", "family_medicine": "가정의학",
    "rehabilitation": "재활", "radiology": "영상", "surgery": "외과",
    "neurosurgery": "신경외과", "thoracic_surgery": "흉부외과",
    "transfusion": "수혈", "pathology": "병리", "nuclear_medicine": "핵의학",
    "transplant": "이식", "geriatrics": "노인", "toxicology": "임상독성",
    "lab_medicine": "진단검사", "allergy": "알레르기", "headache": "두통",
    "pain": "통증", "hypertension": "순환기", "diabetes": "내분비",
    "stroke": "신경", "ibd": "소화기", "vascular": "순환기",
    "respiratory": "호흡기", "reproductive": "산부인과",
}


def coerce_priority(v: Any) -> int:
    if isinstance(v, int):
        return v
    if isinstance(v, str):
        return PRIORITY_MAP.get(v.strip(), 2)
    return 2


def specialty_ko_for(s: str) -> str:
    return SPECIALTY_KO.get(s.lower(), s) if s else "기타"


def normalize_kr_us(raw: dict, region: str) -> dict | None:
    soc = raw.get("society")
    if isinstance(soc, str):
        soc_d = {"code": soc.lower(), "name_ko": soc, "name_en": soc}
    elif isinstance(soc, dict):
        soc_d = {
            "code": str(soc.get("code", "")).lower(),
            "name_ko": soc.get("name_ko") or soc.get("name") or soc.get("code", ""),
            "name_en": soc.get("name_en") or soc.get("name") or soc.get("code", ""),
        }
    else:
        return None
    if not soc_d["code"]:
        return None

    title_en = (raw.get("title_en") or raw.get("title") or "").strip()
    if not title_en:
        return None
    url = (raw.get("official_url") or raw.get("url") or "").strip()
    if not url:
        return None

    specialty = raw.get("specialty") or "기타"
    return {
        "title_ko": raw.get("title_ko") or title_en,
        "title_en": title_en,
        "society": soc_d,
        "specialty": specialty,
        "specialty_ko": raw.get("specialty_ko") or specialty_ko_for(specialty),
        "publication_year": raw.get("publication_year") or raw.get("year"),
        "version": str(raw.get("version") or raw.get("year") or ""),
        "official_url": url,
        "priority": coerce_priority(raw.get("priority", 2)),
        "icd10_codes": raw.get("icd10_codes") or [],
        "keywords_ko": raw.get("keywords_ko") or [],
        "region": region,
        "license_type": raw.get("license_type") or "UNKNOWN",
    }


def normalize_eu(raw: dict) -> dict | None:
    soc = raw.get("society")
    if not isinstance(soc, str):
        return None
    soc_full = raw.get("society_full") or soc
    soc_d = {"code": soc.lower(), "name_ko": soc, "name_en": soc_full}

    title_en = (raw.get("title_en") or "").strip()
    url = (raw.get("url") or raw.get("official_url") or "").strip()
    if not title_en or not url:
        return None

    specialty = raw.get("specialty") or "기타"
    return {
        "title_ko": title_en,  # EU agent did not translate
        "title_en": title_en,
        "society": soc_d,
        "specialty": specialty,
        "specialty_ko": specialty_ko_for(specialty),
        "publication_year": raw.get("year"),
        "version": str(raw.get("year") or ""),
        "official_url": url,
        "priority": coerce_priority(raw.get("priority", 2)),
        "icd10_codes": [],
        "keywords_ko": [],
        "region": "eu",
        "license_type": raw.get("license_type") or "UNKNOWN",
    }


def parse_kr_us(md: str) -> list[dict]:
    out: list[dict] = []
    fence = re.compile(r"```json\s*(.+?)\s*```", re.DOTALL)
    for m in fence.finditer(md):
        body = m.group(1).strip()
        # Each line could be a separate object
        for line in body.split("\n"):
            line = line.strip().rstrip(",")
            if not line.startswith("{"):
                continue
            try:
                out.append(json.loads(line))
            except json.JSONDecodeError:
                continue
        # Also try whole block as array
        if not body.startswith("{") and body.startswith("["):
            try:
                arr = json.loads(body)
                if isinstance(arr, list):
                    out.extend(x for x in arr if isinstance(x, dict))
            except json.JSONDecodeError:
                pass
    return out


def parse_eu(md: str) -> list[dict]:
    out: list[dict] = []
    fence = re.compile(r"```json\s*(.+?)\s*```", re.DOTALL)
    for m in fence.finditer(md):
        body = m.group(1).strip()
        # Strip trailing comma in arrays before close bracket
        body = re.sub(r",(\s*\])", r"\1", body)
        try:
            parsed = json.loads(body)
            if isinstance(parsed, list):
                out.extend(x for x in parsed if isinstance(x, dict))
            elif isinstance(parsed, dict):
                out.append(parsed)
        except json.JSONDecodeError:
            # Fall back to line-per-object
            for line in body.split("\n"):
                line = line.strip().rstrip(",")
                if line.startswith("{"):
                    try:
                        out.append(json.loads(line))
                    except json.JSONDecodeError:
                        continue
    return out


JP_SECTION_RE = re.compile(r"^##+\s+(.+?)(?:\s*[—–-]|\s*$)", re.MULTILINE)
JP_TABLE_ROW = re.compile(
    r"^\|\s*(J-NEW-\d+)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(\d{4})\s*\|\s*([^\|]+?)\s*\|",
    re.MULTILINE,
)
JP_SOCIETY_HINT = re.compile(r"\b([A-Z][A-Z0-9\-]{1,8})\b")


def parse_jp(md: str) -> list[dict]:
    """JP uses markdown tables. Header columns vary slightly between sections;
    we anchor on the J-NEW-XXX cell and extract by position."""
    out: list[dict] = []
    # Pre-build a code->ko/en lookup from the disambiguation table.
    code_ko: dict[str, str] = {}
    code_en: dict[str, str] = {}
    map_table = re.search(r"### Society code map.+?(?=\n##+\s)", md, re.DOTALL)
    if map_table:
        for row in re.finditer(
            r"^\|\s*([A-Za-z][A-Za-z0-9\-]{1,12})\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|",
            map_table.group(0),
            re.MULTILINE,
        ):
            code = row.group(1).strip()
            ja = row.group(2).strip()
            en = row.group(3).strip()
            if code in {"Code used here", "---"}:
                continue
            code_ko[code] = ja
            code_en[code] = en

    # Walk every J-NEW row.
    for row in JP_TABLE_ROW.finditer(md):
        jid = row.group(1).strip()
        title_ja = row.group(2).strip()
        # Column 3 = romaji, column 4 = English/society label
        title_en_blob = row.group(4).strip()
        year = int(row.group(5).strip())
        url_raw = row.group(6).strip()

        # Society code = first ALL-CAPS token in the English blob (e.g. "JCS 2018 Acute...")
        soc_match = JP_SOCIETY_HINT.search(title_en_blob)
        soc_code = soc_match.group(1) if soc_match else "JP"
        soc_ko = code_ko.get(soc_code, soc_code)
        soc_en = code_en.get(soc_code, soc_code)

        # Strip leading society token from title for cleaner title_en
        title_en_clean = re.sub(rf"^{re.escape(soc_code)}[\s\d/]+", "", title_en_blob).strip()
        if not title_en_clean:
            title_en_clean = title_en_blob

        # URL — agent may write "j-circ.or.jp/guideline/" without https
        url = url_raw
        if not url.startswith("http"):
            url = "https://" + url

        out.append({
            "_jid": jid,
            "title_ko": title_ja,
            "title_en": title_en_clean,
            "title_ja": title_ja,
            "society": {
                "code": soc_code.lower(),
                "name_ko": soc_ko,
                "name_en": soc_en,
            },
            "publication_year": year,
            "version": str(year),
            "official_url": url,
            "priority": 2,
            "icd10_codes": [],
            "keywords_ko": [],
            "region": "jp",
            "license_type": "UNKNOWN",
            "specialty": "",
            "specialty_ko": "",
        })

    # Specialty inference — second pass via H2/H3 headings preceding each row.
    sections: list[tuple[int, str]] = [
        (m.start(), m.group(1).strip()) for m in JP_SECTION_RE.finditer(md)
    ]

    def heading_for(pos: int) -> str:
        last = ""
        for offset, h in sections:
            if offset <= pos:
                last = h
            else:
                break
        return last

    section_to_specialty = {
        "Cardiology": "cardiology", "Circulation": "cardiology",
        "Respiratory": "pulmonology", "Pulmonology": "pulmonology",
        "Hypertension": "cardiology",
        "Diabetes": "endocrinology", "Endocrine": "endocrinology",
        "Gastroenterology": "gastroenterology", "GI": "gastroenterology",
        "Hepatology": "hepatology",
        "Nephrology": "nephrology", "Dialysis": "nephrology",
        "Neurology": "neurology", "Stroke": "neurology",
        "Neurosurgery": "neurosurgery",
        "Oncology": "oncology", "Cancer": "oncology",
        "Hematology": "hematology",
        "Infectious": "infectious_disease", "Infection": "infectious_disease",
        "Pediatrics": "pediatrics", "Pediatric": "pediatrics",
        "Obstetrics": "obstetrics", "Gynecology": "gynecology",
        "Anesthesia": "anesthesia", "Anesthesiology": "anesthesia",
        "Orthopedics": "orthopedics", "Orthopaedic": "orthopedics",
        "Endocrinology": "endocrinology", "Thyroid": "endocrinology",
        "Rheumatology": "rheumatology",
        "Dermatology": "dermatology",
        "Psychiatry": "psychiatry",
        "Primary Care": "family_medicine",
        "Rehabilitation": "rehabilitation",
        "Radiology": "radiology",
        "Epilepsy": "neurology",
        "Atherosclerosis": "cardiology",
        "Allergy": "allergy",
    }

    # Re-run regex with start positions.
    for entry, m in zip(out, JP_TABLE_ROW.finditer(md)):
        h = heading_for(m.start())
        spec = "기타"
        for k, v in section_to_specialty.items():
            if k.lower() in h.lower():
                spec = v
                break
        entry["specialty"] = spec
        entry["specialty_ko"] = specialty_ko_for(spec)

    return out


def next_id(catalog: list[dict]) -> int:
    used = []
    for g in catalog:
        m = re.match(r"^C(\d+)$", g.get("id", ""))
        if m:
            used.append(int(m.group(1)))
    return (max(used) if used else 0) + 1


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--write", action="store_true")
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args()
    if not (args.write or args.dry_run):
        args.dry_run = True

    data = json.loads(CATALOG.read_text())
    catalog: list[dict] = data["guidelines"]

    existing_urls = {
        (g.get("official_url") or "").strip().lower()
        for g in catalog if g.get("official_url")
    }
    existing_pairs = {
        ((g.get("society") or {}).get("code", "").lower(),
         (g.get("title_en") or "").lower())
        for g in catalog
    }

    new_id_seq = next_id(catalog)
    added: list[dict] = []
    by_region: dict[str, int] = {}
    skipped_dupes = 0
    skipped_invalid = 0

    region_handlers = {
        "kr": (parse_kr_us, lambda r: normalize_kr_us(r, "kr")),
        "us": (parse_kr_us, lambda r: normalize_kr_us(r, "us")),
        "eu": (parse_eu, normalize_eu),
        "jp": (parse_jp, lambda r: r),  # JP parser already normalizes
    }

    for region, (parser, normalizer) in region_handlers.items():
        fpath = RESEARCH_DIR / f"societies-{region}.md"
        if not fpath.exists():
            print(f"[{region}] missing")
            continue
        raw = parser(fpath.read_text())
        print(f"[{region}] parsed {len(raw)} raw entries")

        for r in raw:
            n = normalizer(r)
            if not n:
                skipped_invalid += 1
                continue
            url = n["official_url"].strip().lower()
            soc_code = (n.get("society") or {}).get("code", "").lower()
            title = (n.get("title_en") or "").lower()
            # JP entries often share society landing URL (e.g. j-circ.or.jp/guideline/)
            # — don't dedup on URL alone; require (society, title) match.
            if (soc_code, title) in existing_pairs:
                skipped_dupes += 1
                continue
            # Skip URL-only dedup if the URL is a generic society landing (very short path).
            url_path_depth = url.count("/") - 2  # https://x.com/ has 3 slashes
            if url_path_depth >= 2 and url in existing_urls:
                skipped_dupes += 1
                continue

            n["id"] = f"C{new_id_seq:03d}"
            new_id_seq += 1
            existing_urls.add(url)
            existing_pairs.add((soc_code, title))
            added.append(n)
            by_region[region] = by_region.get(region, 0) + 1

    print()
    print(f"Added: {len(added)} new entries")
    print(f"  By region: {by_region}")
    print(f"Skipped (dupes): {skipped_dupes}")
    print(f"Skipped (invalid): {skipped_invalid}")
    print(f"Catalog: {len(catalog)} -> {len(catalog) + len(added)}")

    if args.write and added:
        # Order keys consistently
        key_order = [
            "region", "license_type", "id", "title_ko", "title_en", "society",
            "specialty", "specialty_ko", "publication_year", "version",
            "official_url", "priority", "icd10_codes", "keywords_ko",
        ]
        ordered_added = []
        for a in added:
            o: dict[str, Any] = {}
            for k in key_order:
                if k in a:
                    o[k] = a[k]
            for k, v in a.items():
                if k not in o and not k.startswith("_"):
                    o[k] = v
            ordered_added.append(o)
        catalog.extend(ordered_added)
        data["guidelines"] = catalog
        CATALOG.write_text(json.dumps(data, ensure_ascii=False, indent=2))
        print(f"\nWrote {CATALOG}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
