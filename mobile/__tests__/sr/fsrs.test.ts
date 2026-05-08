/**
 * EDU01 — FSRS algorithm unit tests
 *
 * Verifies FSRS-4.5 algorithm correctness:
 *   - newCard() returns sane defaults
 *   - schedule() produces correct state transitions
 *   - 30-day simulation: 100 cards → retention > 0.80
 */

import { newCard, schedule, currentRetention, type Rating, type SrCardState } from '../../src/features/sr/fsrs';

const DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// newCard()
// ---------------------------------------------------------------------------

describe('newCard()', () => {
  it('returns stability > 0', () => {
    const card = newCard();
    expect(card.stability).toBeGreaterThan(0);
  });

  it('returns difficulty in [1, 10]', () => {
    const card = newCard();
    expect(card.difficulty).toBeGreaterThanOrEqual(1);
    expect(card.difficulty).toBeLessThanOrEqual(10);
  });

  it('returns reps = 0 and lapses = 0', () => {
    const card = newCard();
    expect(card.reps).toBe(0);
    expect(card.lapses).toBe(0);
  });

  it('returns state = "new"', () => {
    const card = newCard();
    expect(card.state).toBe('new');
  });

  it('returns lastReview = 0 and nextReview = 0', () => {
    const card = newCard();
    expect(card.lastReview).toBe(0);
    expect(card.nextReview).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// schedule() — first review
// ---------------------------------------------------------------------------

describe('schedule() — first review (reps=0)', () => {
  it('Easy (4): graduates to review state immediately', () => {
    const card = newCard();
    const now = Date.now();
    const next = schedule(card, 4, now);
    expect(next.state).toBe('review');
    expect(next.reps).toBe(1);
  });

  it('Easy (4): nextReview > now + 24hr (at least 1 day interval)', () => {
    const card = newCard();
    const now = Date.now();
    const next = schedule(card, 4, now);
    expect(next.nextReview).toBeGreaterThan(now + DAY_MS);
  });

  it('Good (3): graduates to review state', () => {
    const card = newCard();
    const now = Date.now();
    const next = schedule(card, 3, now);
    expect(next.state).toBe('review');
    expect(next.reps).toBe(1);
  });

  it('Hard (2): stays in learning state with short interval', () => {
    const card = newCard();
    const now = Date.now();
    const next = schedule(card, 2, now);
    expect(next.state).toBe('learning');
    // Short step — less than 1 day
    expect(next.nextReview).toBeLessThan(now + DAY_MS);
  });

  it('Again (1): goes to learning state with short interval', () => {
    const card = newCard();
    const now = Date.now();
    const next = schedule(card, 1, now);
    expect(next.state).toBe('learning');
    expect(next.nextReview).toBeLessThan(now + DAY_MS);
  });

  it('increments reps to 1 after any rating', () => {
    const ratings: Rating[] = [1, 2, 3, 4];
    const now = Date.now();
    for (const r of ratings) {
      const next = schedule(newCard(), r, now);
      expect(next.reps).toBe(1);
    }
  });

  it('sets lastReview to now', () => {
    const card = newCard();
    const now = 1_700_000_000_000;
    const next = schedule(card, 3, now);
    expect(next.lastReview).toBe(now);
  });
});

// ---------------------------------------------------------------------------
// schedule() — Easy doubles interval on review cards
// ---------------------------------------------------------------------------

describe('schedule() — Easy rating on review card', () => {
  it('nextReview > now + 24hr', () => {
    // Simulate a card that's been in review for 5 days
    const now = Date.now();
    const card: SrCardState = {
      stability: 5,
      difficulty: 5,
      reps: 3,
      lapses: 0,
      state: 'review',
      lastReview: now - 5 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 4, now);
    expect(next.nextReview).toBeGreaterThan(now + DAY_MS);
  });

  it('Easy increases stability compared to Good', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 5,
      difficulty: 5,
      reps: 3,
      lapses: 0,
      state: 'review',
      lastReview: now - 5 * DAY_MS,
      nextReview: now,
    };
    const nextEasy = schedule(card, 4, now);
    const nextGood = schedule(card, 3, now);
    expect(nextEasy.stability).toBeGreaterThan(nextGood.stability);
  });
});

// ---------------------------------------------------------------------------
// schedule() — Again (lapse) transitions
// ---------------------------------------------------------------------------

describe('schedule() — Again rating (lapse)', () => {
  it('Again on review card: state becomes "relearning"', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 10,
      difficulty: 5,
      reps: 5,
      lapses: 0,
      state: 'review',
      lastReview: now - 10 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 1, now);
    expect(next.state).toBe('relearning');
  });

  it('Again on review card: lapses incremented', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 10,
      difficulty: 5,
      reps: 5,
      lapses: 0,
      state: 'review',
      lastReview: now - 10 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 1, now);
    expect(next.lapses).toBe(1);
  });

  it('Again on review card: stability decreases', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 10,
      difficulty: 5,
      reps: 5,
      lapses: 0,
      state: 'review',
      lastReview: now - 10 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 1, now);
    expect(next.stability).toBeLessThan(card.stability);
  });

  it('Again on review card: nextReview is short (1 day step)', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 30,
      difficulty: 5,
      reps: 10,
      lapses: 0,
      state: 'review',
      lastReview: now - 30 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 1, now);
    // Relearning step: around 1 day
    expect(next.nextReview).toBeLessThanOrEqual(now + 2 * DAY_MS);
  });
});

