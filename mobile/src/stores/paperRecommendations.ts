/**
 * PP01 — Paper Recommendations Store
 *
 * Manages saved paper PMIDs (bookmark) and last-fetched metadata.
 * The paper list itself is managed by TanStack Query in the screen;
 * this store only owns device-local save/unsave state.
 *
 * Persistence: AsyncStorage (not secureStorage — paper saves are not
 * sensitive PII, just bookmark state).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { RecommendedPaper } from '@/lib/paperRecommendations';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PaperRecommendationsState {
  /** Set of saved PMIDs — persisted across sessions */
  savedPmids: string[];
  /** In-memory cache of the last fetched papers per specialty code */
  cachedPapers: Record<string, RecommendedPaper[]>;
  /** Unix ms when the specialty was last fetched */
  lastFetched: Record<string, number>;

  // Actions
  savePaper: (pmid: string) => void;
  unsavePaper: (pmid: string) => void;
  isSaved: (pmid: string) => boolean;
  getSavedPmids: () => string[];
  setCachedPapers: (specialtyCode: string, papers: RecommendedPaper[]) => void;
  getCachedPapers: (specialtyCode: string) => RecommendedPaper[];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const usePaperRecommendationsStore = create<PaperRecommendationsState>()(
  persist(
    (set, get) => ({
      savedPmids: [],
      cachedPapers: {},
      lastFetched: {},

      savePaper: (pmid) => {
        const current = get().savedPmids;
        if (current.includes(pmid)) return;
        set({ savedPmids: [...current, pmid] });
      },

      unsavePaper: (pmid) => {
        set({ savedPmids: get().savedPmids.filter((p) => p !== pmid) });
      },

      isSaved: (pmid) => get().savedPmids.includes(pmid),

      getSavedPmids: () => get().savedPmids,

      setCachedPapers: (specialtyCode, papers) => {
        set({
          cachedPapers: { ...get().cachedPapers, [specialtyCode]: papers },
          lastFetched: { ...get().lastFetched, [specialtyCode]: Date.now() },
        });
      },

      getCachedPapers: (specialtyCode) =>
        get().cachedPapers[specialtyCode] ?? [],
    }),
    {
      name: 'go.paperRecommendations',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist savedPmids — paper content is re-fetched each session.
      // cachedPapers and lastFetched are ephemeral (in-memory only).
      partialize: (state) => ({ savedPmids: state.savedPmids }),
      version: 1,
      migrate: createMigrator<PaperRecommendationsState>(1, {}, 'go.paperRecommendations'),
      onRehydrateStorage: createSafeRehydrate<PaperRecommendationsState>(
        'go.paperRecommendations',
      ),
    },
  ),
);
