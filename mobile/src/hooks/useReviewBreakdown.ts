/**
 * useReviewBreakdown — 오늘 복습 큐의 출처별 분해 훅.
 *
 * srCards 의 due 카드(state='new' || nextReview<=now, srCards.dueToday 와 동일 술어)를
 * reviewSourceBreakdown 으로 출처별 집계. 시험 정조준·오답·가이드라인·임상점수가 한 큐에
 * 섞이므로 구성을 한눈에. 집계는 순수 함수 재사용.
 *
 * 저작권 0(메타 카운트만). PHI 0 · SaMD 비접촉 · F250.
 */
import { useMemo } from 'react';

import {
  reviewSourceBreakdown,
  type ReviewBreakdown,
} from '@/features/sr/reviewBreakdown';
import { useSrCardsStore } from '@/stores/srCards';

/**
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useReviewBreakdown(now: Date = new Date()): ReviewBreakdown {
  const cards = useSrCardsStore((s) => s.cards);
  const nowMs = now.getTime();

  return useMemo(() => {
    const due = Object.values(cards).filter(
      (c) => c.state === 'new' || c.nextReview <= nowMs,
    );
    return reviewSourceBreakdown(due);
  }, [cards, nowMs]);
}
