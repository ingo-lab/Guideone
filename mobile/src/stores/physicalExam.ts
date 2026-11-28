/**
 * MS01 — 신체 진찰 가이드 Zustand Store
 *
 * 상태:
 *   - checkedSteps: Record<guideId, stepId[]>
 *     세션 내 임시 진행률 — 퍼시스트 없음 (앱 재시작 시 초기화).
 *   - favoriteGuides: string[]
 *     퍼시스트 (AsyncStorage key: go.physicalExam.v1).
 *
 * 설계 원칙:
 *   - PHI 없음 — 체크 상태는 stepId 플래그만. 환자 데이터 저장 없음.
 *   - 불변성 유지 — 모든 상태 업데이트는 새 객체 반환.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { PHYSICAL_EXAM_GUIDES } from '@/data/physicalExam';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface PhysicalExamState {
  /** 체크된 단계: guideId → stepId 배열 (세션 임시, 퍼시스트 없음) */
  checkedSteps: Record<string, string[]>;

  /** 즐겨찾기 가이드 ID 목록 (퍼시스트) */
  favoriteGuides: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 단계 체크/해제 토글 */
  toggleStep: (guideId: string, stepId: string) => void;

  /** 특정 단계 체크 여부 반환 */
  isStepChecked: (guideId: string, stepId: string) => boolean;

  /** 가이드의 진행률 반환 */
  getProgress: (guideId: string) => { checked: number; total: number };

  /** 가이드 체크리스트 초기화 */
  resetGuide: (guideId: string) => void;

  /** 즐겨찾기 추가 (idempotent) */
  addFavorite: (id: string) => void;

  /** 즐겨찾기 제거 */
  removeFavorite: (id: string) => void;

  /** 즐겨찾기 여부 반환 */
  isFavorite: (id: string) => boolean;
}

// ---------------------------------------------------------------------------
// Persist layer for favoriteGuides only
// partialize: checkedSteps 는 세션 임시 — 퍼시스트하지 않음.
// ---------------------------------------------------------------------------

interface PersistedShape {
  favoriteGuides: string[];
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const usePhysicalExamStore = create<PhysicalExamState>()(
  persist(
    (set, get) => ({
      checkedSteps: {},
      favoriteGuides: [],

      toggleStep: (guideId, stepId) => {
        set((s) => {
          const current = s.checkedSteps[guideId] ?? [];
          const isChecked = current.includes(stepId);
          const updated = isChecked
            ? current.filter((id) => id !== stepId)
            : [...current, stepId];
          return {
            checkedSteps: {
              ...s.checkedSteps,
              [guideId]: updated,
            },
          };
        });
      },

      isStepChecked: (guideId, stepId) => {
        const { checkedSteps } = get();
        return (checkedSteps[guideId] ?? []).includes(stepId);
      },

      getProgress: (guideId) => {
        const { checkedSteps } = get();
        const guide = PHYSICAL_EXAM_GUIDES.find((g) => g.id === guideId);
        if (!guide) return { checked: 0, total: 0 };

        const total = guide.steps.length;
        const checked = (checkedSteps[guideId] ?? []).length;
        return { checked, total };
      },

      resetGuide: (guideId) => {
        set((s) => ({
          checkedSteps: {
            ...s.checkedSteps,
            [guideId]: [],
          },
        }));
      },

      addFavorite: (id) => {
        set((s) => {
          if (s.favoriteGuides.includes(id)) return s;
          return { favoriteGuides: [...s.favoriteGuides, id] };
        });
      },

      removeFavorite: (id) => {
        set((s) => ({
          favoriteGuides: s.favoriteGuides.filter((g) => g !== id),
        }));
      },

      isFavorite: (id) => {
        return get().favoriteGuides.includes(id);
      },
    }),
    {
      name: 'go.physicalExam.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist favorites; checkedSteps is session-only
      partialize: (state): PersistedShape => ({
        favoriteGuides: state.favoriteGuides,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<PhysicalExamState>(1, {}, 'go.physicalExam.v1'),
      onRehydrateStorage: createSafeRehydrate<PhysicalExamState>('go.physicalExam.v1'),
    },
  ),
);
