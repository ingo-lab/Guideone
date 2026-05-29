/**
 * Round 196 — DR04 인수인계 체크리스트 진행 상태 Store
 *
 * 설계 원칙:
 *   - persist 없음 — 매 세션 초기화 (인수인계는 매번 새 이벤트).
 *   - PHI 없음 — 체크 상태는 boolean 플래그만. 환자 데이터 저장 없음.
 *   - 불변성 유지 — 모든 상태 업데이트는 새 객체 반환.
 */

import { create } from 'zustand';

import {
  HANDOFF_TEMPLATES,
  countTotalItems,
  type HandoffTemplate,
} from '@/data/handoffChecklists';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface HandoffProgressState {
  selectedTemplateId: string | null;
  checkedItems: Record<string, boolean>;

  // Actions
  selectTemplate: (id: string) => void;
  toggleItem: (itemId: string) => void;
  resetAll: () => void;
  getProgress: () => { checked: number; total: number; fraction: number };
  getSelectedTemplate: () => HandoffTemplate | null;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useHandoffProgressStore = create<HandoffProgressState>((set, get) => ({
  selectedTemplateId: null,
  checkedItems: {},

  selectTemplate(id: string) {
    set({ selectedTemplateId: id, checkedItems: {} });
  },

  toggleItem(itemId: string) {
    set((state) => ({
      checkedItems: {
        ...state.checkedItems,
        [itemId]: !state.checkedItems[itemId],
      },
    }));
  },

  resetAll() {
    set({ checkedItems: {} });
  },

  getProgress() {
    const state = get();
    const template = HANDOFF_TEMPLATES.find((t) => t.id === state.selectedTemplateId);
    const total = template ? countTotalItems(template) : 0;
    const checked = Object.values(state.checkedItems).filter(Boolean).length;
    const fraction = total > 0 ? checked / total : 0;
    return { checked, total, fraction };
  },

  getSelectedTemplate() {
    const id = get().selectedTemplateId;
    if (!id) return null;
    return HANDOFF_TEMPLATES.find((t) => t.id === id) ?? null;
  },
}));
