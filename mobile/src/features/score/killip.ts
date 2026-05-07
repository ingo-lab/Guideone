import type { ScoreDef } from './types';

/**
 * Killip Classification — STEMI heart failure classification.
 * Killip T & Kimball JT, Am J Cardiol 1967.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (class I / II / III / IV).
 * No action verbs (이뇨제, 강심제, IABP 등) per spec §2.2 medical-device avoidance.
 * Users wanting actionable next steps follow `references` to the guideline.
 *
 * ENCODING: Killip is a 4-class ordinal scale (I–IV), not an additive score.
 * Each class is a separate ScoreItem; the clinician selects exactly ONE.
 * Class I = 0 pts, II = 1 pt, III = 2 pts, IV = 3 pts.
 * Tiers map 1:1 to classes.
 */
export const KILLIP_DEF: ScoreDef = {
  code: 'killip',
  nameKo: 'Killip class',
  nameEn: 'Killip Classification',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: 'STEMI 심부전 중증도 분류',
  source: 'Killip T & Kimball JT, Am J Cardiol 1967',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.koreanheart.org/',
  references: [
    'Killip T 3rd, Kimball JT. Treatment of myocardial infarction in a coronary care unit. A two year experience with 250 patients. Am J Cardiol. 1967;20(4):457-464.',
    "O'Gara PT, Kushner FG, Ascheim DD, et al. 2013 ACCF/AHA Guideline for the Management of ST-Elevation Myocardial Infarction. J Am Coll Cardiol. 2013;61(4):e78-e140.",
  ],
  items: [
    {
      key: 'class_i',
      labelKo: 'Class I: 심부전 징후 없음',
      labelEn: 'Class I: No heart failure',
      weight: 0,
      detailKo: '폐 수포음(−), 제3심음(−). 그룹에서 하나만 선택 (I–IV)',
    },
    {
      key: 'class_ii',
      labelKo: 'Class II: 경도 심부전',
      labelEn: 'Class II: Mild heart failure',
      weight: 1,
      detailKo: '폐 수포음(+, 폐야 하부 50% 이하), 제3심음(+), 경정맥 확장(+). 그룹에서 하나만 선택 (I–IV)',
    },
    {
      key: 'class_iii',
      labelKo: 'Class III: 폐부종',
      labelEn: 'Class III: Pulmonary edema',
      weight: 2,
      detailKo: '폐 수포음(+, 폐야 50% 초과), 급성 폐부종. 그룹에서 하나만 선택 (I–IV)',
    },
    {
      key: 'class_iv',
      labelKo: 'Class IV: 심인성 쇼크',
      labelEn: 'Class IV: Cardiogenic shock',
      weight: 3,
      detailKo: '수축기 혈압 < 90 mmHg + 말초 혈관 수축 징후(핍뇨, 청색증, 발한). 그룹에서 하나만 선택 (I–IV)',
    },
  ],
  tiers: [
    {
      range: [0, 0],
      severity: 'low',
      labelKo: 'Class I — 심부전 없음',
    },
    {
      range: [1, 1],
      severity: 'medium',
      labelKo: 'Class II — 경도 심부전',
    },
    {
      range: [2, 2],
      severity: 'high',
      labelKo: 'Class III — 폐부종',
    },
    {
      range: [3, 3],
      severity: 'high',
      labelKo: 'Class IV — 심인성 쇼크',
    },
  ],
};
