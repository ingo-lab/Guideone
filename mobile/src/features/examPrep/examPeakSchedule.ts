/**
 * examPeakSchedule.ts — "시험 정조준": 마감-피크 복습 스케줄러 (idea-collider: 본과 시험 × JIT/FEFO 재고).
 *
 * FSRS(srCards)는 *무한지평 장기보존*을 최적화한다. 그러나 본과 시험(기종평·임종평·국시)은
 * *유한지평·단일 피크* — "시험 그날" 회상이 정점이면 된다. 이 모듈은 FSRS 회상 곡선을 이용해:
 *   - 시험일 예측 회상(readiness)
 *   - 시험 전에 망각 임계 아래로 떨어질 "위험 카드"
 *   - JIT/FEFO: 망각이 임박한 카드부터, 너무 일찍 말고(JIT) 오늘 capacity 만큼만 복습 큐
 * 를 계산한다.
 *
 * 순수성: React/store/전역시간 의존 0. now·examDate 를 ms 로 주입 → 결정적·테스트 가능.
 * 저작권 0: 기출/복원 본문 미접촉 — FSRS 상태(stability·lastReview)와 시간만 다룬다.
 * PHI 0 · SaMD 비접촉(학습 스케줄, 임상 권고 아님) · F250(명사형).
 */

/** 스케줄러 입력 — SrCard 의 FSRS 상태 부분집합(디커플). */
export interface PeakCard {
  id: string;
  /** FSRS stability(일). 클수록 천천히 망각. */
  stability: number;
  /** 마지막 복습 시각(ms epoch). */
  lastReview: number;
}

const MS_PER_DAY = 86_400_000;
/** FSRS 기본 목표 보존율. 시험일 이 값 미만이면 "위험". */
const DEFAULT_TARGET = 0.9;
/** FSRS retrievability 곡선 상수: R = (1 + t/(9·S))^-1. */
const FSRS_FACTOR = 9;
/** JIT 호라이즌(일) — review-by 가 now+이 값 이내면 "오늘 복습 대상"(너무 일찍 X). */
const DUE_HORIZON_DAYS = 1;

/**
 * FSRS retrievability — 마지막 복습 후 elapsedDays 경과 시 예측 회상(0–1).
 * R = (1 + elapsed/(9·stability))^-1. stability ≤ 0 → 0, elapsed ≤ 0 → 1.
 */
export function retrievability(stability: number, elapsedDays: number): number {
  if (!(stability > 0)) return 0;
  if (elapsedDays <= 0) return 1;
  return 1 / (1 + elapsedDays / (FSRS_FACTOR * stability));
}

/** 특정 시각(atMs)에서의 예측 회상. */
export function predictedRecallAt(card: PeakCard, atMs: number): number {
  const elapsedDays = (atMs - card.lastReview) / MS_PER_DAY;
  return retrievability(card.stability, elapsedDays);
}

/**
 * 회상이 target 으로 떨어지는 시각(ms) = 마지막 안전 복습일.
 * target = 1/(1 + e/(9S)) → e = 9·S·(1/target − 1).
 */
export function reviewByMs(card: PeakCard, target: number = DEFAULT_TARGET): number {
  const elapsedDays = FSRS_FACTOR * card.stability * (1 / target - 1);
  return card.lastReview + elapsedDays * MS_PER_DAY;
}

/** 시험일 예측 회상 평균(0–1) = 준비도. 카드 없으면 1. */
export function examReadiness(cards: readonly PeakCard[], examMs: number): number {
  if (cards.length === 0) return 1;
  const sum = cards.reduce((acc, c) => acc + predictedRecallAt(c, examMs), 0);
  return sum / cards.length;
}

export interface ExamPeakResult {
  /** 시험일 예측 회상 평균(0–1). */
  readiness: number;
  /** 시험 전 망각 임계 아래로 떨어질(시험일 예측 < target) 카드 수. */
  atRiskCount: number;
  /** 오늘 "정조준 복습" 큐 — JIT(망각 임박분만) + FEFO(임박순) + capacity 컷. */
  queue: PeakCard[];
}

/**
 * 마감-피크 큐 산출. 결정적·순수.
 *
 * - 위험: 시험일(examMs) 예측 회상 < target.
 * - 오늘 대상(JIT): review-by ≤ now + DUE_HORIZON(망각 임박/지남)만 — 시험이 멀면 큐 비움(일찍 복습 X).
 * - 정렬(FEFO): review-by 오름차순(가장 먼저 잊힐 카드 먼저).
 * - capacity: 오늘 큐 상한(srCards 세그먼트 일일한도와 연동).
 *
 * 시험일이 과거이거나 capacity ≤ 0 이면 큐 빈 채로(준비도·위험수는 그대로 보고).
 */
export function examPeakQueue(
  cards: readonly PeakCard[],
  examMs: number,
  nowMs: number,
  capacity: number,
  target: number = DEFAULT_TARGET,
): ExamPeakResult {
  const atRisk = cards.filter((c) => predictedRecallAt(c, examMs) < target);
  const horizon = nowMs + DUE_HORIZON_DAYS * MS_PER_DAY;
  const dueNow =
    examMs <= nowMs
      ? []
      : atRisk
          .filter((c) => reviewByMs(c, target) <= horizon)
          .sort((a, b) => reviewByMs(a, target) - reviewByMs(b, target));
  const queue = capacity > 0 ? dueNow.slice(0, capacity) : [];
  return {
    readiness: examReadiness(cards, examMs),
    atRiskCount: atRisk.length,
    queue,
  };
}
