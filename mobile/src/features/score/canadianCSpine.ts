import type { ScoreDef } from './types';

/**
 * Canadian C-Spine Rule — cervical spine clearance in alert trauma patients.
 * Stiell IG et al., JAMA 2001 / N Engl J Med 2003.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * Three-step decision rule; mobile version uses additive binary items
 * for each high-risk and low-risk factor.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const CANADIAN_C_SPINE_DEF: ScoreDef = {
  code: 'canadian-c-spine',
  nameKo: '캐나다 경추 규칙',
  nameEn: 'Canadian C-Spine Rule',
  category: 'trauma',
  categoryKo: '외상',
  description: '명료한 외상 환자의 경추 영상 필요성 평가',
  source: 'Stiell IG et al., JAMA 2001; N Engl J Med 2003',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.surgery.or.kr/',
  references: [
    'Stiell IG, Wells GA, Vandemheen KL, et al. The Canadian C-spine rule for radiography in alert and stable trauma patients. JAMA. 2001;286(15):1841-1848.',
    'Stiell IG, Clement CM, McKnight RD, et al. The Canadian C-spine rule versus the NEXUS low-risk criteria in patients with trauma. N Engl J Med. 2003;349(26):2510-2518.',
  ],
  items: [
    // 고위험 요소 (하나라도 있으면 영상 필요)
    { key: 'high_risk_age65',     labelKo: '연령 ≥ 65세', labelEn: 'Age ≥ 65 years', weight: 2, detailKo: '고위험 요소: 해당 시 영상 적응증' },
    { key: 'high_risk_paresthesia',labelKo: '사지 감각이상', labelEn: 'Dangerous mechanism or paresthesias', weight: 2, detailKo: '고위험 요소' },
    { key: 'high_risk_mechanism', labelKo: '고위험 손상 기전 (고속, 추락, 축 압박 등)', labelEn: 'High-risk mechanism', weight: 2, detailKo: '고위험 요소' },
    // 저위험 요소 부재 시 (없으면 가산)
    { key: 'no_low_risk_position',  labelKo: '저위험 자세 없음 (단순 후방 충돌 아님)', labelEn: 'No low-risk factor: not simple rear-end MVC', weight: 1 },
    { key: 'no_sitting_in_ed',      labelKo: '응급실에서 좌위 불가', labelEn: 'Unable to sit upright in ED', weight: 1 },
    { key: 'no_ambulatory',         labelKo: '사고 후 보행 불가', labelEn: 'Not ambulatory at any time since injury', weight: 1 },
    { key: 'no_delayed_neck_pain',  labelKo: '즉각적 경부 통증 없음 → 현재 통증', labelEn: 'No delayed onset of neck pain', weight: 1 },
    // 회전 능력 없음
    { key: 'cannot_rotate_45',      labelKo: '좌우 45도 능동 회전 불가', labelEn: 'Unable to actively rotate neck 45° left and right', weight: 1 },
  ],
  tiers: [
    { range: [0, 0],         severity: 'low',  labelKo: '저위험 — 고위험 요소 없고 저위험 요소 있으며 회전 가능' },
    { range: [1, Infinity],  severity: 'high', labelKo: '고위험 — 영상 적응증 해당' },
  ],
};
