import type { ScoreDef } from './types';

/**
 * EDACS — Emergency Department Assessment of Chest Pain Score.
 * Than M et al., Emerg Med Australas 2014.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Age band + sex + CAD/risk factors + symptoms (inspiration / palpation subtract).
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const EDACS_DEF: ScoreDef = {
  code: 'edacs',
  nameKo: 'EDACS Score',
  nameEn: 'Emergency Department Assessment of Chest Pain Score',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '흉통 환자 ACS 급성 배제 점수',
  source: 'Than M et al., Emerg Med Australas 2014',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.circulation.or.kr/',
  references: [
    'Than M, Flaws D, Sanders S, et al. Development and validation of the Emergency Department Assessment of Chest pain Score and 2 h accelerated diagnostic protocol. Emerg Med Australas. 2014;26(1):34-44.',
    'Cullen L, Mueller C, Parsonage WA, et al. Validation of high-sensitivity troponin I in a 2-hour diagnostic strategy to assess 30-day outcomes in emergency department patients with possible acute coronary syndrome. J Am Coll Cardiol. 2013;62(14):1242-1249.',
  ],
  items: [
    // 연령 — 하나 선택
    { key: 'age_18_45', labelKo: '연령 18–45세', weight: 2,  detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_46_50', labelKo: '연령 46–50세', weight: 4,  detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_51_55', labelKo: '연령 51–55세', weight: 6,  detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_56_60', labelKo: '연령 56–60세', weight: 8,  detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_61_65', labelKo: '연령 61–65세', weight: 10, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_66_70', labelKo: '연령 66–70세', weight: 12, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_71_75', labelKo: '연령 71–75세', weight: 14, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_76_80', labelKo: '연령 76–80세', weight: 16, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_81_85', labelKo: '연령 81–85세', weight: 18, detailKo: '연령 그룹에서 하나만 선택' },
    { key: 'age_ge86',  labelKo: '연령 ≥ 86세',  weight: 20, detailKo: '연령 그룹에서 하나만 선택' },
    // 성별 · 위험 요인
    { key: 'male',             labelKo: '남성', weight: 6 },
    { key: 'cad_or_rf3_18_50', labelKo: '18–50세이면서 관상동맥질환 또는 위험인자 3개 이상', weight: 4, detailKo: '51세 이상은 해당 없음' },
    // 증상 · 징후
    { key: 'diaphoresis',      labelKo: '발한 동반', weight: 3 },
    { key: 'radiates_arm',     labelKo: '팔 또는 어깨로 방산', weight: 5 },
    { key: 'pain_inspiration', labelKo: '들숨에 통증 발생 또는 악화 (차감)', weight: -4 },
    { key: 'pain_palpation',   labelKo: '눌렀을 때 통증 재현 (차감)', weight: -6 },
  ],
  tiers: [
    { range: [-Infinity, 15], severity: 'low',  labelKo: '저위험 (EDACS < 16)' },
    { range: [16, Infinity],  severity: 'high', labelKo: '고위험 (EDACS ≥ 16)' },
  ],
};
