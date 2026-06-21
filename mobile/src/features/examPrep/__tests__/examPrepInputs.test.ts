/**
 * examPrepInputs — store→순수입력 셀렉터(목표시험·카드·세그먼트 한도). 콘텐츠 0.
 */
import {
  isExamCategory,
  segmentDailyCapacity,
  selectExamDateYmd,
  toPeakCards,
} from '../examPrepInputs';

describe('segmentDailyCapacity', () => {
  it('student·intern → 50, 그 외 → 20', () => {
    expect(segmentDailyCapacity('student')).toBe(50);
    expect(segmentDailyCapacity('intern')).toBe(50);
    expect(segmentDailyCapacity('r2')).toBe(20);
    expect(segmentDailyCapacity(undefined)).toBe(20);
    expect(segmentDailyCapacity(null)).toBe(20);
  });
});

describe('isExamCategory', () => {
  it('시험 약칭 + "시험" 만 인정(공백 정리)', () => {
    expect(isExamCategory('기종평')).toBe(true);
    expect(isExamCategory(' 국시 ')).toBe(true);
    expect(isExamCategory('시험')).toBe(true);
    expect(isExamCategory('당직')).toBe(false);
  });
});

describe('selectExamDateYmd', () => {
  const NOW = Date.UTC(2026, 5, 22); // 2026-06-22

  it('시험 카테고리 중 가장 가까운 미래 일정', () => {
    const events = [
      { category: '당직', dateYmd: '2026-06-25' }, // 시험 아님 → skip
      { category: '국시', dateYmd: '2026-12-01' },
      { category: '기종평', dateYmd: '2026-07-10' }, // 더 가까움
    ];
    expect(selectExamDateYmd(events, NOW)).toBe('2026-07-10');
  });

  it('하루 이상 지난 과거는 skip', () => {
    const events = [{ category: '국시', dateYmd: '2026-06-01' }];
    expect(selectExamDateYmd(events, NOW)).toBeNull();
  });

  it('시험 일정 없으면 null', () => {
    expect(selectExamDateYmd([{ category: '실습', dateYmd: '2026-07-01' }], NOW)).toBeNull();
  });
});

describe('toPeakCards', () => {
  it('Record → PeakCard[] (id·stability·lastReview 만)', () => {
    const cards = {
      a: { id: 'a', stability: 5, lastReview: 100, extra: 'x' },
      b: { id: 'b', stability: 2, lastReview: 200 },
    };
    const peak = toPeakCards(cards);
    expect(peak).toHaveLength(2);
    expect(peak[0]).toEqual({ id: 'a', stability: 5, lastReview: 100 });
  });
});
