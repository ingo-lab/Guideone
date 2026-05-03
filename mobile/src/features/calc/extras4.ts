/**
 * Round 41 — additional clinical calculators (45 → 63 total).
 *
 * P0 priorities from docs/RESEARCH_GAPS.md Task 3:
 *  NIHSS · SOFA · APACHE II (simplified) · GRACE · ICH · Glasgow-Imrie ·
 *  CRB-65 · PSI class · Ottawa Ankle · NEXUS C-spine · CHADS2 · PERC ·
 *  Sgarbossa · PECARN (<2y) · Geneva PE · RCRI · STOP-BANG · Apgar.
 *
 * Policy — 점수만 출력 + 짧은 tier subtitle (역학 통계).
 * 액션 동사 (권고/시행/처방) 사용 X.
 */
import type { CalcDef, CalcInputs, CalcResult } from './types';

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};
const yn = (
  key: string,
  labelKo: string,
  yes: number = 1,
): {
  kind: 'choice';
  key: string;
  labelKo: string;
  options: { value: string; labelKo: string }[];
  defaultValue: string;
} => ({
  kind: 'choice',
  key,
  labelKo,
  options: [
    { value: '0', labelKo: '아니오' },
    { value: String(yes), labelKo: '예' },
  ],
  defaultValue: '0',
});

const sumKeys = (i: CalcInputs, keys: string[]): number =>
  keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);

// ───────────────── Neurology ─────────────────

export const NIHSS_DEF: CalcDef = {
  code: 'nihss',
  nameKo: 'NIHSS',
  nameEn: 'NIH Stroke Scale',
  category: 'neurology',
  categoryKo: '신경',
  description: '급성 뇌졸중 중증도 (11 항목)',
  formulaKo: '의식 + 응시 + 시야 + 안면 + 운동(상지×2/하지×2) + 실조 + 감각 + 언어 + 구음 + 무시 합산',
  source: 'NIH/NINDS, 1989',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'loc', labelKo: '1a 의식 수준', options: [
      { value: '0', labelKo: '명료' }, { value: '1', labelKo: '졸림' },
      { value: '2', labelKo: '혼미' }, { value: '3', labelKo: '혼수' }], defaultValue: '0' },
    { kind: 'choice', key: 'loc_q', labelKo: '1b 의식 질문 (월·나이)', options: [
      { value: '0', labelKo: '둘 다 정확' }, { value: '1', labelKo: '하나' }, { value: '2', labelKo: '둘 다 부정확' }], defaultValue: '0' },
    { kind: 'choice', key: 'loc_c', labelKo: '1c 명령 수행', options: [
      { value: '0', labelKo: '둘 다' }, { value: '1', labelKo: '하나' }, { value: '2', labelKo: '둘 다 못함' }], defaultValue: '0' },
    { kind: 'choice', key: 'gaze', labelKo: '2 응시', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '부분 마비' }, { value: '2', labelKo: '강제 편위' }], defaultValue: '0' },
    { kind: 'choice', key: 'visual', labelKo: '3 시야', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '부분 반맹' }, { value: '2', labelKo: '완전 반맹' }, { value: '3', labelKo: '양측 반맹' }], defaultValue: '0' },
    { kind: 'choice', key: 'facial', labelKo: '4 안면 마비', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '경미' }, { value: '2', labelKo: '부분' }, { value: '3', labelKo: '완전' }], defaultValue: '0' },
    { kind: 'choice', key: 'arm_l', labelKo: '5a 좌상지 운동', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '하향' }, { value: '2', labelKo: '저항 없음' }, { value: '3', labelKo: '낙하' }, { value: '4', labelKo: '없음' }], defaultValue: '0' },
    { kind: 'choice', key: 'arm_r', labelKo: '5b 우상지 운동', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '하향' }, { value: '2', labelKo: '저항 없음' }, { value: '3', labelKo: '낙하' }, { value: '4', labelKo: '없음' }], defaultValue: '0' },
    { kind: 'choice', key: 'leg_l', labelKo: '6a 좌하지 운동', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '하향' }, { value: '2', labelKo: '저항 없음' }, { value: '3', labelKo: '낙하' }, { value: '4', labelKo: '없음' }], defaultValue: '0' },
    { kind: 'choice', key: 'leg_r', labelKo: '6b 우하지 운동', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '하향' }, { value: '2', labelKo: '저항 없음' }, { value: '3', labelKo: '낙하' }, { value: '4', labelKo: '없음' }], defaultValue: '0' },
    { kind: 'choice', key: 'ataxia', labelKo: '7 사지 실조', options: [
      { value: '0', labelKo: '없음' }, { value: '1', labelKo: '한 사지' }, { value: '2', labelKo: '두 사지' }], defaultValue: '0' },
    { kind: 'choice', key: 'sensory', labelKo: '8 감각', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '경미' }, { value: '2', labelKo: '심함' }], defaultValue: '0' },
    { kind: 'choice', key: 'language', labelKo: '9 언어', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '경증 실어' }, { value: '2', labelKo: '중증 실어' }, { value: '3', labelKo: '함묵' }], defaultValue: '0' },
    { kind: 'choice', key: 'dysarthria', labelKo: '10 구음장애', options: [
      { value: '0', labelKo: '정상' }, { value: '1', labelKo: '경미' }, { value: '2', labelKo: '심함' }], defaultValue: '0' },
    { kind: 'choice', key: 'neglect', labelKo: '11 무시(extinction)', options: [
      { value: '0', labelKo: '없음' }, { value: '1', labelKo: '한 modality' }, { value: '2', labelKo: '심한 반측 무시' }], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['loc','loc_q','loc_c','gaze','visual','facial','arm_l','arm_r','leg_l','leg_r','ataxia','sensory','language','dysarthria','neglect']);
    let tier = '경미';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '< 5 — 경미한 뇌졸중';
    if (total >= 21) { tier = '매우 중증'; sev = 'high'; sub = '≥ 21 — 매우 중증'; }
    else if (total >= 16) { tier = '중증'; sev = 'high'; sub = '16-20 — 중증'; }
    else if (total >= 5) { tier = '중등도'; sev = 'medium'; sub = '5-15 — 중등도'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const ICH_SCORE_DEF: CalcDef = {
  code: 'ich_score',
  nameKo: 'ICH Score',
  nameEn: 'ICH Score',
  category: 'neurology',
  categoryKo: '신경',
  description: '뇌내출혈 30일 사망 예측',
  formulaKo: 'GCS 3-4(2)/5-12(1)/13-15(0) + 혈종 ≥30mL(1) + IVH(1) + infratentorial(1) + 나이 ≥80(1)',
  source: 'Hemphill JC, 2001',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'gcs', labelKo: 'GCS', options: [
      { value: '0', labelKo: '13-15' }, { value: '1', labelKo: '5-12' }, { value: '2', labelKo: '3-4' }], defaultValue: '0' },
    yn('volume', '혈종 부피 ≥ 30 mL'),
    yn('ivh', '뇌실내 출혈 (IVH)'),
    yn('infra', '천막하 위치'),
    yn('age', '나이 ≥ 80'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['gcs','volume','ivh','infra','age']);
    const mort = ['0%','13%','26%','72%','97%','100%','100%'];
    const sev: 'low'|'medium'|'high' = total >= 3 ? 'high' : total >= 1 ? 'medium' : 'low';
    const tier = total >= 3 ? '고위험' : total >= 1 ? '중간' : '저위험';
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: `30일 사망률 ~${mort[total] ?? '?'}` };
  },
};

