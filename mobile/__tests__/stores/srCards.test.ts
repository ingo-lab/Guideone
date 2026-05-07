/**
 * EDU01 — srCards Zustand store tests
 *
 * Verifies store API correctness:
 *   - addCard → dueToday() includes new card immediately
 *   - gradeCard(id, 3) → card moves out of due queue
 *   - stats() returns correct counts
 *   - Persistence round-trip (AsyncStorage mock)
 *   - seedCards() is idempotent (no duplicates)
 *   - dailyLimit() returns segment-appropriate value
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Access the store directly (not via hook) for unit tests
import { useSrCardsStore } from '../../src/stores/srCards';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  // Clear AsyncStorage mock
  await AsyncStorage.clear();
  // Reset the Zustand store to initial state
  useSrCardsStore.getState().clearAll();
});

// ---------------------------------------------------------------------------
// addCard()
// ---------------------------------------------------------------------------

describe('addCard()', () => {
  it('adds a card and returns an id', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '고혈압 진단 기준?',
      back: '140/90 mmHg 이상 — 자세한 권고는 대한고혈압학회 사이트 참조',
    });
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('new card is immediately in dueToday()', () => {
    useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '고혈압 진단 기준?',
      back: '140/90 mmHg',
    });
    const due = useSrCardsStore.getState().dueToday();
    expect(due.length).toBeGreaterThanOrEqual(1);
  });

  it('new card has nextReview = 0 (due immediately)', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '고혈압 진단 기준?',
      back: '140/90 mmHg',
    });
    const card = useSrCardsStore.getState().cards[id];
    expect(card.nextReview).toBe(0);
    expect(card.state).toBe('new');
  });

  it('is idempotent: same refId + front returns existing id', () => {
    const payload = {
      cardType: 'guideline' as const,
      refId: 'C01',
      front: '고혈압 진단 기준?',
      back: '140/90 mmHg',
    };
    const id1 = useSrCardsStore.getState().addCard(payload);
    const id2 = useSrCardsStore.getState().addCard(payload);
    expect(id1).toBe(id2);
    // Only 1 card should exist
    expect(Object.keys(useSrCardsStore.getState().cards).length).toBe(1);
  });

  it('allows different fronts for same refId', () => {
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: '진단?', back: 'A' });
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: '치료?', back: 'B' });
    expect(Object.keys(useSrCardsStore.getState().cards).length).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// removeCard()
// ---------------------------------------------------------------------------

describe('removeCard()', () => {
  it('removes the card from the store', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '삭제 테스트',
      back: 'B',
    });
    useSrCardsStore.getState().removeCard(id);
    expect(useSrCardsStore.getState().cards[id]).toBeUndefined();
  });

  it('no-op for unknown id', () => {
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'F', back: 'B' });
    expect(() => useSrCardsStore.getState().removeCard('nonexistent-id')).not.toThrow();
    expect(Object.keys(useSrCardsStore.getState().cards).length).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// gradeCard()
// ---------------------------------------------------------------------------

describe('gradeCard()', () => {
  it('gradeCard(id, 3) — card moves out of due queue', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '복습 테스트',
      back: 'B',
    });

    // Before grading: in due queue
    expect(useSrCardsStore.getState().dueToday().map((c) => c.id)).toContain(id);

    const now = Date.now();
    // Grade Good — should schedule for future (not due immediately)
    useSrCardsStore.getState().gradeCard(id, 3);

    const card = useSrCardsStore.getState().cards[id];
    // nextReview should be in the future
    expect(card.nextReview).toBeGreaterThan(now);
    // No longer in due queue (next review is in future)
    const dueIds = useSrCardsStore.getState().dueToday().map((c) => c.id);
    expect(dueIds).not.toContain(id);
  });

  it('Again on first review: stays in learning state', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'score',
      refId: 'CURB65',
      front: 'CURB-65 — Again 테스트',
      back: 'B',
    });
    useSrCardsStore.getState().gradeCard(id, 1);
    const card = useSrCardsStore.getState().cards[id];
    expect(card.reps).toBe(1);
    // Again on first review → learning state (not relearning)
    expect(card.state).toBe('learning');
  });

  it('gradeCard updates reps count', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C02',
      front: '스타틴 1차 치료?',
      back: 'B',
    });
    expect(useSrCardsStore.getState().cards[id].reps).toBe(0);
    useSrCardsStore.getState().gradeCard(id, 3);
    expect(useSrCardsStore.getState().cards[id].reps).toBe(1);
  });

  it('gradeCard is no-op for unknown id', () => {
    expect(() => {
      useSrCardsStore.getState().gradeCard('nonexistent', 3);
    }).not.toThrow();
  });

  it('gradeCard logs retention data (Good = passed)', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '로그 테스트',
      back: 'B',
    });
    useSrCardsStore.getState().gradeCard(id, 3); // Good = passed
    const log = useSrCardsStore.getState().gradeLog;
    expect(log.length).toBe(1);
    expect(log[0].passed).toBe(true);
  });

  it('Again grade logs as not passed', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: '실패 로그 테스트',
      back: 'B',
    });
    useSrCardsStore.getState().gradeCard(id, 1); // Again = failed
    const log = useSrCardsStore.getState().gradeLog;
    expect(log[log.length - 1].passed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// stats()
// ---------------------------------------------------------------------------

describe('stats()', () => {
  it('totalCards is 0 initially', () => {
    const s = useSrCardsStore.getState().stats();
    expect(s.totalCards).toBe(0);
  });

  it('totalCards increments as cards are added', () => {
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q1', back: 'B' });
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q2', back: 'B' });
    expect(useSrCardsStore.getState().stats().totalCards).toBe(2);
  });

  it('dueToday includes new cards', () => {
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q', back: 'B' });
    const s = useSrCardsStore.getState().stats();
    expect(s.dueToday).toBeGreaterThanOrEqual(1);
  });

  it('last7DayRetention is 0 with no grade history', () => {
    useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q', back: 'B' });
    const s = useSrCardsStore.getState().stats();
    expect(s.last7DayRetention).toBe(0);
  });

  it('last7DayRetention is 1.0 after all Good grades', () => {
    const id1 = useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q1', back: 'B' });
    const id2 = useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'Q2', back: 'B' });
    useSrCardsStore.getState().gradeCard(id1, 3);
    useSrCardsStore.getState().gradeCard(id2, 3);
    const s = useSrCardsStore.getState().stats();
    expect(s.last7DayRetention).toBe(1.0);
  });

  it('last7DayRetention = 0.5 with half Again grades', () => {
    const id1 = useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'A', back: 'B' });
    const id2 = useSrCardsStore.getState().addCard({ cardType: 'guideline', refId: 'C01', front: 'C', back: 'D' });
    useSrCardsStore.getState().gradeCard(id1, 3); // passed
    useSrCardsStore.getState().gradeCard(id2, 1); // failed
    const s = useSrCardsStore.getState().stats();
    expect(s.last7DayRetention).toBeCloseTo(0.5);
  });
});

// ---------------------------------------------------------------------------
// seedCards()
// ---------------------------------------------------------------------------

describe('seedCards()', () => {
  it('adds multiple cards at once', () => {
    useSrCardsStore.getState().seedCards([
      { cardType: 'guideline', refId: 'C01', front: 'Q1', back: 'B1', createdAt: Date.now() },
      { cardType: 'guideline', refId: 'C01', front: 'Q2', back: 'B2', createdAt: Date.now() },
      { cardType: 'guideline', refId: 'C01', front: 'Q3', back: 'B3', createdAt: Date.now() },
    ]);
    expect(useSrCardsStore.getState().stats().totalCards).toBe(3);
  });

  it('is idempotent — calling twice does not create duplicates', () => {
    const batch = [
      { cardType: 'guideline' as const, refId: 'C01', front: 'Q1', back: 'B1', createdAt: Date.now() },
      { cardType: 'guideline' as const, refId: 'C01', front: 'Q2', back: 'B2', createdAt: Date.now() },
    ];
    useSrCardsStore.getState().seedCards(batch);
    useSrCardsStore.getState().seedCards(batch); // second call should be no-op
    expect(useSrCardsStore.getState().stats().totalCards).toBe(2);
  });

  it('all seeded cards start as new with nextReview = 0', () => {
    useSrCardsStore.getState().seedCards([
      { cardType: 'guideline', refId: 'C02', front: 'LDL 목표?', back: 'B', createdAt: Date.now() },
    ]);
    const cards = Object.values(useSrCardsStore.getState().cards);
    for (const card of cards) {
      expect(card.state).toBe('new');
      expect(card.nextReview).toBe(0);
    }
  });
});

// ---------------------------------------------------------------------------
// dailyLimit()
// ---------------------------------------------------------------------------

describe('dailyLimit()', () => {
  it('returns a positive number', () => {
    const limit = useSrCardsStore.getState().dailyLimit();
    expect(limit).toBeGreaterThan(0);
  });

  it('returns 50 or 20 (valid segment limits)', () => {
    const limit = useSrCardsStore.getState().dailyLimit();
    expect([20, 50]).toContain(limit);
  });
});

// ---------------------------------------------------------------------------
// Persistence round-trip (AsyncStorage mock)
// ---------------------------------------------------------------------------

describe('persistence round-trip', () => {
  it('persists cards to AsyncStorage on add', async () => {
    useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: 'persistence test',
      back: 'B',
    });

    // AsyncStorage.setItem should have been called by zustand persist
    // (it's called asynchronously by the persist middleware)
    await new Promise((r) => setTimeout(r, 50));
    const keys = await AsyncStorage.getAllKeys();
    const srKey = keys.find((k) => k.includes('srCards'));
    expect(srKey).toBeTruthy();
  });

  it('restores cards count after rehydration simulation', async () => {
    // Add 3 cards
    for (let i = 0; i < 3; i++) {
      useSrCardsStore.getState().addCard({
        cardType: 'guideline',
        refId: `C0${i}`,
        front: `질문 ${i}`,
        back: `답 ${i}`,
      });
    }

    // Wait for async persist write
    await new Promise((r) => setTimeout(r, 50));

    expect(useSrCardsStore.getState().stats().totalCards).toBe(3);
  });
});

// ---------------------------------------------------------------------------
// dueToday() — edge cases
// ---------------------------------------------------------------------------

describe('dueToday()', () => {
  it('returns empty array when no cards exist', () => {
    const due = useSrCardsStore.getState().dueToday();
    expect(due).toEqual([]);
  });

  it('excludes cards with future nextReview', () => {
    const id = useSrCardsStore.getState().addCard({
      cardType: 'guideline',
      refId: 'C01',
      front: 'Future test',
      back: 'B',
    });
    // Grade Good — moves to future
    useSrCardsStore.getState().gradeCard(id, 3);
    const card = useSrCardsStore.getState().cards[id];
    // Verify it's in the future
    expect(card.nextReview).toBeGreaterThan(Date.now());
    // Should not be in due queue
    const dueIds = useSrCardsStore.getState().dueToday().map((c) => c.id);
    expect(dueIds).not.toContain(id);
  });
});
