/**
 * examPrepSummary.ts — "시험 정조준" 허브 brain (순수 집계).
 *
 * 목표시험(D-day) + FSRS 카드 → 허브 카드가 보여줄 요약: 준비도·위험 카드수·오늘 정조준 큐.
 * educere "오늘 한 문제"(랜덤)와 달리 todayTop = *내 시험일 기준 가장 위험한 복습 1장*(JIT/FEFO).
 *
 * 순수·결정적: store 미접근(입력 주입) → 테스트 가능. 저작권 0(스케줄 메타만). PHI 0 · F250.
 */
import { daysUntil } from '@/features/dday/ddayCalc';
import {
  examPeakQueue,
  examReadiness,
  type PeakCard,
} from './examPeakSchedule';

const MS_PER_DAY = 86_400_000;

export interface ExamPrepSummaryInput {
  /** 목표시험 날짜 'YYYY-MM-DD'. 미설정/무효면 null. */
  examDateYmd: string | null;
  /** 사용자 FSRS 카드(srCards 에서 매핑). */
  cards: readonly PeakCard[];
  /** 기준 시각 ms. */
  nowMs: number;
  /** 오늘 정조준 큐 상한(srCards 세그먼트 일일한도). */
  capacity: number;
}

export interface ExamPrepSummary {
  /** 목표시험 설정 여부. */
  hasExam: boolean;
  /** 시험까지 남은 일수(D-day). 미설정 null. */
  dDay: number | null;
  /** 시험일 예측 회상 평균(0–1) = 준비도. */
  readiness: number;
  /** 시험 전 망각 위험 카드수. */
  atRiskCount: number;
  /** 오늘 정조준 큐 길이. */
  todayCount: number;
  /** 오늘의 정조준 한 장(가장 먼저 잊힐 카드). 없으면 null. */
  todayTop: PeakCard | null;
}

/**
 * 허브 요약 산출. 결정적·순수.
 * - 목표시험 미설정: 준비도(now 기준)만, D-day/큐 없음.
 * - 설정: D-day + 시험일 기준 준비도·위험·오늘 큐(examPeakQueue).
 */
export function examPrepSummary(input: ExamPrepSummaryInput): ExamPrepSummary {
  const { examDateYmd, cards, nowMs, capacity } = input;
  const dDay = examDateYmd ? daysUntil(examDateYmd, nowMs) : null;

  if (dDay === null) {
    return {
      hasExam: false,
      dDay: null,
      readiness: examReadiness(cards, nowMs),
      atRiskCount: 0,
      todayCount: 0,
      todayTop: null,
    };
  }

  const examMs = nowMs + dDay * MS_PER_DAY;
  const peak = examPeakQueue(cards, examMs, nowMs, capacity);
  return {
    hasExam: true,
    dDay,
    readiness: peak.readiness,
    atRiskCount: peak.atRiskCount,
    todayCount: peak.queue.length,
    todayTop: peak.queue[0] ?? null,
  };
}

/** 준비도(0–1) → 표시용 정수 %. */
export function readinessPercent(readiness: number): number {
  return Math.round(readiness * 100);
}
