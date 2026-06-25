/**
 * useGuidelineWeakAreas — 가이드라인 약점(복습했지만 잊고 있는) 훅.
 *
 * srCards 의 가이드라인 복습 카드(glreview:)를 모아 guidelineWeakAreas 로 예측 회상률이 낮은
 * 것을 도출. R325 회독(안 열어봄)과 별개 축 — 외웠다 잊음. 집계는 순수 함수 재사용.
 *
 * 저작권 0(제목 메타 + FSRS 상태만). PHI 0 · SaMD 비접촉 · F250.
 */
import { useMemo } from 'react';

import { isGuidelineReviewCard } from '@/features/guidelineReview/guidelineReviewBridge';
import {
  guidelineWeakAreas,
  type WeakArea,
} from '@/features/guidelineReview/guidelineWeakAreas';
import { useSrCardsStore } from '@/stores/srCards';

/**
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useGuidelineWeakAreas(now: Date = new Date()): WeakArea[] {
  const cards = useSrCardsStore((s) => s.cards);
  const nowMs = now.getTime();

  return useMemo(() => {
    const reviewCards = Object.values(cards)
      .filter((c) => isGuidelineReviewCard(c.refId))
      .map((c) => ({
        id: c.id,
        title: c.front,
        stability: c.stability,
        lastReview: c.lastReview,
      }));
    return guidelineWeakAreas(reviewCards, nowMs);
  }, [cards, nowMs]);
}
