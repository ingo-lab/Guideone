/**
 * useExamPrepSummary — "시험 정조준" 허브 요약 훅.
 *
 * ddayEvents 에서 목표시험(기종평/임종평/국시/시험 카테고리의 가장 가까운 미래 일정)을
 * 찾고, srCards 의 FSRS 카드 목록을 PeakCard[] 로 매핑해 examPrepSummary() 에 주입.
 *
 * 저작권 0: 사용자 본인 학습 메타데이터(스케줄·준비도·카드수)만. PHI 0. SaMD 비접촉. F250.
 */
import { useMemo } from 'react';

import {
  examPrepSummary,
  type ExamPrepSummary,
} from '@/features/examPrep/examPrepSummary';
import { EXAM_TYPES } from '@/features/examPrep/examTaxonomy';
import type { PeakCard } from '@/features/examPrep/examPeakSchedule';
import { useAuthStore } from '@/stores/auth';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useSrCardsStore } from '@/stores/srCards';

// ---------------------------------------------------------------------------
// 목표시험 카테고리 매처
// ---------------------------------------------------------------------------

/** EXAM_TYPES 의 shortKo 세트 + '시험' 리터럴. */
const EXAM_CATEGORY_SET: ReadonlySet<string> = new Set([
  ...EXAM_TYPES.map((e) => e.shortKo),
  '시험',
]);

function isExamCategory(category: string): boolean {
  return EXAM_CATEGORY_SET.has(category.trim());
}

// ---------------------------------------------------------------------------
// 세그먼트 → 일일 한도
// (srCards.dailyLimit() 와 동일 로직 — 순환 dep 없이 독립 유지)
// ---------------------------------------------------------------------------

const HIGH_LIMIT_SEGMENTS = new Set(['student', 'intern']);

function segmentToCapacity(segment: string | undefined): number {
  return HIGH_LIMIT_SEGMENTS.has(segment ?? '') ? 50 : 20;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useExamPrepSummary(now: Date = new Date()): ExamPrepSummary {
  // --- store selectors (primitives / stable refs only — loop-safe) ---
  const events = useDdayEventsStore((s) => s.events);
  const cards = useSrCardsStore((s) => s.cards);
  const segment = useAuthStore((s) => s.user?.segment);

  // 목표시험 = 시험 카테고리 중 가장 가까운 미래(오늘 포함) 일정의 dateYmd.
  // 하루 이상 지난 과거 일정은 skip.
  const examDateYmd = useMemo<string | null>(() => {
    const nowMs = now.getTime();
    let best: { ymd: string; ms: number } | null = null;

    for (const ev of events) {
      if (!isExamCategory(ev.category)) continue;
      // isValidYmd 는 ddayEvents.add() 에서 이미 통과됐으므로 재검사 불필요.
      // Date.UTC 로 그 날 자정(UTC) ms 를 추산해 미래 여부 판정.
      const parts = ev.dateYmd.split('-');
      const y = Number(parts[0]);
      const m = Number(parts[1]);
      const d = Number(parts[2]);
      const targetMs = Date.UTC(y, m - 1, d); // 그 날 UTC 자정
      if (targetMs < nowMs - 86_400_000) continue; // 하루 이상 지난 과거 skip
      if (best === null || targetMs < best.ms) {
        best = { ymd: ev.dateYmd, ms: targetMs };
      }
    }

    return best?.ymd ?? null;
  }, [events, now]);

  // SrCard[] → PeakCard[] 매핑 (id, stability, lastReview 만 사용)
  const peakCards = useMemo<readonly PeakCard[]>(() => {
    return Object.values(cards).map((c) => ({
      id: c.id,
      stability: c.stability,
      lastReview: c.lastReview,
    }));
  }, [cards]);

  // 세그먼트 일일 한도
  const capacity = useMemo(() => segmentToCapacity(segment), [segment]);

  // 순수 집계 — store 접근 없음
  return useMemo(
    () =>
      examPrepSummary({
        examDateYmd,
        cards: peakCards,
        nowMs: now.getTime(),
        capacity,
      }),
    [examDateYmd, peakCards, now, capacity],
  );
}
