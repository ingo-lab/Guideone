import type { ScoreDef } from './types';

/**
 * EDACS — Emergency Department Assessment of Chest Pain Score.
 * Than M et al., Ann Emerg Med 2014.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Sex/age-based base score + symptom/risk adjustments.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const EDACS_DEF: ScoreDef = {
  code: 'edacs',
  nameKo: 'EDACS Score',
  nameEn: 'Emergency Department Assessment of Chest Pain Score',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '흉통 환자 ACS 급성 배제 점수',
  source: 'Than M et al., Ann Emerg Med 2014',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.circulation.or.kr/',
  references: [
    'Than M, Flaws D, Sanders S, et al. Development and validation of the Emergency Department Assessment of Chest pain Score and 2 h accelerated diagnostic protocol. Emerg Med Australas. 2014;26(1):34-44.',
    'Cullen L, Mueller C, Parsonage WA, et al. Validation of high-sensitivity troponin I in a 2-hour diagnostic strategy to assess 30-day outcomes in emergency department patients with possible acute coronary syndrome. J Am Coll Cardiol. 2013;62(14):1242-1249.',
  ],
  items: [
    // 연령+성별 기반 기저점 — 하나 선택
    { key: 'male_45_46',    labelKo: '남성, 45–46세',  weight: 23, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_47_49',    labelKo: '남성, 47–49세',  weight: 24, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_50_54',    labelKo: '남성, 50–54세',  weight: 25, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_55_59',    labelKo: '남성, 55–59세',  weight: 26, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_60_64',    labelKo: '남성, 60–64세',  weight: 27, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_65_69',    labelKo: '남성, 65–69세',  weight: 28, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'male_ge70',     labelKo: '남성, ≥ 70세',   weight: 30, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_45_46',  labelKo: '여성, 45–46세',  weight: 25, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_47_49',  labelKo: '여성, 47–49세',  weight: 26, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_50_54',  labelKo: '여성, 50–54세',  weight: 27, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_55_59',  labelKo: '여성, 55–59세',  weight: 28, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_60_64',  labelKo: '여성, 60–64세',  weight: 29, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_65_69',  labelKo: '여성, 65–69세',  weight: 30, detailKo: '연령/성별 그룹에서 하나만 선택' },
    { key: 'female_ge70',   labelKo: '여성, ≥ 70세',   weight: 32, detailKo: '연령/성별 그룹에서 하나만 선택' },
    // 증상 / 위험 요인 조정
    { key: 'diaphoresis',   labelKo: '발한 동반',                          weight: 3  },
    { key: 'radiates_arm',  labelKo: '팔 또는 어깨로 방산',                weight: 5  },
    { key: 'pain_occurred_or_worsened', labelKo: '운동 중 흉통 발생 또는 악화', weight: 4 },
    { key: 'sternal_pain',  labelKo: '흉골 정중앙 통증',                   weight: 6  },
    { key: 'prior_nitrate', labelKo: '니트레이트로 통증 감소',             weight: 5  },
    { key: 'known_cad',     labelKo: '기존 관상동맥질환',                  weight: 4  },
    { key: 'diaphoresis_neg',  labelKo: '발한 없음 (차감)',                weight: -3 },
  ],
  tiers: [
    { range: [-Infinity, 15], severity: 'low',  labelKo: '저위험 (EDACS < 16)' },
    { range: [16, Infinity],  severity: 'high', labelKo: '고위험 (EDACS ≥ 16)' },
  ],
};
