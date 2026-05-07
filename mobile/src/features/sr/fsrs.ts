/**
 * EDU01 — FSRS-4.5 Spaced Repetition Scheduler
 *
 * Minimal in-house implementation of the Free Spaced Repetition Scheduler
 * (FSRS-4.5). Formulas from the open-spaced-repetition spec:
 *   https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-Algorithm
 *
 * Weights (w0–w18) are the public FSRS-4.5 defaults.
 *
 * Key concepts:
 *   S — stability (days until 90% retention)
 *   D — difficulty (1 = easy, 10 = hard)
 *   R — retrievability (probability of recall)
 *   t — elapsed days since last review
 *
 * Rating: 1=Again, 2=Hard, 3=Good, 4=Easy
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Rating = 1 | 2 | 3 | 4; // Again | Hard | Good | Easy

export type CardReviewState = 'new' | 'learning' | 'review' | 'relearning';

export interface SrCardState {
  /** Stability in days (S). Interval that achieves ~90% retention. */
  stability: number;
  /** Difficulty 1–10 (D). Higher = harder to remember. */
  difficulty: number;
  /** Total repetitions count. */
  reps: number;
  /** Failed repetition count (Again ratings). */
  lapses: number;
  /** Current review state of the card. */
  state: CardReviewState;
  /** Unix ms of last review. 0 if never reviewed. */
  lastReview: number;
  /** Unix ms of next scheduled review. 0 for new cards (due immediately). */
  nextReview: number;
}

// ---------------------------------------------------------------------------
// FSRS-4.5 default weights (w0..w18)
// ---------------------------------------------------------------------------

const W = [
  0.4072,  // w0  — initial stability for Again
  1.1829,  // w1  — initial stability for Hard
  3.1262,  // w2  — initial stability for Good
  15.4722, // w3  — initial stability for Easy
  7.2102,  // w4  — initial difficulty for Again
  0.5316,  // w5  — difficulty modifier
  1.0651,  // w6  — difficulty modifier
  0.0234,  // w7  — stability modifier
  1.616,   // w8  — stability modifier
  0.1544,  // w9  — stability modifier
  1.0824,  // w10 — stability modifier
  1.9813,  // w11 — stability after forgetting
  0.0953,  // w12 — stability after forgetting
  0.2975,  // w13 — stability after forgetting
  2.2042,  // w14 — difficulty weight
  0.2407,  // w15 — difficulty weight
  2.9466,  // w16 — stability weight
  0.5034,  // w17 — stability modifier
  0.6567,  // w18 — stability modifier
] as const;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Target retention rate (FSRS default = 0.9). */
const FACTOR = 19 / 81; // derived from R=0.9: R/(1-R) for retrievability formula

/** Minimum stability (0.01 days) to prevent division-by-zero. */
const MIN_S = 0.01;

/** Minimum difficulty. */
const MIN_D = 1;

/** Maximum difficulty. */
const MAX_D = 10;

/** Short learning step in ms (10 minutes) for Again/Hard on new cards. */
const LEARNING_STEP_MS = 10 * 60 * 1000;

/** Short relearning step in ms (1 day) after a lapse. */
const RELEARNING_STEP_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Math helpers
// ---------------------------------------------------------------------------

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Forgetting curve: R(t, S) = (1 + FACTOR * t/S)^(-1) */
function retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  return Math.pow(1 + FACTOR * (elapsedDays / stability), -1);
}

// ---------------------------------------------------------------------------
// Initial values for new cards
// ---------------------------------------------------------------------------

/** Initial stability based on first rating (w0..w3). */
function initialStability(rating: Rating): number {
  // rating 1=Again → w0, 2=Hard → w1, 3=Good → w2, 4=Easy → w3
  return Math.max(MIN_S, W[rating - 1]);
}

/** Initial difficulty based on first rating. */
function initialDifficulty(rating: Rating): number {
  // D0 = w4 - exp(w5 * (rating - 1)) + 1
  const d = W[4] - Math.exp(W[5] * (rating - 1)) + 1;
  return clamp(d, MIN_D, MAX_D);
}

// ---------------------------------------------------------------------------
// Difficulty update (subsequent reviews)
// ---------------------------------------------------------------------------

function nextDifficulty(d: number, rating: Rating): number {
  // linear difficulty update from FSRS-4.5
  const delta = W[6] * (rating - 3);
  const d1 = d - delta;
  // Mean reversion toward initial difficulty for Good (rating=3)
  const d0Good = W[4] - Math.exp(W[5] * 2) + 1; // initialDifficulty(3)
  const reverted = d1 + W[16] * (d0Good - d1) * 0.1;
  return clamp(reverted, MIN_D, MAX_D);
}

// ---------------------------------------------------------------------------
// Stability updates (subsequent reviews — success path)
// ---------------------------------------------------------------------------

function stabilityAfterRecall(
  d: number,
  s: number,
  r: number,
  rating: Rating,
): number {
  // S'_r = S * (exp(W[8]) * (11 - D) * S^(-W[9]) * (exp(W[10] * (1-R)) - 1) * hardBonus * easyBonus + 1)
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

  return Math.max(MIN_S, sNew);
}

