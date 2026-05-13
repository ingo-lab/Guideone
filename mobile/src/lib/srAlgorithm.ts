/**
 * srAlgorithm.ts — FSRS-4.5 adapter for StudyCards
 *
 * Free Spaced Repetition Scheduler v4.5
 * Reference: https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm
 *
 * Memory model: stability (S) · difficulty (D) · retrievability (R).
 * Phase 0: default w17 weights (published values).
 *
 * Key difference from features/sr/fsrs.ts: this module uses ISO date strings
 * (not unix ms) so StudyCard persistence is human-readable in secureStorage.
 *
 * F250: no action verbs — all exports are noun-form calculation / schedule.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Self-rating after a review session: 1=Again / 2=Hard / 3=Good / 4=Easy */
export type ReviewRating = 1 | 2 | 3 | 4;

export interface SrState {
  /** Memory stability in days (S). Interval at which retention ≈ 90%. */
  stability: number;
  /** Memory difficulty 1–10 (D). Higher = harder to retain. */
  difficulty: number;
  /** ISO date of the most recent review (empty string if never reviewed). */
  lastReviewedAt: string;
  /** ISO date of the next scheduled review. */
  nextReviewAt: string;
  /** Total number of reviews completed. */
  reviewCount: number;
  /** Number of Again (rating=1) ratings received. */
  lapseCount: number;
}

// ---------------------------------------------------------------------------
// FSRS-4.5 default weights w0..w16 (17 weights, 0-indexed)
// ---------------------------------------------------------------------------

const W: readonly number[] = [
  0.4072,  // w0  — initial stability for Again
  1.1829,  // w1  — initial stability for Hard
  3.1262,  // w2  — initial stability for Good
  15.4722, // w3  — initial stability for Easy
  7.2102,  // w4  — initial difficulty base
  0.5316,  // w5  — difficulty decay factor
  1.0651,  // w6  — difficulty delta scale
  0.0234,  // w7  — (reserved)
  1.616,   // w8  — stability recall factor
  0.1544,  // w9  — stability decay exponent
  1.0824,  // w10 — retrievability weight
  1.9813,  // w11 — stability after lapse base
  0.0953,  // w12 — lapse difficulty exponent
  0.2975,  // w13 — lapse stability exponent
  2.2042,  // w14 — lapse retrievability weight
  0.2407,  // w15 — hard bonus factor
  2.9466,  // w16 — easy bonus + mean-reversion weight
];

// ---------------------------------------------------------------------------
// Internal math helpers
// ---------------------------------------------------------------------------

/** Retrieval probability: R(t, S) = (1 + FACTOR * t/S)^(-1) */
const FACTOR = 19 / 81; // derived from R=0.9 target

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1 + FACTOR * (elapsedDays / stability), -1);
}

/** Initial stability based on first rating (w0..w3). */
function initialStability(rating: ReviewRating): number {
  return Math.max(0.01, W[rating - 1]);
}

/** Initial difficulty D0 based on first rating. */
function initialDifficulty(rating: ReviewRating): number {
  const d = W[4] - Math.exp(W[5] * (rating - 1)) + 1;
  return clamp(d, 1, 10);
}

/** Difficulty after a subsequent review. */
function nextDifficulty(d: number, rating: ReviewRating): number {
  const delta = W[6] * (rating - 3);
  const d1 = d - delta;
  // Mean reversion toward Good baseline
  const d0Good = W[4] - Math.exp(W[5] * 2) + 1;
  const reverted = d1 + W[16] * (d0Good - d1) * 0.1;
  return clamp(reverted, 1, 10);
}

/** Stability after successful recall. */
function stabilityAfterRecall(
  d: number,
  s: number,
  r: number,
  rating: ReviewRating,
): number {
  const hardBonus = rating === 2 ? W[15] : 1.0;
  const easyBonus = rating === 4 ? W[16] : 1.0;
  const sNew =
    s *
    (Math.exp(W[8]) *
      (11 - d) *
      Math.pow(s, -W[9]) *
      (Math.exp(W[10] * (1 - r)) - 1) *
      hardBonus *
      easyBonus +
      1);
  return Math.max(0.01, sNew);
}

/** Stability after a lapse (rating=1). */
function stabilityAfterLapse(d: number, s: number, r: number): number {
  const sNew =
    W[11] *
    Math.pow(d, -W[12]) *
    (Math.pow(s + 1, W[13]) - 1) *
    Math.exp(W[14] * (1 - r));
  return Math.max(0.01, sNew);
}

/** Elapsed days between two ISO date strings (fractional). */
function elapsedDaysBetween(fromIso: string, toIso: string): number {
  if (!fromIso) return 0;
  const ms = new Date(toIso).getTime() - new Date(fromIso).getTime();
  return ms / (24 * 60 * 60 * 1000);
}

