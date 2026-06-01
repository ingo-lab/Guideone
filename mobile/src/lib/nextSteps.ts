/**
 * nextSteps.ts — "다음 한 걸음[]" 셀렉터.
 * segment override → DEFAULT fallback → limit 상한. 순수·throw 없음.
 */
import type { Segment } from '@/stores/auth';
import type { ContextMode } from '@/lib/clinicalContext';
import {
  NEXT_STEP_MATRIX,
  DEFAULT_NEXT_STEPS,
  type NextStep,
} from '@/data/nextStepMatrix';

export const DEFAULT_NEXT_STEP_LIMIT = 4;

export function nextStepsFor(
  segment: Segment,
  mode: ContextMode,
  limit: number = DEFAULT_NEXT_STEP_LIMIT,
): NextStep[] {
  const override = NEXT_STEP_MATRIX[segment]?.[mode];
  const source = override && override.length > 0 ? override : DEFAULT_NEXT_STEPS[mode];
  const safe = source ?? [];
  return safe.slice(0, Math.max(0, limit));
}
