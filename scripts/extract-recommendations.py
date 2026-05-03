#!/usr/bin/env python3
"""
extract-recommendations.py
---------------------------
Scans all Tier 1 body JSON files in content/bodies/ and extracts
recommendation statements, appending a `recommendations` array to each body.

Idempotent: re-running replaces the `recommendations` field with a fresh extraction.

Recommendation detection — three complementary passes:
  P1  Class label patterns  (Class I / IIa / IIb / III / IV, 등급 1/2a/2b/3)
  P2  Grade label patterns  (Grade A/B/C/D, 권고등급 A/B/C/D)
  P3  Korean action sentences  (권고한다, 추천된다, 고려한다, 시행한다, …)

Each match is de-duplicated by a content hash and capped at 20 per body to
avoid noisy table-of-contents lines.

Output shape per recommendation:
  {
    "class":    "I" | "IIa" | "IIb" | "III" | "strong" | "conditional" | "against" | "A" | "B" | "C" | null,
    "grade":    "A" | "B" | "C" | null,
    "text":     str,          # trimmed sentence / snippet (≤ 200 chars)
    "section":  str,          # heading of the containing section
    "page":     null          # reserved — PDF page number not yet resolved
  }

Usage:
  python3 scripts/extract-recommendations.py
  python3 scripts/extract-recommendations.py --limit 10   # first 10 T1 bodies only
  python3 scripts/extract-recommendations.py --dry-run    # print counts, no write
"""

import json
import os
import re
import sys
import hashlib
import argparse
from typing import Optional

BODIES_DIR = os.path.join(os.path.dirname(__file__), '..', 'content', 'bodies')

# Round 49 — glyph-quality filter (pypdf CID 매핑 실패 잔여물 제거)
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'lib'))
from glyph_quality import (  # noqa: E402
    garbled_ratio,
    clean_garbled,
    GARBLED_DROP_THRESHOLD,
)

# ---------------------------------------------------------------------------
# Pattern definitions
# ---------------------------------------------------------------------------

# P1 — class / grade numeric labels
RE_CLASS_EN = re.compile(
    r'(?i)\bclass\s+(IIb|IIa|III|IV|II|I)\b'
)
RE_CLASS_NUM = re.compile(
    r'(?i)\b(?:class|등급)\s*(2b|2a|3|4|2|1)\b'
)
# Map captured strings to canonical class codes
CLASS_MAP: dict[str, str] = {
    'i': 'I', 'ii': 'II', 'iia': 'IIa', 'iib': 'IIb', 'iii': 'III', 'iv': 'III',
    '1': 'I', '2': 'IIa', '2a': 'IIa', '2b': 'IIb', '3': 'III', '4': 'III',
}

# P2 — Grade A/B/C/D and Korean grading text
RE_GRADE_ABCD = re.compile(
    r'(?i)\bgrade\s+([A-D])\b'
)
RE_GRADE_KO = re.compile(
    r'(?i)권고\s*등급\s*[:\:]\s*([A-D가-힣]+)'
)
RE_STRONG = re.compile(
    r'(?i)(강한\s*권고|strong\s+recommendation|strongly\s+recommended|권고등급\s*[:\:]\s*강한|GRADE\s+1)',
)
RE_CONDITIONAL = re.compile(
    r'(?i)(조건부\s*권고|conditional\s+recommendation|conditionally\s+recommended|권고등급\s*[:\:]\s*조건부)',
)
RE_AGAINST = re.compile(
    r'(?i)(권고하지\s*않음|against\s+recommendation|not\s+recommended|반대\s+권고)',
)

# P3 — Korean action sentences (only lines that explicitly end a recommendation)
RE_ACTION_KO = re.compile(
    r'(?i)(?:권고|추천|시행|고려|투여|처방|검사|평가|사용|적용)\s*(?:한다|된다|해야\s*한다|할\s*수\s*있다|하는\s*것이\s*좋다|하도록\s*한다)\s*[\.。]?'
)

# English action verbs — pick sentences with is/are recommended / should be
RE_ACTION_EN = re.compile(
    r'(?i)(?:is|are|should\s+be|is\s+indicated)\s+recommended\b'
)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def sentences_from(text: str) -> list[str]:
    """Split text into rough sentences (handles Korean '。' and newlines)."""
    raw = re.split(r'(?<=[.。\n])\s*', text)
    out = []
    for s in raw:
        s = s.strip()
        if 10 < len(s) < 600:
            out.append(s)
    return out


def snippet(text: str, max_len: int = 200) -> str:
    text = text.replace('\n', ' ').strip()
    return text[:max_len] + ('…' if len(text) > max_len else '')


def content_hash(text: str) -> str:
    return hashlib.md5(text.encode()).hexdigest()[:12]


def classify_pass1(sentence: str) -> Optional[str]:
    """Return canonical class code from explicit Class / 등급 label, or None."""
    m = RE_CLASS_EN.search(sentence)
    if m:
        return CLASS_MAP.get(m.group(1).lower().strip())
    m = RE_CLASS_NUM.search(sentence)
    if m:
        return CLASS_MAP.get(m.group(1).lower().strip())
    return None


def classify_grade(sentence: str) -> Optional[str]:
    """Return ABCD grade from explicit Grade label, or None."""
    m = RE_GRADE_ABCD.search(sentence)
    if m:
        return m.group(1).upper()
    return None


def classify_pass2(sentence: str) -> Optional[str]:
    """Return 'strong' / 'conditional' / 'against' from text keywords, or None."""
    if RE_STRONG.search(sentence):
        return 'strong'
    if RE_CONDITIONAL.search(sentence):
        return 'conditional'
    if RE_AGAINST.search(sentence):
        return 'against'
    return None


