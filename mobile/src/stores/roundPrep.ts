/**
 * DR08 — 교수 라운드 프렙 Zustand Store
 *
 * 상태:
 *   - completedItems: Record<templateId, itemId[]>
 *     세션 내 임시 진행률 — 퍼시스트 없음 (앱 재시작 시 초기화).
 *   - favoriteTemplates: string[]
 *     퍼시스트 (AsyncStorage key: go.roundPrep.v1).
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { ROUND_PREP_TEMPLATES } from '@/data/roundPrep';
import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface RoundPrepState {
  /** 완료된 항목: templateId → 완료된 itemId 배열 (세션 임시) */
  completedItems: Record<string, string[]>;

  /** 즐겨찾기 템플릿 ID 목록 (퍼시스트) */
  favoriteTemplates: string[];

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 항목 체크/해제 토글 */
  toggleItem: (templateId: string, itemId: string) => void;

  /** 특정 항목 완료 여부 반환 */
  isItemCompleted: (templateId: string, itemId: string) => boolean;

  /** 템플릿의 진행률 반환 */
  getProgress: (templateId: string) => { completed: number; total: number };

  /** 즐겨찾기 추가 */
  addFavorite: (templateId: string) => void;

  /** 즐겨찾기 제거 */
  removeFavorite: (templateId: string) => void;

  /** 즐겨찾기 여부 반환 */
  isFavorite: (templateId: string) => boolean;

  /** 템플릿 체크리스트 초기화 */
  resetTemplate: (templateId: string) => void;
}

// ---------------------------------------------------------------------------
// Persist layer for favoriteTemplates only
// We use a custom partialize to persist only favorites, not completedItems.
// ---------------------------------------------------------------------------

interface PersistedShape {
  favoriteTemplates: string[];
}

export const useRoundPrepStore = create<RoundPrepState>()(
  persist(
    (set, get) => ({
      completedItems: {},
      favoriteTemplates: [],

      toggleItem: (templateId, itemId) => {
        set((s) => {
          const current = s.completedItems[templateId] ?? [];
          const isCompleted = current.includes(itemId);
          const updated = isCompleted
            ? current.filter((id) => id !== itemId)
            : [...current, itemId];
          return {
            completedItems: {
              ...s.completedItems,
              [templateId]: updated,
            },
          };
        });
      },

      isItemCompleted: (templateId, itemId) => {
        const { completedItems } = get();
        return (completedItems[templateId] ?? []).includes(itemId);
      },

      getProgress: (templateId) => {
        const { completedItems } = get();
        const template = ROUND_PREP_TEMPLATES.find((t) => t.id === templateId);
        if (!template) return { completed: 0, total: 0 };

        const total = template.prepItems.length;
        const completed = (completedItems[templateId] ?? []).length;
        return { completed, total };
      },

      addFavorite: (templateId) => {
        set((s) => {
          if (s.favoriteTemplates.includes(templateId)) return s;
          return { favoriteTemplates: [...s.favoriteTemplates, templateId] };
        });
      },

      removeFavorite: (templateId) => {
        set((s) => ({
          favoriteTemplates: s.favoriteTemplates.filter((id) => id !== templateId),
        }));
      },

      isFavorite: (templateId) => {
        return get().favoriteTemplates.includes(templateId);
      },

      resetTemplate: (templateId) => {
        set((s) => ({
          completedItems: {
            ...s.completedItems,
            [templateId]: [],
          },
        }));
      },
    }),
    {
      name: 'go.roundPrep.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist favorites; completedItems is session-only
      partialize: (state): PersistedShape => ({
        favoriteTemplates: state.favoriteTemplates,
      }),
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<RoundPrepState>(1, {}, 'go.roundPrep.v1'),
      onRehydrateStorage: createSafeRehydrate<RoundPrepState>('go.roundPrep.v1'),
    },
  ),
);
