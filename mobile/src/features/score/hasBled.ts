import type { ScoreDef } from './types';

/**
 * HAS-BLED — Bleeding risk score in atrial fibrillation.
 * Pisters R et al., Chest 2010; referenced in 2024 ESC AF Guideline.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (낮음 / 높음).
 * No action verbs (항응고제 중단, 점검 등) per spec §2.2 medical-device avoidance.
 * Users wanting actionable next steps follow `references` to the ESC guideline.
 *
 * Scoring note: "Abnormal renal function" and "Abnormal liver function" are each
 * worth +1 (max +2 combined). "Drugs" and "Alcohol" are each worth +1 (max +2).
 * Total possible score = 9 (not 7).
 */
export const HAS_BLED_DEF: ScoreDef = {
  code: 'has-bled',
  nameKo: 'HAS-BLED',
  nameEn: 'HAS-BLED Bleeding Risk Score',
  category: 'cardiovascular',
  categoryKo: '심혈관',
  description: '심방세동 항응고 출혈 위험 평가',
  source: 'Pisters R et al., Chest 2010 / 2024 ESC AF Guideline',
  reviewedAt: null,
  // MVP default: 대한부정맥학회 (AF 진료지침 owner). Darren 가 후속에 검수.
  relatedGuidelineUrl: 'https://www.k-heart.org/',
  references: [
    'Pisters R, Lane DA, Nieuwlaat R, et al. A novel user-friendly score (HAS-BLED) to assess 1-year risk of major bleeding in patients with atrial fibrillation. Chest. 2010;138(5):1093-1100.',
    'Van Gelder IC, Rienstra M, Bunting KV, et al. 2024 ESC Guidelines for the management of atrial fibrillation. Eur Heart J. 2024;45(36):3314-3414.',
  ],
  items: [
    {
      key: 'hypertension',
      labelKo: '비조절 고혈압 (H)',
      labelEn: 'Uncontrolled hypertension',
      detailKo: '수축기 혈압 > 160 mmHg',
      weight: 1,
    },
    {
      key: 'abnormal_renal',
      labelKo: '신장 기능 이상 (A — 신장)',
      labelEn: 'Abnormal renal function',
      detailKo: '만성 투석, 신장 이식, 또는 혈청 크레아티닌 > 2.26 mg/dL (200 µmol/L)',
      weight: 1,
    },
    {
      key: 'abnormal_liver',
      labelKo: '간 기능 이상 (A — 간)',
      labelEn: 'Abnormal liver function',
      detailKo: '만성 간질환(예: 간경화) 또는 빌리루빈 > 2×정상 + AST/ALT > 3×정상',
      weight: 1,
    },
    {
      key: 'stroke',
      labelKo: '뇌졸중 병력 (S)',
      labelEn: 'Stroke history',
      weight: 1,
    },
    {
      key: 'bleeding',
      labelKo: '출혈 병력 또는 소인 (B)',
      labelEn: 'Bleeding history or predisposition',
      detailKo: '과거 주요 출혈, 빈혈, 혈소판 감소 등',
      weight: 1,
    },
    {
      key: 'labile_inr',
      labelKo: '불안정 INR (L)',
      labelEn: 'Labile INR',
      detailKo: 'TTR < 60% (와파린 복용 중인 경우)',
      weight: 1,
    },
    {
      key: 'elderly',
      labelKo: '고령 > 65세 (E)',
      labelEn: 'Elderly > 65',
      weight: 1,
    },
    {
      key: 'drugs',
      labelKo: '항혈소판제·NSAIDs 복용 (D — 약물)',
      labelEn: 'Antiplatelet / NSAID use',
      detailKo: '아스피린, 클로피도그렐, NSAIDs 등 출혈 위험 증가 약물',
      weight: 1,
    },
    {
      key: 'alcohol',
      labelKo: '음주 (D — 알코올)',
      labelEn: 'Alcohol use',
      detailKo: '주 8잔 이상 음주 (과다 음주)',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 2],
      severity: 'low',
      labelKo: '낮음',
    },
    {
      range: [3, 9],
      severity: 'high',
      labelKo: '높음',
    },
  ],
};
