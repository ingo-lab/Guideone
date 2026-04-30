import type { ScoreDef } from './types';

/**
 * qSOFA — quick Sepsis-related Organ Failure Assessment.
 * Singer M et al., JAMA 2016 (Sepsis-3 definitions).
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (음성 / 양성). No action text
 * (lactate / 항생제 / 시작 etc.) per spec §2.2 medical-device avoidance.
 */
export const QSOFA_DEF: ScoreDef = {
  code: 'qsofa',
  nameKo: 'qSOFA',
  nameEn: 'quick Sepsis-related Organ Failure Assessment',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: 'ICU 외 환경 패혈증 빠른 선별',
  source: 'Singer M et al., JAMA 2016 (Sepsis-3)',
  reviewedAt: null,
  // ★ DARREN CONTRIBUTION: pick ONE URL — uncomment or replace.
  //    Candidates:
  // relatedGuidelineUrl: 'https://www.sccm.org/SurvivingSepsisCampaign/Guidelines',  // SCCM SSC 2021 (international)
  // relatedGuidelineUrl: 'https://jamanetwork.com/journals/jama/fullarticle/2492881', // Sepsis-3 원논문 (JAMA, paywall 가능)
  // relatedGuidelineUrl: 'https://www.ksccm.org/',                                    // 대한중환자의학회 (한국)
  references: [
    'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801-810.',
    'Seymour CW, Liu VX, Iwashyna TJ, et al. Assessment of Clinical Criteria for Sepsis. JAMA. 2016;315(8):762-774.',
  ],
  items: [
    {
      key: 'rr_22',
      labelKo: '호흡수 ≥ 22 회/분',
      labelEn: 'Respiratory rate ≥ 22/min',
      weight: 1,
    },
    {
      key: 'altered_mentation',
      labelKo: '의식 변화 (GCS < 15)',
      labelEn: 'Altered mentation (GCS < 15)',
      detailKo: '평소와 다른 의식 상태',
      weight: 1,
    },
    {
      key: 'sbp_100',
      labelKo: '수축기 혈압 ≤ 100 mmHg',
      labelEn: 'Systolic BP ≤ 100 mmHg',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 1],
      severity: 'low',
      labelKo: '음성',
    },
    {
      range: [2, 3],
      severity: 'high',
      labelKo: '양성',
    },
  ],
};
