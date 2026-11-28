/**
 * 통합 복습 큐 출처 판별 — refId 프리픽스로 시험 오답/가이드라인 복습 구분(순수). 메타만.
 */
import { cardSourceKey, cardSourceLabelKo } from '../cardSource';

describe('cardSourceKey', () => {
  it('note + wrong: → examWrong', () => {
    expect(cardSourceKey({ cardType: 'note', refId: 'wrong:n1' })).toBe('examWrong');
  });

  it('note + glreview: → guidelineReview', () => {
    expect(cardSourceKey({ cardType: 'note', refId: 'glreview:b1' })).toBe('guidelineReview');
  });

  it('note + 기타 refId → note', () => {
    expect(cardSourceKey({ cardType: 'note', refId: 'note:x' })).toBe('note');
  });

  it('비-note cardType 은 그대로', () => {
    expect(cardSourceKey({ cardType: 'guideline', refId: 'g:1' })).toBe('guideline');
    expect(cardSourceKey({ cardType: 'score', refId: 's:1' })).toBe('score');
    expect(cardSourceKey({ cardType: 'calc', refId: 'c:1' })).toBe('calc');
    expect(cardSourceKey({ cardType: 'score-case', refId: 'sc:1' })).toBe('score-case');
  });

  it('알 수 없는 cardType → note', () => {
    expect(cardSourceKey({ cardType: 'mystery', refId: 'x' })).toBe('note');
  });
});

describe('cardSourceLabelKo', () => {
  it('출처별 한국어 라벨', () => {
    expect(cardSourceLabelKo({ cardType: 'note', refId: 'wrong:1' })).toBe('시험 오답');
    expect(cardSourceLabelKo({ cardType: 'note', refId: 'glreview:1' })).toBe('가이드라인 복습');
    expect(cardSourceLabelKo({ cardType: 'guideline', refId: 'g:1' })).toBe('진료지침');
    expect(cardSourceLabelKo({ cardType: 'score', refId: 's:1' })).toBe('임상점수');
  });
});