/** Compute the next review ISO string given an interval in days from nowMs.
 *  Sub-day intervals (< 1 day) are kept as-is in ms; whole-day intervals are rounded. */
function addDaysToMs(nowMs: number, intervalDays: number): string {
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;
  const ms =
    intervalDays < 1
      ? nowMs + Math.max(1, Math.round(intervalDays * ONE_DAY_MS))
      : nowMs + Math.round(intervalDays) * ONE_DAY_MS;
  return new Date(ms).toISOString();
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Return the initial SrState for a card that has never been reviewed.
 * nextReviewAt is set to now so the card appears immediately in getDueCards().
 */
export function initialSrState(now?: Date): SrState {
  const d = now ?? new Date();
  const isoNow = d.toISOString();
  return {
    stability: W[2],
    difficulty: clamp(W[4] - Math.exp(W[5] * 2) + 1, 1, 10),
    lastReviewedAt: '',
    nextReviewAt: isoNow,
    reviewCount: 0,
    lapseCount: 0,
  };
}

/**
 * Apply a review rating to the current SrState and return the updated state.
 * Pure function — does not mutate the input.
 *
 * @param current    - Current SR state of the card.
 * @param rating     - User self-assessment: 1=Again, 2=Hard, 3=Good, 4=Easy.
 * @param reviewedAt - When the review occurred (defaults to now).
 */
export function applyReview(
  current: SrState,
  rating: ReviewRating,
  reviewedAt?: Date,
): SrState {
  const now = reviewedAt ?? new Date();
  const nowMs = now.getTime();
  const reviewIso = now.toISOString();

  const isFirst = current.reviewCount === 0;

  let newS: number;
  let newD: number;
  let intervalDays: number;
  let newLapseCount = current.lapseCount;

  if (isFirst) {
    newS = initialStability(rating);
    newD = initialDifficulty(rating);

    if (rating === 1) {
      // Again on first look: very short interval (10 minutes as fractional days)
      intervalDays = 10 / (60 * 24);
    } else if (rating === 2) {
      intervalDays = 20 / (60 * 24);
    } else {
      intervalDays = Math.max(1, Math.round(newS));
    }
  } else {
    const elapsedDays = elapsedDaysBetween(current.lastReviewedAt, reviewIso);
    const r = retrievability(elapsedDays, current.stability);

    newD = nextDifficulty(current.difficulty, rating);

    if (rating === 1) {
      newS = stabilityAfterLapse(current.difficulty, current.stability, r);
      intervalDays = 1;
      newLapseCount = current.lapseCount + 1;
    } else {
      newS = stabilityAfterRecall(current.difficulty, current.stability, r, rating);
      intervalDays = Math.max(1, Math.round(newS));
    }
  }

  return {
    stability: newS,
    difficulty: clamp(newD, 1, 10),
    lastReviewedAt: reviewIso,
    nextReviewAt: addDaysToMs(nowMs, intervalDays),
    reviewCount: current.reviewCount + 1,
    lapseCount: newLapseCount,
  };
}

/**
 * Returns true if the card is due for review on or before the given date.
 * Cards with an empty nextReviewAt are always considered due.
 *
 * @param state - Current SR state of the card.
 * @param now   - Reference date (defaults to now).
 */
export function isDueToday(state: SrState, now?: Date): boolean {
  if (!state.nextReviewAt) return true;
  const ref = now ?? new Date();
  // End-of-day boundary: a card due at any time today counts as due.
  const endOfDay = new Date(ref);
  endOfDay.setHours(23, 59, 59, 999);
  return new Date(state.nextReviewAt).getTime() <= endOfDay.getTime();
}

/**
 * Sort a list of items (each optionally having an srState) by nextReviewAt.
 * Items due today appear first (most overdue first), then future items.
 * Items without srState are treated as immediately due.
 *
 * @param cards - Array of objects with an optional srState field.
 */
export function sortByDue<T extends { srState?: SrState }>(cards: T[]): T[] {
  const ref = new Date();
  const endOfDay = new Date(ref);
  endOfDay.setHours(23, 59, 59, 999);
  const endOfDayMs = endOfDay.getTime();

  return [...cards].sort((a, b) => {
    const aMs = a.srState?.nextReviewAt
      ? new Date(a.srState.nextReviewAt).getTime()
      : 0;
    const bMs = b.srState?.nextReviewAt
      ? new Date(b.srState.nextReviewAt).getTime()
      : 0;
    const aDue = aMs <= endOfDayMs;
    const bDue = bMs <= endOfDayMs;

    if (aDue && !bDue) return -1;
    if (!aDue && bDue) return 1;
    // Within same group: ascending nextReviewAt (most overdue first)
    return aMs - bMs;
  });
}
