/**
 * DR10 — 가이드라인 변경 비교 Zustand Store.
 *
 * 상태:
 *   - viewedDiffs: 사용자가 연(열람한) diff id 목록 (AsyncStorage 퍼시스트)
 *       → "새 변경" 미열람 인디케이터 계산에 사용.
 *   - favoriteDiffs: 즐겨찾기한 diff id 목록 (AsyncStorage 퍼시스트)
 *
 * 퍼시스트:
 *   - viewedDiffs + favoriteDiffs 만 AsyncStorage 에 저장.
 *   - 키: go.guidelineChanges.v1
 *
 * 모든 mutation 은 불변(immutable) 업데이트 — 기존 배열 변경 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GuidelineChangesState {
  /** 열람된 diff id 집합 (퍼시스트). */
  viewedDiffs: string[];
  /** 즐겨찾기된 diff id 집합 (퍼시스트). */
  favoriteDiffs: string[];

  // ── Viewed tracking ────────────────────────────────────────────────────

  /** 특정 diff 를 열람 처리 (idempotent). */
  markViewed: (diffId: string) => void;
  /** 특정 diff 가 열람됐는지 반환. */
  isViewed: (diffId: string) => boolean;
  /** 주어진 전체 diff id 목록 중 미열람 개수 반환. */
  getUnviewedCount: (allDiffIds: string[]) => number;

  // ── Favorites ──────────────────────────────────────────────────────────

  /** 즐겨찾기 추가 (idempotent). */
  addFavorite: (id: string) => void;
  /** 즐겨찾기 제거. */
  removeFavorite: (id: string) => void;
  /** 즐겨찾기 여부 반환. */
  isFavorite: (id: string) => boolean;
}

// ---------------------------------------------------------------------------
// Store (persistent slice: viewedDiffs + favoriteDiffs)
// ---------------------------------------------------------------------------

export const useGuidelineChangesStore = create<GuidelineChangesState>()(
  persist(
    (set, get) => ({
      viewedDiffs: [],
      favoriteDiffs: [],

      markViewed: (diffId) => {
        set((s) => {
          if (s.viewedDiffs.includes(diffId)) return s;
          return { viewedDiffs: [...s.viewedDiffs, diffId] };
        });
      },

      isViewed: (diffId) => get().viewedDiffs.includes(diffId),

      getUnviewedCount: (allDiffIds) => {
        const { viewedDiffs } = get();
        return allDiffIds.filter((id) => !viewedDiffs.includes(id)).length;
      },

      addFavorite: (id) => {
        set((s) => {
          if (s.favoriteDiffs.includes(id)) return s;
          return { favoriteDiffs: [...s.favoriteDiffs, id] };
        });
      },

      removeFavorite: (id) => {
        set((s) => {
          if (!s.favoriteDiffs.includes(id)) return s;
          return { favoriteDiffs: s.favoriteDiffs.filter((f) => f !== id) };
        });
      },

      isFavorite: (id) => get().favoriteDiffs.includes(id),
    }),
    {
      name: 'go.guidelineChanges.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      partialize: (s) => ({
        viewedDiffs: s.viewedDiffs,
        favoriteDiffs: s.favoriteDiffs,
      }),
      migrate: createMigrator<GuidelineChangesState>(1, {}, 'go.guidelineChanges.v1'),
      onRehydrateStorage: createSafeRehydrate<GuidelineChangesState>(
        'go.guidelineChanges.v1',
      ),
    },
  ),
);
