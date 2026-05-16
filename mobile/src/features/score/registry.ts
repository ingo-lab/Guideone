import { APACHE_II_DEF } from './apacheII';
import { APGAR_DEF } from './apgar';
import { BISHOP_DEF } from './bishop';
import { CANADIAN_C_SPINE_DEF } from './canadianCSpine';
import { CHADS_VASC_DEF } from './chadsVasc';
import { CHILD_PUGH_DEF } from './childPugh';
import { CURB65_DEF } from './curb65';
import { EDACS_DEF } from './edacs';
import { GAP_DEF } from './gap';
import { GCS_DEF } from './gcs';
import { GRACE_DEF } from './grace';
import { HAS_BLED_DEF } from './hasBled';
import { HEART_DEF } from './heart';
import { ISS_DEF } from './iss';
import { KILLIP_DEF } from './killip';
import { MADDREY_DF_DEF } from './maddreyDf';
import { MELD_DEF } from './meld';
import { MELD_NA_DEF } from './meldNa';
import { MEWS_DEF } from './mews';
import { MFIU_RISK_DEF } from './mfiuRisk';
import { NEWS2_DEF } from './news2';
import { NEXUS_C_SPINE_DEF } from './nexusCSpine';
import { NIHSS_DEF } from './nihss';
import { PERC_DEF } from './perc';
import { PESI_DEF } from './pesi';
import { QSOFA_DEF } from './qsofa';
import { RTS_DEF } from './rts';
import { SOFA_DEF } from './sofa';
import { TIMI_STEMI_DEF } from './timiStemi';
import type { ScoreDef } from './types';
import { WELLS_DVT_DEF } from './wellsDvt';

/**
 * All clinical scores known to the app. Adding a new score = drop a new
 * ScoreDef file + add it here.
 */
export const SCORE_REGISTRY: Record<string, ScoreDef> = {
  // ── 심혈관 ──────────────────────────────────────────────────────────────
  [CHADS_VASC_DEF.code]: CHADS_VASC_DEF,
  [HAS_BLED_DEF.code]: HAS_BLED_DEF,
  [TIMI_STEMI_DEF.code]: TIMI_STEMI_DEF,
  [GRACE_DEF.code]: GRACE_DEF,
  [KILLIP_DEF.code]: KILLIP_DEF,
  [WELLS_DVT_DEF.code]: WELLS_DVT_DEF,
  [HEART_DEF.code]: HEART_DEF,
  [PERC_DEF.code]: PERC_DEF,
  [PESI_DEF.code]: PESI_DEF,
  [EDACS_DEF.code]: EDACS_DEF,
  // ── 호흡·중환자 ──────────────────────────────────────────────────────────
  [QSOFA_DEF.code]: QSOFA_DEF,
  [CURB65_DEF.code]: CURB65_DEF,
  [GCS_DEF.code]: GCS_DEF,
  [APACHE_II_DEF.code]: APACHE_II_DEF,
  [SOFA_DEF.code]: SOFA_DEF,
  [NEWS2_DEF.code]: NEWS2_DEF,
  [MEWS_DEF.code]: MEWS_DEF,
  // ── 신경 ────────────────────────────────────────────────────────────────
  [NIHSS_DEF.code]: NIHSS_DEF,
  // ── 간 ──────────────────────────────────────────────────────────────────
  [MELD_DEF.code]: MELD_DEF,
  [CHILD_PUGH_DEF.code]: CHILD_PUGH_DEF,
  [MELD_NA_DEF.code]: MELD_NA_DEF,
  [MADDREY_DF_DEF.code]: MADDREY_DF_DEF,
  // ── 외상 ────────────────────────────────────────────────────────────────
  [ISS_DEF.code]: ISS_DEF,
  [RTS_DEF.code]: RTS_DEF,
  [GAP_DEF.code]: GAP_DEF,
  [NEXUS_C_SPINE_DEF.code]: NEXUS_C_SPINE_DEF,
  [CANADIAN_C_SPINE_DEF.code]: CANADIAN_C_SPINE_DEF,
  // ── 임신 ────────────────────────────────────────────────────────────────
  [BISHOP_DEF.code]: BISHOP_DEF,
  [APGAR_DEF.code]: APGAR_DEF,
  [MFIU_RISK_DEF.code]: MFIU_RISK_DEF,
};

export function getScore(code: string): ScoreDef | null {
  return SCORE_REGISTRY[code] ?? null;
}

export const ALL_SCORE_DEFS: ScoreDef[] = Object.values(SCORE_REGISTRY);
