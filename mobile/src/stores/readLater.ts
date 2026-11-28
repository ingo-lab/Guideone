/**
 * useReadLaterStore — "나중에 보기" queue (B3).
 *
 * Separate concept from 즐겨찾기 (bookmarks).
 * - 즐겨찾기 (Star, gold) → important reference, fast access
 * - 나중에 보기 (Bookmark, blue) → to-read queue
 *
 * Persisted to AsyncStorage; included in data-export categories.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export interface ReadLaterEntry {
  cardId: string;
  titleKo: string;
  guidelineTitleKo: string;
  societyCode: string;
  addedAt: string;
}

interface ReadLaterState {
  byId: Record<string, ReadLaterEntry>;
  toggle: (entry: Omit<ReadLaterEntry, 'addedAt'>) => boolean;
  isReadLater: (cardId: string) => boolean;
  list: () => ReadLaterEntry[];
  clear: () => void;
}

export const useReadLaterStore = create<ReadLaterState>()(
  persist(
    (set, get) => ({
      byId: {},
      toggle: (entry) => {
        const { byId } = get();
        if (byId[entry.cardId]) {
          const next = { ...byId };
          delete next[entry.cardId];
          set({ byId: next });
          return false;
        }
        set({
          byId: {
            ...byId,
            [entry.cardId]: { ...entry, addedAt: new Date().toISOString() },
          },
        });
        return true;
      },
      isReadLater: (cardId) => Boolean(get().byId[cardId]),
      list: () =>
        Object.values(get().byId).sort((a, b) =>
          a.addedAt < b.addedAt ? 1 : -1,
        ),
      clear: () => set({ byId: {} }),
    }),
    {
      name: 'go.read-later',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<ReadLaterState>(1, {}, 'go.read-later'),
      onRehydrateStorage: createSafeRehydrate<ReadLaterState>('go.read-later'),
    },
  ),
);
