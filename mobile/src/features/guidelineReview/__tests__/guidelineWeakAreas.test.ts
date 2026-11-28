/**
 * 가이드라인 약점 분석 — 복습했지만 회상률 낮은 가이드라인(순수). 제목 메타+FSRS 상태만.
 */
import { guidelineWeakAreas, type WeakAreaInput } from '../guidelineWeakAreas';
import { retrievability } from '@/features/examPrep/examPeakSchedule';

const NOW = 1_700_000_000_000;
const DAY = 86_400_000;

function card(over: Partial<WeakAreaInput> = {}): WeakAreaInput {
  return { id: 'c1', title: '지침', stability: 5, lastReview: NOW, ...over };
}

describe('guidelineWeakAreas', () => {
  it('막 복습(elapsed 0) → 회상률 ~1 → 약점 아님', () => {
    const out = guidelineWeakAreas([card({ stability: 5, lastReview: NOW })], NOW);
    expect(out).toEqual([]);
  });

  it('오래 지나 회상률 < 0.7 → 약점', () => {
    // stability 5, elapsed 30일 → retrievability 낮음
    const w = guidelineWeakAreas(
      [card({ id: 'old', stability: 5, lastReview: NOW - 30 * DAY })],
      NOW,
    );
    expect(w).toHaveLength(1);
    expect(w[0]?.id).toBe('old');
    expect(w[0]?.recall).toBeLessThan(0.7);
  });

  it('회상률 오름차순(가장 약한 것 먼저), 상한 max', () => {
    const cards = [
      card({ id: 'a', stability: 3, lastReview: NOW - 20 * DAY }),
      card({ id: 'b', stability: 3, lastReview: NOW - 60 * DAY }), // 더 약함
      card({ id: 'c', stability: 3, lastReview: NOW - 40 * DAY }),
    ];
    const w = guidelineWeakAreas(cards, NOW, 0.9, 2);
    expect(w).toHaveLength(2);
    expect(w[0]?.id).toBe('b'); // 가장 오래됨 = 가장 약함
    // recall 오름차순
    expect(w[0]!.recall).toBeLessThanOrEqual(w[1]!.recall);
  });

  it('recall = examPeakSchedule.retrievability 와 동일 식', () => {
    const w = guidelineWeakAreas(
      [card({ stability: 4, lastReview: NOW - 10 * DAY })],
      NOW,
      1.0, // 전부 포함
    );
    expect(w[0]?.recall).toBeCloseTo(retrievability(4, 10), 5);
  });
});
