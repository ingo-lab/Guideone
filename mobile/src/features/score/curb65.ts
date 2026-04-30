import type { ScoreDef } from './types';

/**
 * CURB-65 — community-acquired pneumonia severity score.
 * Lim WS et al., Thorax 2003.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * NOTE: Tier labels are descriptive ONLY (낮음 / 중간 / 높음 + 30-day 사망률%).
 * No "외래 치료 고려" / "입원" / "ICU" etc per spec §2.2 — those are for
 * the original paper and the institution's clinical pathway to specify.
 */
export const CURB65_DEF: ScoreDef = {
  code: 'curb-65',
  nameKo: 'CURB-65',
  nameEn: 'CURB-65',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: '지역사회 폐렴 중증도 평가',
  source: 'Lim WS et al., Thorax 2003',
  reviewedAt: null,
  // ★ DARREN CONTRIBUTION: pick ONE URL — uncomment or replace.
  //    Candidates:
  // relatedGuidelineUrl: 'https://www.lungkorea.org/',                              // 대한결핵및호흡기학회 (한국, 폐렴 진료지침 owner)
  // relatedGuidelineUrl: 'https://www.thoracic.org/statements/cap.php',             // ATS/IDSA CAP 2019 (international)
  // relatedGuidelineUrl: 'https://www.kdca.go.kr/',                                 // 질병관리청 (PUBLIC_NURI 후보)
  references: [
    'Lim WS, van der Eerden MM, Laing R, et al. Defining community acquired pneumonia severity on presentation to hospital: an international derivation and validation study. Thorax. 2003;58(5):377-382.',
  ],
  items: [
    {
      key: 'confusion',
      labelKo: '의식 변화 (Confusion)',
      labelEn: 'Confusion (new)',
      detailKo: '신규 발생한 인지 장애 / 지남력 상실',
      weight: 1,
    },
    {
      key: 'urea_19',
      labelKo: 'Urea (BUN) > 19 mg/dL',
      labelEn: 'BUN > 19 mg/dL (>7 mmol/L)',
      weight: 1,
    },
    {
      key: 'rr_30',
      labelKo: '호흡수 ≥ 30 회/분',
      labelEn: 'Respiratory rate ≥ 30/min',
      weight: 1,
    },
    {
      key: 'bp_low',
      labelKo: '저혈압 (SBP < 90 또는 DBP ≤ 60)',
      labelEn: 'BP: SBP < 90 OR DBP ≤ 60',
      weight: 1,
    },
    {
      key: 'age_65',
      labelKo: '65세 이상',
      labelEn: 'Age ≥ 65',
      weight: 1,
    },
  ],
  tiers: [
    {
      range: [0, 1],
      severity: 'low',
      probabilityPct: 1.5,
      labelKo: '낮음',
    },
    {
      range: [2, 2],
      severity: 'medium',
      probabilityPct: 9,
      labelKo: '중간',
    },
    {
      range: [3, 5],
      severity: 'high',
      probabilityPct: 22,
      labelKo: '높음',
    },
  ],
};
