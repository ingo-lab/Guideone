/**
 * Round 14 — bread-and-butter clinical calculators for KR internal-medicine
 * rotations. Pure functions, no action verbs (medical-device avoidance per
 * spec §2.2). Each yields `value` + `tierLabelKo` interpretation only.
 *
 * Why one file? These are all <= 30 lines each and conceptually grouped as
 * "the calculators every PGY-1 needs on day 1." Splitting into 10 files
 * adds ceremony without isolation benefit. If any one grows complex it
 * gets its own file.
 */
import type { CalcDef, CalcInputs, CalcResult } from './types';

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};

// ───────────────── Electrolytes ─────────────────

/** Anion Gap = Na - (Cl + HCO3). Normal 8-12 mEq/L. */
export const ANION_GAP_DEF: CalcDef = {
  code: 'anion_gap',
  nameKo: 'Anion Gap (음이온 차)',
  nameEn: 'Anion Gap',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '대사성 산증 감별 — Na − (Cl + HCO3)',
  formulaKo: 'Na − (Cl + HCO3)  · 정상 8–12 mEq/L',
  source: 'Standard formula',
  reviewedAt: null,
  references: ['Reddi AS. Acid-Base Disorders. 2nd ed. Springer; 2020.'],
  inputs: [
    { kind: 'number', key: 'na', labelKo: 'Na (혈청)', unit: 'mEq/L', min: 80, max: 200, example: '140' },
    { kind: 'number', key: 'cl', labelKo: 'Cl (혈청)', unit: 'mEq/L', min: 50, max: 150, example: '100' },
    { kind: 'number', key: 'hco3', labelKo: 'HCO3 (혈청)', unit: 'mEq/L', min: 1, max: 60, example: '24' },
  ],
  compute: (i): CalcResult | null => {
    const na = num(i, 'na'), cl = num(i, 'cl'), hco3 = num(i, 'hco3');
    if (na == null || cl == null || hco3 == null) return null;
    const ag = na - (cl + hco3);
    let tier: string, sev: CalcResult['tierSeverity'];
    if (ag < 8) { tier = '정상 미만'; sev = 'low'; }
    else if (ag <= 12) { tier = '정상'; sev = 'normal'; }
    else if (ag <= 16) { tier = '경계 상승'; sev = 'medium'; }
    else { tier = '상승 (HAGMA 가능)'; sev = 'high'; }
    return { value: ag, formatted: ag.toFixed(1), unit: 'mEq/L', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: '정상 8–12 mEq/L' };
  },
};

/** Sodium correction for hyperglycemia: Na + 1.6 × (glucose - 100) / 100 */
export const CORRECTED_NA_DEF: CalcDef = {
  code: 'corrected_na',
  nameKo: '교정 Na (고혈당)',
  nameEn: 'Corrected Sodium for Hyperglycemia',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '고혈당으로 가성 저나트륨혈증 보정',
  formulaKo: 'Na + 1.6 × (Glucose − 100) ÷ 100',
  source: 'Katz 1973 (mod. Hillier 1999 — 1.6 factor)',
  reviewedAt: null,
  references: ['Hillier TA, Abbott RD, Barrett EJ. Hyponatremia: evaluating the correction factor for hyperglycemia. Am J Med. 1999;106(4):399-403.'],
  inputs: [
    { kind: 'number', key: 'na', labelKo: '측정 Na', unit: 'mEq/L', min: 80, max: 200, example: '128' },
    { kind: 'number', key: 'glucose', labelKo: '혈당', unit: 'mg/dL', min: 0, max: 2000, example: '500' },
  ],
  compute: (i): CalcResult | null => {
    const na = num(i, 'na'), glu = num(i, 'glucose');
    if (na == null || glu == null) return null;
    const corrected = na + 1.6 * ((glu - 100) / 100);
    const tier = corrected < 135 ? '저나트륨혈증' : corrected <= 145 ? '정상' : '고나트륨혈증';
    const sev: CalcResult['tierSeverity'] = corrected < 130 || corrected > 150 ? 'high' : corrected < 135 || corrected > 145 ? 'medium' : 'normal';
    return { value: corrected, formatted: corrected.toFixed(1), unit: 'mEq/L', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: '교정값 기준 분류' };
  },
};

