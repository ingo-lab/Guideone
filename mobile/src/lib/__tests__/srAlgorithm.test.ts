/**
 * srAlgorithm.test.ts — FSRS-4.5 algorithm verification (R169).
 *
 * Covers:
 *   1. initialSrState — shape, defaults, immediate due
 *   2. applyReview — all four ratings on first review
 *   3. applyReview — rating=1 (lapse) increments lapseCount, reduces stability
 *   4. stability monotonicity — Good (3) repeated x6 → each >= prior
 *   5. isDueToday boundary — today / yesterday / tomorrow
 *   6. sortByDue — due-first ordering, ties within group
 */

import {
  applyReview,
  initialSrState,
  isDueToday,
  sortByDue,
  type ReviewRating,
  type SrState,
} from '../srAlgorithm';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeState(overrides: Partial<SrState> = {}): SrState {
  return {
    stability: 3.1262,
    difficulty: 5.4,
    lastReviewedAt: '',
    nextReviewAt: new Date().toISOString(),
    reviewCount: 0,
    lapseCount: 0,
    ...overrides,
  };
}

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

// ---------------------------------------------------------------------------
// 1. initialSrState
// ---------------------------------------------------------------------------

describe('initialSrState', () => {
  it('returns all required SrState fields with correct types', () => {
    const s = initialSrState();
    expect(typeof s.stability).toBe('number');
    expect(typeof s.difficulty).toBe('number');
    expect(typeof s.lastReviewedAt).toBe('string');
    expect(typeof s.nextReviewAt).toBe('string');
    expect(typeof s.reviewCount).toBe('number');
    expect(typeof s.lapseCount).toBe('number');
  });

  it('starts with reviewCount=0 and lapseCount=0', () => {
    const s = initialSrState();
    expect(s.reviewCount).toBe(0);
    expect(s.lapseCount).toBe(0);
  });

  it('has empty lastReviewedAt (never reviewed)', () => {
    expect(initialSrState().lastReviewedAt).toBe('');
  });

  it('nextReviewAt is a valid ISO string', () => {
    const s = initialSrState();
    expect(() => new Date(s.nextReviewAt).toISOString()).not.toThrow();
  });

  it('nextReviewAt is at or near now (immediately due)', () => {
    const before = Date.now();
    const s = initialSrState();
    const after = Date.now();
    const ms = new Date(s.nextReviewAt).getTime();
    expect(ms).toBeGreaterThanOrEqual(before - 100);
    expect(ms).toBeLessThanOrEqual(after + 100);
  });

  it('accepts a custom `now` date', () => {
    const custom = new Date('2026-01-15T08:00:00.000Z');
    const s = initialSrState(custom);
    expect(new Date(s.nextReviewAt).toISOString()).toBe(custom.toISOString());
  });

  it('stability is positive', () => {
    expect(initialSrState().stability).toBeGreaterThan(0);
  });

  it('difficulty is between 1 and 10', () => {
    const s = initialSrState();
    expect(s.difficulty).toBeGreaterThanOrEqual(1);
    expect(s.difficulty).toBeLessThanOrEqual(10);
  });
});

// ---------------------------------------------------------------------------
// 2. applyReview — first review, all four ratings
// ---------------------------------------------------------------------------

describe('applyReview — first review', () => {
  const ratings: ReviewRating[] = [1, 2, 3, 4];

  it.each(ratings)('rating=%i increments reviewCount to 1', (rating) => {
    const next = applyReview(initialSrState(), rating);
    expect(next.reviewCount).toBe(1);
  });

  it.each(ratings)('rating=%i sets lastReviewedAt to non-empty ISO string', (rating) => {
    const next = applyReview(initialSrState(), rating);
    expect(next.lastReviewedAt).not.toBe('');
    expect(() => new Date(next.lastReviewedAt).toISOString()).not.toThrow();
  });

  it.each(ratings)('rating=%i sets valid nextReviewAt', (rating) => {
    const next = applyReview(initialSrState(), rating);
    expect(() => new Date(next.nextReviewAt).toISOString()).not.toThrow();
  });

  it('rating=1 (Again) — nextReviewAt is < 1 hour from now', () => {
    const now = new Date();
    const next = applyReview(initialSrState(now), 1, now);
    const intervalMs = new Date(next.nextReviewAt).getTime() - now.getTime();
    expect(intervalMs).toBeGreaterThan(0);
    expect(intervalMs).toBeLessThan(60 * 60 * 1000);
  });

  it('rating=4 (Easy) nextReviewAt is further than rating=3 (Good)', () => {
    const now = new Date();
    const s = initialSrState(now);
    const good = applyReview(s, 3, now);
    const easy = applyReview(s, 4, now);
    expect(new Date(easy.nextReviewAt).getTime()).toBeGreaterThan(
      new Date(good.nextReviewAt).getTime(),
    );
  });

  it('rating=3 (Good) nextReviewAt is further than rating=2 (Hard)', () => {
    const now = new Date();
    const s = initialSrState(now);
    const hard = applyReview(s, 2, now);
    const good = applyReview(s, 3, now);
    expect(new Date(good.nextReviewAt).getTime()).toBeGreaterThan(
      new Date(hard.nextReviewAt).getTime(),
    );
  });

  it('does not mutate the input state', () => {
    const s = initialSrState();
    const origCount = s.reviewCount;
    const origLastReviewed = s.lastReviewedAt;
    applyReview(s, 3);
    expect(s.reviewCount).toBe(origCount);
    expect(s.lastReviewedAt).toBe(origLastReviewed);
  });
});

