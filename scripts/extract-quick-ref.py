#!/usr/bin/env python3
"""
extract-quick-ref.py
---------------------
Stamps a `quick_ref` field onto each Tier 1 body JSON with:
  - top_recs   : top 1-2 Class I (or strongest available) recommendations
  - drugs      : up to 5 drug name mentions from the first 3 sections
  - scores     : clinical score/calc references (CHA2DS2, Wells, qSOFA, etc.)

Idempotent: re-running replaces the `quick_ref` field with a fresh extraction.
Only processes bodies with tier == 1.
Requires recommendations[] to be pre-populated (run extract-recommendations.py first).

Usage:
  python3 scripts/extract-quick-ref.py
  python3 scripts/extract-quick-ref.py --dry-run   # print results, no write
  python3 scripts/extract-quick-ref.py --id C01    # single file (no .json)
"""

import argparse
import json
import os
import re
import sys
from typing import Optional

BODIES_DIR = os.path.join(os.path.dirname(__file__), '..', 'content', 'bodies')

# Round 49 — glyph-quality filter
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'lib'))
from glyph_quality import (  # noqa: E402
    garbled_ratio,
    clean_garbled,
    is_clean_latin_token,
    GARBLED_DROP_THRESHOLD,
)

# ---------------------------------------------------------------------------
# Drug detection — Korean/Latin brand + generic names common in guidelines
# ---------------------------------------------------------------------------

