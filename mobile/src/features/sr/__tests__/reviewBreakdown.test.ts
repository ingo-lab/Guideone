/**
 * 통합 복습 큐 출처별 분해(순수). 메타 카운트만.
 */
import { reviewSourceBreakdown } from '../reviewBreakdown';
import type { CardSourceInput } from '../cardSource';

const card = (cardType: string, refId: string): CardSourceInput => ({ cardType, refId });

describe('reviewSourceBreakdown', () => {
  it('빈 입력 → total 0, counts []', () => {
    expect(reviewSourceBreakdown([])).toEqual({ total: 0, counts: [] });
  });

  it('출처별 카운트 + 총합', () => {
    const b = reviewSourceBreakdown([
      card('note', 'wrong:1'),
      card('note', 'wrong:2'),
      card('note', 'glreview:1'),
      card('guideline', 'g:1'),
      card('score', 's:1'),
    ]);
    expect(b.total).toBe(5);
    const map = Object.fromEntries(b.counts.map((c) => [c.source, c.count]));
    expect(map).toEqual({ examWrong: 2, guidelineReview: 1, guideline: 1, score: 1 });
  });

  it('표시 순서 고정 — 학습 루프(시험·가이드라인) 먼저', () => {
    const b = reviewSourceBreakdown([
      card('score', 's:1'),
      card('note', 'glreview:1'),
      card('note', 'wrong:1'),
    ]);
    expect(b.counts.map((c) => c.source)).toEqual([
      'examWrong',
      'guidelineReview',
      'score',
    ]);
  });

  it('0인 출처는 제외', () => {
    const b = reviewSourceBreakdown([card('note', 'wrong:1')]);
    expect(b.counts).toEqual([{ source: 'examWrong', count: 1 }]);
  });
});