// ---------------------------------------------------------------------------
// 3. applyReview — lapse (rating=1)
// ---------------------------------------------------------------------------

describe('applyReview — lapse handling', () => {
  it('first-review rating=1 does NOT increment lapseCount', () => {
    const next = applyReview(initialSrState(), 1);
    expect(next.lapseCount).toBe(0);
  });

  it('subsequent rating=1 increments lapseCount by 1', () => {
    const s0 = initialSrState();
    const s1 = applyReview(s0, 3);
    const reviewDate = new Date(new Date(s1.nextReviewAt).getTime() + 1000);
    const s2 = applyReview(s1, 1, reviewDate);
    expect(s2.lapseCount).toBe(1);
  });

  it('ratings 2,3,4 do not increment lapseCount', () => {
    const ratings: ReviewRating[] = [2, 3, 4];
    for (const r of ratings) {
      const s0 = initialSrState();
      const s1 = applyReview(s0, 3);
      const reviewDate = new Date(new Date(s1.nextReviewAt).getTime() + 1000);
      const s2 = applyReview(s1, r, reviewDate);
      expect(s2.lapseCount).toBe(0);
    }
  });

  it('stability after lapse is lower than before (given significant prior stability)', () => {
    let s = initialSrState();
    // Build up stability with 5 Good reviews
    for (let i = 0; i < 5; i++) {
      const d = new Date(new Date(s.nextReviewAt).getTime() + 1000);
      s = applyReview(s, 3, d);
    }
    const stabilityBefore = s.stability;
    const lapseDate = new Date(new Date(s.nextReviewAt).getTime() + 1000);
    const afterLapse = applyReview(s, 1, lapseDate);
    expect(afterLapse.stability).toBeLessThan(stabilityBefore);
  });

  it('stability remains positive after lapse', () => {
    let s = initialSrState();
    for (let i = 0; i < 3; i++) {
      s = applyReview(s, 3, new Date(new Date(s.nextReviewAt).getTime() + 1000));
    }
    const afterLapse = applyReview(s, 1, new Date(new Date(s.nextReviewAt).getTime() + 1000));
    expect(afterLapse.stability).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 4. Stability monotonicity — Good (3) repeated
// ---------------------------------------------------------------------------

describe('applyReview — stability monotonicity', () => {
  it('Good (3) x6: stability is non-decreasing each review', () => {
    const stabilities: number[] = [];
    let s = initialSrState(new Date());

    for (let i = 0; i < 6; i++) {
      const d = new Date(new Date(s.nextReviewAt).getTime() + 1000);
      s = applyReview(s, 3, d);
      stabilities.push(s.stability);
    }

    for (let i = 1; i < stabilities.length; i++) {
      expect(stabilities[i]).toBeGreaterThanOrEqual(stabilities[i - 1]);
    }
  });

  it('Easy (4) x3 produces higher stability than Good (3) x3', () => {
    const now = new Date();
    let sGood = initialSrState(now);
    let sEasy = initialSrState(now);

    for (let i = 0; i < 3; i++) {
      sGood = applyReview(sGood, 3, new Date(new Date(sGood.nextReviewAt).getTime() + 1000));
      sEasy = applyReview(sEasy, 4, new Date(new Date(sEasy.nextReviewAt).getTime() + 1000));
    }

    expect(sEasy.stability).toBeGreaterThan(sGood.stability);
  });

  it('reviewCount increments correctly over 5 reviews', () => {
    let s = initialSrState();
    for (let i = 1; i <= 5; i++) {
      s = applyReview(s, 3, new Date(new Date(s.nextReviewAt).getTime() + 1000));
      expect(s.reviewCount).toBe(i);
    }
  });
});

// ---------------------------------------------------------------------------
// 5. isDueToday — boundary conditions
// ---------------------------------------------------------------------------

describe('isDueToday', () => {
  it('returns true when nextReviewAt is empty', () => {
    expect(isDueToday(makeState({ nextReviewAt: '' }))).toBe(true);
  });

  it('returns true for a card due right now', () => {
    const now = new Date();
    expect(isDueToday(makeState({ nextReviewAt: now.toISOString() }), now)).toBe(true);
  });

  it('returns true for a card due yesterday (overdue)', () => {
    const yesterday = daysFromNow(-1);
    expect(isDueToday(makeState({ nextReviewAt: yesterday.toISOString() }))).toBe(true);
  });

  it('returns true for a card due 00:30 today', () => {
    const ref = new Date();
    const earlyToday = new Date(ref);
    earlyToday.setHours(0, 30, 0, 0);
    expect(isDueToday(makeState({ nextReviewAt: earlyToday.toISOString() }), ref)).toBe(true);
  });

  it('returns false for a card due tomorrow', () => {
    const tomorrow = daysFromNow(1);
    expect(isDueToday(makeState({ nextReviewAt: tomorrow.toISOString() }))).toBe(false);
  });

  it('returns false for a card due 7 days from now', () => {
    const future = daysFromNow(7);
    expect(isDueToday(makeState({ nextReviewAt: future.toISOString() }))).toBe(false);
  });

  it('respects a custom reference date (same-day = true)', () => {
    const ref = new Date('2026-06-01T12:00:00.000Z');
    const sameDay = makeState({ nextReviewAt: '2026-06-01T08:00:00.000Z' });
    expect(isDueToday(sameDay, ref)).toBe(true);
  });

  it('respects a custom reference date (next-day = false)', () => {
    const ref = new Date('2026-06-01T12:00:00.000Z');
    const nextDay = makeState({ nextReviewAt: '2026-06-02T08:00:00.000Z' });
    expect(isDueToday(nextDay, ref)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 6. sortByDue — ordering
// ---------------------------------------------------------------------------

describe('sortByDue', () => {
  it('places due card before future card', () => {
    const yesterday = daysFromNow(-1).toISOString();
    const tomorrow = daysFromNow(1).toISOString();
    const cards = [
      { id: 'future', srState: makeState({ nextReviewAt: tomorrow }) },
      { id: 'due',    srState: makeState({ nextReviewAt: yesterday }) },
    ];
    const sorted = sortByDue(cards);
    expect(sorted[0].id).toBe('due');
    expect(sorted[1].id).toBe('future');
  });

  it('within due group: most overdue first (earliest nextReviewAt)', () => {
    const twoDaysAgo = daysFromNow(-2).toISOString();
    const oneDayAgo  = daysFromNow(-1).toISOString();
    const cards = [
      { id: 'lessOverdue', srState: makeState({ nextReviewAt: oneDayAgo }) },
      { id: 'moreOverdue', srState: makeState({ nextReviewAt: twoDaysAgo }) },
    ];
    const sorted = sortByDue(cards);
    expect(sorted[0].id).toBe('moreOverdue');
  });

  it('within future group: sooner first', () => {
    const twoDays = daysFromNow(2).toISOString();
    const tenDays = daysFromNow(10).toISOString();
    const cards = [
      { id: 'far',   srState: makeState({ nextReviewAt: tenDays }) },
      { id: 'close', srState: makeState({ nextReviewAt: twoDays }) },
    ];
    const sorted = sortByDue(cards);
    expect(sorted[0].id).toBe('close');
  });

  it('items without srState are treated as immediately due (ms=0, first)', () => {
    const tomorrow = daysFromNow(1).toISOString();
    const cards = [
      { id: 'future',  srState: makeState({ nextReviewAt: tomorrow }) },
      { id: 'noState' },
    ];
    const sorted = sortByDue(cards);
    expect(sorted[0].id).toBe('noState');
  });

  it('does not mutate the input array', () => {
    const cards = [
      { id: 'b', srState: makeState({ nextReviewAt: daysFromNow(2).toISOString() }) },
      { id: 'a', srState: makeState({ nextReviewAt: daysFromNow(-1).toISOString() }) },
    ];
    const originalIds = cards.map((c) => c.id);
    sortByDue(cards);
    expect(cards.map((c) => c.id)).toEqual(originalIds);
  });

  it('returns empty array for empty input', () => {
    expect(sortByDue([])).toEqual([]);
  });

  it('handles mixed due / future / no-srState correctly', () => {
    const past   = daysFromNow(-3).toISOString();
    const future = daysFromNow(5).toISOString();
    const cards = [
      { id: 'future',  srState: makeState({ nextReviewAt: future }) },
      { id: 'noState' },
      { id: 'past',    srState: makeState({ nextReviewAt: past }) },
    ];
    const sorted = sortByDue(cards);
    // noState has ms=0, past has positive ms — noState is "earlier due"
    expect(sorted[0].id).toBe('noState');
    expect(sorted[1].id).toBe('past');
    expect(sorted[2].id).toBe('future');
  });
});
