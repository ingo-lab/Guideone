import type { ScoreDef } from './types';

/**
 * ISS — Injury Severity Score (simplified 6-region version).
 * Baker SP et al., J Trauma 1974.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Full ISS requires AIS coding per body region; this mobile version
 * uses a simplified 6-region binary checklist (severe = AIS ≥ 3).
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const ISS_DEF: ScoreDef = {
  code: 'iss',
  nameKo: 'ISS (손상 중증도 점수)',
  nameEn: 'Injury Severity Score',
  category: 'trauma',
  categoryKo: '외상',
  description: '다발성 외상 중증도 객관적 평가',
  source: 'Baker SP et al., J Trauma 1974',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.surgery.or.kr/',
  references: [
    'Baker SP, O\'Neill B, Haddon W Jr, Long WB. The injury severity score: a method for describing patients with multiple injuries and evaluating emergency care. J Trauma. 1974;14(3):187-196.',
    'Osler T, Baker SP, Long W. A modification of the injury severity score that both improves accuracy and simplifies scoring. J Trauma. 1997;43(6):922-926.',
  ],
  items: [
    {
      key: 'head_severe',
      labelKo: '두부/경부 중증 손상 (AIS ≥ 3)',
      labelEn: 'Head/neck severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '뇌진탕 이상 두부 손상, 경추 손상 포함',
    },
    {
      key: 'face_severe',
      labelKo: '안면부 중증 손상 (AIS ≥ 3)',
      labelEn: 'Face severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '안구 손상, 안면골 골절 포함',
    },
    {
      key: 'thorax_severe',
      labelKo: '흉부 중증 손상 (AIS ≥ 3)',
      labelEn: 'Thorax severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '긴장성 기흉, 폐좌상, 늑골 다발 골절 포함',
    },
    {
      key: 'abdomen_severe',
      labelKo: '복부 중증 손상 (AIS ≥ 3)',
      labelEn: 'Abdomen severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '장기 파열, 혈복강 포함',
    },
    {
      key: 'extremity_severe',
      labelKo: '사지/골반 중증 손상 (AIS ≥ 3)',
      labelEn: 'Extremity/pelvis severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '골반 골절, 대퇴골 골절, 혈관 손상 포함',
    },
    {
      key: 'external_severe',
      labelKo: '체표면 중증 손상 (AIS ≥ 3)',
      labelEn: 'External/skin severe injury (AIS ≥ 3)',
      weight: 9,
      detailKo: '광범위 열상, 광범위 화상 (≥ 20% TBSA) 포함',
    },
  ],
  tiers: [
    {
      range: [-Infinity, 15],
      severity: 'low',
      labelKo: '경증 (ISS < 16)',
    },
    {
      range: [16, 24],
      severity: 'medium',
      labelKo: '중증 (ISS 16–24)',
    },
    {
      range: [25, Infinity],
      severity: 'high',
      labelKo: '최중증 (ISS ≥ 25)',
    },
  ],
};
