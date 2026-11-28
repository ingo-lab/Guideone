/**
 * examPrepInputs.ts — 시험 학습 OS 의 store → 순수입력 셀렉터(공유 헬퍼).
 *
 * 목표시험 탐지·FSRS 카드 매핑·세그먼트 일일한도는 useExamPrepSummary·useExamAnalysis·
 * srCards.dailyLimit 에 흩어져 중복됐다 → 여기로 단일화(DRY). 모두 순수·결정적.
 *
 * 저작권 0: 사용자 본인 스케줄·카드 메타만(콘텐츠 0). PHI 0 · SaMD 비접촉 · F250.
 */
import { EXAM_TYPES } from './examTaxonomy';
import type { PeakCard } from './examPeakSchedule';

const MS_PER_DAY = 86_400_000;

// ---------------------------------------------------------------------------
// 세그먼트 → 일일 한도
// ---------------------------------------------------------------------------

/** 고한도(50/day) 세그먼트. 그 외 20/day. */
const HIGH_LIMIT_SEGMENTS: ReadonlySet<string> = new Set(['student', 'intern']);

/** 세그먼트 → 오늘 정조준 큐 일일 한도. 미상이면 저한도(20). */
export function segmentDailyCapacity(segment: string | undefined | null): number {
  return HIGH_LIMIT_SEGMENTS.has(segment ?? '') ? 50 : 20;
}

// ---------------------------------------------------------------------------
// 목표시험 탐지
// ---------------------------------------------------------------------------

/** 목표시험으로 인정하는 D-day 카테고리: 시험 약칭(기종평·임종평·국시) + '시험'. */
const EXAM_CATEGORY_SET: ReadonlySet<string> = new Set([
  ...EXAM_TYPES.map((e) => e.shortKo),
  '시험',
]);

/** 시험 카테고리 여부. 공백 정리 후 매칭. */
export function isExamCategory(category: string): boolean {
  return EXAM_CATEGORY_SET.has(category.trim());
}

/** D-day 이벤트의 최소 구조(카테고리 + 날짜). */
export interface ExamEventLike {
  category: string;
  /** 'YYYY-MM-DD'. ddayEvents.add() 에서 이미 검증됨. */
  dateYmd: string;
}

/**
 * 목표시험 = 시험 카테고리 중 가장 가까운 미래(오늘 포함) 일정의 dateYmd.
 * 하루 이상 지난 과거는 skip. 없으면 null. 순수·결정적.
 */
export function selectExamDateYmd(
  events: readonly ExamEventLike[],
  nowMs: number,
): string | null {
  let best: { ymd: string; ms: number } | null = null;
  for (const ev of events) {
    if (!isExamCategory(ev.category)) continue;
    const [y, m, d] = ev.dateYmd.split('-').map(Number);
    const targetMs = Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1); // 그 날 UTC 자정
    if (targetMs < nowMs - MS_PER_DAY) continue; // 하루 이상 지난 과거 skip
    if (best === null || targetMs < best.ms) {
      best = { ymd: ev.dateYmd, ms: targetMs };
    }
  }
  return best?.ymd ?? null;
}

// ---------------------------------------------------------------------------
// FSRS 카드 → PeakCard
// ---------------------------------------------------------------------------

/** PeakCard 매핑에 필요한 SrCard 최소 필드. */
export interface PeakCardSource {
  id: string;
  stability: number;
  lastReview: number;
}

/** srCards 레코드 → PeakCard[] (id·stability·lastReview 만). */
export function toPeakCards(
  cards: Readonly<Record<string, PeakCardSource>>,
): PeakCard[] {
  return Object.values(cards).map((c) => ({
    id: c.id,
    stability: c.stability,
    lastReview: c.lastReview,
  }));
}
