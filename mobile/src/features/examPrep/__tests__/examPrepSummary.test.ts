/**
 * 시험 정조준 허브 brain — 순수·결정적. 저작권 0(스케줄 메타만).
 */
import {
  examPrepSummary,
  readinessPercent,
  type ExamPrepSummaryInput,
} from '../examPrepSummary';
import type { PeakCard } from '../examPeakSchedule';

const DAY = 86_400_000;
// KST 2026-06-10 12:00 = UTC 03:00 → '2026-06-30' 등 D-day 계산 일관.
const NOW = new Date('2026-06-10T03:00:00Z').getTime();
const card = (id: string, stability: number, lastReviewMs: number): PeakCard => ({
  id,
  stability,
  lastReview: lastReviewMs,
});
const input = (over: Partial<ExamPrepSummaryInput>): ExamPrepSummaryInput => ({
  examDateYmd: null,
  cards: [],
  nowMs: NOW,
  capacity: 20,
  ...over,
});

describe('examPrepSummary', () => {
  it('목표시험 미설정 → hasExam false, D-day/큐 없음, 준비도만', () => {
    const s = examPrepSummary(input({ examDateYmd: null, cards: [card('a', 10, NOW)] }));
    expect(s.hasExam).toBe(false);
    expect(s.dDay).toBeNull();
    expect(s.readiness).toBe(1);
    expect(s.todayCount).toBe(0);
    expect(s.todayTop).toBeNull();
  });

  it('무효 날짜 → 미설정과 동일', () => {
    const s = examPrepSummary(input({ examDateYmd: 'nope' }));
    expect(s.hasExam).toBe(false);
    expect(s.dDay).toBeNull();
  });

  it('목표시험 설정 → D-day + 위험·오늘 큐', () => {
    const due = card('due', 2, NOW - 3 * DAY);
    const s = examPrepSummary(input({ examDateYmd: '2026-06-30', cards: [due] }));
    expect(s.hasExam).toBe(true);
    expect(s.dDay).toBe(20);
    expect(s.atRiskCount).toBe(1);
    expect(s.todayCount).toBe(1);
    expect(s.todayTop?.id).toBe('due');
  });

  it('todayTop = 큐 FEFO 첫 카드', () => {
    const c1 = card('c1', 2, NOW - 4 * DAY);
    const c2 = card('c2', 2, NOW - 3 * DAY);
    const s = examPrepSummary(input({ examDateYmd: '2026-06-30', cards: [c2, c1] }));
    expect(s.todayTop?.id).toBe('c1');
  });

  it('readinessPercent 반올림', () => {
    expect(readinessPercent(0.9)).toBe(90);
    expect(readinessPercent(0.846)).toBe(85);
    expect(readinessPercent(1)).toBe(100);
  });
});
