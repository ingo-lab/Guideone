/**
 * LB01 — 검사 수치 해석 Zustand Store
 *
 * 상태:
 *   - favorites: 즐겨찾기 검사 ID (AsyncStorage 퍼시스트)
 *   - recentlyViewed: 최근 본 검사 ID (최대 20, 퍼시스트)
 *
 * F250: 데이터/UI 모두 정보형. 액션 동사 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

const MAX_RECENT = 20;

export interface LabValuesState {
  favorites: string[];
  recentlyViewed: string[];

  addFavorite: (id: string) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;

  addRecentlyViewed: (id: string) => void;
  getRecentlyViewed: () => string[];
}

export const useLabValuesStore = create<LabValuesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recentlyViewed: [],

      addFavorite: (id) => {
        set((s) =>
          s.favorites.includes(id) ? s : { favorites: [...s.favorites, id] },
        );
      },

      removeFavorite: (id) => {
        set((s) => ({ favorites: s.favorites.filter((f) => f !== id) }));
      },

      isFavorite: (id) => get().favorites.includes(id),

      addRecentlyViewed: (id) => {
        set((s) => {
          const filtered = s.recentlyViewed.filter((r) => r !== id);
          return { recentlyViewed: [id, ...filtered].slice(0, MAX_RECENT) };
        });
      },

      getRecentlyViewed: () => get().recentlyViewed,
    }),
    {
      name: 'go.labValues.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<LabValuesState>(1, {}, 'go.labValues.v1'),
      onRehydrateStorage: createSafeRehydrate<LabValuesState>('go.labValues.v1'),
    },
  ),
);
