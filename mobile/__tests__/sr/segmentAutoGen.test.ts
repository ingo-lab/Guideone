/**
 * F090 — segmentAutoGen.ts unit tests
 *
 * Verifies:
 *   - Student segment generates 10 cards (one per KMLE-priority score)
 *   - Other segments return []
 *   - Cards have unique refIds
 *   - F250 audit: no action verbs in front text
 *   - Idempotent: calling generateSegmentDeck twice produces the same cards
 *   - seedSegmentDeck: skips when store already has > 10 cards
 */

// ---------------------------------------------------------------------------
// Mocks — must be hoisted before imports
// ---------------------------------------------------------------------------

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
  multiSet: jest.fn(),
  multiRemove: jest.fn(),
  clear: jest.fn(),
  mergeItem: jest.fn(),
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------

import {
  generateSegmentDeck,
  seedSegmentDeck,
} from '../../src/features/sr/segmentAutoGen';
import { useSrCardsStore } from '../../src/stores/srCards';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// F250 forbidden action verbs (same list as eslint-rules/no-medical-action-verbs.js)
const ACTION_VERBS = ['처방', '권고', '시행', '투여', '처치'];

// ---------------------------------------------------------------------------
// generateSegmentDeck — student segment
// ---------------------------------------------------------------------------

describe('generateSegmentDeck() — student segment', () => {
  it('returns exactly 10 cards for student segment', () => {
    const cards = generateSegmentDeck('student');
    expect(cards.length).toBe(10);
  });

  it('all cards have cardType "score-case"', () => {
    const cards = generateSegmentDeck('student');
    for (const card of cards) {
      expect(card.cardType).toBe('score-case');
    }
  });

  it('all cards have non-empty front text', () => {
    const cards = generateSegmentDeck('student');
    for (const card of cards) {
      expect(typeof card.front).toBe('string');
      expect(card.front.length).toBeGreaterThan(5);
    }
  });

  it('all cards have non-empty back text', () => {
    const cards = generateSegmentDeck('student');
    for (const card of cards) {
      expect(typeof card.back).toBe('string');
      expect(card.back.length).toBeGreaterThan(5);
    }
  });

  it('all cards have non-empty refId containing #case-', () => {
    const cards = generateSegmentDeck('student');
    for (const card of cards) {
      expect(card.refId).toMatch(/#case-\d+$/);
    }
  });
});

// ---------------------------------------------------------------------------
// generateSegmentDeck — unique refIds
// ---------------------------------------------------------------------------

describe('generateSegmentDeck() — unique refIds', () => {
  it('all 10 cards have unique refIds', () => {
    const cards = generateSegmentDeck('student');
    const refIds = cards.map((c) => c.refId);
    const uniqueRefIds = new Set(refIds);
    expect(uniqueRefIds.size).toBe(cards.length);
  });
});

// ---------------------------------------------------------------------------
// generateSegmentDeck — other segments return []
// ---------------------------------------------------------------------------

describe('generateSegmentDeck() — non-student segments', () => {
  const OTHER_SEGMENTS = ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'researcher', 'private'];

  it.each(OTHER_SEGMENTS)('returns [] for segment "%s"', (segment) => {
    const cards = generateSegmentDeck(segment);
    expect(cards).toEqual([]);
  });

  it('returns [] for unknown segment string', () => {
    const cards = generateSegmentDeck('unknown');
    expect(cards).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// F250 — no action verbs in front text
// ---------------------------------------------------------------------------

describe('generateSegmentDeck() — F250 no action verbs', () => {
  it('front text of all student cards contains no forbidden action verbs', () => {
    const cards = generateSegmentDeck('student');
    for (const card of cards) {
      for (const verb of ACTION_VERBS) {
        expect(card.front).not.toContain(verb);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Idempotency — calling twice produces the same refIds
// ---------------------------------------------------------------------------

describe('generateSegmentDeck() — idempotency', () => {
  it('calling generateSegmentDeck twice produces identical refIds', () => {
    const first = generateSegmentDeck('student');
    const second = generateSegmentDeck('student');

    expect(first.length).toBe(second.length);
    for (let i = 0; i < first.length; i++) {
      expect(first[i].refId).toBe(second[i].refId);
    }
  });
});

// ---------------------------------------------------------------------------
// seedSegmentDeck — skips when store already has > 10 cards
// ---------------------------------------------------------------------------

describe('seedSegmentDeck() — skip when already seeded', () => {
  beforeEach(() => {
    useSrCardsStore.getState().clearAll();
  });

  it('seeds cards when store is empty', () => {
    seedSegmentDeck('student');
    const count = Object.keys(useSrCardsStore.getState().cards).length;
    expect(count).toBeGreaterThan(0);
  });

  it('skips seeding when store already has > 10 cards', () => {
    const store = useSrCardsStore.getState();
    for (let i = 0; i < 11; i++) {
      store.addCard({
        cardType: 'score-case',
        refId: `test-pre-seed-${i}`,
        front: `테스트 카드 ${i}`,
        back: `테스트 답변 ${i}`,
      });
    }

    const beforeCount = Object.keys(useSrCardsStore.getState().cards).length;
    expect(beforeCount).toBe(11);

    seedSegmentDeck('student');

    const afterCount = Object.keys(useSrCardsStore.getState().cards).length;
    expect(afterCount).toBe(11);
  });

  it('calling seedSegmentDeck twice does not duplicate cards', () => {
    seedSegmentDeck('student');
    const countAfterFirst = Object.keys(useSrCardsStore.getState().cards).length;

    useSrCardsStore.getState().clearAll();
    seedSegmentDeck('student');
    // Second call: count is now == countAfterFirst which is > 10, so it no-ops
    seedSegmentDeck('student');

    const countAfterSecond = Object.keys(useSrCardsStore.getState().cards).length;
    expect(countAfterSecond).toBe(countAfterFirst);
  });
});
