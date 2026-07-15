/**
 * quizReview — "오답노트" Zustand store.
 *
 * 디바이스 로컬. PHI 0. 클라우드 sync 없음. persist 로 오답 문항 id 만 보관.
 *   - wrongIds: 틀린 적 있는 학습 퀴즈 문항 id (고유, persisted)
 *
 * 마스터(다시 풀어 정답) 시 해당 id 를 제거 → 오답노트에서 빠짐.
 * 순수 + 결정적 — Math.random / I/O / 네트워크 없음. 메서드는 직렬화 제외,
 * rehydrate 시 초기 정의로 병합됨.
 *
 * SaMD-safe: 시험 대비 회상 연습의 오답 추적일 뿐 — 환자 진단/치료 아님.
 * F250: 명사형 도메인(오답 / 마스터). 액션 동사 없음.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';

export interface QuizReviewState {
  /** 틀린 적 있는 문항 id (고유, persisted). */
  wrongIds: string[];

  /** 오답 id 추가(이미 있으면 무시). */
  markWrong: (id: string) => void;
  /** 마스터한 id 제거(없으면 no-op). */
  markCorrect: (id: string) => void;
  /**
   * 한 세션 결과를 일괄 반영 — 오답은 추가, 정답은 제거(마스터).
   * `answers[i]` 는 `questionIds[i]` 에 고른 보기 index(미응답은 null).
   */
  recordResult: (
    questionIds: string[],
    answers: (number | null)[],
    correctIndex: (q: string) => number,
  ) => void;
  /** 전체 비움. */
  clear: () => void;
  /** 포함 여부. */
  has: (id: string) => boolean;
}

export const useQuizReviewStore = create<QuizReviewState>()(
  persist(
    (set, get) => ({
      wrongIds: [],

      markWrong: (id) =>
        set((s) =>
          s.wrongIds.includes(id) ? s : { wrongIds: [...s.wrongIds, id] },
        ),

      markCorrect: (id) =>
        set((s) =>
          s.wrongIds.includes(id)
            ? { wrongIds: s.wrongIds.filter((x) => x !== id) }
            : s,
        ),

      recordResult: (questionIds, answers, correctIndex) =>
        set((s) => {
          const next = new Set(s.wrongIds);
          for (let i = 0; i < questionIds.length; i += 1) {
            const id = questionIds[i];
            const answer = answers[i];
            const isCorrect =
              answer !== null &&
              answer !== undefined &&
              answer === correctIndex(id);
            if (isCorrect) {
              next.delete(id);
            } else {
              next.add(id);
            }
          }
          return { wrongIds: [...next] };
        }),

      clear: () => set({ wrongIds: [] }),

      has: (id) => get().wrongIds.includes(id),
    }),
    {
      name: 'go.quiz-review.v1',
      storage: createJSONStorage(() => AsyncStorage),
      // 메서드는 직렬화에서 제외되고 rehydrate 시 초기 정의로 병합됨.
      partialize: (s) => ({ wrongIds: s.wrongIds }) as QuizReviewState,
      // MASTER_HARDENING_PLAN E2b — version + 안전 migrate/rehydrate 표준화.
      version: 1,
      migrate: createMigrator<QuizReviewState>(1, {}, 'go.quiz-review.v1'),
      onRehydrateStorage: createSafeRehydrate<QuizReviewState>('go.quiz-review.v1'),
    },
  ),
);
