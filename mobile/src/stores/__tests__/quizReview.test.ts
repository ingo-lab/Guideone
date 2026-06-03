/**
 * quizReview — "오답노트" Zustand store 단위 테스트.
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 wrongIds
 *   2. markWrong — 오답 id 추가
 *   3. markWrong — 중복 id 추가 안 함 (no-dup)
 *   4. markCorrect — 마스터한 id 제거
 *   5. markCorrect — 없는 id 제거는 no-op
 *   6. has — 포함 여부 조회
 *   7. recordResult — 오답만 누적, 정답은 제거(마스터 반영)
 *   8. clear — 전체 비움
 *
 * 디바이스 로컬. PHI 0. 순수 + 결정적. 메서드는 reset 대상 아님.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useQuizReviewStore } from '../quizReview';

function resetStore() {
  useQuizReviewStore.setState((s) => ({ ...s, wrongIds: [] }));
}

beforeEach(resetStore);

describe('quizReview store', () => {
  it('초기 상태는 빈 wrongIds', () => {
    expect(useQuizReviewStore.getState().wrongIds).toEqual([]);
  });

  describe('markWrong', () => {
    it('오답 id 를 추가한다', () => {
      useQuizReviewStore.getState().markWrong('qz-001');
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001']);
    });

    it('이미 있는 id 는 중복 추가하지 않는다 (no-dup)', () => {
      const { markWrong } = useQuizReviewStore.getState();
      markWrong('qz-001');
      markWrong('qz-001');
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001']);
    });

    it('서로 다른 id 는 모두 누적한다', () => {
      const { markWrong } = useQuizReviewStore.getState();
      markWrong('qz-001');
      markWrong('qz-002');
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001', 'qz-002']);
    });
  });

  describe('markCorrect', () => {
    it('마스터한 id 를 제거한다', () => {
      const { markWrong, markCorrect } = useQuizReviewStore.getState();
      markWrong('qz-001');
      markWrong('qz-002');
      markCorrect('qz-001');
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-002']);
    });

    it('없는 id 제거는 no-op', () => {
      const { markWrong, markCorrect } = useQuizReviewStore.getState();
      markWrong('qz-001');
      markCorrect('qz-999');
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001']);
    });
  });

  describe('has', () => {
    it('포함된 id 는 true, 없는 id 는 false', () => {
      useQuizReviewStore.getState().markWrong('qz-001');
      expect(useQuizReviewStore.getState().has('qz-001')).toBe(true);
      expect(useQuizReviewStore.getState().has('qz-002')).toBe(false);
    });
  });

  describe('recordResult', () => {
    const correctIndex = (q: string): number => {
      const table: Record<string, number> = {
        'qz-001': 2,
        'qz-002': 1,
        'qz-003': 0,
      };
      return table[q] ?? 0;
    };

    it('오답만 wrongIds 에 누적한다', () => {
      useQuizReviewStore
        .getState()
        .recordResult(['qz-001', 'qz-002'], [0, 1], correctIndex); // qz-001 틀림, qz-002 맞음
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001']);
    });

    it('null 답안은 오답으로 본다', () => {
      useQuizReviewStore
        .getState()
        .recordResult(['qz-001'], [null], correctIndex);
      expect(useQuizReviewStore.getState().wrongIds).toEqual(['qz-001']);
    });

    it('다시 풀어 맞히면 기존 오답을 제거한다 (마스터)', () => {
      const s = useQuizReviewStore.getState();
      s.markWrong('qz-001');
      s.recordResult(['qz-001'], [2], correctIndex); // 이번엔 정답
      expect(useQuizReviewStore.getState().wrongIds).toEqual([]);
    });
  });

  describe('clear', () => {
    it('전체를 비운다', () => {
      const { markWrong, clear } = useQuizReviewStore.getState();
      markWrong('qz-001');
      markWrong('qz-002');
      clear();
      expect(useQuizReviewStore.getState().wrongIds).toEqual([]);
    });
  });
});