// ───────────────── Critical Care ─────────────────

export const SOFA_DEF: CalcDef = {
  code: 'sofa',
  nameKo: 'SOFA',
  nameEn: 'Sequential Organ Failure Assessment',
  category: 'critical_care',
  categoryKo: '중환자',
  description: '6개 장기 부전 점수 (sepsis-3)',
  formulaKo: '호흡(PaO2/FiO2) + 응고(혈소판) + 간(빌리루빈) + 순환(MAP/혈압약) + 신경(GCS) + 신장(Cr) 각 0-4',
  source: 'Vincent JL, 1996',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'resp', labelKo: '호흡 (PaO2/FiO2)', options: [
      { value: '0', labelKo: '≥ 400' }, { value: '1', labelKo: '< 400' }, { value: '2', labelKo: '< 300' }, { value: '3', labelKo: '< 200 (기계환기)' }, { value: '4', labelKo: '< 100 (기계환기)' }], defaultValue: '0' },
    { kind: 'choice', key: 'coag', labelKo: '응고 (혈소판 ×10³/μL)', options: [
      { value: '0', labelKo: '≥ 150' }, { value: '1', labelKo: '< 150' }, { value: '2', labelKo: '< 100' }, { value: '3', labelKo: '< 50' }, { value: '4', labelKo: '< 20' }], defaultValue: '0' },
    { kind: 'choice', key: 'liver', labelKo: '간 (Bilirubin mg/dL)', options: [
      { value: '0', labelKo: '< 1.2' }, { value: '1', labelKo: '1.2-1.9' }, { value: '2', labelKo: '2.0-5.9' }, { value: '3', labelKo: '6.0-11.9' }, { value: '4', labelKo: '≥ 12' }], defaultValue: '0' },
    { kind: 'choice', key: 'cv', labelKo: '순환', options: [
      { value: '0', labelKo: 'MAP ≥ 70' }, { value: '1', labelKo: 'MAP < 70' }, { value: '2', labelKo: '저용량 승압제' }, { value: '3', labelKo: '중간 용량 승압제' }, { value: '4', labelKo: '고용량 승압제' }], defaultValue: '0' },
    { kind: 'choice', key: 'cns', labelKo: '신경 (GCS)', options: [
      { value: '0', labelKo: '15' }, { value: '1', labelKo: '13-14' }, { value: '2', labelKo: '10-12' }, { value: '3', labelKo: '6-9' }, { value: '4', labelKo: '< 6' }], defaultValue: '0' },
    { kind: 'choice', key: 'renal', labelKo: '신장 (Cr mg/dL 또는 소변량)', options: [
      { value: '0', labelKo: '< 1.2' }, { value: '1', labelKo: '1.2-1.9' }, { value: '2', labelKo: '2.0-3.4' }, { value: '3', labelKo: '3.5-4.9 또는 < 500mL/d' }, { value: '4', labelKo: '≥ 5 또는 < 200mL/d' }], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['resp','coag','liver','cv','cns','renal']);
    let tier = '낮음';
    let sev: 'low'|'medium'|'high' = 'low';
    let sub = '< 6 — 사망률 ~10%';
    if (total >= 12) { tier = '매우 높음'; sev = 'high'; sub = '≥ 12 — 사망률 > 50%'; }
    else if (total >= 8) { tier = '높음'; sev = 'high'; sub = '8-11 — 사망률 ~25-40%'; }
    else if (total >= 6) { tier = '중간'; sev = 'medium'; sub = '6-7 — 사망률 ~20%'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const APACHE_II_DEF: CalcDef = {
  code: 'apache_ii',
  nameKo: 'APACHE II (단순)',
  nameEn: 'APACHE II (simplified)',
  category: 'critical_care',
  categoryKo: '중환자',
  description: 'ICU 입실 24시간 사망 예측 — 12 생리지표 + 나이 + 만성질환',
  formulaKo: 'APS (12 생리변수 0-4점 each) + age points + chronic health points',
  source: 'Knaus WA, 1985',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'aps', labelKo: 'APS (12 생리지표 합)', unit: '점', example: '15' },
    { kind: 'choice', key: 'age', labelKo: '나이', options: [
      { value: '0', labelKo: '< 45' }, { value: '2', labelKo: '45-54' }, { value: '3', labelKo: '55-64' }, { value: '5', labelKo: '65-74' }, { value: '6', labelKo: '≥ 75' }], defaultValue: '0' },
    { kind: 'choice', key: 'chronic', labelKo: '만성 장기부전 / 면역저하', options: [
      { value: '0', labelKo: '없음' }, { value: '2', labelKo: '있음 (선택수술)' }, { value: '5', labelKo: '있음 (응급/비수술)' }], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const aps = num(i, 'aps');
    if (aps == null) return null;
    const total = aps + (Number(i.age) || 0) + (Number(i.chronic) || 0);
    let tier = '저위험';
    let sev: 'low'|'medium'|'high' = 'low';
    let sub = '0-9 — 사망률 ~4%';
    if (total >= 35) { tier = '매우 높음'; sev = 'high'; sub = '≥ 35 — 사망률 ~85%'; }
    else if (total >= 25) { tier = '높음'; sev = 'high'; sub = '25-34 — 사망률 ~55%'; }
    else if (total >= 15) { tier = '중간'; sev = 'medium'; sub = '15-24 — 사망률 ~25%'; }
    else if (total >= 10) { tier = '경미'; sev = 'medium'; sub = '10-14 — 사망률 ~15%'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const CAM_ICU_DEF: CalcDef = {
  code: 'cam_icu',
  nameKo: 'CAM-ICU',
  nameEn: 'Confusion Assessment Method for ICU',
  category: 'critical_care',
  categoryKo: '중환자',
  description: 'ICU 섬망 선별 (4 features)',
  formulaKo: '(1 급성 변화 또는 변동) AND (2 부주의) AND ((3 의식 변화) OR (4 비조직적 사고))',
  source: 'Ely EW, 2001',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('f1', '1. 급성 변화 또는 변동'),
    yn('f2', '2. 부주의 (Letters/Pictures < 8/10)'),
    yn('f3', '3. 의식 변화 (RASS ≠ 0)'),
    yn('f4', '4. 비조직적 사고 (질문/명령 오류)'),
  ],
  compute: (i): CalcResult | null => {
    const f1 = Number(i.f1) || 0;
    const f2 = Number(i.f2) || 0;
    const f3 = Number(i.f3) || 0;
    const f4 = Number(i.f4) || 0;
    const positive = f1 === 1 && f2 === 1 && (f3 === 1 || f4 === 1);
    return {
      value: positive ? 1 : 0,
      formatted: positive ? '양성' : '음성',
      unit: '',
      tierLabelKo: positive ? '섬망 양성' : '음성',
      tierSeverity: positive ? 'high' : 'low',
      tierSubtitle: positive ? '4 feature 기준 만족' : '기준 미충족',
    };
  },
};

// ───────────────── Cardiology ─────────────────

export const GRACE_DEF: CalcDef = {
  code: 'grace',
  nameKo: 'GRACE 2.0 (단순)',
  nameEn: 'GRACE ACS Risk',
  category: 'cardiology',
  categoryKo: '순환기',
  description: 'ACS 입원 중 사망 위험 (8 변수)',
  formulaKo: '나이 + HR + SBP + Cr + Killip + ST 변화 + cardiac marker + 입실시 심정지',
  source: 'Granger CB, 2003 (GRACE)',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'age', labelKo: '나이', options: [
      { value: '0', labelKo: '< 30' }, { value: '8', labelKo: '30-39' }, { value: '25', labelKo: '40-49' }, { value: '41', labelKo: '50-59' }, { value: '58', labelKo: '60-69' }, { value: '75', labelKo: '70-79' }, { value: '91', labelKo: '80-89' }, { value: '100', labelKo: '≥ 90' }], defaultValue: '0' },
    { kind: 'choice', key: 'hr', labelKo: 'HR (bpm)', options: [
      { value: '0', labelKo: '< 50' }, { value: '3', labelKo: '50-69' }, { value: '9', labelKo: '70-89' }, { value: '15', labelKo: '90-109' }, { value: '24', labelKo: '110-149' }, { value: '38', labelKo: '150-199' }, { value: '46', labelKo: '≥ 200' }], defaultValue: '0' },
    { kind: 'choice', key: 'sbp', labelKo: 'SBP (mmHg)', options: [
      { value: '58', labelKo: '< 80' }, { value: '53', labelKo: '80-99' }, { value: '43', labelKo: '100-119' }, { value: '34', labelKo: '120-139' }, { value: '24', labelKo: '140-159' }, { value: '10', labelKo: '160-199' }, { value: '0', labelKo: '≥ 200' }], defaultValue: '0' },
    { kind: 'choice', key: 'cr', labelKo: 'Cr (mg/dL)', options: [
      { value: '1', labelKo: '< 0.4' }, { value: '4', labelKo: '0.4-0.79' }, { value: '7', labelKo: '0.8-1.19' }, { value: '10', labelKo: '1.2-1.59' }, { value: '13', labelKo: '1.6-1.99' }, { value: '21', labelKo: '2-3.99' }, { value: '28', labelKo: '≥ 4' }], defaultValue: '0' },
    { kind: 'choice', key: 'killip', labelKo: 'Killip class', options: [
      { value: '0', labelKo: 'I (심부전 없음)' }, { value: '20', labelKo: 'II (수포음)' }, { value: '39', labelKo: 'III (폐부종)' }, { value: '59', labelKo: 'IV (쇼크)' }], defaultValue: '0' },
    yn('arrest', '입실시 심정지', 39),
    yn('st', 'ST 분절 변화', 28),
    yn('marker', '심근효소 상승', 14),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['age','hr','sbp','cr','killip','arrest','st','marker']);
    let tier = '저위험';
    let sev: 'low'|'medium'|'high' = 'low';
    let sub = '≤ 108 — 입원중 사망 < 1%';
    if (total > 140) { tier = '고위험'; sev = 'high'; sub = '> 140 — 입원중 사망 > 3%'; }
    else if (total > 108) { tier = '중간'; sev = 'medium'; sub = '109-140 — 사망 1-3%'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const PERC_DEF: CalcDef = {
  code: 'perc',
  nameKo: 'PERC (PE 배제)',
  nameEn: 'PERC Rule',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '저확률 PE 환자에서 추가 검사 불필요 여부',
  formulaKo: '8개 항목 모두 음성이면 PE 배제 (확률 < 2%)',
  source: 'Kline JA, 2008',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('age', '나이 ≥ 50'),
    yn('hr', 'HR ≥ 100'),
    yn('o2', 'SpO2 < 95% (실내공기)'),
    yn('hemoptysis', '객혈'),
    yn('estrogen', '에스트로겐 사용'),
    yn('vte_hx', 'VTE 과거력'),
    yn('surgery', '4주 내 수술/외상'),
    yn('leg_swell', '편측 다리 부종'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['age','hr','o2','hemoptysis','estrogen','vte_hx','surgery','leg_swell']);
    const negative = total === 0;
    return {
      value: total,
      formatted: negative ? '0 (모두 음성)' : `${total} 양성`,
      unit: '',
      tierLabelKo: negative ? 'PERC 음성' : 'PERC 양성',
      tierSeverity: negative ? 'low' : 'medium',
      tierSubtitle: negative ? 'PE 확률 < 2% (저확률 환자에 한해)' : '추가 평가 검토',
    };
  },
};

export const SGARBOSSA_DEF: CalcDef = {
  code: 'sgarbossa',
  nameKo: 'Sgarbossa',
  nameEn: 'Sgarbossa Criteria',
  category: 'cardiology',
  categoryKo: '순환기',
  description: 'LBBB / paced 리듬에서 급성 MI 진단',
  formulaKo: 'Concordant ST↑ ≥1mm(5) + Concordant ST↓ ≥1mm V1-3(3) + Discordant ST↑ ≥5mm(2)',
  source: 'Sgarbossa EB, 1996',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('concord_up', 'Concordant ST 상승 ≥ 1mm', 5),
    yn('concord_down', 'V1-V3 concordant ST 하강 ≥ 1mm', 3),
    yn('discord', 'Discordant ST 상승 ≥ 5mm', 2),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['concord_up','concord_down','discord']);
    const positive = total >= 3;
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: positive ? '양성' : '음성',
      tierSeverity: positive ? 'high' : 'low',
      tierSubtitle: positive ? '≥ 3 — AMI 특이도 ~90%' : '< 3 — 진단 미충족',
    };
  },
};

