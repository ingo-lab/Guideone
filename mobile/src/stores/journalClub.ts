/**
 * CP02 — 저널클럽 체크리스트 Zustand Store
 *
 * 상태:
 *   - selectedChecklistId: 현재 선택된 연구 유형 ID
 *   - answeredQuestions: 체크된 질문 ID 목록 (Record<string, boolean>)
 *
 * 퍼시스트 없음 — 세션 간 상태 유지하지 않음.
 * 체크리스트는 저널클럽 세션 내 임시 작업 도구.
 */

import { create } from 'zustand';

import { JOURNAL_CLUB_CHECKLISTS } from '@/data/journalClubChecklists';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface JournalClubState {
  /** 현재 선택된 연구 유형 ID */
  selectedChecklistId: string;

  /** 체크된 질문 ID: Record<questionId, boolean> */
  answeredQuestions: Record<string, boolean>;

  // ── Actions ────────────────────────────────────────────────────────────────

  /** 연구 유형 선택 */
  selectChecklist: (id: string) => void;

  /** 질문 체크 상태 토글 */
  toggleQuestion: (questionId: string) => void;

  /** 현재 체크리스트의 체크된 개수 및 총 개수 반환 */
  getProgress: () => { answered: number; total: number };

  /** 현재 체크리스트의 모든 체크 상태 초기화 */
  resetAll: () => void;
}

// ---------------------------------------------------------------------------
// Store (no persistence — checklist state is ephemeral per journal club session)
// ---------------------------------------------------------------------------

export const useJournalClubStore = create<JournalClubState>((set, get) => ({
  selectedChecklistId: JOURNAL_CLUB_CHECKLISTS[0].id,
  answeredQuestions: {},

  selectChecklist: (id) => {
    set({ selectedChecklistId: id });
  },

  toggleQuestion: (questionId) => {
    set((s) => ({
      answeredQuestions: {
        ...s.answeredQuestions,
        [questionId]: !s.answeredQuestions[questionId],
      },
    }));
  },

  getProgress: () => {
    const { selectedChecklistId, answeredQuestions } = get();
    const checklist = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === selectedChecklistId);
    if (!checklist) return { answered: 0, total: 0 };

    const total = checklist.questions.length;
    const answered = checklist.questions.filter((q) => answeredQuestions[q.id]).length;
    return { answered, total };
  },

  resetAll: () => {
    const { selectedChecklistId } = get();
    const checklist = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === selectedChecklistId);
    if (!checklist) return;

    const cleared = checklist.questions.reduce<Record<string, boolean>>((acc, q) => {
      acc[q.id] = false;
      return acc;
    }, {});

    set((s) => ({
      answeredQuestions: { ...s.answeredQuestions, ...cleared },
    }));
  },
}));
