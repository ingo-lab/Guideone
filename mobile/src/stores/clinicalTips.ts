/**
 * CT01 — 임상 팁 Zustand Store
 *
 * 상태:
 *   - helpfulVotes: 사용자가 도움됨 표시한 tip id Record (AsyncStorage 퍼시스트)
 *   - specialtyFilter: 현재 선택된 분과 필터
 *   - categoryFilter: 현재 선택된 카테고리 필터
 *   - searchQuery: 검색어
 *
 * 퍼시스트:
 *   - helpfulVotes 만 AsyncStorage 에 저장 (임상 시드 데이터는 번들 데이터)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  CLINICAL_TIPS,
  type ClinicalTip,
  type TipCategory,
  type TipSpecialty,
} from '@/data/clinicalTips';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SpecialtyFilter = TipSpecialty | 'all';
export type CategoryFilter = TipCategory | 'all';

interface ClinicalTipsState {
  /** 사용자가 도움됨 표시한 tip id 목록 (퍼시스트) */
  helpfulVotes: Record<string, boolean>;

  /** 현재 분과 필터 */
  specialtyFilter: SpecialtyFilter;

  /** 현재 카테고리 필터 */
  categoryFilter: CategoryFilter;

  /** 검색어 */
  searchQuery: string;

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 특정 tip 의 도움됨 여부 토글 */
  toggleHelpful: (tipId: string) => void;

  /** 특정 tip 이 도움됨 표시됐는지 확인 */
  isHelpful: (tipId: string) => boolean;

  /** 특정 tip 의 현재 helpfulCount 반환 (시드 + 사용자 투표 반영) */
  getHelpfulCount: (tip: ClinicalTip) => number;

  /** 분과 필터 변경 */
  setSpecialtyFilter: (filter: SpecialtyFilter) => void;

  /** 카테고리 필터 변경 */
  setCategoryFilter: (filter: CategoryFilter) => void;

  /** 검색어 변경 */
  setSearchQuery: (query: string) => void;

  /**
   * 현재 필터 + 검색어를 적용한 팁 목록 반환.
   * 분과 → 카테고리 → 검색어 순서로 필터링.
   * helpfulCount 내림차순 정렬.
   */
  getFilteredTips: () => ClinicalTip[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function filterAndSearch(
  tips: ClinicalTip[],
  specialty: SpecialtyFilter,
  category: CategoryFilter,
  query: string,
): ClinicalTip[] {
  let result = tips;

  if (specialty !== 'all') {
    result = result.filter((t) => t.specialty === specialty);
  }

  if (category !== 'all') {
    result = result.filter((t) => t.category === category);
  }

  const q = query.trim().toLowerCase();
  if (q) {
    result = result.filter((t) => {
      const haystack = [
        t.title,
        t.body,
        t.specialtyKo,
        t.categoryKo,
        t.authorAlias,
        ...t.relatedGuidelineKeywords,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }

  return [...result].sort((a, b) => b.helpfulCount - a.helpfulCount);
}

// ---------------------------------------------------------------------------
// Store (persistent slice: helpfulVotes only)
// ---------------------------------------------------------------------------

export const useClinicalTipsStore = create<ClinicalTipsState>()(
  persist(
    (set, get) => ({
      helpfulVotes: {},
      specialtyFilter: 'all',
      categoryFilter: 'all',
      searchQuery: '',

      toggleHelpful: (tipId) => {
        set((s) => ({
          helpfulVotes: {
            ...s.helpfulVotes,
            [tipId]: !s.helpfulVotes[tipId],
          },
        }));
      },

      isHelpful: (tipId) => Boolean(get().helpfulVotes[tipId]),

      getHelpfulCount: (tip) => {
        const voted = get().helpfulVotes[tip.id];
        return voted ? tip.helpfulCount + 1 : tip.helpfulCount;
      },

      setSpecialtyFilter: (filter) => set({ specialtyFilter: filter }),
      setCategoryFilter: (filter) => set({ categoryFilter: filter }),
      setSearchQuery: (query) => set({ searchQuery: query }),

      getFilteredTips: () => {
        const { specialtyFilter, categoryFilter, searchQuery } = get();
        return filterAndSearch(CLINICAL_TIPS, specialtyFilter, categoryFilter, searchQuery);
      },
    }),
    {
      name: 'go.clinicalTips.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Only persist the votes — seed data and UI filters are transient
      partialize: (s) => ({ helpfulVotes: s.helpfulVotes }),
      migrate: createMigrator<ClinicalTipsState>(1, {}, 'go.clinicalTips.v1'),
      onRehydrateStorage: createSafeRehydrate<ClinicalTipsState>('go.clinicalTips.v1'),
    },
  ),
);