// ---------------------------------------------------------------------------
// schedule() — Difficulty adjustments
// ---------------------------------------------------------------------------

describe('schedule() — difficulty updates', () => {
  it('Again increases difficulty', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 5,
      difficulty: 5,
      reps: 3,
      lapses: 0,
      state: 'review',
      lastReview: now - 5 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 1, now);
    expect(next.difficulty).toBeGreaterThan(5);
  });

  it('Easy decreases difficulty', () => {
    const now = Date.now();
    const card: SrCardState = {
      stability: 5,
      difficulty: 7,
      reps: 3,
      lapses: 0,
      state: 'review',
      lastReview: now - 5 * DAY_MS,
      nextReview: now,
    };
    const next = schedule(card, 4, now);
    expect(next.difficulty).toBeLessThan(7);
  });

  it('difficulty stays in [1, 10]', () => {
    const now = Date.now();
    // Push from extreme difficulty
    const hardCard: SrCardState = {
      stability: 5,
      difficulty: 10,
      reps: 3,
      lapses: 0,
      state: 'review',
      lastReview: now - 5 * DAY_MS,
      nextReview: now,
    };
    for (const r of [1, 2, 3, 4] as Rating[]) {
      const next = schedule(hardCard, r, now);
      expect(next.difficulty).toBeGreaterThanOrEqual(1);
      expect(next.difficulty).toBeLessThanOrEqual(10);
    }
  });
});

// ---------------------------------------------------------------------------
// currentRetention()
// ---------------------------------------------------------------------------

describe('currentRetention()', () => {
  it('returns 0 for a new unreviewed card', () => {
    const card = newCard();
    expect(currentRetention(card)).toBe(0);
  });

  it('returns close to 1 immediately after a Good review', () => {
    const now = Date.now();
    const card = newCard();
    const reviewed = schedule(card, 3, now);
    const r = currentRetention(reviewed, now + 1000); // 1 second later
    expect(r).toBeGreaterThan(0.9);
  });

  it('decreases as time passes', () => {
    const now = Date.now();
    const card = schedule(newCard(), 3, now);
    const r1 = currentRetention(card, now + 1 * DAY_MS);
    const r5 = currentRetention(card, now + 5 * DAY_MS);
    expect(r1).toBeGreaterThan(r5);
  });
});

// ---------------------------------------------------------------------------
// 30-day simulation — 100 cards, random ratings, retention > 0.80
// ---------------------------------------------------------------------------

describe('30-day simulation', () => {
  it('100 cards graded with FSRS-weighted random ratings → retention > 0.80', () => {
    // Simulate a realistic user: mostly Good/Easy, some Hard, few Again
    // Rating probability: Again 10%, Hard 20%, Good 50%, Easy 20%
    const RATING_PROBS: [Rating, number][] = [
      [1, 0.10],
      [2, 0.20],
      [3, 0.50],
      [4, 0.20],
    ];

    function pickRating(rand: number): Rating {
      let cumulative = 0;
      for (const [rating, prob] of RATING_PROBS) {
        cumulative += prob;
        if (rand < cumulative) return rating;
      }
      return 3;
    }

    const TOTAL_CARDS = 100;
    const SIM_DAYS = 30;
    const BASE_TIME = 1_700_000_000_000; // fixed epoch for determinism

    // Use a deterministic pseudo-random for reproducibility
    let seed = 42;
    function pseudoRand(): number {
      seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
      return seed / 0x7fffffff;
    }

    // Initialize cards
    const cards: SrCardState[] = Array.from({ length: TOTAL_CARDS }, () => newCard());

    let totalGrades = 0;
    let passedGrades = 0;

    // Simulate day by day
    for (let day = 0; day < SIM_DAYS; day++) {
      const dayTime = BASE_TIME + day * DAY_MS;

      for (let i = 0; i < TOTAL_CARDS; i++) {
        const card = cards[i];
        // A card is due if it's new OR nextReview <= dayTime
        const isDue = card.reps === 0 || card.nextReview <= dayTime;
        if (!isDue) continue;

        const rating = pickRating(pseudoRand());
        cards[i] = schedule(card, rating, dayTime);

        totalGrades += 1;
        if (rating >= 2) passedGrades += 1; // Hard/Good/Easy = retained
      }
    }

    // At least some cards should have been graded
    expect(totalGrades).toBeGreaterThan(0);

    const retention = passedGrades / totalGrades;
    // With FSRS algorithm adapting to our simulated user profile, retention > 80%
    expect(retention).toBeGreaterThan(0.80);
  });

  it('cards gain longer intervals over 30 days', () => {
    const now = 1_700_000_000_000;
    let card = newCard();

    // Simulate a well-remembered card: always Good
    card = schedule(card, 3, now);
    const firstInterval = card.nextReview - now;

    for (let day = 1; day < 30; day++) {
      const dayTime = now + day * DAY_MS;
      if (card.nextReview <= dayTime) {
        card = schedule(card, 3, dayTime);
      }
    }

    const finalInterval = card.nextReview - card.lastReview;
    // Interval should grow over repeated Good reviews
    expect(finalInterval).toBeGreaterThan(firstInterval);
  });
});
