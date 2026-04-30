import { BMI_DEF } from './bmi';
import { BSA_MOSTELLER_DEF } from './bsaMosteller';
import { EGFR_CKD_EPI_DEF } from './egfrCkdEpi';
import { EXTRA_DEFS } from './extras';
import type { CalcDef } from './types';

/**
 * All known formula calculators. Adding a new calculator = drop a CalcDef
 * file + add it here. Round 14 expanded the registry from 3 to 13 by
 * including a batch of bread-and-butter clinical calculators (electrolytes,
 * pulm, hepatology, drug-dosing renal, neuro, peds, body composition).
 */
const BASE: CalcDef[] = [BSA_MOSTELLER_DEF, BMI_DEF, EGFR_CKD_EPI_DEF];

export const CALC_REGISTRY: Record<string, CalcDef> = Object.fromEntries(
  [...BASE, ...EXTRA_DEFS].map((def) => [def.code, def]),
);

export function getCalc(code: string): CalcDef | null {
  return CALC_REGISTRY[code] ?? null;
}

export const ALL_CALC_DEFS: CalcDef[] = Object.values(CALC_REGISTRY);

/**
 * Calc codes grouped by category for the /calc index screen. The order here
 * is the order rendered in the UI — most-used first (drug dosing) so first
 * scroll lands on calculators a PGY-1 reaches for daily.
 */
export interface CalcCategoryGroup {
  key: string;
  labelKo: string;
  codes: string[];
}

export const CALC_GROUPS: CalcCategoryGroup[] = [
  { key: 'drug_dosing', labelKo: '약물·공식', codes: ['bsa-mosteller', 'bmi', 'ibw_devine'] },
  { key: 'nephrology', labelKo: '신장', codes: ['egfr-ckd-epi', 'crcl_cg'] },
  { key: 'electrolytes', labelKo: '전해질', codes: ['anion_gap', 'corrected_na', 'fwd'] },
  { key: 'pulmonary', labelKo: '호흡', codes: ['a_a_gradient'] },
  { key: 'hepatology', labelKo: '간', codes: ['meld_na', 'child_pugh'] },
  { key: 'neurology', labelKo: '신경', codes: ['gcs'] },
  { key: 'pediatrics', labelKo: '소아·수액', codes: ['holliday_segar'] },
];
