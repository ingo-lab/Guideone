#!/usr/bin/env python3
"""
translate-jp-titles.py — Strip/translate Japanese characters from JP-region
guideline catalog entries' user-visible fields.

Targets:
  - title_ko : keep <Korean prefix> + English tail; drop "<id> | <Japanese>" segment
  - title_en : keep English-only portion (drop "| <id> | <Japanese>" prefix)
  - keywords_ko : drop pure-Japanese tokens

Preserves:
  - title_ja (reference field)
  - region, society, official_url, id, etc.

Idempotent: safe to re-run.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = ROOT / "content" / "samples" / "guidelines-index.json"

JP_RE = re.compile(r"[぀-ゟ゠-ヿ㐀-䶿一-鿿々]")
JP_TOKEN_RE = re.compile(r"[぀-ゟ゠-ヿ㐀-䶿一-鿿々々ー（）()・「」『』、。〜～]+")

# JP -> KR/EN medical term map (40+ entries).  Used as light-weight fallback
# when a Japanese fragment survives splitting.
JP_TERM_MAP = {
    "高血圧": "HTN",
    "低血圧": "hypotension",
    "糖尿病": "DM",
    "心不全": "HF",
    "不整脈": "arrhythmia",
    "心筋梗塞": "MI",
    "狭心症": "angina",
    "急性冠症候群": "ACS",
    "敗血症": "sepsis",
    "肝臓": "liver",
    "肝硬変": "cirrhosis",
    "肝細胞癌": "HCC",
    "腎臓": "kidney",
    "腎不全": "renal failure",
    "慢性腎臓病": "CKD",
    "肺炎": "pneumonia",
    "喘息": "asthma",
    "結核": "tuberculosis",
    "癌": "cancer",
    "がん": "cancer",
    "胃癌": "gastric cancer",
    "大腸癌": "colorectal cancer",
    "肺癌": "lung cancer",
    "乳癌": "breast cancer",
    "膵癌": "pancreatic cancer",
    "前立腺癌": "prostate cancer",
    "子宮頸癌": "cervical cancer",
    "食道癌": "esophageal cancer",
    "膀胱癌": "bladder cancer",
    "脳卒中": "stroke",
    "脳出血": "ICH",
    "妊娠": "pregnancy",
    "小児": "pediatric",
    "成人": "adult",
    "高齢者": "elderly",
    "ガイドライン": "guideline",
    "診療": "clinical practice",
    "治療": "treatment",
    "診断": "diagnosis",
    "管理": "management",
    "予防": "prevention",
    "急性": "acute",
    "慢性": "chronic",
    "重症": "severe",
    "認知症": "dementia",
    "てんかん": "epilepsy",
    "頭痛": "headache",
    "片頭痛": "migraine",
    "便秘": "constipation",
    "潰瘍": "ulcer",
    "胃食道逆流症": "GERD",
    "炎症性腸疾患": "IBD",
    "過敏性腸症候群": "IBS",
    "膵炎": "pancreatitis",
    "腫瘍": "tumor",
    "甲状腺": "thyroid",
    "脳動脈瘤": "cerebral aneurysm",
    "サルコイドーシス": "sarcoidosis",
    "中皮腫": "mesothelioma",
}


def has_jp(s: str) -> bool:
    return bool(s) and bool(JP_RE.search(s))


def count_jp_entries(items, field):
    n = 0
    for g in items:
        v = g.get(field)
        if isinstance(v, str) and has_jp(v):
            n += 1
        elif isinstance(v, list) and any(isinstance(x, str) and has_jp(x) for x in v):
            n += 1
    return n


def map_jp_fragment(frag: str) -> str:
    """Best-effort: if the fragment contains a known term, return mapped form;
    otherwise return empty string (drop)."""
    frag = frag.strip()
    if not frag:
        return ""
    for jp, en in JP_TERM_MAP.items():
        if jp in frag:
            return en
    return ""


def clean_segments_pipe(s: str) -> str:
    """Split on '|', drop segments that are pure-Japanese (or Japanese + id-like
    noise), keep English/Korean segments. Then strip any remaining Japanese
    runs from kept segments."""
    parts = [p.strip() for p in s.split("|")]
    kept = []
    for p in parts:
        if not p:
            continue
        # Drop a segment that looks like "J-NEW-016" id-only token
        if re.fullmatch(r"[A-Z]+-[A-Z]+-\d+", p):
            continue
        if has_jp(p):
            # Strip Japanese runs; whatever Latin/Korean remains may be a
            # meaningful tail OR just a stray year/version. We treat
            # year-only / digit-only / very short residue as noise and drop
            # it (the English segment that follows already carries the year).
            stripped = JP_TOKEN_RE.sub(" ", p).strip()
            stripped = re.sub(r"[（）()「」『』]+", "", stripped)
            stripped = re.sub(r"\s+", " ", stripped).strip(" -|,.")
            is_noise = (
                not stripped
                or has_jp(stripped)
                or re.fullmatch(r"[\d\s\-./版第年]+", stripped)
                or len(re.sub(r"[^A-Za-z가-힣]", "", stripped)) < 3
            )
            # When the JP-bearing segment sits between an id-segment and an
            # English segment (the typical "<id> | <Japanese> | <English>"
            # shape), the trailing English segment already carries the topic.
            # So we drop noise/JP-only segments entirely rather than
            # injecting a redundant translated stub.
            if is_noise:
                continue
            kept.append(stripped)
        else:
            kept.append(p)
    return " | ".join(kept).strip()


def fix_title_ko(s: str) -> str:
    if not isinstance(s, str) or not has_jp(s):
        return s
    # Pattern: "<Korean prefix> — <id> | <Japanese> | <English>"
    if "—" in s:
        prefix, _, tail = s.partition("—")
        prefix = prefix.strip()
        tail_clean = clean_segments_pipe(tail)
        if prefix and tail_clean:
            return f"{prefix} — {tail_clean}"
        return prefix or tail_clean
    return clean_segments_pipe(s)


def fix_title_en(s: str) -> str:
    if not isinstance(s, str) or not has_jp(s):
        return s
    return clean_segments_pipe(s)


def fix_keywords_ko(arr):
    if not isinstance(arr, list):
        return arr
    out = []
    for kw in arr:
        if not isinstance(kw, str):
            out.append(kw)
            continue
        if has_jp(kw):
            stripped = JP_TOKEN_RE.sub(" ", kw).strip()
            stripped = re.sub(r"\s+", " ", stripped)
            if stripped and not has_jp(stripped):
                out.append(stripped)
            else:
                mapped = map_jp_fragment(kw)
                if mapped:
                    out.append(mapped)
            # else drop
        else:
            out.append(kw)
    # de-dup, preserve order
    seen = set()
    deduped = []
    for k in out:
        if k not in seen:
            seen.add(k)
            deduped.append(k)
    return deduped


def main():
    data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    items = data["guidelines"]
    jp_items = [g for g in items if g.get("region") == "jp"]

    before = {
        "title_ko": count_jp_entries(jp_items, "title_ko"),
        "title_en": count_jp_entries(jp_items, "title_en"),
        "keywords_ko": count_jp_entries(jp_items, "keywords_ko"),
        "title_ja": count_jp_entries(jp_items, "title_ja"),
    }
    print(f"BEFORE  jp entries: {len(jp_items)}")
    for k, v in before.items():
        print(f"  {k:12s}: {v} entries with JP chars")

    samples = []
    changed = 0
    for g in jp_items:
        snapshot = (g.get("title_ko"), g.get("title_en"), list(g.get("keywords_ko") or []))
        new_ko = fix_title_ko(g.get("title_ko"))
        new_en = fix_title_en(g.get("title_en"))
        new_kw = fix_keywords_ko(g.get("keywords_ko"))
        if (new_ko, new_en, new_kw) != snapshot:
            samples.append({
                "id": g["id"],
                "ko_before": snapshot[0],
                "ko_after": new_ko,
                "en_before": snapshot[1],
                "en_after": new_en,
            })
            g["title_ko"] = new_ko
            g["title_en"] = new_en
            if new_kw is not None:
                g["keywords_ko"] = new_kw
            changed += 1

    after = {
        "title_ko": count_jp_entries(jp_items, "title_ko"),
        "title_en": count_jp_entries(jp_items, "title_en"),
        "keywords_ko": count_jp_entries(jp_items, "keywords_ko"),
        "title_ja": count_jp_entries(jp_items, "title_ja"),
    }
    print(f"\nAFTER   changed entries: {changed}")
    for k, v in after.items():
        print(f"  {k:12s}: {v} entries with JP chars")

    print("\n--- 10 sample transformations ---")
    for s in samples[:10]:
        print(f"[{s['id']}]")
        print(f"  ko BEFORE: {s['ko_before']}")
        print(f"  ko AFTER : {s['ko_after']}")

    # Flag entries that lost too much info (title_ko shorter than 8 chars after,
    # or title_en empty)
    flagged = []
    for g in jp_items:
        ko = g.get("title_ko") or ""
        en = g.get("title_en") or ""
        if len(ko.strip()) < 6 or len(en.strip()) < 4:
            flagged.append((g["id"], ko, en))
    if flagged:
        print(f"\n--- FLAGGED (possibly too short, manual review) {len(flagged)} ---")
        for fid, ko, en in flagged:
            print(f"  {fid} | ko='{ko}' | en='{en}'")

    if changed == 0:
        print("\nNo changes — already clean. (idempotent no-op)")
        return 0

    INDEX_PATH.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"\nWrote {INDEX_PATH}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