DRUG_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    # ACE inhibitors
    ('라미프릴', re.compile(r'\b(?:ramipril|라미프릴)\b', re.IGNORECASE)),
    ('페린도프릴', re.compile(r'\b(?:perindopril|페린도프릴)\b', re.IGNORECASE)),
    ('에날라프릴', re.compile(r'\b(?:enalapril|에날라프릴)\b', re.IGNORECASE)),
    ('리시노프릴', re.compile(r'\b(?:lisinopril|리시노프릴)\b', re.IGNORECASE)),
    ('ACE억제제', re.compile(r'\b(?:ACE\s*inhibitor|ACEI|ACE억제제|에이시이억제제)\b', re.IGNORECASE)),
    ('ACEi', re.compile(r'\bACEi\b')),
    # ARBs
    ('로사르탄', re.compile(r'\b(?:losartan|로사르탄)\b', re.IGNORECASE)),
    ('발사르탄', re.compile(r'\b(?:valsartan|발사르탄)\b', re.IGNORECASE)),
    ('올메사르탄', re.compile(r'\b(?:olmesartan|올메사르탄)\b', re.IGNORECASE)),
    ('텔미사르탄', re.compile(r'\b(?:telmisartan|텔미사르탄)\b', re.IGNORECASE)),
    ('ARB', re.compile(r'\b(?:ARB|angiotensin\s+receptor\s+blocker)\b', re.IGNORECASE)),
    # Beta-blockers
    ('카르베딜롤', re.compile(r'\b(?:carvedilol|카르베딜롤)\b', re.IGNORECASE)),
    ('비소프롤롤', re.compile(r'\b(?:bisoprolol|비소프롤롤)\b', re.IGNORECASE)),
    ('메토프롤롤', re.compile(r'\b(?:metoprolol|메토프롤롤)\b', re.IGNORECASE)),
    ('베타차단제', re.compile(r'\b(?:beta[\s\-]?blocker|베타\s*차단제)\b', re.IGNORECASE)),
    # CCBs
    ('암로디핀', re.compile(r'\b(?:amlodipine|암로디핀)\b', re.IGNORECASE)),
    ('딜티아젬', re.compile(r'\b(?:diltiazem|딜티아젬)\b', re.IGNORECASE)),
    ('베라파밀', re.compile(r'\b(?:verapamil|베라파밀)\b', re.IGNORECASE)),
    ('CCB', re.compile(r'\b(?:CCB|calcium\s+channel\s+blocker|칼슘\s*채널\s*차단제)\b', re.IGNORECASE)),
    # Statins
    ('로수바스타틴', re.compile(r'\b(?:rosuvastatin|로수바스타틴)\b', re.IGNORECASE)),
    ('아토르바스타틴', re.compile(r'\b(?:atorvastatin|아토르바스타틴)\b', re.IGNORECASE)),
    ('스타틴', re.compile(r'\b(?:statin|스타틴)\b', re.IGNORECASE)),
    # Anticoagulants / antiplatelets
    ('아스피린', re.compile(r'\b(?:aspirin|아스피린)\b', re.IGNORECASE)),
    ('와파린', re.compile(r'\b(?:warfarin|와파린)\b', re.IGNORECASE)),
    ('아픽사반', re.compile(r'\b(?:apixaban|아픽사반)\b', re.IGNORECASE)),
    ('리바록사반', re.compile(r'\b(?:rivaroxaban|리바록사반)\b', re.IGNORECASE)),
    ('다비가트란', re.compile(r'\b(?:dabigatran|다비가트란)\b', re.IGNORECASE)),
    ('NOAC', re.compile(r'\b(?:NOAC|DOAC|direct\s+oral\s+anticoagulant)\b', re.IGNORECASE)),
    # Diuretics
    ('히드로클로로티아지드', re.compile(r'\b(?:hydrochlorothiazide|HCTZ|히드로클로로티아지드)\b', re.IGNORECASE)),
    ('푸로세미드', re.compile(r'\b(?:furosemide|푸로세미드)\b', re.IGNORECASE)),
    ('이뇨제', re.compile(r'\b(?:diuretic|이뇨제)\b', re.IGNORECASE)),
    # Vasodilators / other CV
    ('니트로글리세린', re.compile(r'\b(?:nitroglycerin|GTN|니트로글리세린)\b', re.IGNORECASE)),
    ('에피네프린', re.compile(r'\b(?:epinephrine|adrenaline|에피네프린)\b', re.IGNORECASE)),
    ('도파민', re.compile(r'\b(?:dopamine|도파민)\b', re.IGNORECASE)),
    ('노르에피네프린', re.compile(r'\b(?:norepinephrine|noradrenaline|노르에피네프린)\b', re.IGNORECASE)),
    # ACS / STEMI
    ('티카그렐러', re.compile(r'\b(?:ticagrelor|티카그렐러)\b', re.IGNORECASE)),
    ('클로피도그렐', re.compile(r'\b(?:clopidogrel|클로피도그렐)\b', re.IGNORECASE)),
    ('헤파린', re.compile(r'\b(?:heparin|헤파린)\b', re.IGNORECASE)),
    ('엔옥사파린', re.compile(r'\b(?:enoxaparin|엔옥사파린)\b', re.IGNORECASE)),
    # DM / metabolic
    ('메트포르민', re.compile(r'\b(?:metformin|메트포르민)\b', re.IGNORECASE)),
    ('인슐린', re.compile(r'\b(?:insulin|인슐린)\b', re.IGNORECASE)),
    ('SGLT2', re.compile(r'\b(?:SGLT2|SGLT-2)\b', re.IGNORECASE)),
    ('GLP-1', re.compile(r'\b(?:GLP-1|GLP1|glucagon.like peptide)\b', re.IGNORECASE)),
    # Pulm/other
    ('코르티코스테로이드', re.compile(r'\b(?:corticosteroid|steroid|코르티코스테로이드|스테로이드)\b', re.IGNORECASE)),
    ('항생제', re.compile(r'\b(?:antibiotic|항생제)\b', re.IGNORECASE)),
    ('반코마이신', re.compile(r'\b(?:vancomycin|반코마이신)\b', re.IGNORECASE)),
    ('피페라실린', re.compile(r'\b(?:piperacillin|피페라실린)\b', re.IGNORECASE)),
]

# ---------------------------------------------------------------------------
# Score / calculator detection
# ---------------------------------------------------------------------------