def extract_recommendations(body: dict, stats: Optional[dict] = None) -> list[dict]:
    """
    Run all three passes on a body document, return deduplicated recommendations.
    Only text containing at least one signal pattern qualifies.

    Round 49 — `stats` (optional dict) accumulates `garbled_dropped` count for
    sentences rejected because their garbled-glyph ratio exceeds the threshold.
    """
    results: list[dict] = []
    seen: set[str] = set()

    sections = body.get('sections', [])
    for section in sections:
        heading = section.get('heading', '')
        paragraphs = section.get('paragraphs', [])
        for para in paragraphs:
            if not para or len(para) < 15:
                continue
            # Round 49 — drop entire paragraph if it's garbled beyond repair.
            if garbled_ratio(para) > GARBLED_DROP_THRESHOLD:
                if stats is not None:
                    stats['garbled_paras_skipped'] = stats.get('garbled_paras_skipped', 0) + 1
                continue
            # Work sentence by sentence
            for sent in sentences_from(para):
                rec = _try_extract(sent, heading, stats=stats)
                if rec is None:
                    continue
                h = content_hash(rec['text'])
                if h in seen:
                    continue
                seen.add(h)
                results.append(rec)
                if len(results) >= 20:
                    return results

    return results


def _try_extract(sentence: str, heading: str, stats: Optional[dict] = None) -> Optional[dict]:
    """Return a recommendation dict if sentence passes at least one signal test."""
    # Round 49 — pre-filter: drop garbled sentences outright.
    if garbled_ratio(sentence) > GARBLED_DROP_THRESHOLD:
        if stats is not None:
            stats['garbled_recs_dropped'] = stats.get('garbled_recs_dropped', 0) + 1
        return None
    class_code = classify_pass1(sentence)
    grade_code = classify_grade(sentence)
    label2 = classify_pass2(sentence)
    has_action_ko = bool(RE_ACTION_KO.search(sentence))
    has_action_en = bool(RE_ACTION_EN.search(sentence))

    # Must have at least one signal
    if not any([class_code, grade_code, label2, has_action_ko, has_action_en]):
        return None

    # Resolve final "class" field: P1 wins, then P2, then fall back to grade text
    final_class: Optional[str] = class_code or label2 or None

    # Skip if the sentence is obviously just a TOC line (contains only numbers / arrows)
    stripped = sentence.strip()
    if re.match(r'^[\d\s\.\-\(\)\[\]]+$', stripped):
        return None

    # Round 49 — clean residual bad glyphs from the surviving sentence.
    cleaned_text = clean_garbled(sentence)
    if not cleaned_text or len(cleaned_text) < 8:
        return None

    return {
        'class': final_class,
        'grade': grade_code,
        'text': snippet(cleaned_text),
        'section': heading[:80],
        'page': None,
    }


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description='Extract recommendations from T1 body JSONs.')
    parser.add_argument('--limit', type=int, default=0, help='Max bodies to process (0 = all)')
    parser.add_argument('--dry-run', action='store_true', help='Print counts only, do not write')
    args = parser.parse_args()

    bodies_dir = os.path.abspath(BODIES_DIR)
    if not os.path.isdir(bodies_dir):
        print(f'ERROR: bodies dir not found: {bodies_dir}', file=sys.stderr)
        sys.exit(1)

    all_files = sorted(f for f in os.listdir(bodies_dir) if f.endswith('.json'))
    total = 0
    updated = 0
    skipped_tier = 0
    per_body_counts: list[tuple[str, int]] = []
    global_stats: dict[str, int] = {
        'garbled_paras_skipped': 0,
        'garbled_recs_dropped': 0,
    }

    for i, fname in enumerate(all_files):
        if args.limit and i >= args.limit:
            break
        path = os.path.join(bodies_dir, fname)
        try:
            with open(path, encoding='utf-8') as f:
                body = json.load(f)
        except Exception as e:
            print(f'WARN: skip {fname}: {e}', file=sys.stderr)
            continue

        total += 1
        tier = body.get('tier')
        if tier != 1:
            skipped_tier += 1
            continue

        recs = extract_recommendations(body, stats=global_stats)
        per_body_counts.append((fname, len(recs)))

        if not args.dry_run:
            body['recommendations'] = recs
            with open(path, 'w', encoding='utf-8') as f:
                json.dump(body, f, ensure_ascii=False, indent=2)
        updated += 1

    # Summary
    t1_bodies = [x for x in per_body_counts]
    bodies_with_recs = [(f, c) for f, c in t1_bodies if c > 0]
    total_recs = sum(c for _, c in t1_bodies)
    avg = total_recs / max(len(t1_bodies), 1)

    print(f'\n=== extract-recommendations.py ===')
    print(f'Bodies scanned : {total}')
    print(f'T1 processed   : {updated}  (skipped non-T1: {skipped_tier})')
    print(f'Bodies with recs: {len(bodies_with_recs)} / {updated}')
    print(f'Total recs found: {total_recs}')
    print(f'Avg per T1 body : {avg:.1f}')
    print(f'깨진 문단 스킵 : {global_stats["garbled_paras_skipped"]}')
    print(f'깨진 권고 제외 : {global_stats["garbled_recs_dropped"]}')
    print()
    print('Top 15 bodies by count:')
    for fname, cnt in sorted(t1_bodies, key=lambda x: -x[1])[:15]:
        print(f'  {fname:<30} {cnt}')
    print()
    if args.dry_run:
        print('[dry-run] No files written.')
    else:
        print('[done] Recommendations written to each body JSON.')


if __name__ == '__main__':
    main()
