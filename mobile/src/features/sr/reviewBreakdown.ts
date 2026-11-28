/**
 * reviewBreakdown.ts — 오늘 복습 큐의 출처별 분해 (순수).
 *
 * 일반 SRS 는 "due 23장" 한 숫자. GuideOne 통합 큐엔 시험 정조준·오답노트·가이드라인 복습·
 * 임상점수·계산기가 섞여 있어, 출처별로 쪼개면 오늘 복습의 *구성*이 보인다 — 어느 학습 루프가
 * 쌓였는지, 뭘 미뤘는지 한눈에. cardSourceKey(순수) 재사용.
 *
 * 저작권 0(메타 카운트만). 순수·결정적. PHI 0 · F250.
 */
import {
  cardSourceKey,
  type CardSourceInput,
  type CardSourceKey,
} from './cardSource';

/** 출처별 카운트 한 줄. */
export interface SourceCount {
  source: CardSourceKey;
  count: number;
}

export interface ReviewBreakdown {
  /** 오늘 복습 총 장수. */
  total: number;
  /** 출처별 카운트(0 제외, 표시 순서 고정). */
  counts: SourceCount[];
}

/** 표시 순서 — 학습 루프(시험·가이드라인) 먼저, 그다음 도구. */
const SOURCE_ORDER: readonly CardSourceKey[] = [
  'examWrong',
  'guidelineReview',
  'guideline',
  'score',
  'calc',
  'score-case',
  'note',
];

/**
 * due 카드 목록 → 출처별 분해. 입력 순서 무관, 출력은 SOURCE_ORDER 고정. 순수.
 */
export function reviewSourceBreakdown(
  cards: readonly CardSourceInput[],
): ReviewBreakdown {
  const tally = new Map<CardSourceKey, number>();
  for (const c of cards) {
    const key = cardSourceKey(c);
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  const counts: SourceCount[] = SOURCE_ORDER.filter((s) => tally.has(s)).map(
    (source) => ({ source, count: tally.get(source) ?? 0 }),
  );
  return { total: cards.length, counts };
}
