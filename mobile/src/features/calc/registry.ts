import { BMI_DEF } from './bmi';
import { BSA_MOSTELLER_DEF } from './bsaMosteller';
import { EGFR_CKD_EPI_DEF } from './egfrCkdEpi';
import type { CalcDef } from './types';

/**
 * All known formula calculators. Adding a new calculator = drop a CalcDef
 * file + add it here.
 */
export const CALC_REGISTRY: Record<string, CalcDef> = {
  [BSA_MOSTELLER_DEF.code]: BSA_MOSTELLER_DEF,
  [BMI_DEF.code]: BMI_DEF,
  [EGFR_CKD_EPI_DEF.code]: EGFR_CKD_EPI_DEF,
};

export function getCalc(code: string): CalcDef | null {
  return CALC_REGISTRY[code] ?? null;
}

export const ALL_CALC_DEFS: CalcDef[] = Object.values(CALC_REGISTRY);
