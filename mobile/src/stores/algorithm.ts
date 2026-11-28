/**
 * algorithm — Pattern F flowchart cache store.
 *
 * Persists generated AlgorithmFlow values by guidelineId so users do not pay
 * for the same algorithm twice. No auto-eviction; users clear explicitly via
 * the "지움" button on /algorithm/[id] or via /profile cache reset.
 *
 * Storage: AsyncStorage (matches aiSummary store pattern). Flows are derived
 * from public guideline text; no PHI risk.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AlgorithmFlow } from '@/features/algorithm/types';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

interface AlgorithmState {
  /** Cached flows keyed by guidelineId. */
  byGuidelineId: Record<string, AlgorithmFlow>;

  /** Returns the cached flow, or null if absent. */
  getFlow: (guidelineId: string) => AlgorithmFlow | null;

  /** Inserts / overwrites a flow. */
  setFlow: (guidelineId: string, flow: AlgorithmFlow) => void;

  /** Removes a single cached flow (used by the "지움" button). */
  removeFlow: (guidelineId: string) => void;

  /** Wipes the entire cache. */
  clearAll: () => void;
}

export const useAlgorithmStore = create<AlgorithmState>()(
  persist(
    (set, get) => ({
      byGuidelineId: {},

      getFlow: (guidelineId) => {
        const v = get().byGuidelineId[guidelineId];
        return v ?? null;
      },

      setFlow: (guidelineId, flow) =>
        set((s) => ({
          byGuidelineId: { ...s.byGuidelineId, [guidelineId]: flow },
        })),

      removeFlow: (guidelineId) =>
        set((s) => {
          const next = { ...s.byGuidelineId };
          delete next[guidelineId];
          return { byGuidelineId: next };
        }),

      clearAll: () => set({ byGuidelineId: {} }),
    }),
    {
      name: 'go.algorithm',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<AlgorithmState>(1, {}, 'go.algorithm'),
      onRehydrateStorage: createSafeRehydrate<AlgorithmState>('go.algorithm'),
    },
  ),
);
