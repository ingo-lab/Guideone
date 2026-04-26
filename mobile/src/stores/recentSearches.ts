import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const MAX = 10;

interface RecentSearchesState {
  queries: string[];
  add: (q: string) => void;
  remove: (q: string) => void;
  clear: () => void;
}

export const useRecentSearchesStore = create<RecentSearchesState>()(
  persist(
    (set, get) => ({
      queries: [],
      add: (q) => {
        const trimmed = q.trim();
        if (!trimmed) return;
        const next = [trimmed, ...get().queries.filter((x) => x !== trimmed)].slice(0, MAX);
        set({ queries: next });
      },
      remove: (q) =>
        set({ queries: get().queries.filter((x) => x !== q) }),
      clear: () => set({ queries: [] }),
    }),
    {
      name: 'go.recent_searches',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
