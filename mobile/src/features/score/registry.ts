import { CURB65_DEF } from './curb65';
import { QSOFA_DEF } from './qsofa';
import type { ScoreDef } from './types';
import { WELLS_DVT_DEF } from './wellsDvt';

/**
 * All clinical scores known to the app. Adding a new score = drop a new
 * ScoreDef file + add it here.
 */
export const SCORE_REGISTRY: Record<string, ScoreDef> = {
  [WELLS_DVT_DEF.code]: WELLS_DVT_DEF,
  [QSOFA_DEF.code]: QSOFA_DEF,
  [CURB65_DEF.code]: CURB65_DEF,
};

export function getScore(code: string): ScoreDef | null {
  return SCORE_REGISTRY[code] ?? null;
}

export const ALL_SCORE_DEFS: ScoreDef[] = Object.values(SCORE_REGISTRY);
