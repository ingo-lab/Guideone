/**
 * "시험 정조준" 마감-피크 스케줄러 — 순수·결정적(now·exam ms 주입). 저작권 0(스케줄 로직만).
 */
import {
  retrievability,
  predictedRecallAt,
  reviewByMs,
  examReadiness,
  examPeakQueue,
  type PeakCard,
} from '../examPeakSchedule';

const DAY = 86_400_000;
const NOW = 1_700_000_000_000; // 고정 기준 ms
const card = (id: string, stability: number, lastReviewMs: number): PeakCard => ({
  id,
  stability,
  lastReview: lastReviewMs,
});

describe('retrievability (FSRS 곡선)', () => {
  it('경과 0 → 1, 경과 늘면 감소', () => {
    expect(retrievability(10, 0)).toBe(1);
    expect(retrievability(10, 90)).toBeCloseTo(0.5, 5); // 1/(1+90/90)
    expect(retrievability(10, 90)).toBeGreaterThan(retrievability(10, 180));
  });
  it('stability 클수록 천천히 망각', () => {
    expect(retrievability(50, 90)).toBeGreaterThan(retrievability(2, 90));
  });
  it('stability ≤ 0 → 0', () => {
    expect(retrievability(0, 5)).toBe(0);
  });
});

describe('predictedRecallAt / reviewByMs', () => {
  it('오늘 복습한 카드, 곧 시험 → ~1', () => {
    expect(predictedRecallAt(card('a', 10, NOW), NOW)).toBe(1);
  });
  it('reviewByMs: target 0.9·stability 10 → +10일', () => {
    // e = 9·10·(1/0.9−1) = 90·0.1111 ≈ 10일
    expect(reviewByMs(card('a', 10, NOW), 0.9)).toBeCloseTo(NOW + 10 * DAY, -6);
  });
});

describe('examReadiness', () => {
  it('카드 없으면 1', () => {
    expect(examReadiness([], NOW + 20 * DAY)).toBe(1);
  });
  it('시험일 예측 회상 평균', () => {
    const r = examReadiness([card('a', 10, NOW), card('b', 10, NOW)], NOW + 90 * DAY);
    expect(r).toBeCloseTo(0.5, 5); // 둘 다 90일 후 0.5
  });
});

describe('examPeakQueue (마감-피크 + JIT/FEFO)', () => {
  it('FEFO 정렬 + capacity 컷 — 더 먼저 잊힐 카드 먼저', () => {
    const c1 = card('c1', 2, NOW - 3 * DAY); // review-by ≈ NOW-1일(지남)
    const c2 = card('c2', 2, NOW - 2 * DAY); // review-by ≈ NOW(오늘)
    const res = examPeakQueue([c2, c1], NOW + 20 * DAY, NOW, 1);
    expect(res.atRiskCount).toBe(2); // 둘 다 시험일 예측 < 0.9
    expect(res.queue.map((c) => c.id)).toEqual(['c1']); // FEFO: c1 먼저, capacity 1
  });

  it('JIT — 시험이 멀고 카드가 아직 강하면 오늘 큐 비움(일찍 복습 X)', () => {
    const fresh = card('f', 50, NOW); // review-by ≈ NOW+50일
    const res = examPeakQueue([fresh], NOW + 365 * DAY, NOW, 20);
    expect(res.atRiskCount).toBe(1); // 1년 뒤엔 잊힘
    expect(res.queue).toHaveLength(0); // 그러나 오늘 복습할 필요 X(JIT)
  });

  it('시험일 과거 → 큐 빈 채(준비도·위험수는 보고)', () => {
    const c = card('c', 2, NOW - 5 * DAY);
    const res = examPeakQueue([c], NOW - DAY, NOW, 20);
    expect(res.queue).toHaveLength(0);
  });

  it('capacity 0 → 큐 빈 채', () => {
    const c = card('c', 2, NOW - 3 * DAY);
    expect(examPeakQueue([c], NOW + 20 * DAY, NOW, 0).queue).toHaveLength(0);
  });

  it('빈 카드 → readiness 1, 위험 0, 큐 []', () => {
    const res = examPeakQueue([], NOW + 20 * DAY, NOW, 20);
    expect(res).toEqual({ readiness: 1, atRiskCount: 0, queue: [] });
  });
});
