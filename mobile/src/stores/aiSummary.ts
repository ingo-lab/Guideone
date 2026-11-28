/**
 * aiSummary — Pattern E cache store.
 *
 * Persists generated AI summaries by guidelineId so users do not pay for the
 * same summary twice. No auto-eviction; users clear explicitly via the
 * AiSummaryCard "지움" button or the /profile/ai-features "캐시 초기화" action.
 *
 * Storage: AsyncStorage (same pattern as other stores). Summaries are
 * derived from public guideline text; no PHI risk.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { AiSummary } from '@/features/ai-summary/types';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

interface AiSummaryState {
  /** Cached summaries keyed by guidelineId. */
  byGuidelineId: Record<string, AiSummary>;

  /** Returns the cached summary, or null if absent. */
  getSummary: (guidelineId: string) => AiSummary | null;

  /** Inserts / overwrites a summary. */
  setSummary: (guidelineId: string, summary: AiSummary) => void;

  /** Removes a single cached summary (used by the "지움" button). */
  removeSummary: (guidelineId: string) => void;

  /** Wipes the entire cache (used by /profile "캐시 초기화"). */
  clearAll: () => void;
}

export const useAiSummaryStore = create<AiSummaryState>()(
  persist(
    (set, get) => ({
      byGuidelineId: {},

      getSummary: (guidelineId) => {
        const v = get().byGuidelineId[guidelineId];
        return v ?? null;
      },

      setSummary: (guidelineId, summary) =>
        set((s) => ({
          byGuidelineId: { ...s.byGuidelineId, [guidelineId]: summary },
        })),

      removeSummary: (guidelineId) =>
        set((s) => {
          const next = { ...s.byGuidelineId };
          delete next[guidelineId];
          return { byGuidelineId: next };
        }),

      clearAll: () => set({ byGuidelineId: {} }),
    }),
    {
      name: 'go.ai_summary',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<AiSummaryState>(1, {}, 'go.ai_summary'),
      onRehydrateStorage: createSafeRehydrate<AiSummaryState>('go.ai_summary'),
    },
  ),
);
