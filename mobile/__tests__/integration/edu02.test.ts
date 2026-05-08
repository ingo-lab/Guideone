/**
 * EDU02 — Integration tests
 *
 * Verifies end-to-end flow:
 *   1. Calculate CHA2DS2-VASc → generateCardFromScore → addCard
 *   2. Card appears in dueToday() immediately (nextReview = 0 for new cards)
 *   3. Same inputs → same refId (idempotency: addCard returns same id)
 *   4. Different inputs → different refId → different card
 *   5. score-case cardType stored and retrievable from the store
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { generateCardFromScore } from '../../src/features/sr/autoGenerate';
import { calculate } from '../../src/features/score/calculate';
import { SCORE_REGISTRY } from '../../src/features/score/registry';
import type { ScoreInputs } from '../../src/features/score/types';
import { useSrCardsStore } from '../../src/stores/srCards';

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  useSrCardsStore.getState().clearAll();
});

// ---------------------------------------------------------------------------
// Integration: CHA2DS2-VASc calc → generate card → add to store
// ---------------------------------------------------------------------------

describe('EDU02 integration — CHA2DS2-VASc → SR card', () => {
  const def = SCORE_REGISTRY['chads-vasc']!;

  it('adds a score-case card and it appears in dueToday()', () => {
    const inputs: ScoreInputs = { chf: true, hypertension: true, age_75: true, stroke_tia: true };
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    useSrCardsStore.getState().addCard(card);

    const due = useSrCardsStore.getState().dueToday();
    expect(due.length).toBe(1);
    expect(due[0].cardType).toBe('score-case');
  });

  it('new score-case card has nextReview = 0 (due immediately)', () => {
    const inputs: ScoreInputs = { hypertension: true };
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    const id = useSrCardsStore.getState().addCard(card);

    const stored = useSrCardsStore.getState().cards[id];
    expect(stored.nextReview).toBe(0);
    expect(stored.state).toBe('new');
  });

  it('card stores correct score value in back text', () => {
    const inputs: ScoreInputs = { age_75: true, stroke_tia: true }; // score = 4
    const result = calculate(def, inputs);
    expect(result.score).toBe(4);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    const id = useSrCardsStore.getState().addCard(card);

    const stored = useSrCardsStore.getState().cards[id];
    expect(stored.back).toContain('4점');
  });

  it('card front references score item labels (not raw user data)', () => {
    const inputs: ScoreInputs = { chf: true };
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    const id = useSrCardsStore.getState().addCard(card);

    const stored = useSrCardsStore.getState().cards[id];
    // Should use the canonical item label from ScoreDef
    expect(stored.front).toContain('울혈성 심부전');
  });
});

// ---------------------------------------------------------------------------
// Idempotency: same inputs → same refId → addCard returns same id
// ---------------------------------------------------------------------------

describe('EDU02 idempotency', () => {
  const def = SCORE_REGISTRY['chads-vasc']!;

  it('running same case twice produces same refId', () => {
    const inputs: ScoreInputs = { chf: true, hypertension: true };
    const result = calculate(def, inputs);

    const card1 = generateCardFromScore({ scoreDef: def, inputs, result });
    const card2 = generateCardFromScore({ scoreDef: def, inputs, result });

    expect(card1.refId).toBe(card2.refId);
  });

  it('addCard with same refId + front is idempotent (returns same store id)', () => {
    const inputs: ScoreInputs = { diabetes: true };
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });

    const id1 = useSrCardsStore.getState().addCard(card);
    const id2 = useSrCardsStore.getState().addCard(card); // second add, same card

    expect(id1).toBe(id2);
    // Only one card in the store
    expect(Object.keys(useSrCardsStore.getState().cards).length).toBe(1);
  });

  it('different inputs → different refId → two distinct cards', () => {
    const inputsA: ScoreInputs = { chf: true };
    const inputsB: ScoreInputs = { hypertension: true };

    const cardA = generateCardFromScore({ scoreDef: def, inputs: inputsA, result: calculate(def, inputsA) });
    const cardB = generateCardFromScore({ scoreDef: def, inputs: inputsB, result: calculate(def, inputsB) });

    const idA = useSrCardsStore.getState().addCard(cardA);
    const idB = useSrCardsStore.getState().addCard(cardB);

    expect(idA).not.toBe(idB);
    expect(Object.keys(useSrCardsStore.getState().cards).length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// dueToday() after store init — new cards always due
// ---------------------------------------------------------------------------

describe('EDU02 — dueToday() includes new score-case cards', () => {
  it('multiple score-case cards all appear in dueToday()', () => {
    const def = SCORE_REGISTRY['chads-vasc']!;
    const def2 = SCORE_REGISTRY['wells-dvt']!;

    const inputsA: ScoreInputs = { chf: true };
    const inputsB: ScoreInputs = { active_cancer: true };

    const cardA = generateCardFromScore({ scoreDef: def, inputs: inputsA, result: calculate(def, inputsA) });
    const cardB = generateCardFromScore({ scoreDef: def2, inputs: inputsB, result: calculate(def2, inputsB) });

    useSrCardsStore.getState().addCard(cardA);
    useSrCardsStore.getState().addCard(cardB);

    const due = useSrCardsStore.getState().dueToday();
    expect(due.length).toBe(2);
    // Both should be score-case
    expect(due.every((c) => c.cardType === 'score-case')).toBe(true);
  });

  it('stats() reflects added score-case cards', () => {
    const def = SCORE_REGISTRY['qsofa']!;
    const inputs: ScoreInputs = {};
    // qSOFA: select first positive item
    const firstPositive = def.items.find((it) => it.weight > 0);
    if (firstPositive) inputs[firstPositive.key] = true;

    const result = calculate(def, inputs);
    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    useSrCardsStore.getState().addCard(card);

    const stats = useSrCardsStore.getState().stats();
    expect(stats.totalCards).toBe(1);
    expect(stats.dueToday).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// score-case cardType is preserved in the store
// ---------------------------------------------------------------------------

describe('EDU02 — score-case cardType persistence', () => {
  it('cardType "score-case" is stored and retrievable', () => {
    const def = SCORE_REGISTRY['curb-65']!;
    const firstPositive = def.items.find((it) => it.weight > 0);
    const inputs: ScoreInputs = firstPositive ? { [firstPositive.key]: true } : {};
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    expect(card.cardType).toBe('score-case');

    const id = useSrCardsStore.getState().addCard(card);
    const stored = useSrCardsStore.getState().cards[id];

    expect(stored.cardType).toBe('score-case');
  });

  it('back contains [원본]: navigation hint for all generated cards', () => {
    const def = SCORE_REGISTRY['grace']!;
    const firstPositive = def.items.find((it) => it.weight > 0);
    const inputs: ScoreInputs = firstPositive ? { [firstPositive.key]: true } : {};
    const result = calculate(def, inputs);

    const card = generateCardFromScore({ scoreDef: def, inputs, result });
    const id = useSrCardsStore.getState().addCard(card);
    const stored = useSrCardsStore.getState().cards[id];

    expect(stored.back).toContain(`[원본]: /scores/${def.code}`);
  });
});
