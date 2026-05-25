/**
 * CP01 — 케이스 발표 체크리스트 Zustand Store
 *
 * 상태:
 *   - selectedTemplateId: 현재 선택된 템플릿 ID
 *   - checkedItems: 체크된 항목 ID → boolean Record
 *
 * 퍼시스트 없음 — 세션마다 초기화 (발표 준비 도구 특성상 매번 새로 시작).
 */

import { create } from 'zustand';

import {
  CASE_PRESENTATION_TEMPLATES,
  getTotalItemCount,
  type CasePresentationTemplate,
} from '@/data/casePresentationTemplates';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CasePresentationProgress {
  checked: number;
  total: number;
}

interface CasePresentationState {
  /** 현재 선택된 템플릿 ID */
  selectedTemplateId: string;

  /** 체크된 항목 ID → true Record */
  checkedItems: Record<string, boolean>;

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 특정 항목 체크 토글 */
  toggleItem: (itemId: string) => void;

  /** 모든 체크 초기화 */
  resetAll: () => void;

  /** 템플릿 변경 (체크 상태 초기화 포함) */
  selectTemplate: (templateId: string) => void;

  /** 현재 템플릿 기준 진행 상황 반환 */
  getProgress: () => CasePresentationProgress;

  /** 현재 선택된 템플릿 객체 반환 */
  getCurrentTemplate: () => CasePresentationTemplate;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

const DEFAULT_TEMPLATE_ID = CASE_PRESENTATION_TEMPLATES[0]?.id ?? 'im-general';

export const useCasePresentationStore = create<CasePresentationState>()((set, get) => ({
  selectedTemplateId: DEFAULT_TEMPLATE_ID,
  checkedItems: {},

  toggleItem: (itemId) => {
    set((s) => ({
      checkedItems: {
        ...s.checkedItems,
        [itemId]: !s.checkedItems[itemId],
      },
    }));
  },

  resetAll: () => {
    set({ checkedItems: {} });
  },

  selectTemplate: (templateId) => {
    set({ selectedTemplateId: templateId, checkedItems: {} });
  },

  getProgress: () => {
    const { selectedTemplateId, checkedItems } = get();
    const template = CASE_PRESENTATION_TEMPLATES.find((t) => t.id === selectedTemplateId);
    if (!template) return { checked: 0, total: 0 };

    const total = getTotalItemCount(template);
    const checked = Object.values(checkedItems).filter(Boolean).length;
    return { checked, total };
  },

  getCurrentTemplate: () => {
    const { selectedTemplateId } = get();
    return (
      CASE_PRESENTATION_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
      CASE_PRESENTATION_TEMPLATES[0]!
    );
  },
}));