SCORE_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ('CHA2DS2-VASc', re.compile(r'\bCHA2?DS2[\s\-]?VASc\b', re.IGNORECASE)),
    ('HAS-BLED', re.compile(r'\bHAS[\s\-]?BLED\b', re.IGNORECASE)),
    ('TIMI', re.compile(r'\bTIMI\b')),
    ('GRACE', re.compile(r'\bGRACE\b')),
    ('CHADS2', re.compile(r'\bCHADS2?\b', re.IGNORECASE)),
    ('Wells Score', re.compile(r'\bWells?\b', re.IGNORECASE)),
    ('qSOFA', re.compile(r'\bqSOFA\b', re.IGNORECASE)),
    ('SOFA', re.compile(r'\bSOFA\b')),
    ('APACHE', re.compile(r'\bAPACHE\s*[IV\d]+\b', re.IGNORECASE)),
    ('Framingham', re.compile(r'\bFramingham\b', re.IGNORECASE)),
    ('PCSK9', re.compile(r'\bPCSK9\b')),
    ('MELD', re.compile(r'\bMELD\b')),
    ('Child-Pugh', re.compile(r'\bChild[\s\-]?Pugh\b', re.IGNORECASE)),
    ('GCS', re.compile(r'\bGCS\b')),
    ('NIHSS', re.compile(r'\bNIHSS\b')),
    ('HEART Score', re.compile(r'\bHEART\s+[Ss]core\b')),
    ('CURB-65', re.compile(r'\bCURB[\s\-]?65\b', re.IGNORECASE)),
    ('PSI/PORT', re.compile(r'\bPSI\b|\bPORT\b')),
    ('Killip', re.compile(r'\bKillip\b', re.IGNORECASE)),
    ('NYHA', re.compile(r'\bNYHA\b')),
    ('eGFR', re.compile(r'\beGFR\b')),
    ('CKD-EPI', re.compile(r'\bCKD[\s\-]?EPI\b', re.IGNORECASE)),
    ('KDIGO', re.compile(r'\bKDIGO\b')),
    ('RIFLE', re.compile(r'\bRIFLE\b')),
    ('DAS28', re.compile(r'\bDAS\s*28\b', re.IGNORECASE)),
    ('HAQ', re.compile(r'\bHAQ\b')),
    ('CRP', re.compile(r'\bCRP\b')),
    ('INR', re.compile(r'\bINR\b')),
    ('BMI', re.compile(r'\bBMI\b')),
    ('HbA1c', re.compile(r'\bHbA1c\b', re.IGNORECASE)),
    ('ASCVD', re.compile(r'\bASCVD\b')),
]

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

CLASS_ORDER = {'I': 0, 'strong': 1, 'IIa': 2, 'IIb': 3, 'III': 4, 'against': 5, 'conditional': 6}


def sort_key(rec: dict) -> int:
    cls = rec.get('class') or ''
    return CLASS_ORDER.get(cls, 99)


def pick_top_recs(recommendations: list[dict], max_n: int = 2) -> list[dict]:
    """Return up to max_n best recommendations, Class I first, shortest text preferred.

    Round 49 — drop garbled rec text; clean residual bad glyphs from text we keep.
    """
    if not recommendations:
        return []
    # Round 49 — filter out high-garble recs first.
    clean_recs: list[dict] = []
    for r in recommendations:
        t = r.get('text', '') or ''
        if garbled_ratio(t) > GARBLED_DROP_THRESHOLD:
            continue
        cleaned = clean_garbled(t)
        if not cleaned or len(cleaned) < 8:
            continue
        rr = dict(r)
        rr['text'] = cleaned
        clean_recs.append(rr)
    if not clean_recs:
        return []
    sorted_recs = sorted(
        clean_recs,
        key=lambda r: (sort_key(r), len(r.get('text', ''))),
    )
    # Skip entries with null class only if better ones exist
    top = [r for r in sorted_recs if r.get('class') is not None]
    if not top:
        top = sorted_recs  # fall back to any
    # Return up to max_n, picking shortest text per unique class
    seen_classes: set = set()
    result: list[dict] = []
    for r in top:
        cls = r.get('class')
        if cls not in seen_classes:
            seen_classes.add(cls)
            result.append({
                'class': r.get('class'),
                'grade': r.get('grade'),
                'text': r.get('text', ''),
                'section': r.get('section', ''),
            })
        if len(result) >= max_n:
            break
    return result


def find_drugs_in_sections(sections: list[dict], max_sections: int = 3, max_drugs: int = 5) -> list[str]:
    """Scan first max_sections sections for drug name mentions. Return unique list.

    Round 49 — only scan reasonably clean text (skip paragraphs > 30% garbled).
    Skip emitting any label that itself contains bad glyphs (defensive).
    """
    parts: list[str] = []
    for s in sections[:max_sections]:
        heading = s.get('heading', '') or ''
        if garbled_ratio(heading) <= GARBLED_DROP_THRESHOLD:
            parts.append(heading)
        for p in s.get('paragraphs', []):
            if garbled_ratio(p) <= GARBLED_DROP_THRESHOLD:
                parts.append(p)
    combined = ' '.join(parts)

    found: list[str] = []
    seen_labels: set = set()
    for label, pattern in DRUG_PATTERNS:
        if label in seen_labels:
            continue
        # Round 49 — defensive: drug labels should be clean tokens.
        if garbled_ratio(label) > 0:
            continue
        if pattern.search(combined):
            found.append(label)
            seen_labels.add(label)
        if len(found) >= max_drugs:
            break
    return found


