/**
 * DR06 — 약물 상호작용 퀵체크 Zustand Store
 *
 * 상태:
 *   - selectedDrugs: 현재 선택된 약물 ID 목록 (세션 전용, no-persist)
 *   - recentChecks: 최근 10개 약물 조합 (AsyncStorage 퍼시스트)
 *
 * 퍼시스트:
 *   - recentChecks 만 AsyncStorage 에 저장 (선택 상태는 세션 전용)
 *
 * F250: 모든 UI 문자열은 정보형/명사형. 액션 동사 절대 X.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import {
  findInteractions,
  type DrugInteraction,
} from '@/data/drugInteractions';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_RECENT_CHECKS = 10;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DrugInteractionsState {
  /** 현재 상호작용 확인을 위해 선택된 약물 ID 목록 (세션 전용). */
  selectedDrugs: string[];
  /** 최근 상호작용 확인한 약물 조합 목록 (최대 10개, 퍼시스트). */
  recentChecks: string[][];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 약물 ID 추가. 이미 선택된 경우 무시 (idempotent). */
  addDrug: (id: string) => void;
  /** 약물 ID 제거. */
  removeDrug: (id: string) => void;
  /** 선택된 약물 목록 초기화. */
  clearDrugs: () => void;
  /**
   * 현재 선택된 약물들의 상호작용 목록 반환 (derived, no setState).
   * selectedDrugs 가 2개 미만이면 빈 배열 반환.
   */
  getInteractions: () => DrugInteraction[];
  /**
   * 최근 확인 목록에 약물 조합 추가.
   * 동일한 조합(정렬 기준 동일)은 중복 저장 없이 맨 앞으로 이동.
   * 최대 MAX_RECENT_CHECKS 개 유지.
   */
  addRecentCheck: (drugIds: string[]) => void;
}

// ---------------------------------------------------------------------------
// Store (persistent slice: recentChecks only)
// ---------------------------------------------------------------------------

export const useDrugInteractionsStore = create<DrugInteractionsState>()(
  persist(
    (set, get) => ({
      selectedDrugs: [],
      recentChecks: [],

      addDrug: (id) => {
        set((s) => {
          if (s.selectedDrugs.includes(id)) return s;
          return { selectedDrugs: [...s.selectedDrugs, id] };
        });
      },

      removeDrug: (id) => {
        set((s) => ({
          selectedDrugs: s.selectedDrugs.filter((d) => d !== id),
        }));
      },

      clearDrugs: () => {
        set({ selectedDrugs: [] });
      },

      getInteractions: () => {
        return findInteractions(get().selectedDrugs);
      },

      addRecentCheck: (drugIds) => {
        if (drugIds.length < 2) return;
        // Normalize: sort so order-independent comparisons work
        const normalized = [...drugIds].sort();
        set((s) => {
          // Remove existing identical combination
          const filtered = s.recentChecks.filter(
            (check) =>
              JSON.stringify([...check].sort()) !== JSON.stringify(normalized),
          );
          // Prepend and cap at max
          const updated = [normalized, ...filtered].slice(0, MAX_RECENT_CHECKS);
          return { recentChecks: updated };
        });
      },
    }),
    {
      name: 'go.drugInteractions.v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      // Only persist recent checks — selected drugs are transient per session
      partialize: (s) => ({ recentChecks: s.recentChecks }),
      migrate: createMigrator<DrugInteractionsState>(1, {}, 'go.drugInteractions.v1'),
      onRehydrateStorage: createSafeRehydrate<DrugInteractionsState>(
        'go.drugInteractions.v1',
      ),
    },
  ),
);
