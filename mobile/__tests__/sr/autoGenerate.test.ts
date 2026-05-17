/**
 * EDU02 — autoGenerate.ts unit tests
 *
 * Verifies:
 *   - generateCardFromScore returns proper AutoGenCard shape
 *   - refId is unique per case (scoreCode + selected items)
 *   - refId is deterministic — same inputs always same refId
 *   - Front text is anonymized: no action verbs, no PHI patterns
 *   - All 11 registered scores produce valid cards
 *   - F250 enforcement: no action verbs in generated front text
 */

import { generateCardFromScore } from '../../src/features/sr/autoGenerate';
import { SCORE_REGISTRY, ALL_SCORE_DEFS } from '../../src/features/score/registry';
import { calculate } from '../../src/features/score/calculate';
import type { ScoreDef, ScoreInputs } from '../../src/features/score/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Select all positive-weight items in a score to produce a non-zero result. */
function selectAllPositive(def: ScoreDef): ScoreInputs {
  const inputs: ScoreInputs = {};
  for (const item of def.items) {
    if (item.weight > 0) {
      inputs[item.key] = true;
    }
  }
  return inputs;
}

/** Select only the first item of a score (non-empty case). */
function selectFirst(def: ScoreDef): ScoreInputs {
  const inputs: ScoreInputs = {};
  const firstPositive = def.items.find((it) => it.weight > 0);
  if (firstPositive) {
    inputs[firstPositive.key] = true;
  }
  return inputs;
}

// F250 forbidden verbs — same list as eslint-rules/no-medical-action-verbs.js
const ACTION_VERBS = ['처방', '권고', '시행', '투여', '처치'];

// PHI-like patterns: name patterns (Korean surname + given name), MRN patterns
const PHI_PATTERNS = [
  // Numeric MRN-like strings (6+ digits standalone)
  /\b\d{6,}\b/,
  // Korean personal name pattern: 2–4 Korean chars after common title or standalone
  /환자\s*[가-힣]{2,4}씨/,
  /[가-힣]{2,4}\s*(님|씨|환자)/,
  // Exact age as pure number (the generated text should use item labels, not "75세")
  // Note: item labels may contain age ranges like "≥ 75세" which IS allowed
  // We check for standalone pure numeric age like "75세 남성" (no operator before it)
  /(?<![≥≤<>+-])\b[0-9]{2,3}세\b(?!\s*[이상미만])/,
];

// ---------------------------------------------------------------------------
// Shape tests
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — shape', () => {
  const def = SCORE_REGISTRY['chads-vasc']!;
  const inputs: ScoreInputs = { chf: true, hypertension: true, age_75: true };
  const result = calculate(def, inputs);

  it('returns cardType = "score-case"', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.cardType).toBe('score-case');
  });

  it('refId contains scoreCode prefix', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.refId).toMatch(/^chads-vasc#case-\d+$/);
  });

  it('front is a non-empty string', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(typeof card.front).toBe('string');
    expect(card.front.length).toBeGreaterThan(5);
  });

  it('back is a non-empty string containing the score value', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(typeof card.back).toBe('string');
    expect(card.back).toContain(`${result.score}점`);
  });

  it('back contains the tier label', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.back).toContain(result.labelKo);
  });

  it('metadata has correct scoreCode and expectedScore', () => {
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.metadata.scoreCode).toBe(def.code);
    expect(card.metadata.expectedScore).toBe(result.score);
    expect(card.metadata.expectedTier).toBe(result.labelKo);
    expect(typeof card.metadata.capturedAt).toBe('number');
    expect(card.metadata.capturedAt).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// refId determinism and uniqueness
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — refId', () => {
  const def = SCORE_REGISTRY['chads-vasc']!;

  it('is deterministic: same inputs produce same refId', () => {
    const inputs: ScoreInputs = { chf: true, hypertension: true };
    const result = calculate(def, inputs);

    const card1 = generateCardFromScore({ scoreDef: def, inputs, result });
    const card2 = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card1.refId).toBe(card2.refId);
  });

  it('different selected items → different refId', () => {
    const inputsA: ScoreInputs = { chf: true };
    const inputsB: ScoreInputs = { hypertension: true };

    const cardA = generateCardFromScore({ scoreDef: def, inputs: inputsA, result: calculate(def, inputsA) });
    const cardB = generateCardFromScore({ scoreDef: def, inputs: inputsB, result: calculate(def, inputsB) });
    expect(cardA.refId).not.toBe(cardB.refId);
  });

  it('different score codes → different refId prefix', () => {
    const defWells = SCORE_REGISTRY['wells-dvt']!;
    const inputsChads: ScoreInputs = { chf: true };
    const inputsWells: ScoreInputs = { active_cancer: true };

    const cardChads = generateCardFromScore({ scoreDef: def, inputs: inputsChads, result: calculate(def, inputsChads) });
    const cardWells = generateCardFromScore({ scoreDef: defWells, inputs: inputsWells, result: calculate(defWells, inputsWells) });

    expect(cardChads.refId.startsWith('chads-vasc#')).toBe(true);
    expect(cardWells.refId.startsWith('wells-dvt#')).toBe(true);
  });

  it('no items selected → valid refId (empty case)', () => {
    const inputs: ScoreInputs = {};
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.refId).toMatch(/^chads-vasc#case-\d+$/);
  });
});