// ---------------------------------------------------------------------------
// Stability after forgetting (lapse path)
// ---------------------------------------------------------------------------

function stabilityAfterForgetting(d: number, s: number, r: number): number {
  // S'_f = W[11] * D^(-W[12]) * ((S+1)^W[13] - 1) * exp(W[14]*(1-R))
  const sNew =
    W[11] *
    Math.pow(d, -W[12]) *
    (Math.pow(s + 1, W[13]) - 1) *
    Math.exp(W[14] * (1 - r));
  return Math.max(MIN_S, sNew);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Create a fresh card state ready for its first review.
 * nextReview = 0 so it appears immediately in dueToday().
 */
export function newCard(): SrCardState {
  return {
    stability: W[2], // default to Good initial stability (~3 days)
    difficulty: W[4] - Math.exp(W[5] * 2) + 1, // initialDifficulty(3) = Good
    reps: 0,
    lapses: 0,
    state: 'new',
    lastReview: 0,
    nextReview: 0,
  };
}

/**
 * Schedule the next review for a card given the user's rating.
 *
 * @param state  Current card state.
 * @param rating User's self-rating: 1=Again, 2=Hard, 3=Good, 4=Easy.
 * @param now    Current time in unix ms (defaults to Date.now()).
 * @returns      Updated card state with new stability, difficulty, and nextReview.
 */
export function schedule(
  state: SrCardState,
  rating: Rating,
  now: number = Date.now(),
): SrCardState {
  const isFirst = state.reps === 0;

  // Elapsed time (clamp to 0 to handle brand-new cards with lastReview=0)
  const elapsedMs = state.lastReview > 0 ? now - state.lastReview : 0;
  const elapsedDays = elapsedMs / (24 * 60 * 60 * 1000);

  let newS: number;
  let newD: number;
  let newState: CardReviewState;
  let nextReviewMs: number;
  let newLapses = state.lapses;

  if (isFirst) {
    // --- First ever review: use initial formulas ---
    newS = initialStability(rating);
    newD = initialDifficulty(rating);

    if (rating === 1) {
      // Again on first review → short learning step
      newState = 'learning';
      nextReviewMs = now + LEARNING_STEP_MS;
    } else if (rating === 2) {
      // Hard on first review → learning with slightly longer step
      newState = 'learning';
      nextReviewMs = now + LEARNING_STEP_MS * 2;
    } else {
      // Good or Easy → graduate to review immediately
      newState = 'review';
      const intervalDays = Math.max(1, Math.round(newS));
      nextReviewMs = now + intervalDays * 24 * 60 * 60 * 1000;
    }
  } else if (state.state === 'learning' || state.state === 'relearning') {
    // --- Learning / Relearning step ---
    newD = nextDifficulty(state.difficulty, rating);

    if (rating === 1) {
      // Again → stay in learning/relearning
      newS = stabilityAfterForgetting(state.difficulty, state.stability, 0.5);
      newState = state.state;
      nextReviewMs = now + LEARNING_STEP_MS;
      if (state.state === 'relearning') newLapses += 1;
    } else {
      // Hard / Good / Easy → graduate to review
      const r = retrievability(elapsedDays, state.stability);
      newS = stabilityAfterRecall(state.difficulty, state.stability, r, rating);
      newState = 'review';
      const intervalDays = Math.max(1, Math.round(newS));
      nextReviewMs = now + intervalDays * 24 * 60 * 60 * 1000;
    }
  } else {
    // --- Review state ---
    const r = retrievability(elapsedDays, state.stability);
    newD = nextDifficulty(state.difficulty, rating);

    if (rating === 1) {
      // Again → lapse
      newS = stabilityAfterForgetting(state.difficulty, state.stability, r);
      newState = 'relearning';
      newLapses += 1;
      nextReviewMs = now + RELEARNING_STEP_MS;
    } else {
      // Hard / Good / Easy → recall success
      newS = stabilityAfterRecall(state.difficulty, state.stability, r, rating);
      newState = 'review';
      const intervalDays = Math.max(1, Math.round(newS));
      nextReviewMs = now + intervalDays * 24 * 60 * 60 * 1000;
    }
  }

  return {
    stability: newS,
    difficulty: clamp(newD, MIN_D, MAX_D),
    reps: state.reps + 1,
    lapses: newLapses,
    state: newState,
    lastReview: now,
    nextReview: nextReviewMs,
  };
}

/**
 * Compute the expected retention rate for a card right now.
 * Returns 0–1 (0 = forgotten, 1 = perfectly retained).
 */
export function currentRetention(state: SrCardState, now: number = Date.now()): number {
  if (state.reps === 0 || state.lastReview === 0) return 0;
  const elapsedDays = (now - state.lastReview) / (24 * 60 * 60 * 1000);
  return retrievability(elapsedDays, state.stability);
}