export const RCRI_DEF: CalcDef = {
  code: 'rcri',
  nameKo: 'RCRI',
  nameEn: 'Revised Cardiac Risk Index',
  category: 'cardiology',
  categoryKo: '순환기',
  description: '비심장 수술 전 주요 심혈관 합병증 위험',
  formulaKo: '고위험 수술 + IHD + CHF + CVD + DM(인슐린) + Cr > 2 mg/dL (각 1점)',
  source: 'Lee TH, 1999',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('surgery', '고위험 수술 (혈관/흉강/복강)'),
    yn('ihd', '허혈성 심질환'),
    yn('chf', '심부전'),
    yn('cvd', '뇌혈관 질환'),
    yn('dm', '인슐린 의존 당뇨'),
    yn('cr', 'Cr > 2 mg/dL'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['surgery','ihd','chf','cvd','dm','cr']);
    const rates = ['0.4','0.9','6.6','11.0','11.0','11.0','11.0'];
    let tier = '저위험'; let sev: 'low'|'medium'|'high' = 'low';
    if (total >= 3) { tier = '고위험'; sev = 'high'; }
    else if (total === 2) { tier = '중간'; sev = 'medium'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: `주요 심사건 ~${rates[Math.min(total,6)]}%` };
  },
};

// ───────────────── ER / Trauma ─────────────────

