import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface BookmarkEntry {
  cardId: string;
  /** Snapshot info so /bookmarks can render without re-fetching. */
  titleKo: string;
  guidelineTitleKo: string;
  societyCode: string;
  recommendation: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

interface BookmarksState {
  byId: Record<string, BookmarkEntry>;
  toggle: (entry: Omit<BookmarkEntry, 'createdAt'>) => boolean;
  isBookmarked: (cardId: string) => boolean;
  list: () => BookmarkEntry[];
  clear: () => void;
}

export const useBookmarksStore = create<BookmarksState>()(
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
            [entry.cardId]: { ...entry, createdAt: new Date().toISOString() },
          },
        });
        return true;
      },
      isBookmarked: (cardId) => Boolean(get().byId[cardId]),
      list: () =>
        Object.values(get().byId).sort((a, b) =>
          a.createdAt < b.createdAt ? 1 : -1,
        ),
      clear: () => set({ byId: {} }),
    }),
    {
      name: 'go.bookmarks',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
