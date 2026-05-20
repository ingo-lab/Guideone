import { BMI_DEF } from './bmi';
import { BSA_MOSTELLER_DEF } from './bsaMosteller';
import { DRUG_DOSE_DEFS } from './drugDose';
import { DRUG_DOSE_EXTENDED_DEFS } from './drugDoseExtended';
import { EGFR_CKD_EPI_DEF } from './egfrCkdEpi';
import { EXTRA_DEFS } from './extras';
import { EXTRA_DEFS_2 } from './extras2';
import { EXTRA_DEFS_3 } from './extras3';
import { EXTRA_DEFS_4 } from './extras4';
import { NICU_CALC_DEFS } from './nicuCalcs';
import type { CalcDef } from './types';

/**
 * All known formula calculators.
 * Round 14: 3 → 13. Round 25: +14 = 27. Round 34: +18 = 45 total.
 * Round 41: +18 = 63 total (NIHSS, SOFA, APACHE II, GRACE, ICH, etc.).
 * Round 105 (C2 light v1): +8 drug-dose adjust = 71 total.
 * Round 195 Phase C: +12 extended (소아/NICU/산부인과/감염 empiric) = 83 total.
 * Round 196 Phase E: +4 NICU v2 (Bhutani + TPN + fluid + GA-corrected dose) = 87 total.
 */
const BASE: CalcDef[] = [BSA_MOSTELLER_DEF, BMI_DEF, EGFR_CKD_EPI_DEF];

export const CALC_REGISTRY: Record<string, CalcDef> = Object.fromEntries(
  [
    ...BASE,
    ...EXTRA_DEFS,
    ...EXTRA_DEFS_2,
    ...EXTRA_DEFS_3,
    ...EXTRA_DEFS_4,
    ...DRUG_DOSE_DEFS,
    ...DRUG_DOSE_EXTENDED_DEFS,
    ...NICU_CALC_DEFS,
  ].map((def) => [def.code, def]),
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
  { key: 'er', labelKo: '응급·중환자 (Triage)', codes: ['mews', 'shock_index', 'curb_65', 'crb_65', 'psi_class', 'wells_pe', 'geneva_pe', 'perc', 'wells_dvt', 'alvarado', 'centor', 'ottawa_ankle', 'nexus_cspine', 'pecarn_head_under2'] },
  { key: 'cardiology', labelKo: '순환기', codes: ['cha2ds2_vasc', 'has_bled', 'heart_score', 'timi_nstemi', 'grace', 'rcri', 'sgarbossa', 'qtc_bazett', 'map_calc'] },
  { key: 'nephrology', labelKo: '신장', codes: ['egfr-ckd-epi', 'crcl_cg', 'fena', 'feurea', 'bun_cr_ratio'] },
  { key: 'electrolytes', labelKo: '전해질', codes: ['anion_gap', 'corrected_na', 'corrected_na_hyperglycemia', 'corrected_ca', 'fwd', 'serum_osm', 'osmolar_gap'] },
  { key: 'pulmonary', labelKo: '호흡', codes: ['a_a_gradient', 'fev1_pred'] },
  { key: 'hepatology', labelKo: '간/소화기', codes: ['meld_na', 'child_pugh', 'maddrey_df', 'ranson', 'glasgow_imrie', 'glasgow_blatchford'] },
  { key: 'neurology', labelKo: '신경', codes: ['gcs', 'nihss', 'ich_score', 'abcd2'] },
  { key: 'critical_care', labelKo: '중환자', codes: ['news2', 'sofa', 'apache_ii', 'cam_icu', 'caprini', 'padua', 'parkland'] },
  { key: 'pediatrics', labelKo: '소아·수액', codes: ['apgar', 'holliday_segar', 'maint_fluid_421', 'ped_weight_age'] },
  {
    key: 'drug_dosing',
    labelKo: '약물·공식',
    codes: [
      'bsa-mosteller',
      'bmi',
      'ibw_devine',
      // Round 105 — C2 light v1 (8 drugs renal/hepatic adjust)
      'metformin_renal',
      'vancomycin_dose',
      'apixaban_dose',
      'rivaroxaban_dose',
      'enoxaparin_dose',
      'lisinopril_dose',
      'spironolactone_dose',
      'gentamicin_dose',
      // Round 195 Phase C — 감염 매트릭스 (β8)
      'meropenem_coverage',
      'pip_tazo_coverage',
      'ceftazidime_coverage',
    ],
  },
  // Round 195 Phase C — 소아·신생아 (β5)
  {
    key: 'pediatrics_dose',
    labelKo: '소아·신생아 용량',
    codes: [
      'neonate_acetaminophen',
      'peds_amox_clav',
      'peds_gentamicin',
      'peds_vancomycin',
    ],
  },
  // Round 195 Phase C — 산부인과 (β6)
  {
    key: 'obstetrics',
    labelKo: '산부인과',
    codes: [
      'ob_methyldopa',
      'ob_labetalol',
      'ob_magnesium',
      'ob_betamethasone',
      'ob_nifedipine',
    ],
  },
  { key: 'anesthesia', labelKo: '마취', codes: ['asa_status', 'stop_bang'] },
  // Round 196 Phase E — NICU v2
  {
    key: 'nicu',
    labelKo: 'NICU·신생아',
    codes: [
      'nicu_bili_bhutani',
      'nicu_tpn_start',
      'nicu_fluid_req',
      'nicu_dose_ga',
    ],
  },
];