export const OTTAWA_ANKLE_DEF: CalcDef = {
  code: 'ottawa_ankle',
  nameKo: 'Ottawa Ankle Rules',
  nameEn: 'Ottawa Ankle Rules',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '발목 X-ray 필요성 결정',
  formulaKo: '발목 X-ray: 외/내과 후연 압통 또는 ED·진료실 4보 보행 불가',
  source: 'Stiell IG, 1992',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('lat_mall', '외과(lateral malleolus) 후연 6cm 압통'),
    yn('med_mall', '내과(medial malleolus) 후연 6cm 압통'),
    yn('walk', '진료실에서 4걸음 체중부하 불가'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['lat_mall','med_mall','walk']);
    const positive = total > 0;
    return {
      value: total,
      formatted: positive ? '양성' : '음성',
      unit: '',
      tierLabelKo: positive ? '영상 기준 충족' : '영상 기준 미충족',
      tierSeverity: positive ? 'medium' : 'low',
      tierSubtitle: positive ? '발목 X-ray 기준 ≥ 1' : '민감도 ~98% (배제)',
    };
  },
};

export const NEXUS_CSPINE_DEF: CalcDef = {
  code: 'nexus_cspine',
  nameKo: 'NEXUS C-spine',
  nameEn: 'NEXUS Low-Risk Criteria',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '경추 영상 배제 기준 (5개 모두 음성)',
  formulaKo: '5 기준 모두 음성 → 경추 영상 불필요 (민감도 99%)',
  source: 'Hoffman JR, 2000',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('midline', '경추 정중선 압통'),
    yn('intox', '중독 상태'),
    yn('alert', '의식 저하'),
    yn('focal', '국소 신경학적 결손'),
    yn('distract', '주의 분산 손상 (distracting injury)'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['midline','intox','alert','focal','distract']);
    const lowRisk = total === 0;
    return {
      value: total,
      formatted: lowRisk ? '저위험 (모두 음성)' : `${total}개 양성`,
      unit: '',
      tierLabelKo: lowRisk ? '저위험' : '위험',
      tierSeverity: lowRisk ? 'low' : 'medium',
      tierSubtitle: lowRisk ? '영상 배제 기준 충족' : '영상 검토',
    };
  },
};

