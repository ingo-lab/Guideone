/**
 * R195 Phase D — boardPrepCards tests
 *
 * Verifies:
 * 1. Card count per specialty (5 each, 35 total)
 * 2. All card ids are unique
 * 3. Each card has exactly 1 correct choice
 * 4. F250 compliance: no banned action verbs in stem or choices
 * 5. Rule C compliance: source_text_short uses "참고:" prefix only
 * 6. Segment guard: isBoardPrepSegment() — R3/R4 only
 * 7. getCardsBySpecialty() filtering
 * 8. getCardCountsBySpecialty() totals
 * 9. FSRS difficulty values in range 1-5
 * 10. deck_id format: board_prep_{specialty}
 * 11. keyword_keys minimum count
 * 12. i18n key coverage
 */

import {
  BOARD_PREP_CARDS,
  BOARD_PREP_SPECIALTIES,
  SPECIALTY_LABELS,
  getCardsBySpecialty,
  getCardCountsBySpecialty,
  isBoardPrepSegment,
  type BoardPrepSpecialty,
} from '../boardPrepCards';
import { __STRINGS_FOR_TEST } from '../../i18n/strings';

// ---------------------------------------------------------------------------
// F250 — banned action verbs in clinical UI copy
// ---------------------------------------------------------------------------
const BANNED_VERBS = ['처방', '시행', '투여', '권고'];

function hasBannedVerb(text: string): boolean {
  return BANNED_VERBS.some((v) => text.includes(v));
}

// ---------------------------------------------------------------------------
// Data integrity
// ---------------------------------------------------------------------------

describe('boardPrepCards — data integrity', () => {
  it('exports exactly 35 cards (7 specialties × 5 each)', () => {
    expect(BOARD_PREP_CARDS.length).toBe(35);
  });

  it('all card ids are unique', () => {
    const ids = BOARD_PREP_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('each card has exactly 4 choices', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(card.choices).toHaveLength(4);
    }
  });

  it('each card has exactly 1 correct choice', () => {
    for (const card of BOARD_PREP_CARDS) {
      const correctCount = card.choices.filter((c) => c.correct).length;
      expect(correctCount).toBe(1);
    }
  });

  it('each specialty has exactly 5 cards', () => {
    const counts = getCardCountsBySpecialty();
    for (const specialty of BOARD_PREP_SPECIALTIES) {
      expect(counts[specialty]).toBe(5);
    }
  });
});

// ---------------------------------------------------------------------------
// F250 compliance
// ---------------------------------------------------------------------------