def find_scores_in_body(sections: list[dict]) -> list[str]:
    """Scan all sections for clinical score references. Return unique list.

    Round 49 — same garble filter as drug detection.
    """
    parts: list[str] = []
    for s in sections:
        heading = s.get('heading', '') or ''
        if garbled_ratio(heading) <= GARBLED_DROP_THRESHOLD:
            parts.append(heading)
        for p in s.get('paragraphs', []):
            if garbled_ratio(p) <= GARBLED_DROP_THRESHOLD:
                parts.append(p)
    combined = ' '.join(parts)
    found: list[str] = []
    seen: set = set()
    for label, pattern in SCORE_PATTERNS:
        if label in seen:
            continue
        # Defensive: score labels are Latin-style tokens.
        if not is_clean_latin_token(label):
            continue
        if pattern.search(combined):
            found.append(label)
            seen.add(label)
    return found


# ---------------------------------------------------------------------------
# Core logic
# ---------------------------------------------------------------------------

def build_quick_ref(body: dict) -> Optional[dict]:
    """
    Build quick_ref dict for a body. Returns None if body has no useful content.
    Does NOT write to disk — caller handles that.
    """
    recommendations: list[dict] = body.get('recommendations', [])
    sections: list[dict] = body.get('sections', [])

    top_recs = pick_top_recs(recommendations, max_n=2)
    drugs = find_drugs_in_sections(sections, max_sections=3, max_drugs=5)
    scores = find_scores_in_body(sections)

    if not top_recs and not drugs and not scores:
        return None

    return {
        'top_recs': top_recs,
        'drugs': drugs,
        'scores': scores,
    }


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description='Stamp quick_ref field onto Tier 1 body JSONs.')
    parser.add_argument('--dry-run', action='store_true', help='Print results, do not write files')
    parser.add_argument('--id', type=str, default='', help='Process single guideline ID (no .json)')
    args = parser.parse_args()

    bodies_dir = os.path.abspath(BODIES_DIR)
    if not os.path.isdir(bodies_dir):
        print(f'ERROR: bodies dir not found: {bodies_dir}', file=sys.stderr)
        sys.exit(1)

    if args.id:
        all_files = [f'{args.id}.json']
    else:
        all_files = sorted(f for f in os.listdir(bodies_dir) if f.endswith('.json'))

    total = 0
    processed = 0
    stamped = 0
    skipped_tier = 0

    for fname in all_files:
        path = os.path.join(bodies_dir, fname)
        if not os.path.exists(path):
            print(f'WARN: {fname} not found', file=sys.stderr)
            continue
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

        processed += 1
        quick_ref = build_quick_ref(body)

        if quick_ref is None:
            print(f'  {fname}: no content — skipped quick_ref')
            continue

        stamped += 1
        if args.dry_run:
            print(f'  {fname}:')
            print(f'    top_recs : {len(quick_ref["top_recs"])} item(s)')
            for r in quick_ref['top_recs']:
                print(f'      [{r["class"]}] {r["text"][:80]}')
            print(f'    drugs    : {quick_ref["drugs"]}')
            print(f'    scores   : {quick_ref["scores"]}')
        else:
            body['quick_ref'] = quick_ref
            with open(path, 'w', encoding='utf-8') as f:
                json.dump(body, f, ensure_ascii=False, indent=2)

    print(f'\n=== extract-quick-ref.py ===')
    print(f'Bodies scanned  : {total}')
    print(f'Tier 1 processed: {processed}  (skipped non-T1: {skipped_tier})')
    print(f'Bodies stamped  : {stamped}')
    if args.dry_run:
        print('[dry-run] No files written.')
    else:
        print('[done] quick_ref written to each qualifying body JSON.')


if __name__ == '__main__':
    main()
