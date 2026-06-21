/**
 * useExamPrepSummary — "시험 정조준" 허브 요약 훅.
 *
 * ddayEvents 에서 목표시험(시험 카테고리의 가장 가까운 미래 일정)을 찾고, srCards 의 FSRS
 * 카드를 PeakCard[] 로 매핑해 examPrepSummary() 에 주입. 셀렉터는 examPrepInputs 공유 헬퍼.
 *
 * 저작권 0: 사용자 본인 학습 메타데이터(스케줄·준비도·카드수)만. PHI 0. SaMD 비접촉. F250.
 */
import { useMemo } from 'react';

import {
  examPrepSummary,
  type ExamPrepSummary,
} from '@/features/examPrep/examPrepSummary';
import {
  segmentDailyCapacity,
  selectExamDateYmd,
  toPeakCards,
} from '@/features/examPrep/examPrepInputs';
import { useAuthStore } from '@/stores/auth';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useSrCardsStore } from '@/stores/srCards';

/**
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useExamPrepSummary(now: Date = new Date()): ExamPrepSummary {
  // --- store selectors (primitives / stable refs only — loop-safe) ---
  const events = useDdayEventsStore((s) => s.events);
  const cards = useSrCardsStore((s) => s.cards);
  const segment = useAuthStore((s) => s.user?.segment);
  const nowMs = now.getTime();

  const examDateYmd = useMemo(() => selectExamDateYmd(events, nowMs), [events, nowMs]);
  const peakCards = useMemo(() => toPeakCards(cards), [cards]);
  const capacity = useMemo(() => segmentDailyCapacity(segment), [segment]);

  // 순수 집계 — store 접근 없음
  return useMemo(
    () => examPrepSummary({ examDateYmd, cards: peakCards, nowMs, capacity }),
    [examDateYmd, peakCards, nowMs, capacity],
  );
}
