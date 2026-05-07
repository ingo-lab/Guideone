import type { ScoreDef } from './types';

/**
 * CHA₂DS₂-VASc — Atrial Fibrillation stroke risk score.
 * Lip GY et al., Chest 2010; validated in 2024 ESC AF Guideline.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (저위험 / 중등도 / 고위험).
 * No action verbs (항응고제 시작, 처방 등) per spec §2.2 medical-device avoidance.
 * Users wanting actionable next steps follow `references` to the ESC guideline.
 *
 * Sex nuance: 2024 ESC recommends anticoagulation for men ≥1, women ≥2.
 * The range-based ScoreTier system models this as score=1 → medium (intermediate
 * review needed), ≥2 → high. The female sex item carries a detailKo note.
 */
export const CHADS_VASC_DEF: ScoreDef = {
  code: 'chads-vasc',
  nameKo: 'CHA₂DS₂-VASc',
  nameEn: 'CHA₂DS₂-VASc Score',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '심방세동 뇌졸중 위험 평가',
  source: 'Lip GY et al., Chest 2010 / 2024 ESC AF Guideline',
  reviewedAt: null,
  // MVP default: 대한부정맥학회 (AF 진료지침 owner). Darren 가 후속에 검수.
  relatedGuidelineUrl: 'https://www.k-heart.org/',
  references: [
    'Lip GY, Nieuwlaat R, Pisters R, et al. Refining clinical risk stratification for predicting stroke and thromboembolism in atrial fibrillation using a novel risk factor-based approach. Chest. 2010;137(2):263-272.',
    'Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation. Eur Heart J. 2024;45(36):3314-3414.',
  ],
  items: [
    {
      key: 'chf',
      labelKo: '울혈성 심부전 (C)',
      labelEn: 'Congestive heart failure',
      detailKo: '증상성 심부전 또는 중등도 이상의 좌심실 기능 저하 (LVEF ≤ 40%)',
      weight: 1,
    },
    {
      key: 'hypertension',
      labelKo: '고혈압 (H)',
      labelEn: 'Hypertension',
      detailKo: '안정 시 혈압 > 140/90 mmHg 또는 항고혈압제 복용 중',
      weight: 1,
    },
    {
      key: 'age_75',
      labelKo: '연령 ≥ 75세 (A₂)',
      labelEn: 'Age ≥ 75',
      weight: 2,
    },
    {
      key: 'diabetes',
      labelKo: '당뇨병 (D)',
      labelEn: 'Diabetes mellitus',
      detailKo: '공복혈당 > 125 mg/dL 또는 혈당강하제 복용 중',
      weight: 1,
    },
    {
      key: 'stroke_tia',
      labelKo: '뇌졸중·TIA·혈전색전증 병력 (S₂)',
      labelEn: 'Stroke / TIA / thromboembolism history',
      weight: 2,
    },
    {
      key: 'vascular_disease',
      labelKo: '혈관 질환 (V)',
      labelEn: 'Vascular disease',
      detailKo: '심근경색, 말초동맥질환, 대동맥 플라크 중 하나 이상',
      weight: 1,
    },
    {
      key: 'age_65_74',
      labelKo: '연령 65–74세 (A)',
      labelEn: 'Age 65–74',
      weight: 1,
    },
    {
      key: 'female',
      labelKo: '여성 (Sc)',
      labelEn: 'Sex category: female',
      detailKo: '여성은 단독 위험인자로 간주하지 않음. 2024 ESC 기준: 남성 ≥1점·여성 ≥2점 시 고위험 범위에 해당',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 0],
      severity: 'low',
      labelKo: '저위험',
    },
    {
      range: [1, 1],
      severity: 'medium',
      labelKo: '중등도',
    },
    {
      range: [2, 9],
      severity: 'high',
      labelKo: '고위험',
    },
  ],
};
