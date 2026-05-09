/**
 * EDU01 — Spaced Repetition Cards Store
 * EN01  — SR Streak + Freeze tokens
 *
 * Manages FSRS flashcards for the GuideOne learning feature.
 * Persistence: AsyncStorage via zustand/middleware persist (device-local).
 *
 * Daily limit per segment:
 *   student / intern → 50 cards/day
 *   r1/r2/r3/r4 / fellow / attending / researcher → 20 cards/day
 *
 * gradeCard() calls fsrs.schedule() and persists the updated FSRS state.
 * Retention is computed over the last 7 days of completed reviews.
 *
 * Streak mechanics (EN01):
 *   - streak.current += 1 when user reviews 1+ cards on a calendar day
 *   - freeze tokens (0-2) can absorb missed days (consumed automatically on app open)
 *   - weekly Sunday grant: +1 freeze token (capped at 2)
 *   - SaMD-safe: 학습 활동만 추적 — 임상 metric 일절 없음
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { type SrCardType, type SrCardStateType } from '@/data/db/schema';
import { newCard, schedule, type Rating, type SrCardState } from '@/features/sr/fsrs';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SrCard {
  id: string;
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
  // FSRS state fields (mirrored from SrCardState)
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  state: SrCardStateType;
  lastReview: number;
  nextReview: number;
  createdAt: number;
}

export interface SrCardStats {
  totalCards: number;
  dueToday: number;
  /** Proportion of non-lapse grades (Hard/Good/Easy) in last 7 days. 0–1. */
  last7DayRetention: number;
}

// ---------------------------------------------------------------------------
// EN01 — Streak types
// ---------------------------------------------------------------------------

export interface StreakState {
  current: number;
  longest: number;
  /** 0-2 freeze tokens. Each absorbs one missed day. */
  freezeTokens: number;
  /** YYYY-MM-DD — last date on which at least 1 card was reviewed. */
  lastReviewedDate: string;
  /** YYYY-MM-DD — last Sunday on which weekly grant was applied. */
  lastTokenGrantDate: string;
}

export interface RecordReviewResult {
  streakChanged: boolean;
  freezeUsed?: boolean;
}

export interface UseFreezeResult {
  success: boolean;
}

export interface CheckIntegrityResult {
  freezesAutoApplied: number;
  streakReset: boolean;
}

export interface WeeklyGrantResult {
  granted: boolean;
}

export interface StreakInfo {
  current: number;
  longest: number;
  freezeTokens: number;
  lastReviewedDate: string;
  lastTokenGrantDate: string;
}

interface AddCardPayload {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
}

/** Grade log entry used for retention calculation. */
interface GradeLogEntry {
  timestamp: number; // unix ms
  passed: boolean;   // true = Hard/Good/Easy (retained); false = Again (lapse)
}

interface SrCardsState {
  cards: Record<string, SrCard>;
  /** Append-only grade log, pruned to last 30 days on persist. */
  gradeLog: GradeLogEntry[];

  // EN01 — streak state
  streak: StreakState;

  // ---- Mutations ----
  /** Add a new card. Returns the generated id. Idempotent: same (refId + front) = no-op, returns existing id. */
  addCard: (payload: AddCardPayload) => string;
  /** Remove a card by id. */
  removeCard: (id: string) => void;
  /** Grade a card (calls FSRS schedule, persists new state). */
  gradeCard: (id: string, rating: Rating) => void;
  /** Bulk seed: add multiple cards at once. Skips duplicates. */
  seedCards: (cards: Omit<SrCard, 'id' | 'stability' | 'difficulty' | 'reps' | 'lapses' | 'state' | 'lastReview' | 'nextReview'>[]) => void;
  /** Clear all cards (for testing / reset). */
  clearAll: () => void;

