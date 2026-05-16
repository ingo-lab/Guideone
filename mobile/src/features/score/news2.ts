import type { ScoreDef } from './types';

/**
 * NEWS2 — National Early Warning Score 2 (UK NHS).
 * Royal College of Physicians, London 2017.
 *
 * Public domain — safe per ingo_clinical spec §5.2.1.
 *
 * 7 vital sign-based items. Total 0–20+.
 * Tier labels descriptive ONLY — no action verbs per spec §2.2.
 */
export const NEWS2_DEF: ScoreDef = {
  code: 'news2',
  nameKo: 'NEWS2',
  nameEn: 'National Early Warning Score 2',
  category: 'critical_care',
  categoryKo: '호흡·중환자',
  description: '병동 환자 임박 악화 조기 경보 (7개 활력 징후)',
  source: 'Royal College of Physicians, London 2017',
  reviewedAt: null,
  relatedGuidelineUrl: 'https://www.ksccm.org/',
  references: [
    'Royal College of Physicians. National Early Warning Score (NEWS) 2: Standardising the Assessment of Acute-Illness Severity in the NHS. London: RCP; 2017.',
    'Smith GB, Prytherch DR, Meredith P, et al. The ability of the National Early Warning Score (NEWS) to discriminate patients at risk of early cardiac arrest, unanticipated intensive care unit admission, and death. Resuscitation. 2013;84(4):465-470.',
  ],
  items: [
    // 호흡수 (회/분) — 하나 선택
    { key: 'rr_lt9',    labelKo: '호흡수 < 9 회/분',     weight: 3, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_9_11',   labelKo: '호흡수 9–11 회/분',    weight: 1, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_12_20',  labelKo: '호흡수 12–20 회/분',   weight: 0, detailKo: '호흡수 그룹에서 하나만 선택 (정상)' },
    { key: 'rr_21_24',  labelKo: '호흡수 21–24 회/분',   weight: 2, detailKo: '호흡수 그룹에서 하나만 선택' },
    { key: 'rr_ge25',   labelKo: '호흡수 ≥ 25 회/분',    weight: 3, detailKo: '호흡수 그룹에서 하나만 선택' },
    // SpO2 Scale 1 (신규 COPD 아닌 경우) — 하나 선택
    { key: 'spo2_lt92', labelKo: 'SpO₂ < 92%',           weight: 3, detailKo: 'SpO₂ 그룹에서 하나만 선택' },
    { key: 'spo2_92_93',labelKo: 'SpO₂ 92–93%',          weight: 2, detailKo: 'SpO₂ 그룹에서 하나만 선택' },
    { key: 'spo2_94_95',labelKo: 'SpO₂ 94–95%',          weight: 1, detailKo: 'SpO₂ 그룹에서 하나만 선택' },
    { key: 'spo2_ge96', labelKo: 'SpO₂ ≥ 96%',           weight: 0, detailKo: 'SpO₂ 그룹에서 하나만 선택 (정상)' },
    // 보충 산소
    { key: 'on_o2',     labelKo: '보충 산소 사용 중',    weight: 2 },
    // 수축기 혈압 (mmHg) — 하나 선택
    { key: 'sbp_lt91',   labelKo: '수축기 혈압 ≤ 90 mmHg',   weight: 3, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_91_100', labelKo: '수축기 혈압 91–100 mmHg', weight: 2, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_101_110',labelKo: '수축기 혈압 101–110 mmHg',weight: 1, detailKo: '혈압 그룹에서 하나만 선택' },
    { key: 'sbp_111_219',labelKo: '수축기 혈압 111–219 mmHg',weight: 0, detailKo: '혈압 그룹에서 하나만 선택 (정상)' },
    { key: 'sbp_ge220',  labelKo: '수축기 혈압 ≥ 220 mmHg',  weight: 3, detailKo: '혈압 그룹에서 하나만 선택' },
    // 맥박 (회/분) — 하나 선택
    { key: 'hr_lt41',    labelKo: '맥박 ≤ 40 회/분',    weight: 3, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_41_50',   labelKo: '맥박 41–50 회/분',   weight: 1, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_51_90',   labelKo: '맥박 51–90 회/분',   weight: 0, detailKo: '맥박 그룹에서 하나만 선택 (정상)' },
    { key: 'hr_91_110',  labelKo: '맥박 91–110 회/분',  weight: 1, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_111_130', labelKo: '맥박 111–130 회/분', weight: 2, detailKo: '맥박 그룹에서 하나만 선택' },
    { key: 'hr_ge131',   labelKo: '맥박 ≥ 131 회/분',   weight: 3, detailKo: '맥박 그룹에서 하나만 선택' },
    // 의식 (AVPU) — 하나 선택
    { key: 'avpu_alert',     labelKo: '의식: Alert (명료)',       weight: 0, detailKo: '의식 그룹에서 하나만 선택' },
    { key: 'avpu_new_confusion', labelKo: '의식: 새로운 혼돈/섬망', weight: 3, detailKo: '의식 그룹에서 하나만 선택' },
    { key: 'avpu_vpu',       labelKo: '의식: Voice/Pain/Unresponsive', weight: 3, detailKo: '의식 그룹에서 하나만 선택' },
    // 체온 (°C) — 하나 선택
    { key: 'temp_lt35',   labelKo: '체온 ≤ 35.0°C',         weight: 3, detailKo: '체온 그룹에서 하나만 선택' },
    { key: 'temp_35_36',  labelKo: '체온 35.1–36.0°C',      weight: 1, detailKo: '체온 그룹에서 하나만 선택' },
    { key: 'temp_36_38',  labelKo: '체온 36.1–38.0°C',      weight: 0, detailKo: '체온 그룹에서 하나만 선택 (정상)' },
    { key: 'temp_38_39',  labelKo: '체온 38.1–39.0°C',      weight: 1, detailKo: '체온 그룹에서 하나만 선택' },
    { key: 'temp_ge39',   labelKo: '체온 > 39.0°C',         weight: 2, detailKo: '체온 그룹에서 하나만 선택' },
  ],
  tiers: [
    { range: [0, 4],         severity: 'low',    labelKo: '낮음 (NEWS2 0–4)' },
    { range: [5, 6],         severity: 'medium', labelKo: '중간 (NEWS2 5–6)' },
    { range: [7, Infinity],  severity: 'high',   labelKo: '높음 (NEWS2 ≥ 7)' },
  ],
};
