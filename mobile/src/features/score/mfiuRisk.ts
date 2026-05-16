import type { ScoreDef } from './types';

/**
 * Maternal-Fetal IUGR Risk Score — simplified screening tool.
 * Based on RCOG Green-top Guideline No. 31 (SGA/IUGR risk factors), 2013.
 *
 * Public domain / adapted from published risk factor lists.
 * Safe per ingo_clinical spec §5.2.1.
 *
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const MFIU_RISK_DEF: ScoreDef = {
  code: 'mfiu-risk',
  nameKo: '태아 성장 제한 위험 점수',
  nameEn: 'Maternal-Fetal IUGR Risk Score',
  category: 'obstetric',
  categoryKo: '임신',
  description: '자궁 내 태아 성장 제한(IUGR) 위험 선별',
  source: 'RCOG Green-top Guideline No. 31, 2013; SMFM 2020',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksog.org/',
  references: [
    'Royal College of Obstetricians and Gynaecologists. The Investigation and Management of the Small-for-Gestational-Age Fetus. Green-top Guideline No. 31. 2nd ed. London: RCOG; 2013.',
    'Society for Maternal-Fetal Medicine (SMFM). Fetal growth restriction. Am J Obstet Gynecol. 2020;223(2):B2-B8.',
  ],
  items: [
    { key: 'advanced_age',    labelKo: '고령 임신 (≥ 35세)',          weight: 1 },
    { key: 'nullipara',       labelKo: '초산부 (Nulliparous)',         weight: 1 },
    { key: 'obese_bmi',       labelKo: '비만 (임신 전 BMI ≥ 30)',     weight: 1 },
    { key: 'hypertension',    labelKo: '임신 전 고혈압 또는 만성 고혈압', weight: 1 },
    { key: 'diabetes',        labelKo: '당뇨 (1형/2형 또는 임신성 당뇨)', weight: 1 },
    { key: 'prior_iugr',      labelKo: '이전 IUGR/SGA 분만력',        weight: 2, detailKo: '이전 임신에서 10th percentile 미만 출생 체중' },
    { key: 'smoking',         labelKo: '임신 중 흡연',                 weight: 1 },
    { key: 'multiple_gestation',labelKo: '다태 임신 (쌍태아 이상)',    weight: 1 },
  ],
  tiers: [
    { range: [0, 1],          severity: 'low',    labelKo: '낮음 (위험 요인 0–1개)' },
    { range: [2, 3],          severity: 'medium', labelKo: '중간 (위험 요인 2–3개)' },
    { range: [4, Infinity],   severity: 'high',   labelKo: '높음 (위험 요인 ≥ 4개)' },
  ],
};
