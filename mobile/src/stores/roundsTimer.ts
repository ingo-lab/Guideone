/**
 * Round 183 — Feature 3: Round Timer Zustand store
 *
 * Tracks elapsed time for a rounds session with pause/resume support.
 * Persisted via AsyncStorage so timer survives app backgrounding.
 *
 * Pace meter: actual min/patient vs targetMinPerPatient.
 *   ratio >= 1.0 = on-pace or faster (green)
 *   ratio 0.7–1.0 = slightly behind (amber)
 *   ratio < 0.7 = behind pace (red)
 *
 * F250: display values are informational only — no action verbs.
 * Timer data is non-PHI metadata — AsyncStorage (not secureStorage) is appropriate.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Pace color thresholds
// ---------------------------------------------------------------------------

export const PACE_AMBER_THRESHOLD = 0.7;
export const PACE_GREEN_THRESHOLD = 1.0;

export type PaceStatus = 'green' | 'amber' | 'red' | 'idle';

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

interface RoundsTimerState {
  /** Local session ID this timer belongs to */
  sessionId: string | null;
  /** Unix ms when the current segment started */
  startedAt: number | null;
  /** Accumulated elapsed ms from previous segments (before latest resume) */
  accumulatedMs: number;
  /** Whether the timer is currently paused */
  isPaused: boolean;
  /** Unix ms of the most recent pause event */
  pausedAt: number | null;
  /** Target minutes per patient (from settings) */
  targetMinPerPatient: number;
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

interface RoundsTimerActions {
  /** Start the timer for a session. Resets all prior state. */
  start: (sessionId: string, targetMinPerPatient: number) => void;
  /** Pause the timer. No-op if not running. */
  pause: () => void;
  /** Resume a paused timer. No-op if not paused. */
  resume: () => void;
  /** Stop and fully clear the timer. */
  stop: () => void;
  /** Reset timer for the current session (keeps sessionId, zeroes elapsed). */
  reset: () => void;

  /** Returns total elapsed ms (paused time excluded). */
  getElapsedMs: () => number;
  /**
   * Returns pace ratio: targetMinPerPatient / (elapsedMinutes / patientsCompleted).
   * ratio >= 1.0 = on-pace. Returns 1.0 if no meaningful data yet.
   */
  getPace: (patientsCompleted: number) => number;
  /** Returns PaceStatus color classification for the current pace. */
  getPaceStatus: (patientsCompleted: number) => PaceStatus;
  /**
   * Returns estimated ms remaining to complete targetCount patients at target pace.
   * Negative value = already over time budget.
   */
  getTimeRemainingMs: (targetCount: number) => number;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export type RoundsTimerStore = RoundsTimerState & RoundsTimerActions;

export const useRoundsTimerStore = create<RoundsTimerStore>()(
  persist(
    (set, get) => ({
      // Initial state
      sessionId: null,
      startedAt: null,
      accumulatedMs: 0,
      isPaused: false,
      pausedAt: null,
      targetMinPerPatient: 5,

      start(sessionId, targetMinPerPatient) {
        set({
          sessionId,
          startedAt: Date.now(),
          accumulatedMs: 0,
          isPaused: false,
          pausedAt: null,
          targetMinPerPatient,
        });
      },

      pause() {
        const { isPaused, startedAt } = get();
        if (isPaused || startedAt === null) return;
        const now = Date.now();
        set((state) => ({
          isPaused: true,
          pausedAt: now,
          accumulatedMs: state.accumulatedMs + (now - (state.startedAt ?? now)),
          startedAt: null,
        }));
      },

      resume() {
        const { isPaused } = get();
        if (!isPaused) return;
        set({
          isPaused: false,
          pausedAt: null,
          startedAt: Date.now(),
        });
      },

      stop() {
        set({
          sessionId: null,
          startedAt: null,
          accumulatedMs: 0,
          isPaused: false,
          pausedAt: null,
          targetMinPerPatient: 5,
        });
      },

      reset() {
        const { sessionId, targetMinPerPatient } = get();
        set({
          sessionId,
          startedAt: Date.now(),
          accumulatedMs: 0,
          isPaused: false,
          pausedAt: null,
          targetMinPerPatient,
        });
      },

      getElapsedMs() {
        const { startedAt, accumulatedMs, isPaused } = get();
        if (isPaused || startedAt === null) {
          return accumulatedMs;
        }
        return accumulatedMs + (Date.now() - startedAt);
      },

      getPace(patientsCompleted) {
        if (patientsCompleted <= 0) return 1.0;
        const elapsedMin = get().getElapsedMs() / 60000;
        if (elapsedMin < 0.01) return 1.0;
        const { targetMinPerPatient } = get();
        const actualMinPerPatient = elapsedMin / patientsCompleted;
        return targetMinPerPatient / actualMinPerPatient;
      },

      getPaceStatus(patientsCompleted) {
        const { sessionId, startedAt, accumulatedMs } = get();
        if (!sessionId || (startedAt === null && accumulatedMs === 0)) return 'idle';
        const ratio = get().getPace(patientsCompleted);
        if (ratio >= PACE_GREEN_THRESHOLD) return 'green';
        if (ratio >= PACE_AMBER_THRESHOLD) return 'amber';
        return 'red';
      },

      getTimeRemainingMs(targetCount) {
        const { targetMinPerPatient } = get();
        const totalTargetMs = targetCount * targetMinPerPatient * 60000;
        return totalTargetMs - get().getElapsedMs();
      },
    }),
    {
      name: 'rounds-timer-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        sessionId: state.sessionId,
        startedAt: state.startedAt,
        accumulatedMs: state.accumulatedMs,
        isPaused: state.isPaused,
        pausedAt: state.pausedAt,
        targetMinPerPatient: state.targetMinPerPatient,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<RoundsTimerStore>(1, {}, 'rounds-timer-v1'),
      onRehydrateStorage: createSafeRehydrate<RoundsTimerStore>('rounds-timer-v1'),
    },
  ),
);

// ---------------------------------------------------------------------------
// Formatting helpers (pure)
// ---------------------------------------------------------------------------

/** Format elapsed milliseconds as MM:SS string. */
export function formatElapsedMs(ms: number): string {
  const totalSec = Math.floor(Math.max(0, ms) / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/** Format elapsed milliseconds as "N분" average per-patient string. */
export function formatAvgMinPerPatient(elapsedMs: number, count: number): string {
  if (count <= 0) return '—';
  const avgMin = elapsedMs / 60000 / count;
  return `${avgMin.toFixed(1)}분`;
}
