/**
 * useGuidelineAccess — 가이드라인 회독 진도 훅.
 *
 * bookmarks store 의 가이드라인 북마크 열람 신호(accessCount·lastAccessedAt)를 모아
 * aggregateGuidelineAccess() 로 집계. 자동 신호라 사용자 입력 0.
 *
 * 저작권 0: 제목(메타)+열람 횟수/시각만. PHI 0. SaMD 비접촉. F250. 집계는 순수 함수 재사용.
 */
import { useMemo } from 'react';

import {
  aggregateGuidelineAccess,
  type GuidelineAccessSummary,
} from '@/features/guidelineReview/guidelineAccessProgress';
import { useBookmarksStore } from '@/stores/bookmarks';

/**
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useGuidelineAccess(now: Date = new Date()): GuidelineAccessSummary {
  const entriesById = useBookmarksStore((s) => s.entriesById);
  const nowMs = now.getTime();

  return useMemo(() => {
    const inputs = Object.values(entriesById)
      .filter((e) => e.targetType === 'guideline')
      .map((e) => ({
        bookmarkId: e.id,
        title: e.titleSnapshot ?? e.targetId,
        accessCount: e.accessCount,
        lastAccessedAt: e.lastAccessedAt,
      }));
    return aggregateGuidelineAccess(inputs, nowMs);
  }, [entriesById, nowMs]);
}
