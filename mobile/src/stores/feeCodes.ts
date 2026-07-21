/**
 * DR07 — 수가코드 검색 Zustand Store
 *
 * 상태:
 *   - bookmarkedCodes: 북마크된 수가 코드 ID 목록 (AsyncStorage 퍼시스트)
 *   - recentSearches: 최근 검색어 목록 (AsyncStorage 퍼시스트, 최대 10개)
 *
 * F250: 모든 UI 문자열은 정보형/명사형. 액션 동사 절대 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_RECENT_SEARCHES = 10;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface FeeCodesState {
  /** 북마크된 수가 코드 내부 ID 목록 (퍼시스트). */
  bookmarkedCodes: string[];
  /** 최근 검색어 목록 (최대 10개, 퍼시스트). */
  recentSearches: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 수가 코드 ID를 북마크에 추가. 이미 존재하면 무시 (idempotent). */
  addBookmark: (id: string) => void;
  /** 수가 코드 ID를 북마크에서 제거. */
  removeBookmark: (id: string) => void;
  /** 해당 수가 코드 ID가 북마크 여부 확인. */
  isBookmarked: (id: string) => boolean;
  /**
   * 최근 검색어 추가.
   * 동일 검색어는 맨 앞으로 이동 (중복 없음).
   * 빈 문자열은 무시.
   * 최대 MAX_RECENT_SEARCHES 개 유지.
   */
  addRecentSearch: (term: string) => void;
  /** 최근 검색어 목록 반환. */
  getRecentSearches: () => string[];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useFeeCodesStore = create<FeeCodesState>()(
  persist(
    (set, get) => ({
      bookmarkedCodes: [],
      recentSearches: [],

      addBookmark: (id) => {
        set((s) => {
          if (s.bookmarkedCodes.includes(id)) return s;
          return { bookmarkedCodes: [...s.bookmarkedCodes, id] };
        });
      },

      removeBookmark: (id) => {
        set((s) => ({
          bookmarkedCodes: s.bookmarkedCodes.filter((b) => b !== id),
        }));
      },

      isBookmarked: (id) => {
        return get().bookmarkedCodes.includes(id);
      },

      addRecentSearch: (term) => {
        const trimmed = term.trim();
        if (!trimmed) return;
        set((s) => {
          const filtered = s.recentSearches.filter((t) => t !== trimmed);
          const updated = [trimmed, ...filtered].slice(0, MAX_RECENT_SEARCHES);
          return { recentSearches: updated };
        });
      },

      getRecentSearches: () => {
        return get().recentSearches;
      },
    }),
    {
      name: 'go.feeCodes.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<FeeCodesState>(1, {}, 'go.feeCodes.v1'),
      onRehydrateStorage: createSafeRehydrate<FeeCodesState>('go.feeCodes.v1'),
    },
  ),
);
