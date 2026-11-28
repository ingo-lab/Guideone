/**
 * examPasses — 회독(pass-count) 진도 store (본과 시험 학습 OS).
 *
 * 과목별 회독 횟수만 device-local 저장. 저작권 0(횟수만, 시험/문항 본문 0). PHI 0 · SaMD 비접촉.
 * 퍼시스트 패턴은 @/stores/ddayEvents 와 동일(createJSONStorage + AsyncStorage + partialize).
 * 루프 안전: 변화 없는 작업(상한·하한·미존재)은 동일 state 반환.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { progressKey, type ExamTypeId } from '@/features/examPrep/examTaxonomy';
import type { SubjectProgress } from '@/features/examPrep/examProgress';

/** 과목 회독 상한. */
export const MAX_PASSES = 99;

export interface ExamPassesState {
  /** progressKey(examId, subject) → 진도. */
  byKey: Record<string, SubjectProgress>;
  /** 회독 +1(상한 MAX_PASSES). */
  incrementPass: (examId: ExamTypeId, subject: string) => void;
  /** 회독 −1(하한 0). */
  decrementPass: (examId: ExamTypeId, subject: string) => void;
  /** 과목 진도 제거. */
  resetSubject: (examId: ExamTypeId, subject: string) => void;
}

export const useExamPassesStore = create<ExamPassesState>()(
  persist(
    (set) => ({
      byKey: {},

      incrementPass: (examId, subject) =>
        set((s) => {
          const key = progressKey(examId, subject);
          const cur = s.byKey[key]?.passes ?? 0;
          if (cur >= MAX_PASSES) return s;
          return { byKey: { ...s.byKey, [key]: { passes: cur + 1 } } };
        }),

      decrementPass: (examId, subject) =>
        set((s) => {
          const key = progressKey(examId, subject);
          const cur = s.byKey[key]?.passes ?? 0;
          if (cur <= 0) return s;
          return { byKey: { ...s.byKey, [key]: { passes: cur - 1 } } };
        }),

      resetSubject: (examId, subject) =>
        set((s) => {
          const key = progressKey(examId, subject);
          if (!(key in s.byKey)) return s;
          const next = { ...s.byKey };
          delete next[key];
          return { byKey: next };
        }),
    }),
    {
      name: 'go.examprep.passes.v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ byKey: s.byKey }) as ExamPassesState,
    },
  ),
);
