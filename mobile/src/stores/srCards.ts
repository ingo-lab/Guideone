/**
 * EDU01 — Spaced Repetition Cards Store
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
// Store
// ---------------------------------------------------------------------------

export const useSrCardsStore = create<SrCardsState>()(
  persist(
    (set, get) => ({
      cards: {},
      gradeLog: [],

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

      clearAll: () => set({ cards: {}, gradeLog: [] }),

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
      version: 1,
    },
  ),
);
