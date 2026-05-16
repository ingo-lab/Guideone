import type { ScoreDef } from './types';

/**
 * PESI — Pulmonary Embolism Severity Index (Original).
 * Aujesky D et al., Am J Respir Crit Care Med 2005.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Age (years) + 10-point binary items. Total varies.
 * This mobile version uses age-group tiers + binary items.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const PESI_DEF: ScoreDef = {
  code: 'pesi',
  nameKo: 'PESI (폐색전증 중증도 지수)',
  nameEn: 'Pulmonary Embolism Severity Index (Original)',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: 'PE 환자의 30일 사망률 및 중증도 분류',
  source: 'Aujesky D et al., Am J Respir Crit Care Med 2005',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.circulation.or.kr/',
  references: [
    'Aujesky D, Obrosky DS, Stone RA, et al. Derivation and validation of a prognostic model for pulmonary embolism. Am J Respir Crit Care Med. 2005;172(8):1041-1046.',
    'Jimenez D, Aujesky D, Moores L, et al. Simplification of the pulmonary embolism severity index for prognostication in patients with acute symptomatic pulmonary embolism. Arch Intern Med. 2010;170(15):1383-1389.',
  ],
  items: [
    // 연령 그룹 — 하나 선택
    { key: 'age_lt50',  labelKo: '연령 < 50세',   weight: 40, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_50_59', labelKo: '연령 50–59세',  weight: 50, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_60_69', labelKo: '연령 60–69세',  weight: 60, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_70_79', labelKo: '연령 70–79세',  weight: 70, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_80_89', labelKo: '연령 80–89세',  weight: 80, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_ge90',  labelKo: '연령 ≥ 90세',   weight: 90, detailKo: '연령 그룹에서 하나만 선택' },
    // 바이너리 항목
    { key: 'male',              labelKo: '남성',                              weight: 10 },
    { key: 'cancer',            labelKo: '암 (현재 치료 중 또는 완화 치료)', weight: 30 },
    { key: 'heart_failure',     labelKo: '울혈성 심부전',                     weight: 10 },
    { key: 'chronic_lung',      labelKo: '만성 폐질환',                       weight: 10 },
    { key: 'pulse_ge110',       labelKo: '심박수 ≥ 110 회/분',               weight: 20 },
    { key: 'sbp_lt100',         labelKo: '수축기 혈압 < 100 mmHg',           weight: 30 },
    { key: 'rr_ge30',           labelKo: '호흡수 ≥ 30 회/분',               weight: 20 },
    { key: 'temp_lt36',         labelKo: '체온 < 36°C',                      weight: 20 },
    { key: 'altered_mentation',  labelKo: '의식 변화 (방향감 상실/기면)',     weight: 60 },
    { key: 'spo2_lt90',         labelKo: 'SpO₂ < 90%',                       weight: 20 },
  ],
  tiers: [
    { range: [-Infinity, 85],    severity: 'low',    labelKo: 'Class I–II (PESI ≤ 85)' },
    { range: [86, 105],          severity: 'medium', labelKo: 'Class III (PESI 86–105)' },
    { range: [106, Infinity],    severity: 'high',   labelKo: 'Class IV–V (PESI > 105)' },
  ],
};
