/**
 * 캐디 카드 — diagnosisToolMap unit tests.
 *
 * Verifies:
 *   1. Curated hits for ≥5 common diagnoses → expected tool codes (+ open-order).
 *   2. Fallback heuristic matches the score registry when no curated keyword hits.
 *   3. Unknown / empty / whitespace diagnosis → [].
 *   4. `limit` is respected (default 2, custom, 0).
 *   5. Every returned route/code is real — cross-checked against the live
 *      score / calc / dosing registries (no dead links).
 *   6. Determinism + immutability (no caller mutation leaks).
 *   7. SaMD/F250 boundary: returned labels carry no banned action verbs.
 */

import { suggestToolsForDiagnosis } from '../diagnosisToolMap';
import { getCalc } from '../../calc/registry';
import { getDrug } from '../../dosing/registry';
import { getScore } from '../../score/registry';

// ---------------------------------------------------------------------------
// Helpers: assert a suggestion resolves to a real registry entry + valid route
// ---------------------------------------------------------------------------

function assertRealAndRouted(s: ReturnType<typeof suggestToolsForDiagnosis>[number]) {
  if (s.kind === 'score') {
    expect(getScore(s.code)).not.toBeNull();
    expect(s.route).toBe(`/scores/${s.code}`);
  } else if (s.kind === 'calc') {
    expect(getCalc(s.code)).not.toBeNull();
    expect(s.route).toBe(`/calc/${s.code}`);
  } else {
    expect(getDrug(s.code)).toBeDefined();
    expect(s.route).toBe(`/calc/drug/${s.code}`);
  }
  // Label is always a non-empty 명사형 string sourced from the registry.
  expect(typeof s.labelKo).toBe('string');
  expect(s.labelKo.length).toBeGreaterThan(0);
}

function codesOf(suggestions: ReturnType<typeof suggestToolsForDiagnosis>): string[] {
  return suggestions.map((s) => `${s.kind}:${s.code}`);
}

// ---------------------------------------------------------------------------
// 1. Curated hits — ≥5 common diagnoses, with open-order
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — curated diagnoses', () => {
  const cases: { name: string; diagnosis: string; expected: string[] }[] = [
    { name: '폐렴 (CAP)', diagnosis: '폐렴', expected: ['score:curb-65', 'score:qsofa'] },
    {
      name: '심방세동 (AF)',
      diagnosis: '심방세동',
      expected: ['score:chads-vasc', 'score:has-bled'],
    },
    { name: '패혈증 (sepsis)', diagnosis: '패혈증', expected: ['score:qsofa', 'score:sofa'] },
    {
      name: 'DVT (심부정맥혈전증)',
      diagnosis: 'DVT',
      expected: ['score:wells-dvt', 'dosing:enoxaparin'],
    },
    { name: '뇌졸중 (stroke)', diagnosis: '뇌졸중', expected: ['score:nihss', 'calc:abcd2'] },
    {
      name: 'AKI (급성 신손상)',
      diagnosis: '급성 신손상',
      expected: ['calc:egfr-ckd-epi', 'calc:crcl_cg'],
    },
    {
      name: '심부전 (heart failure)',
      diagnosis: '심부전',
      expected: ['dosing:furosemide', 'score:news2'],
    },
    {
      name: '간경변 (cirrhosis)',
      diagnosis: '간경변',
      expected: ['score:meld', 'score:child-pugh'],
    },
  ];

  it.each(cases)('$name → expected tools in open-order', ({ diagnosis, expected }) => {
    const result = suggestToolsForDiagnosis(diagnosis);
    expect(codesOf(result)).toEqual(expected);
    result.forEach(assertRealAndRouted);
  });

  it('matches English diagnosis labels case-insensitively (STEMI)', () => {
    const result = suggestToolsForDiagnosis('STEMI');
    expect(codesOf(result)).toEqual(['score:grace', 'score:heart']);
    result.forEach(assertRealAndRouted);
  });

  it('matches a noisy free-text diagnosis containing a keyword', () => {
    const result = suggestToolsForDiagnosis('Community-acquired pneumonia, R lower lobe');
    expect(codesOf(result)).toEqual(['score:curb-65', 'score:qsofa']);
  });

  it('first-matching curated group wins (specific PE keyword over broad)', () => {
    const result = suggestToolsForDiagnosis('pulmonary embolism');
    expect(codesOf(result)).toEqual(['calc:wells_pe', 'score:pesi']);
    result.forEach(assertRealAndRouted);
  });
});

