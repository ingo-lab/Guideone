/**
 * useExamAnalysis — 준비도 분석 훅.
 *
 * useExamPrepSummary 와 동일한 목표시험·카드 셀렉터(examPrepInputs)를 쓰되, examPasses 의
 * 과목별 회독(byKey)을 더해 buildExamAnalysis() 로 시간축(준비도) + 과목축(병목)을 합성.
 *
 * 저작권 0: 사용자 본인 스케줄·카드·회독 메타만. PHI 0. SaMD 비접촉. F250.
 */
import { useMemo } from 'react';

import {
  buildExamAnalysis,
  type ExamAnalysis,
} from '@/features/examPrep/examAnalysis';
import {
  segmentDailyCapacity,
  selectExamDateYmd,
  toPeakCards,
} from '@/features/examPrep/examPrepInputs';
import type { ExamTypeId } from '@/features/examPrep/examTaxonomy';
import { useAuthStore } from '@/stores/auth';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useExamPassesStore } from '@/stores/examPasses';
import { useSrCardsStore } from '@/stores/srCards';

/**
 * @param examId 분석 대상 시험 종류(회독 byKey 의 키 네임스페이스).
 * @param now 주입 가능한 기준 시각(테스트·렌더 안정화). 기본 new Date().
 */
export function useExamAnalysis(
  examId: ExamTypeId,
  now: Date = new Date(),
): ExamAnalysis {
  const events = useDdayEventsStore((s) => s.events);
  const cards = useSrCardsStore((s) => s.cards);
  const segment = useAuthStore((s) => s.user?.segment);
  const byKey = useExamPassesStore((s) => s.byKey);
  const nowMs = now.getTime();

  const examDateYmd = useMemo(() => selectExamDateYmd(events, nowMs), [events, nowMs]);
  const peakCards = useMemo(() => toPeakCards(cards), [cards]);
  const capacity = useMemo(() => segmentDailyCapacity(segment), [segment]);

  return useMemo(
    () =>
      buildExamAnalysis(
        { examDateYmd, cards: peakCards, nowMs, capacity },
        examId,
        byKey,
      ),
    [examDateYmd, peakCards, nowMs, capacity, examId, byKey],
  );
}
