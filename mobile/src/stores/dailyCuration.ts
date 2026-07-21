/**
 * EN02 — Daily Curation Ack Store (round-99)
 *
 * Tiny Zustand store persisting which dates the user has acknowledged
 * the daily curation card. Drives "✓ 오늘 봤어요" idempotency.
 *
 * Persistence: AsyncStorage (matches round-74/76 pattern).
 * SaMD-safe: tracks read activity only — no clinical data.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DailyCurationState {
  /** YYYY-MM-DD → true once the user has acked that day's curation card. */
  ackedDates: Record<string, true>;

  /** Mark a date as acknowledged (idempotent). */
  ack: (date: string) => void;

  /** Returns true if the given date has been acknowledged. */
  hasAcked: (date: string) => boolean;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useDailyCurationStore = create<DailyCurationState>()(
  persist(
    (set, get) => ({
      ackedDates: {},

      ack: (date: string) => {
        // Idempotent: if already acked, no state change
        if (get().ackedDates[date]) return;
        set((s) => ({ ackedDates: { ...s.ackedDates, [date]: true } }));
      },

      hasAcked: (date: string) => {
        return Boolean(get().ackedDates[date]);
      },
    }),
    {
      name: 'go.dailyCuration',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<DailyCurationState>(1, {}, 'go.dailyCuration'),
      onRehydrateStorage: createSafeRehydrate<DailyCurationState>('go.dailyCuration'),
    },
  ),
);