/** Free water deficit (hypernatremia) = TBW × (Na/140 − 1). TBW = 0.6 × kg (M), 0.5 × kg (F). */
export const FREE_WATER_DEFICIT_DEF: CalcDef = {
  code: 'fwd',
  nameKo: 'Free Water Deficit (자유수 부족)',
  nameEn: 'Free Water Deficit',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '고나트륨혈증 — 자유수 결핍량 추정',
  formulaKo: 'TBW × (Na ÷ 140 − 1)  · TBW: 남 0.6×kg, 여 0.5×kg',
  source: 'Adrogue & Madias 2000',
  reviewedAt: null,
  references: ['Adrogué HJ, Madias NE. Hypernatremia. N Engl J Med. 2000;342(20):1493-1499.'],
  inputs: [
    { kind: 'number', key: 'weight', labelKo: '체중', unit: 'kg', min: 1, max: 300, example: '70' },
    { kind: 'number', key: 'na', labelKo: '측정 Na', unit: 'mEq/L', min: 80, max: 200, example: '160' },
    { kind: 'choice', key: 'sex', labelKo: '성별', defaultValue: 'M', options: [
      { value: 'M', labelKo: '남' }, { value: 'F', labelKo: '여' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    const w = num(i, 'weight'), na = num(i, 'na');
    const sex = String(i.sex ?? 'M');
    if (w == null || na == null) return null;
    const tbw = w * (sex === 'F' ? 0.5 : 0.6);
    const fwd = tbw * (na / 140 - 1);
    const tier = fwd <= 0 ? '결핍 없음' : fwd < 2 ? '경증' : fwd < 4 ? '중등도' : '중증';
    const sev: CalcResult['tierSeverity'] = fwd <= 0 ? 'normal' : fwd < 2 ? 'low' : fwd < 4 ? 'medium' : 'high';
    return { value: fwd, formatted: fwd.toFixed(2), unit: 'L', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: 'TBW 추정 = 체중 × 0.6 (남) / 0.5 (여)' };
  },
};

// ───────────────── Pulmonary ─────────────────

/** A-a gradient = (FiO2 × (Patm-PH2O) − PaCO2/0.8) − PaO2. Room air at sea level → simplified 150 − 1.25 PaCO2 − PaO2. */
export const A_A_GRADIENT_DEF: CalcDef = {
  code: 'a_a_gradient',
  nameKo: 'A-a Gradient (폐포-동맥 산소차)',
  nameEn: 'A-a Gradient',
  category: 'pulmonary',
  categoryKo: '호흡',
  description: '저산소증 원인 감별 — 정상 ≤ 나이/4 + 4',
  formulaKo: 'A-a = (FiO2 × (760-47) − PaCO2/0.8) − PaO2',
  source: 'Standard alveolar gas equation',
  reviewedAt: null,
  references: ['West JB. Respiratory Physiology: The Essentials. 11th ed. 2021.'],
  inputs: [
    { kind: 'number', key: 'pao2', labelKo: 'PaO2', unit: 'mmHg', min: 10, max: 700, example: '70' },
    { kind: 'number', key: 'paco2', labelKo: 'PaCO2', unit: 'mmHg', min: 5, max: 200, example: '40' },
    { kind: 'number', key: 'fio2', labelKo: 'FiO2', unit: '0–1.0', min: 0.21, max: 1.0, example: '0.21' },
    { kind: 'number', key: 'age', labelKo: '나이', unit: '세', min: 0, max: 120, example: '60' },
  ],
  compute: (i): CalcResult | null => {
    const pao2 = num(i, 'pao2'), paco2 = num(i, 'paco2'), fio2 = num(i, 'fio2'), age = num(i, 'age');
    if (pao2 == null || paco2 == null || fio2 == null || age == null) return null;
    const PAO2 = fio2 * (760 - 47) - paco2 / 0.8;
    const aa = PAO2 - pao2;
    const expected = age / 4 + 4;
    const elevated = aa > expected;
    return {
      value: aa,
      formatted: aa.toFixed(1),
      unit: 'mmHg',
      tierLabelKo: elevated ? '상승 (V/Q 불균형 / 션트 / 확산장애)' : '정상',
      tierSeverity: elevated ? 'high' : 'normal',
      tierSubtitle: `예상 정상치 ≤ ${expected.toFixed(1)} mmHg (나이/4 + 4)`,
    };
  },
};

// ───────────────── Hepatology ─────────────────

/** MELD-Na (UNOS 2016+) — score for liver allocation. Range capped 6–40. */
export const MELD_NA_DEF: CalcDef = {
  code: 'meld_na',
  nameKo: 'MELD-Na (간이식 우선순위)',
  nameEn: 'MELD-Na Score',
  category: 'hepatology',
  categoryKo: '간',
  description: '말기 간질환 사망 위험 — 간이식 등록 우선순위',
  formulaKo: 'MELD = 0.957·ln(Cr) + 0.378·ln(빌리루빈) + 1.12·ln(INR) + 0.643\nMELD-Na = MELD + 1.32×(137−Na) − 0.033×MELD×(137−Na)',
  source: 'UNOS Policy 9 (Jan 2016+ MELD-Na)',
  reviewedAt: null,
  references: ['Kim WR, et al. Hyponatremia and Mortality among Patients on the Liver-Transplant Waiting List. NEJM 2008;359:1018-26.'],
  inputs: [
    { kind: 'number', key: 'cr', labelKo: 'Cr', unit: 'mg/dL', min: 0.5, max: 20, example: '1.0' },
    { kind: 'number', key: 'bilirubin', labelKo: '빌리루빈', unit: 'mg/dL', min: 0.1, max: 50, example: '2.0' },
    { kind: 'number', key: 'inr', labelKo: 'INR', unit: '', min: 0.5, max: 20, example: '1.5' },
    { kind: 'number', key: 'na', labelKo: 'Na', unit: 'mEq/L', min: 100, max: 160, example: '135' },
    { kind: 'choice', key: 'dialysis', labelKo: '투석 (지난 1주, ≥2회)', defaultValue: 'N', options: [
      { value: 'N', labelKo: '아니오' }, { value: 'Y', labelKo: '예' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    let cr = num(i, 'cr'), bili = num(i, 'bilirubin'), inr = num(i, 'inr'), na = num(i, 'na');
    if (cr == null || bili == null || inr == null || na == null) return null;
    // Floors per UNOS
    cr = Math.max(cr, 1.0);
    bili = Math.max(bili, 1.0);
    inr = Math.max(inr, 1.0);
    if (i.dialysis === 'Y' || cr > 4.0) cr = 4.0;
    let meld = 0.957 * Math.log(cr) + 0.378 * Math.log(bili) + 1.12 * Math.log(inr) + 0.643;
    meld = Math.round(meld * 10);
    let score = meld;
    if (meld > 11) {
      const naClamp = Math.max(125, Math.min(137, na));
      score = meld + 1.32 * (137 - naClamp) - 0.033 * meld * (137 - naClamp);
    }
    score = Math.max(6, Math.min(40, Math.round(score)));
    let tier: string, sev: CalcResult['tierSeverity'];
    if (score < 10) { tier = '저위험'; sev = 'low'; }
    else if (score < 20) { tier = '중등도'; sev = 'medium'; }
    else if (score < 30) { tier = '고위험'; sev = 'high'; }
    else { tier = '매우 고위험 (이식 후보)'; sev = 'high'; }
    return { value: score, formatted: String(score), unit: 'pts', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: '6–40 범위 (UNOS)' };
  },
};

/** Child-Pugh — 5 항목 합산. 5–15 pts, A/B/C 등급. */
export const CHILD_PUGH_DEF: CalcDef = {
  code: 'child_pugh',
  nameKo: 'Child-Pugh 점수',
  nameEn: 'Child-Pugh Score',
  category: 'hepatology',
  categoryKo: '간',
  description: '간경변 중증도 평가 — A/B/C 등급',
  formulaKo: '빌리루빈 + 알부민 + INR + 복수 + 뇌증 (각 1–3점)',
  source: 'Pugh RNH 1973',
  reviewedAt: null,
  references: ['Pugh RN, Murray-Lyon IM, Dawson JL, Pietroni MC, Williams R. Transection of the oesophagus for bleeding oesophageal varices. Br J Surg. 1973;60(8):646-9.'],
  inputs: [
    { kind: 'number', key: 'bilirubin', labelKo: '빌리루빈', unit: 'mg/dL', min: 0.1, max: 50, example: '2.0' },
    { kind: 'number', key: 'albumin', labelKo: '알부민', unit: 'g/dL', min: 1, max: 6, example: '3.0' },
    { kind: 'number', key: 'inr', labelKo: 'INR', unit: '', min: 0.5, max: 10, example: '1.5' },
    { kind: 'choice', key: 'ascites', labelKo: '복수', defaultValue: 'none', options: [
      { value: 'none', labelKo: '없음' }, { value: 'mild', labelKo: '경증 (이뇨제로 조절)' }, { value: 'severe', labelKo: '중등도-중증' },
    ] },
    { kind: 'choice', key: 'enceph', labelKo: '간성뇌증', defaultValue: 'none', options: [
      { value: 'none', labelKo: '없음' }, { value: '1-2', labelKo: 'Grade I-II' }, { value: '3-4', labelKo: 'Grade III-IV' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    const bili = num(i, 'bilirubin'), alb = num(i, 'albumin'), inr = num(i, 'inr');
    if (bili == null || alb == null || inr == null) return null;
    const biliPt = bili < 2 ? 1 : bili <= 3 ? 2 : 3;
    const albPt = alb > 3.5 ? 1 : alb >= 2.8 ? 2 : 3;
    const inrPt = inr < 1.7 ? 1 : inr <= 2.3 ? 2 : 3;
    const ascitesPt = i.ascites === 'none' ? 1 : i.ascites === 'mild' ? 2 : 3;
    const encephPt = i.enceph === 'none' ? 1 : i.enceph === '1-2' ? 2 : 3;
    const total = biliPt + albPt + inrPt + ascitesPt + encephPt;
    const grade = total <= 6 ? 'A' : total <= 9 ? 'B' : 'C';
    const tier = `Class ${grade}`;
    const sev: CalcResult['tierSeverity'] = grade === 'A' ? 'low' : grade === 'B' ? 'medium' : 'high';
    const survival1y = grade === 'A' ? '~100%' : grade === 'B' ? '~80%' : '~45%';
    return { value: total, formatted: String(total), unit: 'pts', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: `1년 생존율 ${survival1y} (참고)` };
  },
};

// ───────────────── Renal (drug dosing) ─────────────────

/** Cockcroft-Gault CrCl — drug dosing 표준. */
export const CRCL_CG_DEF: CalcDef = {
  code: 'crcl_cg',
  nameKo: 'CrCl (Cockcroft-Gault, 약물용)',
  nameEn: 'Creatinine Clearance (Cockcroft-Gault)',
  category: 'nephrology',
  categoryKo: '신장',
  description: '약물 용량 조정용 CrCl (eGFR CKD-EPI 와 별개)',
  formulaKo: '((140 − 나이) × 체중) ÷ (72 × Cr)  · 여 × 0.85',
  source: 'Cockcroft DW, Gault MH 1976',
  reviewedAt: null,
  references: ['Cockcroft DW, Gault MH. Prediction of creatinine clearance from serum creatinine. Nephron. 1976;16(1):31-41.'],
  inputs: [
    { kind: 'number', key: 'age', labelKo: '나이', unit: '세', min: 18, max: 120, example: '65' },
    { kind: 'number', key: 'weight', labelKo: '체중', unit: 'kg', min: 20, max: 300, example: '60' },
    { kind: 'number', key: 'cr', labelKo: 'Cr', unit: 'mg/dL', min: 0.1, max: 20, example: '1.2' },
    { kind: 'choice', key: 'sex', labelKo: '성별', defaultValue: 'M', options: [
      { value: 'M', labelKo: '남' }, { value: 'F', labelKo: '여' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    const age = num(i, 'age'), w = num(i, 'weight'), cr = num(i, 'cr');
    if (age == null || w == null || cr == null || cr <= 0) return null;
    let crcl = ((140 - age) * w) / (72 * cr);
    if (i.sex === 'F') crcl *= 0.85;
    let tier: string, sev: CalcResult['tierSeverity'];
    if (crcl >= 90) { tier = '정상'; sev = 'normal'; }
    else if (crcl >= 60) { tier = '경도 감소'; sev = 'low'; }
    else if (crcl >= 30) { tier = '중등도 감소 (용량 조정)'; sev = 'medium'; }
    else if (crcl >= 15) { tier = '중증 감소 (용량 조정)'; sev = 'high'; }
    else { tier = '신부전 (대부분 약 금기·재검토)'; sev = 'high'; }
    return { value: crcl, formatted: crcl.toFixed(1), unit: 'mL/min', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: '약물 용량 조정 표준 (FDA·KFDA labeling)' };
  },
};

// ───────────────── Neurology ─────────────────

/** Glasgow Coma Scale — Eye + Verbal + Motor (3-15). */
export const GCS_DEF: CalcDef = {
  code: 'gcs',
  nameKo: 'Glasgow Coma Scale (GCS)',
  nameEn: 'Glasgow Coma Scale',
  category: 'neurology',
  categoryKo: '신경',
  description: '의식수준 평가 — Eye + Verbal + Motor (3–15)',
  formulaKo: 'E (1–4) + V (1–5) + M (1–6)',
  source: 'Teasdale & Jennett 1974',
  reviewedAt: null,
  references: ['Teasdale G, Jennett B. Assessment of coma and impaired consciousness. A practical scale. Lancet. 1974;2(7872):81-4.'],
  inputs: [
    { kind: 'choice', key: 'eye', labelKo: '눈뜨기 (E)', defaultValue: '4', options: [
      { value: '4', labelKo: '4 — 자발적' }, { value: '3', labelKo: '3 — 부르면' }, { value: '2', labelKo: '2 — 통증자극' }, { value: '1', labelKo: '1 — 없음' },
    ] },
    { kind: 'choice', key: 'verbal', labelKo: '언어반응 (V)', defaultValue: '5', options: [
      { value: '5', labelKo: '5 — 지남력 정상' }, { value: '4', labelKo: '4 — 혼돈' }, { value: '3', labelKo: '3 — 부적절' },
      { value: '2', labelKo: '2 — 이해 불가 음성' }, { value: '1', labelKo: '1 — 없음' },
    ] },
    { kind: 'choice', key: 'motor', labelKo: '운동반응 (M)', defaultValue: '6', options: [
      { value: '6', labelKo: '6 — 명령 따름' }, { value: '5', labelKo: '5 — 통증 위치 파악' }, { value: '4', labelKo: '4 — 통증 회피' },
      { value: '3', labelKo: '3 — 비정상 굽힘' }, { value: '2', labelKo: '2 — 신전' }, { value: '1', labelKo: '1 — 없음' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    const e = Number(i.eye), v = Number(i.verbal), m = Number(i.motor);
    if (!Number.isFinite(e) || !Number.isFinite(v) || !Number.isFinite(m)) return null;
    const total = e + v + m;
    let tier: string, sev: CalcResult['tierSeverity'];
    if (total >= 13) { tier = '경증'; sev = 'low'; }
    else if (total >= 9) { tier = '중등도'; sev = 'medium'; }
    else { tier = '중증 (의식 저하 / 기도 보호 검토)'; sev = 'high'; }
    return { value: total, formatted: `${total} (E${e}V${v}M${m})`, unit: '/15', tierLabelKo: tier, tierSeverity: sev, tierSubtitle: '경증 13–15 / 중등도 9–12 / 중증 ≤8' };
  },
};

// ───────────────── Pediatrics ─────────────────

/** Holliday-Segar maintenance fluid — 4-2-1 rule (mL/h). */
export const HOLLIDAY_SEGAR_DEF: CalcDef = {
  code: 'holliday_segar',
  nameKo: 'Holliday-Segar 유지 수액 (4-2-1)',
  nameEn: 'Holliday-Segar Maintenance Fluid',
  category: 'pediatrics',
  categoryKo: '소아·수액',
  description: '소아·성인 유지 수액량 (체중 기반)',
  formulaKo: '첫 10 kg 4 mL/kg/h + 다음 10 kg 2 mL/kg/h + 초과 1 mL/kg/h',
  source: 'Holliday MA, Segar WE 1957',
  reviewedAt: null,
  references: ['Holliday MA, Segar WE. The maintenance need for water in parenteral fluid therapy. Pediatrics. 1957;19(5):823-32.'],
  inputs: [
    { kind: 'number', key: 'weight', labelKo: '체중', unit: 'kg', min: 1, max: 150, example: '15' },
  ],
  compute: (i): CalcResult | null => {
    const w = num(i, 'weight');
    if (w == null) return null;
    let mlh = 0;
    if (w <= 10) mlh = w * 4;
    else if (w <= 20) mlh = 40 + (w - 10) * 2;
    else mlh = 60 + (w - 20) * 1;
    const daily = mlh * 24;
    return {
      value: mlh,
      formatted: mlh.toFixed(1),
      unit: 'mL/h',
      tierLabelKo: `일일 ${daily.toFixed(0)} mL`,
      tierSeverity: 'normal',
      tierSubtitle: '실제 처방은 임상 상태(발열·신부전·심부전 등) 고려 필요',
    };
  },
};

// ───────────────── Body composition ─────────────────

/** Ideal body weight (Devine) — drug dosing. */
export const IBW_DEVINE_DEF: CalcDef = {
  code: 'ibw_devine',
  nameKo: '이상체중 IBW (Devine)',
  nameEn: 'Ideal Body Weight (Devine)',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '약물 용량 결정용 이상체중 (5 ft 초과분 인치당 ±2.3 kg)',
  formulaKo: '남: 50 kg + 2.3 kg/inch (>5 ft)\n여: 45.5 kg + 2.3 kg/inch (>5 ft)',
  source: 'Devine BJ 1974',
  reviewedAt: null,
  references: ['Devine BJ. Gentamicin therapy. Drug Intell Clin Pharm. 1974;8:650-655.'],
  inputs: [
    { kind: 'number', key: 'height', labelKo: '키', unit: 'cm', min: 100, max: 250, example: '170' },
    { kind: 'choice', key: 'sex', labelKo: '성별', defaultValue: 'M', options: [
      { value: 'M', labelKo: '남' }, { value: 'F', labelKo: '여' },
    ] },
  ],
  compute: (i): CalcResult | null => {
    const cm = num(i, 'height');
    if (cm == null) return null;
    const inches = cm / 2.54;
    const over5ft = Math.max(0, inches - 60);
    const base = i.sex === 'F' ? 45.5 : 50;
    const ibw = base + 2.3 * over5ft;
    return {
      value: ibw,
      formatted: ibw.toFixed(1),
      unit: 'kg',
      tierLabelKo: '이상체중',
      tierSeverity: 'normal',
      tierSubtitle: '약물(aminoglycoside, vancomycin 등) dosing 시 사용',
    };
  },
};

export const EXTRA_DEFS = [
  ANION_GAP_DEF,
  CORRECTED_NA_DEF,
  FREE_WATER_DEFICIT_DEF,
  A_A_GRADIENT_DEF,
  MELD_NA_DEF,
  CHILD_PUGH_DEF,
  CRCL_CG_DEF,
  GCS_DEF,
  HOLLIDAY_SEGAR_DEF,
  IBW_DEVINE_DEF,
];
