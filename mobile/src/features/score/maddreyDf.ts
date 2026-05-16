import type { ScoreDef } from './types';

/**
 * Maddrey Discriminant Function (DF) — alcoholic hepatitis severity.
 * Maddrey WC et al., Gastroenterology 1978.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Original formula: DF = 4.6 × (PT_patient − PT_control) + bilirubin(mg/dL)
 * Mobile version uses stratified PT-prolongation + bilirubin tiers.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const MADDREY_DF_DEF: ScoreDef = {
  code: 'maddrey-df',
  nameKo: 'Maddrey 판별 함수',
  nameEn: 'Maddrey Discriminant Function',
  category: 'hepatic',
  categoryKo: '간',
  description: '알코올성 간염 중증도 분류',
  source: 'Maddrey WC et al., Gastroenterology 1978',
  reviewedAt: null,
  relatedGuidelineUrl: 'http://www.kasl.org/',
  references: [
    'Maddrey WC, Boitnott JK, Bedine MS, et al. Corticosteroid therapy of alcoholic hepatitis. Gastroenterology. 1978;75(2):193-199.',
    'Mathurin P, O\'Grady J, Carithers RL, et al. Corticosteroids improve short-term survival in patients with severe alcoholic hepatitis: meta-analysis of individual patient data. Gut. 2011;60(2):255-260.',
  ],
  items: [
    // PT 연장 (초) — 하나 선택
    {
      key: 'pt_lt4',
      labelKo: 'PT 연장 < 4초',
      labelEn: 'PT prolongation < 4 sec above control',
      weight: 0,
      detailKo: 'PT 연장 그룹에서 하나만 선택',
    },
    {
      key: 'pt_4_8',
      labelKo: 'PT 연장 4–8초',
      labelEn: 'PT prolongation 4–8 sec above control',
      weight: 10,
      detailKo: 'PT 연장 그룹에서 하나만 선택 (4.6 × 초 ≈ 10점 추정)',
    },
    {
      key: 'pt_gt8',
      labelKo: 'PT 연장 > 8초',
      labelEn: 'PT prolongation > 8 sec above control',
      weight: 20,
      detailKo: 'PT 연장 그룹에서 하나만 선택',
    },
    // 빌리루빈 (mg/dL) — 하나 선택
    {
      key: 'bili_lt5',
      labelKo: '총 빌리루빈 < 5 mg/dL',
      labelEn: 'Total bilirubin < 5 mg/dL',
      weight: 3,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_5_12',
      labelKo: '총 빌리루빈 5–12 mg/dL',
      labelEn: 'Total bilirubin 5–12 mg/dL',
      weight: 8,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
    {
      key: 'bili_gt12',
      labelKo: '총 빌리루빈 > 12 mg/dL',
      labelEn: 'Total bilirubin > 12 mg/dL',
      weight: 14,
      detailKo: '빌리루빈 그룹에서 하나만 선택',
    },
  ],
  tiers: [
    {
      range: [-Infinity, 31],
      severity: 'low',
      labelKo: '낮음 (DF < 32)',
    },
    {
      range: [32, Infinity],
      severity: 'high',
      labelKo: '높음 (DF ≥ 32)',
    },
  ],
};
