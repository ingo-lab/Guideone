/**
 * DR05 — 환자 설명 카드 Zustand Store
 *
 * 상태:
 *   - favorites: 즐겨찾기 카드 ID 목록 (AsyncStorage 퍼시스트)
 *   - recentlyViewed: 최근 열람 카드 ID 목록 (AsyncStorage 퍼시스트, 최대 20개)
 *
 * 퍼시스트:
 *   - favorites: 'patient-explanations-favorites' 키
 *   - recentlyViewed: 'patient-explanations-recent' 키
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_RECENTLY_VIEWED = 20;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface PatientExplanationsState {
  /** 즐겨찾기 카드 ID 목록 */
  favorites: string[];

  /** 최근 열람 카드 ID 목록 (최신이 index 0, 최대 20개) */
  recentlyViewed: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 즐겨찾기 추가 (중복 추가 무시) */
  addFavorite: (id: string) => void;

  /** 즐겨찾기 제거 */
  removeFavorite: (id: string) => void;

  /** 특정 카드가 즐겨찾기인지 확인 */
  isFavorite: (id: string) => boolean;

  /** 최근 열람 추가 (이미 있으면 앞으로 이동, 최대 20개 유지) */
  addRecentlyViewed: (id: string) => void;

  /** 최근 열람 목록 반환 */
  getRecentlyViewed: () => string[];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const usePatientExplanationsStore = create<PatientExplanationsState>()(
  persist(
    (set, get) => ({
      favorites: [],
      recentlyViewed: [],

      addFavorite: (id) => {
        const { favorites } = get();
        if (favorites.includes(id)) return;
        set({ favorites: [...favorites, id] });
      },

      removeFavorite: (id) => {
        set((s) => ({ favorites: s.favorites.filter((f) => f !== id) }));
      },

      isFavorite: (id) => get().favorites.includes(id),

      addRecentlyViewed: (id) => {
        const current = get().recentlyViewed;
        // Remove existing occurrence so it moves to front
        const filtered = current.filter((r) => r !== id);
        const updated = [id, ...filtered].slice(0, MAX_RECENTLY_VIEWED);
        set({ recentlyViewed: updated });
      },

      getRecentlyViewed: () => get().recentlyViewed,
    }),
    {
      name: 'go.patientExplanations.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({
        favorites: s.favorites,
        recentlyViewed: s.recentlyViewed,
      }),
      migrate: createMigrator<PatientExplanationsState>(1, {}, 'go.patientExplanations.v1'),
      onRehydrateStorage: createSafeRehydrate<PatientExplanationsState>(
        'go.patientExplanations.v1',
      ),
    },
  ),
);
