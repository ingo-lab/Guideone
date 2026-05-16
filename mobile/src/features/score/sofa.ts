import type { ScoreDef } from './types';

/**
 * SOFA — Sequential Organ Failure Assessment (Full).
 * Vincent JL et al., Intensive Care Med 1996.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 6 organ systems × 0–4 each. Total 0–24.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const SOFA_DEF: ScoreDef = {
  code: 'sofa',
  nameKo: 'SOFA Score',
  nameEn: 'Sequential Organ Failure Assessment',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: 'ICU 다장기 부전 중증도 연속 평가',
  source: 'Vincent JL et al., Intensive Care Med 1996',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksccm.org/',
  references: [
    'Vincent JL, Moreno R, Takala J, et al. The SOFA (Sepsis-related Organ Failure Assessment) score to describe organ dysfunction/failure. Intensive Care Med. 1996;22(7):707-710.',
    'Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA. 2016;315(8):801-810.',
  ],
  items: [
    // 호흡 (PaO2/FiO2) — 하나 선택
    { key: 'resp_0', labelKo: '호흡: PaO₂/FiO₂ ≥ 400',                weight: 0, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'resp_1', labelKo: '호흡: PaO₂/FiO₂ 300–399',              weight: 1, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'resp_2', labelKo: '호흡: PaO₂/FiO₂ 200–299',              weight: 2, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'resp_3', labelKo: '호흡: PaO₂/FiO₂ 100–199 (기계환기)', weight: 3, detailKo: '호흡 그룹에서 하나만 선택' },
    { key: 'resp_4', labelKo: '호흡: PaO₂/FiO₂ < 100 (기계환기)',   weight: 4, detailKo: '호흡 그룹에서 하나만 선택' },
    // 혈액 (혈소판) — 하나 선택
    { key: 'coag_0', labelKo: '혈소판 ≥ 150×10³/μL', weight: 0, detailKo: '혈액 그룹에서 하나만 선택' },
    { key: 'coag_1', labelKo: '혈소판 100–149×10³/μL',weight: 1, detailKo: '혈액 그룹에서 하나만 선택' },
    { key: 'coag_2', labelKo: '혈소판 50–99×10³/μL',  weight: 2, detailKo: '혈액 그룹에서 하나만 선택' },
    { key: 'coag_3', labelKo: '혈소판 20–49×10³/μL',  weight: 3, detailKo: '혈액 그룹에서 하나만 선택' },
    { key: 'coag_4', labelKo: '혈소판 < 20×10³/μL',   weight: 4, detailKo: '혈액 그룹에서 하나만 선택' },
    // 간 (빌리루빈) — 하나 선택
    { key: 'liver_0', labelKo: '빌리루빈 < 1.2 mg/dL',   weight: 0, detailKo: '간 그룹에서 하나만 선택' },
    { key: 'liver_1', labelKo: '빌리루빈 1.2–1.9 mg/dL', weight: 1, detailKo: '간 그룹에서 하나만 선택' },
    { key: 'liver_2', labelKo: '빌리루빈 2.0–5.9 mg/dL', weight: 2, detailKo: '간 그룹에서 하나만 선택' },
    { key: 'liver_3', labelKo: '빌리루빈 6.0–11.9 mg/dL',weight: 3, detailKo: '간 그룹에서 하나만 선택' },
    { key: 'liver_4', labelKo: '빌리루빈 ≥ 12 mg/dL',    weight: 4, detailKo: '간 그룹에서 하나만 선택' },
    // 순환 (MAP / 혈압 약제) — 하나 선택
    { key: 'cardio_0', labelKo: '순환: MAP ≥ 70 mmHg (약제 없음)',         weight: 0, detailKo: '순환 그룹에서 하나만 선택' },
    { key: 'cardio_1', labelKo: '순환: MAP < 70 mmHg (약제 없음)',         weight: 1, detailKo: '순환 그룹에서 하나만 선택' },
    { key: 'cardio_2', labelKo: '순환: 도파민 ≤ 5 또는 도부타민 (어느 용량)', weight: 2, detailKo: '순환 그룹에서 하나만 선택' },
    { key: 'cardio_3', labelKo: '순환: 도파민 5–15 또는 에피네프린 ≤ 0.1',  weight: 3, detailKo: '순환 그룹에서 하나만 선택' },
    { key: 'cardio_4', labelKo: '순환: 도파민 > 15 또는 에피네프린 > 0.1',  weight: 4, detailKo: '순환 그룹에서 하나만 선택' },
    // 신경 (GCS) — 하나 선택
    { key: 'neuro_0', labelKo: 'GCS 15',     weight: 0, detailKo: '신경 그룹에서 하나만 선택' },
    { key: 'neuro_1', labelKo: 'GCS 13–14',  weight: 1, detailKo: '신경 그룹에서 하나만 선택' },
    { key: 'neuro_2', labelKo: 'GCS 10–12',  weight: 2, detailKo: '신경 그룹에서 하나만 선택' },
    { key: 'neuro_3', labelKo: 'GCS 6–9',    weight: 3, detailKo: '신경 그룹에서 하나만 선택' },
    { key: 'neuro_4', labelKo: 'GCS < 6',    weight: 4, detailKo: '신경 그룹에서 하나만 선택' },
    // 신장 (크레아티닌 / 소변량) — 하나 선택
    { key: 'renal_0', labelKo: '크레아티닌 < 1.2 mg/dL',                    weight: 0, detailKo: '신장 그룹에서 하나만 선택' },
    { key: 'renal_1', labelKo: '크레아티닌 1.2–1.9 mg/dL',                  weight: 1, detailKo: '신장 그룹에서 하나만 선택' },
    { key: 'renal_2', labelKo: '크레아티닌 2.0–3.4 mg/dL',                  weight: 2, detailKo: '신장 그룹에서 하나만 선택' },
    { key: 'renal_3', labelKo: '크레아티닌 3.5–4.9 mg/dL 또는 소변량 < 500 mL/일', weight: 3, detailKo: '신장 그룹에서 하나만 선택' },
    { key: 'renal_4', labelKo: '크레아티닌 ≥ 5 mg/dL 또는 소변량 < 200 mL/일',     weight: 4, detailKo: '신장 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [0, 6],         severity: 'low',    labelKo: '낮음 (SOFA 0–6)' },
    { range: [7, 9],         severity: 'medium', labelKo: '중간 (SOFA 7–9)' },
    { range: [10, Infinity], severity: 'high',   labelKo: '높음 (SOFA ≥ 10)' },
  ],
};
