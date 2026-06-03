/**
 * quizQuestions.ts — F250(행위동사 0) + 데이터 무결성 CI 가드.
 *   - 모든 stem/option/explanation 에 처방/투여/권고/시행/처치 금지(SaMD/F250).
 *   - answerIndex 는 options 범위 내, 보기는 2개 이상.
 * 미래 문항 추가/편집 시 가드가 회귀를 자동 차단.
 */
import { QUIZ_QUESTIONS } from '../quizQuestions';

const BANNED_VERBS = ['처방', '투여', '권고', '시행', '처치'];

describe('quizQuestions — F250 행위동사 0 (SaMD 가드)', () => {
  it('어떤 stem/option/explanation 에도 행위동사 없음', () => {
    for (const q of QUIZ_QUESTIONS) {
      const hay = `${q.stem} ${q.options.join(' ')} ${q.explanation}`;
      for (const v of BANNED_VERBS) {
        expect(hay.includes(v)).toBe(false);
      }
    }
  });
});

describe('quizQuestions — 데이터 무결성', () => {
  it('answerIndex 는 options 범위 내', () => {
    for (const q of QUIZ_QUESTIONS) {
      expect(q.answerIndex).toBeGreaterThanOrEqual(0);
      expect(q.answerIndex).toBeLessThan(q.options.length);
    }
  });

  it('각 문항은 보기 2개 이상 + 비어있지 않은 stem', () => {
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.stem.length).toBeGreaterThan(0);
    }
  });

  it('id 는 고유하다', () => {
    const ids = QUIZ_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
