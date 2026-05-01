import { BMI_DEF } from './bmi';
import { BSA_MOSTELLER_DEF } from './bsaMosteller';
import { EGFR_CKD_EPI_DEF } from './egfrCkdEpi';
import { EXTRA_DEFS } from './extras';
import { EXTRA_DEFS_2 } from './extras2';
import type { CalcDef } from './types';

/**
 * All known formula calculators. Adding a new calculator = drop a CalcDef
 * file + add it here. Round 14: 3 → 13. Round 25: +14 = 27 total.
 */
const BASE: CalcDef[] = [BSA_MOSTELLER_DEF, BMI_DEF, EGFR_CKD_EPI_DEF];

export const CALC_REGISTRY: Record<string, CalcDef> = Object.fromEntries(
  [...BASE, ...EXTRA_DEFS, ...EXTRA_DEFS_2].map((def) => [def.code, def]),
);

export function getCalc(code: string): CalcDef | null {
  return CALC_REGISTRY[code] ?? null;
}

export const ALL_CALC_DEFS: CalcDef[] = Object.values(CALC_REGISTRY);

export interface CalcCategoryGroup {
  key: string;
  labelKo: string;
  codes: string[];
}

export const CALC_GROUPS: CalcCategoryGroup[] = [
  { key: 'drug_dosing', labelKo: '약물·공식', codes: ['bsa-mosteller', 'bmi', 'ibw_devine'] },
  { key: 'nephrology', labelKo: '신장', codes: ['egfr-ckd-epi', 'crcl_cg'] },
  { key: 'electrolytes', labelKo: '전해질', codes: ['anion_gap', 'corrected_na', 'corrected_na_hyperglycemia', 'corrected_ca', 'fwd'] },
  { key: 'pulmonary', labelKo: '호흡', codes: ['a_a_gradient', 'fev1_pred'] },
  { key: 'cardiology', labelKo: '순환기', codes: ['cha2ds2_vasc', 'has_bled', 'heart_score'] },
  { key: 'hepatology', labelKo: '간/소화기', codes: ['meld_na', 'child_pugh', 'ranson', 'glasgow_blatchford'] },
  { key: 'neurology', labelKo: '신경', codes: ['gcs'] },
  { key: 'critical_care', labelKo: '중환자', codes: ['news2', 'caprini', 'parkland'] },
  { key: 'pediatrics', labelKo: '소아·수액', codes: ['holliday_segar', 'maint_fluid_421', 'ped_weight_age'] },
  { key: 'anesthesia', labelKo: '마취', codes: ['asa_status'] },
];
