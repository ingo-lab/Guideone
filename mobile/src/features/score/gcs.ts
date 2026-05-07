import type { ScoreDef } from './types';

/**
 * GCS — Glasgow Coma Scale.
 * Teasdale G & Jennett B, Lancet 1974.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (경도 / 중등도 / 중증).
 * No action text per spec §2.2 medical-device avoidance.
 *
 * ENCODING: GCS has 3 sub-scales (E, V, M) where exactly ONE option from
 * each group must be selected. Each option is a separate ScoreItem.
 * The UI renders all as checkboxes — the detailKo field indicates
 * "눈 뜨기 그룹에서 하나만 선택" to guide clinicians. Total range 3–15.
 *
 * Eye Opening (E): 1–4 (4 options — select one)
 * Verbal Response (V): 1–5 (5 options — select one)
 * Motor Response (M): 1–6 (6 options — select one)
 *
 * Minimum meaningful score = 3 (E1 + V1 + M1, all checked).
 * The ScoreItem weight for each option IS its point value; the clinician
 * checks exactly one per group. A score of 3 = checked E1 + V1 + M1.
 */
export const GCS_DEF: ScoreDef = {
  code: 'gcs',
  nameKo: 'GCS (Glasgow Coma Scale)',
  nameEn: 'Glasgow Coma Scale',
  category: 'neurology',
  categoryKo: '신경',
  description: '의식 수준 평가 · 각 영역에서 하나씩 선택',
  source: 'Teasdale G & Jennett B, Lancet 1974',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.glasgowcomascale.org/',
  references: [
    'Teasdale G, Jennett B. Assessment of coma and impaired consciousness. A practical scale. Lancet. 1974;2(7872):81-84.',
    'Teasdale G, Maas A, Lecky F, Manley G, Stocchetti N, Murray G. The Glasgow Coma Scale at 40 years: standing the test of time. Lancet Neurol. 2014;13(8):844-854.',
  ],
  items: [
    // ── Eye Opening (E) ─────────────────────────────────────────────────
    {
      key: 'e4',
      labelKo: 'E4: 자발적 눈 뜨기',
      labelEn: 'Eye: Spontaneous',
      weight: 4,
      detailKo: '눈 뜨기 그룹에서 하나만 선택 (E1–E4)',
    },
    {
      key: 'e3',
      labelKo: 'E3: 음성에 눈 뜨기',
      labelEn: 'Eye: To voice',
      weight: 3,
      detailKo: '눈 뜨기 그룹에서 하나만 선택 (E1–E4)',
    },
    {
      key: 'e2',
      labelKo: 'E2: 통증에 눈 뜨기',
      labelEn: 'Eye: To pain',
      weight: 2,
      detailKo: '눈 뜨기 그룹에서 하나만 선택 (E1–E4)',
    },
    {
      key: 'e1',
      labelKo: 'E1: 눈 뜨기 없음',
      labelEn: 'Eye: None',
      weight: 1,
      detailKo: '눈 뜨기 그룹에서 하나만 선택 (E1–E4)',
    },
    // ── Verbal Response (V) ─────────────────────────────────────────────
    {
      key: 'v5',
      labelKo: 'V5: 지남력 있음 (정상 대화)',
      labelEn: 'Verbal: Oriented',
      weight: 5,
      detailKo: '언어 반응 그룹에서 하나만 선택 (V1–V5)',
    },
    {
      key: 'v4',
      labelKo: 'V4: 혼돈된 대화',
      labelEn: 'Verbal: Confused',
      weight: 4,
      detailKo: '언어 반응 그룹에서 하나만 선택 (V1–V5)',
    },
    {
      key: 'v3',
      labelKo: 'V3: 부적절한 단어',
      labelEn: 'Verbal: Inappropriate words',
      weight: 3,
      detailKo: '언어 반응 그룹에서 하나만 선택 (V1–V5)',
    },
    {
      key: 'v2',
      labelKo: 'V2: 이해불가 소리',
      labelEn: 'Verbal: Incomprehensible sounds',
      weight: 2,
      detailKo: '언어 반응 그룹에서 하나만 선택 (V1–V5)',
    },
    {
      key: 'v1',
      labelKo: 'V1: 언어 반응 없음',
      labelEn: 'Verbal: None',
      weight: 1,
      detailKo: '언어 반응 그룹에서 하나만 선택 (V1–V5)',
    },
    // ── Motor Response (M) ──────────────────────────────────────────────
    {
      key: 'm6',
      labelKo: 'M6: 지시에 따름',
      labelEn: 'Motor: Obeys commands',
      weight: 6,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
    {
      key: 'm5',
      labelKo: 'M5: 통증 자극 위치 파악',
      labelEn: 'Motor: Localises to pain',
      weight: 5,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
    {
      key: 'm4',
      labelKo: 'M4: 통증 자극 회피 (굴곡)',
      labelEn: 'Motor: Normal flexion',
      weight: 4,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
    {
      key: 'm3',
      labelKo: 'M3: 비정상 굴곡 (제피질)',
      labelEn: 'Motor: Abnormal flexion (decorticate)',
      weight: 3,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
    {
      key: 'm2',
      labelKo: 'M2: 신전 반응 (제뇌)',
      labelEn: 'Motor: Extension (decerebrate)',
      weight: 2,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
    {
      key: 'm1',
      labelKo: 'M1: 운동 반응 없음',
      labelEn: 'Motor: None',
      weight: 1,
      detailKo: '운동 반응 그룹에서 하나만 선택 (M1–M6)',
    },
  ],
  tiers: [
    {
      range: [13, 15],
      severity: 'low',
      labelKo: '경도 (GCS 13–15)',
    },
    {
      range: [9, 12],
      severity: 'medium',
      labelKo: '중등도 (GCS 9–12)',
    },
    {
      range: [3, 8],
      severity: 'high',
      labelKo: '중증 (GCS 3–8)',
    },
  ],
};
