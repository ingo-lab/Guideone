import { APACHE_II_DEF } from './apacheII';
import { CHADS_VASC_DEF } from './chadsVasc';
import { CURB65_DEF } from './curb65';
import { GCS_DEF } from './gcs';
import { GRACE_DEF } from './grace';
import { HAS_BLED_DEF } from './hasBled';
import { KILLIP_DEF } from './killip';
import { NIHSS_DEF } from './nihss';
import { QSOFA_DEF } from './qsofa';
import { TIMI_STEMI_DEF } from './timiStemi';
import type { ScoreDef } from './types';
import { WELLS_DVT_DEF } from './wellsDvt';

/**
 * All clinical scores known to the app. Adding a new score = drop a new
 * ScoreDef file + add it here.
 */
export const SCORE_REGISTRY: Record<string, ScoreDef> = {
  [CHADS_VASC_DEF.code]: CHADS_VASC_DEF,
  [HAS_BLED_DEF.code]: HAS_BLED_DEF,
  [TIMI_STEMI_DEF.code]: TIMI_STEMI_DEF,
  [GRACE_DEF.code]: GRACE_DEF,
  [KILLIP_DEF.code]: KILLIP_DEF,
  [WELLS_DVT_DEF.code]: WELLS_DVT_DEF,
  [QSOFA_DEF.code]: QSOFA_DEF,
  [CURB65_DEF.code]: CURB65_DEF,
  [GCS_DEF.code]: GCS_DEF,
  [APACHE_II_DEF.code]: APACHE_II_DEF,
  [NIHSS_DEF.code]: NIHSS_DEF,
};

export function getScore(code: string): ScoreDef | null {
  return SCORE_REGISTRY[code] ?? null;
}

export const ALL_SCORE_DEFS: ScoreDef[] = Object.values(SCORE_REGISTRY);
