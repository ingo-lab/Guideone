/**
 * Comparison bookmarks store — Pattern B.
 *
 * Stores saved comparisons (kind: 'comparison') separately from card bookmarks.
 * Each entry captures the IDs and snapshot titles so the list screen can render
 * without re-fetching the full catalog.
 *
 * Persisted via AsyncStorage under 'go.comparisons' (version 1).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export interface ComparisonEntry {
  /** Composite key: sorted IDs joined with '|'. Stable across re-orders. */
  key: string;
  /** Guideline IDs in order user selected them (up to 3). */
  ids: string[];
  /** Snapshot titles for display without catalog re-fetch. */
  titles: string[];
  /** ISO timestamp when the comparison was saved. */
  savedAt: string;
}

function makeKey(ids: string[]): string {
  return [...ids].sort().join('|');
}

interface ComparisonsState {
  byKey: Record<string, ComparisonEntry>;
  /** Save or overwrite a comparison. Returns the key. */
  save: (ids: string[], titles: string[]) => string;
  /** Remove a saved comparison by key. */
  remove: (key: string) => void;
  /** True when this exact set of IDs is already saved. */
  isSaved: (ids: string[]) => boolean;
  /** All saved comparisons, most recent first. */
  list: () => ComparisonEntry[];
  clear: () => void;
}

export const useComparisonsStore = create<ComparisonsState>()(
  persist(
    (set, get) => ({
      byKey: {},

      save: (ids, titles) => {
        const key = makeKey(ids);
        set((s) => ({
          byKey: {
            ...s.byKey,
            [key]: { key, ids, titles, savedAt: new Date().toISOString() },
          },
        }));
        return key;
      },

      remove: (key) => {
        set((s) => {
          const next = { ...s.byKey };
          delete next[key];
          return { byKey: next };
        });
      },

      isSaved: (ids) => Boolean(get().byKey[makeKey(ids)]),

      list: () =>
        Object.values(get().byKey).sort((a, b) =>
          a.savedAt < b.savedAt ? 1 : -1,
        ),

      clear: () => set({ byKey: {} }),
    }),
    {
      name: 'go.comparisons',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<ComparisonsState>(1, {}, 'go.comparisons'),
      onRehydrateStorage: createSafeRehydrate<ComparisonsState>('go.comparisons'),
    },
  ),
);
