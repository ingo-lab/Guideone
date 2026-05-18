import type { ScoreDef } from './types';

/**
 * NEXUS Low-Risk Criteria — cervical spine clearance.
 * Hoffman JR et al., N Engl J Med 2000.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 * 5 binary criteria; ALL must be absent (score = 0) for low-risk.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const NEXUS_C_SPINE_DEF: ScoreDef = {
  code: 'nexus-c-spine',
  nameKo: 'NEXUS 경추 저위험 기준',
  nameEn: 'NEXUS Low-Risk Criteria for Cervical Spine',
  category: 'trauma',
  categoryKo: '외상',
  description: '경추 손상 위험 평가 (영상 필요성 판단)',
  source: 'Hoffman JR et al., N Engl J Med 2000',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.surgery.or.kr/',
  references: [
    'Hoffman JR, Wolfson AB, Todd K, Mower WR. Selective cervical spine radiography in blunt trauma: methodology of the National Emergency X-Radiography Utilization Study (NEXUS). Ann Emerg Med. 1998;32(4):461-469.',
    'Hoffman JR, Mower WR, Wolfson AB, et al. Validity of a set of clinical criteria to rule out injury to the cervical spine in patients with blunt trauma. N Engl J Med. 2000;343(2):94-99.',
  ],
  items: [
    { key: 'midline_tenderness', labelKo: '후방 정중선 압통 있음', labelEn: 'Midline cervical tenderness', weight: 1 },
    { key: 'focal_neuro',       labelKo: '국소 신경학적 이상 있음', labelEn: 'Focal neurological deficit', weight: 1 },
    { key: 'altered_alertness', labelKo: '의식 저하 또는 주의 저하', labelEn: 'Altered level of alertness', weight: 1 },
    { key: 'intoxication',      labelKo: '중독 상태 (알코올/약물)', labelEn: 'Evidence of intoxication', weight: 1 },
    { key: 'distracting_injury',labelKo: '주의 분산 손상 동반', labelEn: 'Distracting painful injury', weight: 1, detailKo: '다른 부위의 통증이 경추 압통 평가를 방해할 수 있는 손상' },
  ],
  tiers: [
    { range: [0, 0],         severity: 'low',  labelKo: '저위험 — 5개 기준 모두 음성' },
    { range: [1, Infinity],  severity: 'high', labelKo: '고위험 — 1개 이상 기준 양성' },
  ],
};
