/**
 * guidelineWeakAreas.ts — 가이드라인 약점 분석: 복습했지만 잊고 있는 것 (순수).
 *
 * 가이드라인 학습엔 약점이 두 축. R325 회독(accessCount+신선도)은 *안 열어봄*(stale access)을
 * 짚는다. 여기선 다른 축 — 복습 카드(glreview:)의 FSRS 예측 회상률(retrievability)이 낮은 것 =
 * *외웠다 잊음*. 둘은 행동이 다르다: 안 열어봄 → 다시 열기, 잊음 → 다시 외우기.
 *
 * examPeakSchedule.retrievability(시험 정조준과 동일 FSRS 식) 재사용. 저작권 0(제목 메타 + FSRS
 * 상태만). 순수·결정적. PHI 0 · SaMD 비접촉(학습 신호, 진단 X) · F250.
 */
import { retrievability } from '@/features/examPrep/examPeakSchedule';

const MS_PER_DAY = 86_400_000;

/** 약점 임계: 예측 회상률이 이보다 낮으면 '잊고 있음'. */
const WEAK_THRESHOLD = 0.7;
/** 카드에 노출할 최대 약점 수. */
const DEFAULT_MAX = 5;

/** 가이드라인 복습 카드의 약점 분석 입력. */
export interface WeakAreaInput {
  /** glreview 카드 id. */
  id: string;
  /** 가이드라인 제목(front, 서지 메타). */
  title: string;
  /** FSRS stability(일). */
  stability: number;
  /** 마지막 복습 ms. */
  lastReview: number;
}

/** 약점 가이드라인 한 줄. */
export interface WeakArea {
  id: string;
  title: string;
  /** 현재 예측 회상률 0–1(낮을수록 약함). */
  recall: number;
}

/**
 * 복습 카드 중 예측 회상률 < threshold 인 가이드라인 = 약점. 회상률 오름차순(가장 약한 것 먼저),
 * 상한 max. now 주입(테스트 가능). 순수.
 */
export function guidelineWeakAreas(
  cards: readonly WeakAreaInput[],
  nowMs: number,
  threshold: number = WEAK_THRESHOLD,
  max: number = DEFAULT_MAX,
): WeakArea[] {
  return cards
    .map((c) => ({
      id: c.id,
      title: c.title,
      recall: retrievability(c.stability, (nowMs - c.lastReview) / MS_PER_DAY),
    }))
    .filter((w) => w.recall < threshold)
    .sort((a, b) => a.recall - b.recall)
    .slice(0, Math.max(0, max));
}