// ---------------------------------------------------------------------------
// 2. Fallback heuristic — no curated keyword, but a score registry field matches
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — fallback heuristic', () => {
  it('matches a score by category token when no curated keyword hits (외상)', () => {
    const result = suggestToolsForDiagnosis('외상');
    expect(result.length).toBeGreaterThan(0);
    // All fallback hits must be real + every one is a 외상-category score.
    result.forEach(assertRealAndRouted);
    result.forEach((s) => {
      expect(s.kind).toBe('score');
      const def = getScore(s.code);
      expect(def?.categoryKo).toBe('외상');
    });
  });

  it('matches a score by nameKo token (Bishop)', () => {
    const result = suggestToolsForDiagnosis('Bishop');
    expect(result.some((s) => s.code === 'bishop')).toBe(true);
    result.forEach(assertRealAndRouted);
  });
});

// ---------------------------------------------------------------------------
// 3. Unknown / empty / whitespace → []
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — empty / unknown', () => {
  it('returns [] for empty string', () => {
    expect(suggestToolsForDiagnosis('')).toEqual([]);
  });

  it('returns [] for whitespace only', () => {
    expect(suggestToolsForDiagnosis('   ')).toEqual([]);
  });

  it('returns [] for an unmatched gibberish diagnosis', () => {
    expect(suggestToolsForDiagnosis('zzzqqq나나나 nonsense xyz')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. limit respected
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — limit', () => {
  it('defaults to 2', () => {
    expect(suggestToolsForDiagnosis('폐렴').length).toBeLessThanOrEqual(2);
  });

  it('respects limit = 1', () => {
    const result = suggestToolsForDiagnosis('심방세동', 1);
    expect(result).toHaveLength(1);
    expect(result[0].code).toBe('chads-vasc');
  });

  it('respects limit larger than available curated tools (cap by curated count)', () => {
    // 폐렴 curated has 2 tools; fallback may add more — limit 5 allowed.
    const result = suggestToolsForDiagnosis('폐렴', 5);
    expect(result.length).toBeLessThanOrEqual(5);
    expect(result.length).toBeGreaterThanOrEqual(2);
    result.forEach(assertRealAndRouted);
  });

  it('returns [] for limit = 0', () => {
    expect(suggestToolsForDiagnosis('폐렴', 0)).toEqual([]);
  });

  it('returns [] for negative limit', () => {
    expect(suggestToolsForDiagnosis('폐렴', -1)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 5. No dead links — every code/route across all curated diagnoses is real
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — no dead links across all curated entries', () => {
  const allDiagnoses = [
    '폐렴',
    '심방세동',
    '패혈증',
    '심부전',
    'STEMI',
    'DVT',
    'pulmonary embolism',
    '뇌졸중',
    'TIA',
    '급성 신손상',
    '간경변',
    '당뇨병',
  ];

  it('every suggestion resolves in its registry with a matching route', () => {
    for (const dx of allDiagnoses) {
      const result = suggestToolsForDiagnosis(dx, 2);
      expect(result.length).toBeGreaterThan(0);
      result.forEach(assertRealAndRouted);
    }
  });

  it('never returns duplicate kind:code within one result', () => {
    for (const dx of allDiagnoses) {
      const keys = codesOf(suggestToolsForDiagnosis(dx, 2));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. Determinism + immutability
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — determinism & immutability', () => {
  it('is deterministic across repeated calls', () => {
    const a = codesOf(suggestToolsForDiagnosis('심방세동'));
    const b = codesOf(suggestToolsForDiagnosis('심방세동'));
    expect(a).toEqual(b);
  });

  it('returns a fresh array each call (caller mutation does not leak)', () => {
    const first = suggestToolsForDiagnosis('폐렴');
    first.pop();
    const second = suggestToolsForDiagnosis('폐렴');
    expect(second).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// 7. SaMD / F250 boundary — labels carry no banned action verbs
// ---------------------------------------------------------------------------

describe('suggestToolsForDiagnosis — F250 / SaMD safety', () => {
  const BANNED = ['권고', '처방', '투여', '시행', '사용하세요', '복용하세요'];

  it('no returned label contains an action verb', () => {
    const diagnoses = ['폐렴', '심방세동', '패혈증', '심부전', 'STEMI', 'DVT', '뇌졸중'];
    for (const dx of diagnoses) {
      for (const s of suggestToolsForDiagnosis(dx, 2)) {
        for (const word of BANNED) {
          expect(s.labelKo.includes(word)).toBe(false);
          if (s.categoryKo) expect(s.categoryKo.includes(word)).toBe(false);
        }
      }
    }
  });
});
