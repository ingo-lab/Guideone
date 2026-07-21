/**
 * F012 — 검색 필터 스토어 (학회 · 연도 · doc_type)
 *
 * 클라이언트 사이드 필터링 전용 (백엔드 변경 없음).
 * Persisted via AsyncStorage key `go.searchFilters`.
 *
 * F250: 의료 행위 동사 없음.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type YearRange = 'last2' | 'last5' | 'all';

export type DocTypeFilter =
  | '전체'
  | '가이드라인'
  | '카드'
  | '점수'
  | '보험'
  | '약물';

/** Top-10 societies derived from BUNDLED_GUIDELINES.societyCode aggregation. */
export const SOCIETY_LIST = [
  { code: 'ksc', nameKo: '대한심장학회' },
  { code: 'kda', nameKo: '대한당뇨병학회' },
  { code: 'ksn', nameKo: '대한신장학회' },
  { code: 'kaaaci', nameKo: '대한천식학회' },
  { code: 'ksh', nameKo: '대한고혈압학회' },
  { code: 'kss', nameKo: '대한외과학회' },
  { code: 'ksog', nameKo: '대한산부인과학회' },
  { code: 'ksem', nameKo: '대한응급의학회' },
  { code: 'ksccm', nameKo: '대한중환자의학회' },
  { code: 'ksl', nameKo: '대한간학회' },
] as const;

export type SocietyCode = (typeof SOCIETY_LIST)[number]['code'];

export const DOC_TYPE_FILTERS: DocTypeFilter[] = [
  '전체',
  '가이드라인',
  '카드',
  '점수',
  '보험',
  '약물',
];

// ---------------------------------------------------------------------------
// Store state
// ---------------------------------------------------------------------------

interface SearchFiltersState {
  selectedSocieties: string[];
  yearRange: YearRange;
  selectedDocTypes: DocTypeFilter[];

  // ── Mutations ──
  setSociety: (code: string, selected: boolean) => void;
  setYearRange: (range: YearRange) => void;
  setDocType: (type: DocTypeFilter, selected: boolean) => void;
  clear: () => void;

  // ── Selectors ──
  activeFilterCount: () => number;
  hasActiveFilters: () => boolean;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useSearchFiltersStore = create<SearchFiltersState>()(
  persist(
    (set, get) => ({
      selectedSocieties: [],
      yearRange: 'all' as YearRange,
      selectedDocTypes: [],

      setSociety: (code, selected) => {
        set((state) => {
          if (selected) {
            if (state.selectedSocieties.includes(code)) return state;
            return { selectedSocieties: [...state.selectedSocieties, code] };
          }
          return {
            selectedSocieties: state.selectedSocieties.filter((c) => c !== code),
          };
        });
      },

      setYearRange: (range) => set({ yearRange: range }),

      setDocType: (type, selected) => {
        set((state) => {
          if (type === '전체') {
            // "전체" clears all doc type filters
            return { selectedDocTypes: [] };
          }
          if (selected) {
            if (state.selectedDocTypes.includes(type)) return state;
            return { selectedDocTypes: [...state.selectedDocTypes, type] };
          }
          return {
            selectedDocTypes: state.selectedDocTypes.filter((t) => t !== type),
          };
        });
      },

      clear: () =>
        set({
          selectedSocieties: [],
          yearRange: 'all',
          selectedDocTypes: [],
        }),

      activeFilterCount: () => {
        const { selectedSocieties, yearRange, selectedDocTypes } = get();
        let count = 0;
        if (selectedSocieties.length > 0) count += 1;
        if (yearRange !== 'all') count += 1;
        if (selectedDocTypes.length > 0) count += 1;
        return count;
      },

      hasActiveFilters: () => get().activeFilterCount() > 0,
    }),
    {
      name: 'go.searchFilters',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: createMigrator<SearchFiltersState>(1, {}, 'go.searchFilters'),
      onRehydrateStorage: createSafeRehydrate<SearchFiltersState>('go.searchFilters'),
    },
  ),
);