describe('boardPrepCards — F250 compliance (no banned action verbs)', () => {
  it('card stem_ko contains no banned verbs', () => {
    const violations: string[] = [];
    for (const card of BOARD_PREP_CARDS) {
      if (hasBannedVerb(card.stem_ko)) {
        violations.push(`${card.id}: stem_ko contains banned verb`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('card choices contain no banned verbs', () => {
    const violations: string[] = [];
    for (const card of BOARD_PREP_CARDS) {
      for (const choice of card.choices) {
        if (hasBannedVerb(choice.text)) {
          violations.push(`${card.id}: choice "${choice.text}" contains banned verb`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('card title_ko contains no banned verbs', () => {
    const violations: string[] = [];
    for (const card of BOARD_PREP_CARDS) {
      if (hasBannedVerb(card.title_ko)) {
        violations.push(`${card.id}: title_ko contains banned verb`);
      }
    }
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// Rule C compliance
// ---------------------------------------------------------------------------

describe('boardPrepCards — Rule C compliance (no guideline body text)', () => {
  it('source_text_short starts with "참고:" prefix', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(card.source_text_short).toMatch(/^참고:/);
    }
  });

  it('source_guideline_id is a non-empty string FK reference', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(typeof card.source_guideline_id).toBe('string');
      expect(card.source_guideline_id.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Segment guard
// ---------------------------------------------------------------------------

describe('boardPrepCards — isBoardPrepSegment()', () => {
  it('returns true for r3', () => {
    expect(isBoardPrepSegment('r3')).toBe(true);
  });

  it('returns true for r4', () => {
    expect(isBoardPrepSegment('r4')).toBe(true);
  });

  it('returns false for student', () => {
    expect(isBoardPrepSegment('student')).toBe(false);
  });

  it('returns false for intern', () => {
    expect(isBoardPrepSegment('intern')).toBe(false);
  });

  it('returns false for r1', () => {
    expect(isBoardPrepSegment('r1')).toBe(false);
  });

  it('returns false for r2', () => {
    expect(isBoardPrepSegment('r2')).toBe(false);
  });

  it('returns false for fellow', () => {
    expect(isBoardPrepSegment('fellow')).toBe(false);
  });

  it('returns false for attending', () => {
    expect(isBoardPrepSegment('attending')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getCardsBySpecialty()
// ---------------------------------------------------------------------------

describe('boardPrepCards — getCardsBySpecialty()', () => {
  it('returns only cards for the requested specialty', () => {
    for (const specialty of BOARD_PREP_SPECIALTIES) {
      const filtered = getCardsBySpecialty(specialty);
      expect(filtered.every((c) => c.specialty === specialty)).toBe(true);
      expect(filtered.length).toBe(5);
    }
  });

  it('returns empty array for unknown specialty', () => {
    const unknown = 'unknown' as BoardPrepSpecialty;
    expect(getCardsBySpecialty(unknown)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// FSRS + structural
// ---------------------------------------------------------------------------

describe('boardPrepCards — FSRS difficulty values', () => {
  it('all difficulty values are between 1 and 5', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(card.difficulty).toBeGreaterThanOrEqual(1);
      expect(card.difficulty).toBeLessThanOrEqual(5);
    }
  });
});

describe('boardPrepCards — deck_id format', () => {
  it('deck_id matches board_prep_{specialty} pattern', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(card.deck_id).toBe(`board_prep_${card.specialty}`);
    }
  });
});

describe('boardPrepCards — SPECIALTY_LABELS', () => {
  it('all specialties have Korean labels', () => {
    for (const specialty of BOARD_PREP_SPECIALTIES) {
      expect(SPECIALTY_LABELS[specialty]).toBeTruthy();
    }
  });

  it('labels contain Korean characters', () => {
    for (const label of Object.values(SPECIALTY_LABELS)) {
      expect(/[가-힣]/.test(label)).toBe(true);
    }
  });
});

describe('boardPrepCards — keyword_keys', () => {
  it('each card has at least 2 keywords', () => {
    for (const card of BOARD_PREP_CARDS) {
      expect(card.keyword_keys.length).toBeGreaterThanOrEqual(2);
    }
  });
});

// ---------------------------------------------------------------------------
// i18n key coverage
// ---------------------------------------------------------------------------

describe('boardPrepCards — i18n strings coverage', () => {
  it('boardPrep i18n keys exist in strings.ts', () => {
    expect(__STRINGS_FOR_TEST['learn.boardPrep.title']).toBeDefined();
    expect(__STRINGS_FOR_TEST['learn.boardPrep.subtitle']).toBeDefined();
    expect(__STRINGS_FOR_TEST['learn.boardPrep.select']).toBeDefined();
    expect(__STRINGS_FOR_TEST['learn.boardPrep.dueCount']).toBeDefined();
    expect(__STRINGS_FOR_TEST['learn.boardPrep.progress']).toBeDefined();
    expect(__STRINGS_FOR_TEST['card.source']).toBeDefined();
    expect(__STRINGS_FOR_TEST['card.keyKeywords']).toBeDefined();
  });

  it('i18n boardPrep values have both ko and en fields', () => {
    const keys = [
      'learn.boardPrep.title',
      'learn.boardPrep.subtitle',
      'learn.boardPrep.select',
      'card.source',
      'card.keyKeywords',
    ] as const;
    for (const key of keys) {
      const entry = __STRINGS_FOR_TEST[key];
      expect(entry?.ko).toBeTruthy();
      expect(entry?.en).toBeTruthy();
    }
  });
});