// ---------------------------------------------------------------------------
// Anonymization: front text must not contain action verbs (F250)
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — F250 no action verbs in front', () => {
  it('front text contains no forbidden action verbs for chads-vasc (all items selected)', () => {
    const def = SCORE_REGISTRY['chads-vasc']!;
    const inputs = selectAllPositive(def);
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    for (const verb of ACTION_VERBS) {
      expect(card.front).not.toContain(verb);
    }
  });

  it('back text contains no action verbs (except in negated disclaimer context)', () => {
    // Back may say "의료인이 직접 판단해야" but must not say "처방" or "시행" as actions
    const def = SCORE_REGISTRY['chads-vasc']!;
    const inputs = selectAllPositive(def);
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    // Direct action verb check — standalone presence
    for (const verb of ['처방', '투여', '처치']) {
      expect(card.back).not.toContain(verb);
    }
  });
});

// ---------------------------------------------------------------------------
// Anonymization: front text must not contain PHI patterns
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — no PHI in front text', () => {
  it('front does not contain MRN-like standalone 6+ digit numbers', () => {
    const def = SCORE_REGISTRY['chads-vasc']!;
    const inputs = selectAllPositive(def);
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    expect(card.front).not.toMatch(PHI_PATTERNS[0]);
  });

  it('front does not contain Korean name + 씨/님 patterns', () => {
    const def = SCORE_REGISTRY['wells-dvt']!;
    const inputs = selectAllPositive(def);
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    for (const pattern of PHI_PATTERNS.slice(1, 3)) {
      expect(card.front).not.toMatch(pattern);
    }
  });

  it('front uses item labels (canonical clinical terms) not raw user text', () => {
    const def = SCORE_REGISTRY['chads-vasc']!;
    const inputs: ScoreInputs = { chf: true };
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    // Should contain the item's canonical Korean label from ScoreDef
    expect(card.front).toContain('울혈성 심부전');
    // Should end with the standard question stem
    expect(card.front).toContain('점수는?');
  });
});

// ---------------------------------------------------------------------------
// All 30 registered scores produce valid cards (R176 expanded 11→30)
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — all 30 registered scores', () => {
  it('every score in SCORE_REGISTRY produces a valid AutoGenCard', () => {
    const scoreDefs = ALL_SCORE_DEFS;
    // We expect exactly 30 scores in the registry (R176: F030 expansion)
    expect(scoreDefs.length).toBe(30);

    for (const def of scoreDefs) {
      const inputs = selectFirst(def);
      const result = calculate(def, inputs);
      const card = generateCardFromScore({ scoreDef: def, inputs, result });

      // Shape checks
      expect(card.cardType).toBe('score-case');
      expect(card.refId).toMatch(new RegExp(`^${def.code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}#case-\\d+$`));
      expect(card.front.length).toBeGreaterThan(0);
      expect(card.back.length).toBeGreaterThan(0);
      expect(card.metadata.scoreCode).toBe(def.code);

      // No action verbs in front
      for (const verb of ACTION_VERBS) {
        expect(card.front).not.toContain(verb);
      }

      // No forbidden PHI patterns in front
      expect(card.front).not.toMatch(PHI_PATTERNS[0]); // no MRN-like numbers
    }
  });

  it('each score card has a back that embeds [원본]: /scores/ navigation hint', () => {
    for (const def of ALL_SCORE_DEFS) {
      const inputs = selectFirst(def);
      const result = calculate(def, inputs);
      const card = generateCardFromScore({ scoreDef: def, inputs, result });

      expect(card.back).toContain(`[원본]: /scores/${def.code}`);
    }
  });
});

// ---------------------------------------------------------------------------
// Front text content checks
// ---------------------------------------------------------------------------

describe('generateCardFromScore() — front text correctness', () => {
  it('selected items appear in front as "label(+)"', () => {
    const def = SCORE_REGISTRY['chads-vasc']!;
    const inputs: ScoreInputs = { chf: true, diabetes: true };
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    expect(card.front).toContain('울혈성 심부전 (C)(+)');
    expect(card.front).toContain('당뇨병 (D)(+)');
  });

  it('negative-weight item selected appears with its label in front', () => {
    const def = SCORE_REGISTRY['wells-dvt']!;
    // 'alternative_dx' has weight -2
    const inputs: ScoreInputs = { alternative_dx: true };
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    expect(card.front).toContain('대체 진단이 DVT 만큼 가능성 있음(+)');
  });

  it('no items selected — front is a valid fallback string', () => {
    const def = SCORE_REGISTRY['qsofa']!;
    const inputs: ScoreInputs = {};
    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    expect(card.front).toContain(def.nameKo);
    expect(card.front).toContain('점수는?');
  });
});