export const PECARN_HEAD_DEF: CalcDef = {
  code: 'pecarn_head_under2',
  nameKo: 'PECARN 두부외상 (< 2세)',
  nameEn: 'PECARN Head Injury <2y',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '< 2세 소아 경증 두부외상 ciTBI 위험',
  formulaKo: '6 위험요인 (의식변화·두피혈종·LOC≥5s·중증기전·비전두부 두피혈종·이상행동) 평가',
  source: 'Kuppermann N, 2009',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('ams', 'GCS < 15 또는 의식 변화'),
    yn('palp', '촉지되는 두개골 골절'),
    yn('loc', '의식 소실 ≥ 5초'),
    yn('mech', '중증 손상 기전'),
    yn('hema', '비전두부 두피 혈종'),
    yn('beh', '보호자가 보고한 이상행동'),
  ],
  compute: (i): CalcResult | null => {
    const high = (Number(i.ams) || 0) + (Number(i.palp) || 0);
    const inter = sumKeys(i, ['loc','mech','hema','beh']);
    let tier = '저위험'; let sev: 'low'|'medium'|'high' = 'low'; let sub = 'ciTBI < 0.02%';
    if (high >= 1) { tier = '고위험'; sev = 'high'; sub = 'ciTBI ~4.4%'; }
    else if (inter >= 1) { tier = '중간'; sev = 'medium'; sub = 'ciTBI ~0.9%'; }
    const total = high + inter;
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

// ───────────────── Pulmonary / PE alternative ─────────────────

export const GENEVA_PE_DEF: CalcDef = {
  code: 'geneva_pe',
  nameKo: 'Geneva PE (개정)',
  nameEn: 'Revised Geneva Score',
  category: 'er',
  categoryKo: '응급·중환자',
  description: 'PE 임상 가능성 (Wells 대안 — 객관 변수 기반)',
  formulaKo: '나이 ≥65(1) + DVT/PE 과거력(3) + 1개월 내 수술/골절(2) + 활동성 암(2) + 편측 하지통(3) + 객혈(2) + HR 75-94(3)/≥95(5) + 다리 압통+부종(4)',
  source: 'Le Gal G, 2006',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('age', '나이 ≥ 65'),
    yn('hx', 'DVT / PE 과거력', 3),
    yn('surgery', '1개월 내 수술 / 하지 골절', 2),
    yn('cancer', '활동성 악성종양', 2),
    yn('leg_pain', '편측 하지 통증', 3),
    yn('hemoptysis', '객혈', 2),
    { kind: 'choice', key: 'hr', labelKo: 'HR', options: [
      { value: '0', labelKo: '< 75' }, { value: '3', labelKo: '75-94' }, { value: '5', labelKo: '≥ 95' }], defaultValue: '0' },
    yn('palp', '하지 정맥 압통 + 편측 부종', 4),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['age','hx','surgery','cancer','leg_pain','hemoptysis','hr','palp']);
    let tier = '저위험'; let sev: 'low'|'medium'|'high' = 'low'; let sub = '0-3 — PE ~8%';
    if (total >= 11) { tier = '고위험'; sev = 'high'; sub = '≥ 11 — PE ~74%'; }
    else if (total >= 4) { tier = '중간'; sev = 'medium'; sub = '4-10 — PE ~29%'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const CRB65_DEF: CalcDef = {
  code: 'crb_65',
  nameKo: 'CRB-65',
  nameEn: 'CRB-65',
  category: 'er',
  categoryKo: '응급·중환자',
  description: 'CAP 외래 평가 (BUN 불필요한 단순화)',
  formulaKo: '의식혼탁(1) + RR ≥30(1) + SBP <90 또는 DBP ≤60(1) + 나이 ≥65(1)',
  source: 'Lim WS, 2003',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('confusion', '의식 혼탁'),
    yn('rr', 'RR ≥ 30'),
    yn('bp', 'SBP < 90 또는 DBP ≤ 60'),
    yn('age', '나이 ≥ 65'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['confusion','rr','bp','age']);
    let tier = '저위험'; let sev: 'low'|'medium'|'high' = 'low'; let sub = '0 — 30일 사망 < 1%';
    if (total >= 3) { tier = '고위험'; sev = 'high'; sub = '3-4 — 사망 ~30%'; }
    else if (total >= 1) { tier = '중간'; sev = 'medium'; sub = '1-2 — 사망 ~5-10%'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

export const PSI_CLASS_DEF: CalcDef = {
  code: 'psi_class',
  nameKo: 'PSI / PORT (간이)',
  nameEn: 'PSI / PORT Score',
  category: 'er',
  categoryKo: '응급·중환자',
  description: 'CAP 30일 사망 — 간이 합산 (point sum → class)',
  formulaKo: '나이(년) + 동반질환·이학적 소견·검사 가산점 → class I-V',
  source: 'Fine MJ, 1997',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'age', labelKo: '나이 (점수: 남=나이, 여=나이-10)', unit: '점', example: '65' },
    yn('nh', '요양시설 거주', 10),
    yn('neop', '악성 종양', 30),
    yn('liver', '간질환', 20),
    yn('chf', '심부전', 10),
    yn('cvd', '뇌혈관 질환', 10),
    yn('renal', '신질환', 10),
    yn('ams', '의식 변화', 20),
    yn('rr30', 'RR ≥ 30', 20),
    yn('sbp90', 'SBP < 90', 20),
    yn('temp', '체온 < 35 또는 ≥ 40', 15),
    yn('hr125', 'HR ≥ 125', 10),
    yn('ph', 'pH < 7.35', 30),
    yn('bun30', 'BUN ≥ 30 mg/dL', 20),
    yn('na130', 'Na < 130', 20),
    yn('glu250', 'Glucose ≥ 250', 10),
    yn('hct30', 'Hct < 30%', 10),
    yn('po2', 'PaO2 < 60 또는 SpO2 < 90%', 10),
    yn('effusion', '흉수', 10),
  ],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age');
    if (age == null) return null;
    const others = sumKeys(i, ['nh','neop','liver','chf','cvd','renal','ams','rr30','sbp90','temp','hr125','ph','bun30','na130','glu250','hct30','po2','effusion']);
    const total = age + others;
    let cls = 'II'; let sev: 'low'|'medium'|'high' = 'low'; let sub = '≤ 70 — Class II 사망 ~0.6%';
    if (total > 130) { cls = 'V'; sev = 'high'; sub = '> 130 — Class V 사망 ~27%'; }
    else if (total > 90) { cls = 'IV'; sev = 'high'; sub = '91-130 — Class IV 사망 ~9%'; }
    else if (total > 70) { cls = 'III'; sev = 'medium'; sub = '71-90 — Class III 사망 ~2.8%'; }
    return { value: total, formatted: `${total} (Class ${cls})`, unit: '점', tierLabelKo: `Class ${cls}`, tierSeverity: sev, tierSubtitle: sub };
  },
};

// ───────────────── Anesthesia / Sleep ─────────────────

export const STOP_BANG_DEF: CalcDef = {
  code: 'stop_bang',
  nameKo: 'STOP-BANG',
  nameEn: 'STOP-BANG',
  category: 'anesthesia',
  categoryKo: '마취',
  description: '수면 무호흡증 위험 선별',
  formulaKo: 'Snoring + Tired + Observed apnea + Pressure(HTN) + BMI>35 + Age>50 + Neck>40cm + Male (각 1점)',
  source: 'Chung F, 2008',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('snore', '코골이 큼'),
    yn('tired', '주간 피로'),
    yn('observe', '목격된 무호흡'),
    yn('htn', '고혈압'),
    yn('bmi', 'BMI > 35'),
    yn('age', '나이 > 50'),
    yn('neck', '목 둘레 > 40 cm'),
    yn('male', '남성'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['snore','tired','observe','htn','bmi','age','neck','male']);
    let tier = '저위험'; let sev: 'low'|'medium'|'high' = 'low'; let sub = '0-2 — 저위험';
    if (total >= 5) { tier = '고위험'; sev = 'high'; sub = '5-8 — 중증 OSA 가능성 ↑'; }
    else if (total >= 3) { tier = '중간'; sev = 'medium'; sub = '3-4 — 중간'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

// ───────────────── Pediatrics / OB ─────────────────

export const APGAR_DEF: CalcDef = {
  code: 'apgar',
  nameKo: 'Apgar',
  nameEn: 'Apgar Score',
  category: 'pediatrics',
  categoryKo: '소아·수액',
  description: '신생아 1·5·10분 활력 평가',
  formulaKo: 'Appearance + Pulse + Grimace + Activity + Respiration (각 0-2)',
  source: 'Apgar V, 1953',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'a', labelKo: 'A 외관(피부색)', options: [
      { value: '0', labelKo: '청색 / 창백' }, { value: '1', labelKo: '몸 분홍·사지 청색' }, { value: '2', labelKo: '전신 분홍' }], defaultValue: '0' },
    { kind: 'choice', key: 'p', labelKo: 'P 맥박', options: [
      { value: '0', labelKo: '없음' }, { value: '1', labelKo: '< 100' }, { value: '2', labelKo: '≥ 100' }], defaultValue: '0' },
    { kind: 'choice', key: 'g', labelKo: 'G 자극 반응', options: [
      { value: '0', labelKo: '반응 없음' }, { value: '1', labelKo: '찡그림' }, { value: '2', labelKo: '활발히 울음' }], defaultValue: '0' },
    { kind: 'choice', key: 'a2', labelKo: 'A 근긴장도', options: [
      { value: '0', labelKo: '늘어짐' }, { value: '1', labelKo: '약간 굴곡' }, { value: '2', labelKo: '활발한 움직임' }], defaultValue: '0' },
    { kind: 'choice', key: 'r', labelKo: 'R 호흡', options: [
      { value: '0', labelKo: '없음' }, { value: '1', labelKo: '느리고 불규칙' }, { value: '2', labelKo: '강한 울음' }], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['a','p','g','a2','r']);
    let tier = '양호'; let sev: 'low'|'medium'|'high' = 'low'; let sub = '7-10 — 양호';
    if (total < 4) { tier = '심한 가사'; sev = 'high'; sub = '0-3 — 심한 가사'; }
    else if (total < 7) { tier = '중등도 가사'; sev = 'medium'; sub = '4-6 — 중등도 가사'; }
    return { value: total, formatted: String(total), unit: '점', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: sub };
  },
};

// ───────────────── Surgery / Pancreatitis ─────────────────

export const GLASGOW_IMRIE_DEF: CalcDef = {
  code: 'glasgow_imrie',
  nameKo: 'Glasgow-Imrie (췌장염)',
  nameEn: 'Glasgow-Imrie Pancreatitis',
  category: 'hepatology',
  categoryKo: '간/소화기',
  description: '급성 췌장염 중증도 (PANCREAS 8 항목)',
  formulaKo: 'PaO2<60 + Age>55 + Neutro>15k + Ca<8 + BUN>45 + LDH>600 + Albumin<3.2 + Glucose>180',
  source: 'Blamey SL, 1984',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('pao2', 'PaO2 < 60 mmHg'),
    yn('age', '나이 > 55'),
    yn('neut', 'WBC > 15,000'),
    yn('ca', 'Ca < 8 mg/dL'),
    yn('bun', 'BUN > 45 mg/dL'),
    yn('ldh', 'LDH > 600 IU/L'),
    yn('alb', 'Albumin < 3.2 g/dL'),
    yn('glu', 'Glucose > 180 mg/dL'),
  ],
  compute: (i): CalcResult | null => {
    const total = sumKeys(i, ['pao2','age','neut','ca','bun','ldh','alb','glu']);
    const severe = total >= 3;
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: severe ? '중증' : '경증',
      tierSeverity: severe ? 'high' : 'low',
      tierSubtitle: severe ? '≥ 3 — 중증 췌장염' : '< 3 — 경증',
    };
  },
};

export const EXTRA_DEFS_4: CalcDef[] = [
  NIHSS_DEF,
  ICH_SCORE_DEF,
  SOFA_DEF,
  APACHE_II_DEF,
  CAM_ICU_DEF,
  GRACE_DEF,
  PERC_DEF,
  SGARBOSSA_DEF,
  RCRI_DEF,
  OTTAWA_ANKLE_DEF,
  NEXUS_CSPINE_DEF,
  PECARN_HEAD_DEF,
  GENEVA_PE_DEF,
  CRB65_DEF,
  PSI_CLASS_DEF,
  STOP_BANG_DEF,
  APGAR_DEF,
  GLASGOW_IMRIE_DEF,
];

// 18 total.