  // EN01 — Streak actions
  /**
   * Call after gradeCard() to record learning activity for today.
   * Increments streak.current if today has not been recorded yet.
   */
  recordReviewToday: () => RecordReviewResult;
  /**
   * Retroactively apply a freeze token to a specific date (YYYY-MM-DD).
   * Only allows dates within the last 3 days. Consumes one token.
   */
  useFreezeToken: (forDate: string) => UseFreezeResult;
  /**
   * Called on app open: checks for missed days and auto-applies freeze tokens.
   * If all missed days can be covered by tokens, streak is preserved.
   * Otherwise streak resets to 0 (longest preserved).
   */
  checkStreakIntegrity: () => CheckIntegrityResult;
  /**
   * Called on app open: if today is Sunday and grant has not been applied
   * this week, add 1 freeze token (capped at 2).
   */
  weeklyTokenGrant: () => WeeklyGrantResult;
  /** Snapshot of streak state for UI. */
  streakInfo: () => StreakInfo;

  // ---- Selectors ----
  /** Cards due for review now (nextReview <= now OR state='new'). */
  dueToday: () => SrCard[];
  /** Aggregate stats for the UI header badge. */
  stats: () => SrCardStats;
  /**
   * Max cards to show per day based on user segment.
   * Reads segment from the auth store (imported lazily to avoid circular dep).
   */
  dailyLimit: () => number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeId(): string {
  return `sr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Map SrCardState (fsrs) fields onto SrCard record. */
function applyFsrsState(card: SrCard, fsrs: SrCardState): SrCard {
  return {
    ...card,
    stability: fsrs.stability,
    difficulty: fsrs.difficulty,
    reps: fsrs.reps,
    lapses: fsrs.lapses,
    state: fsrs.state,
    lastReview: fsrs.lastReview,
    nextReview: fsrs.nextReview,
  };
}

/** Extract SrCardState from SrCard (for FSRS schedule call). */
function toFsrsState(card: SrCard): SrCardState {
  return {
    stability: card.stability,
    difficulty: card.difficulty,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    lastReview: card.lastReview,
    nextReview: card.nextReview,
  };
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/** Segment strings that map to high-limit (50/day). */
const HIGH_LIMIT_SEGMENTS = new Set(['student', 'intern']);

// ---------------------------------------------------------------------------
// EN01 — Streak helpers
// ---------------------------------------------------------------------------

/** Format a Date as YYYY-MM-DD in local timezone. */
function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Today's date string (local). */
function todayDateStr(): string {
  return toDateStr(new Date());
}

/**
 * Compute calendar day difference: how many days ago was dateStr relative to today?
 * Returns 0 if dateStr is today, 1 if yesterday, etc.
 * Returns negative if dateStr is in the future.
 */
function daysBetween(fromStr: string, toStr: string): number {
  const from = new Date(fromStr + 'T00:00:00');
  const to = new Date(toStr + 'T00:00:00');
  return Math.round((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000));
}

/** Returns true if a given date string is a Sunday (local time). */
function isSunday(dateStr: string): boolean {
  return new Date(dateStr + 'T00:00:00').getDay() === 0;
}

/** Most-recent Sunday on or before today, as YYYY-MM-DD. */
function lastSundayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay()); // go back to Sunday
  return toDateStr(d);
}

const INITIAL_STREAK: StreakState = {
  current: 0,
  longest: 0,
  freezeTokens: 0,
  lastReviewedDate: '',
  lastTokenGrantDate: '',
};

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useSrCardsStore = create<SrCardsState>()(
  persist(
    (set, get) => ({
      cards: {},
      gradeLog: [],
      streak: { ...INITIAL_STREAK },

      // ---- Mutations ----

      addCard: ({ cardType, refId, front, back }) => {
        // Idempotency check: same refId + front already exists
        const existing = Object.values(get().cards).find(
          (c) => c.refId === refId && c.front === front,
        );
        if (existing) return existing.id;

        const id = makeId();
        const fsrs = newCard();
        const now = Date.now();

        const card: SrCard = {
          id,
          cardType,
          refId,
          front,
          back,
          stability: fsrs.stability,
          difficulty: fsrs.difficulty,
          reps: fsrs.reps,
          lapses: fsrs.lapses,
          state: fsrs.state,
          lastReview: fsrs.lastReview,
          nextReview: fsrs.nextReview,
          createdAt: now,
        };

        set((s) => ({ cards: { ...s.cards, [id]: card } }));
        return id;
      },

      removeCard: (id) => {
        set((s) => {
          const next = { ...s.cards };
          delete next[id];
          return { cards: next };
        });
      },

      gradeCard: (id, rating) => {
        const card = get().cards[id];
        if (!card) return;

        const now = Date.now();
        const fsrsState = toFsrsState(card);
        const newFsrs = schedule(fsrsState, rating, now);
        const updatedCard = applyFsrsState(card, newFsrs);

        const logEntry: GradeLogEntry = {
          timestamp: now,
          passed: rating >= 2, // Again (1) = lapse; Hard/Good/Easy = retained
        };

        // Prune grade log older than 30 days
        const cutoff = now - THIRTY_DAYS_MS;
        const prunedLog = [...get().gradeLog.filter((e) => e.timestamp >= cutoff), logEntry];

        set((s) => ({
          cards: { ...s.cards, [id]: updatedCard },
          gradeLog: prunedLog,
        }));
      },

      seedCards: (incoming) => {
        const state = get();
        const toAdd: Record<string, SrCard> = {};
        const now = Date.now();

        for (const item of incoming) {
          // Idempotency: skip if same refId + front already exists
          const exists = Object.values(state.cards).some(
            (c) => c.refId === item.refId && c.front === item.front,
          );
          if (exists) continue;

          const id = makeId();
          const fsrs = newCard();
          toAdd[id] = {
            id,
            cardType: item.cardType,
            refId: item.refId,
            front: item.front,
            back: item.back,
            stability: fsrs.stability,
            difficulty: fsrs.difficulty,
            reps: fsrs.reps,
            lapses: fsrs.lapses,
            state: fsrs.state,
            lastReview: fsrs.lastReview,
            nextReview: fsrs.nextReview,
            createdAt: item.createdAt ?? now,
          };
        }

        if (Object.keys(toAdd).length === 0) return;
        set((s) => ({ cards: { ...s.cards, ...toAdd } }));
      },

      clearAll: () => set({ cards: {}, gradeLog: [], streak: { ...INITIAL_STREAK } }),

      // ---- EN01 Streak actions ----

      recordReviewToday: (): RecordReviewResult => {
        const today = todayDateStr();
        const { streak } = get();

        // Already recorded today — no change
        if (streak.lastReviewedDate === today) {
          return { streakChanged: false };
        }

        const newCurrent = streak.current + 1;
        const newLongest = Math.max(streak.longest, newCurrent);

        set((s) => ({
          streak: {
            ...s.streak,
            current: newCurrent,
            longest: newLongest,
            lastReviewedDate: today,
          },
        }));

        return { streakChanged: true };
      },

      useFreezeToken: (forDate: string): UseFreezeResult => {
        const { streak } = get();
        if (streak.freezeTokens <= 0) return { success: false };

        // Only allow within last 3 days
        const today = todayDateStr();
        const gap = daysBetween(forDate, today);
        if (gap < 1 || gap > 3) return { success: false };

        set((s) => ({
          streak: {
            ...s.streak,
            freezeTokens: s.streak.freezeTokens - 1,
            // Advance lastReviewedDate to forDate only if it would extend coverage
            lastReviewedDate:
              s.streak.lastReviewedDate < forDate ? forDate : s.streak.lastReviewedDate,
          },
        }));

        return { success: true };
      },

      checkStreakIntegrity: (): CheckIntegrityResult => {
        const { streak } = get();
        const today = todayDateStr();

        // No history yet — nothing to check
        if (!streak.lastReviewedDate) {
          return { freezesAutoApplied: 0, streakReset: false };
        }

        // How many calendar days have passed since last review?
        const gap = daysBetween(streak.lastReviewedDate, today);

        // 0: reviewed today already — nothing needed
        // 1: reviewed yesterday — streak alive, today still pending
        if (gap <= 1) {
          return { freezesAutoApplied: 0, streakReset: false };
        }

        // gap >= 2: missed at least one day
        // Each missed day = one day in (lastReviewedDate+1) .. (today-1)
        const missedDays = gap - 1; // days between last review and today (exclusive)
        let tokens = streak.freezeTokens;
        let freezesApplied = 0;
        let newLastReviewed = streak.lastReviewedDate;

        for (let i = 0; i < missedDays; i++) {
          if (tokens > 0) {
            tokens -= 1;
            freezesApplied += 1;
            // Advance lastReviewedDate by 1 day
            const d = new Date(newLastReviewed + 'T00:00:00');
            d.setDate(d.getDate() + 1);
            newLastReviewed = toDateStr(d);
          } else {
            // Out of tokens — streak resets
            set((s) => ({
              streak: {
                ...s.streak,
                current: 0,
                freezeTokens: 0,
                lastReviewedDate: s.streak.lastReviewedDate,
              },
            }));
            return { freezesAutoApplied: freezesApplied, streakReset: true };
          }
        }

        // All missed days covered by freeze tokens
        set((s) => ({
          streak: {
            ...s.streak,
            freezeTokens: tokens,
            lastReviewedDate: newLastReviewed,
          },
        }));

        return { freezesAutoApplied: freezesApplied, streakReset: false };
      },

      weeklyTokenGrant: (): WeeklyGrantResult => {
        const today = todayDateStr();
        if (!isSunday(today)) return { granted: false };

        const { streak } = get();
        const thisSunday = lastSundayStr();

        // Already granted this Sunday
        if (streak.lastTokenGrantDate >= thisSunday) return { granted: false };

        const newTokens = Math.min(2, streak.freezeTokens + 1);
        set((s) => ({
          streak: {
            ...s.streak,
            freezeTokens: newTokens,
            lastTokenGrantDate: thisSunday,
          },
        }));

        return { granted: true };
      },

      streakInfo: (): StreakInfo => {
        const { streak } = get();
        return { ...streak };
      },

      // ---- Selectors ----

      dueToday: () => {
        const now = Date.now();
        return Object.values(get().cards).filter(
          (c) => c.state === 'new' || c.nextReview <= now,
        );
      },

      stats: (): SrCardStats => {
        const now = Date.now();
        const allCards = Object.values(get().cards);
        const due = allCards.filter((c) => c.state === 'new' || c.nextReview <= now);

        // Retention: non-lapse grades / total grades in last 7 days
        const cutoff7 = now - SEVEN_DAYS_MS;
        const recent = get().gradeLog.filter((e) => e.timestamp >= cutoff7);
        const last7DayRetention =
          recent.length === 0
            ? 0
            : recent.filter((e) => e.passed).length / recent.length;

        return {
          totalCards: allCards.length,
          dueToday: due.length,
          last7DayRetention,
        };
      },

      dailyLimit: () => {
        // Lazy import to avoid circular deps; falls back to 50 if store unavailable
        try {
          // eslint-disable-next-line @typescript-eslint/no-require-imports
          const { useAuthStore } = require('@/stores/auth') as typeof import('@/stores/auth');
          const segment = useAuthStore.getState().user?.segment ?? 'student';
          return HIGH_LIMIT_SEGMENTS.has(segment) ? 50 : 20;
        } catch {
          return 50;
        }
      },
    }),
    {
      name: 'go.srCards',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persisted: unknown, version: number) => {
        // v1 → v2: add streak field
        if (version === 1) {
          const v1 = persisted as { cards?: unknown; gradeLog?: unknown };
          return { ...v1, streak: { ...INITIAL_STREAK } };
        }
        return persisted;
      },
    },
  ),
);
