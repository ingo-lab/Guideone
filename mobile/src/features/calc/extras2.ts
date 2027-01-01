/**
 * Round 25 — additional 12 clinical calculators (13 → 25 total).
 * Same purity rules as extras.ts: no action verbs, value + tier only.
 */
import type { CalcDef, CalcInputs, CalcResult } from './types';

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};

// ───────────────── Endocrine ─────────────────

export const CORRECTED_CALCIUM_DEF: CalcDef = {
  code: 'corrected_ca',
  nameKo: '교정 칼슘 (Albumin 보정)',
  nameEn: 'Corrected Calcium for Albumin',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '저알부민혈증에서 측정 칼슘 보정',
  formulaKo: 'Ca + 0.8 × (4.0 − albumin)',
  source: 'Standard formula',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'ca', labelKo: '측정 Ca', unit: 'mg/dL', example: '8.5' },
    { kind: 'number', key: 'alb', labelKo: 'Albumin', unit: 'g/dL', example: '3.0' },
  ],
  compute: (i): CalcResult | null => {
    const ca = num(i, 'ca');
    const alb = num(i, 'alb');
    if (ca == null || alb == null) return null;
    const corrected = ca + 0.8 * (4.0 - alb);
    return {
      value: corrected,
      formatted: corrected.toFixed(2),
      unit: 'mg/dL',
      tierLabelKo: '교정 Ca',
      tierSubtitle: '정상 8.5–10.5 mg/dL',
    };
  },
};

// ───────────────── Cardiology ─────────────────

export const CHA2DS2_VASC_DEF: CalcDef = {
  code: 'cha2ds2_vasc',
  nameKo: 'CHA₂DS₂-VASc',
  nameEn: 'CHA2DS2-VASc Score',
  category: 'cardiology',
  categoryKo: '순환기',
  description: 'AF 환자의 stroke 위험 평가',
  formulaKo: 'CHF(1) + HTN(1) + Age≥75(2) + DM(1) + Stroke(2) + Vasc(1) + Age 65-74(1) + 여성(1)',
  source: 'ESC AF 2024',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'chf', labelKo: 'CHF', options: [{value:'0', labelKo:'없음'}, {value:'1', labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'htn', labelKo: 'HTN', options: [{value:'0', labelKo:'없음'}, {value:'1', labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'age_75', labelKo: '나이 ≥ 75', options: [{value:'0', labelKo:'아님'}, {value:'2', labelKo:'그렇음'}], defaultValue: '0' },
    { kind: 'choice', key: 'dm', labelKo: '당뇨', options: [{value:'0', labelKo:'없음'}, {value:'1', labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'stroke', labelKo: 'Stroke/TIA 과거력', options: [{value:'0', labelKo:'없음'}, {value:'2', labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'vasc', labelKo: '혈관질환 (MI/PAD/Aortic plaque)', options: [{value:'0', labelKo:'없음'}, {value:'1', labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'age_65', labelKo: '나이 65-74', options: [{value:'0', labelKo:'아님'}, {value:'1', labelKo:'그렇음'}], defaultValue: '0' },
    { kind: 'choice', key: 'female', labelKo: '여성', options: [{value:'0', labelKo:'아님'}, {value:'1', labelKo:'그렇음'}], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const keys = ['chf','htn','age_75','dm','stroke','vasc','age_65','female'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    const tier = total === 0 ? '저위험' : total === 1 ? '중간' : '고위험';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: total >= 2 ? 'high' : total === 1 ? 'medium' : 'low',
      tierSubtitle: total >= 2 ? '항응고 권장 (남) / ≥3 (여)' : '저위험',
    };
  },
};

export const HAS_BLED_DEF: CalcDef = {
  code: 'has_bled',
  nameKo: 'HAS-BLED',
  nameEn: 'HAS-BLED Score',
  category: 'cardiology',
  categoryKo: '순환기',
  description: '항응고 출혈 위험 평가',
  formulaKo: 'HTN + 신장/간기능 + Stroke + 출혈력 + INR 불안정 + Age>65 + 약물/알코올',
  source: 'ESC AF 2024',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'h', labelKo: 'HTN (SBP>160)', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'a', labelKo: '신장/간기능 이상', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'1개'},{value:'2',labelKo:'둘 다'}], defaultValue: '0' },
    { kind: 'choice', key: 's', labelKo: 'Stroke', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'b', labelKo: '출혈력/소인', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue: '0' },
    { kind: 'choice', key: 'l', labelKo: 'INR 불안정', options: [{value:'0',labelKo:'안정'},{value:'1',labelKo:'불안정'}], defaultValue: '0' },
    { kind: 'choice', key: 'e', labelKo: '나이>65', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue: '0' },
    { kind: 'choice', key: 'd', labelKo: '약물/알코올', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'1개'},{value:'2',labelKo:'둘 다'}], defaultValue: '0' },
  ],
  compute: (i): CalcResult | null => {
    const total = ['h','a','s','b','l','e','d'].reduce((s,k) => s + (Number(i[k])||0), 0);
    const tier = total <= 2 ? '저위험' : total === 3 ? '중등도' : '고위험';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: total >= 3 ? 'high' : total === 2 ? 'medium' : 'low',
      tierSubtitle: total >= 3 ? '출혈 위험 ↑ — 위험 인자 교정' : '',
    };
  },
};

// ───────────────── Toxicology / Burn ─────────────────

export const PARKLAND_DEF: CalcDef = {
  code: 'parkland',
  nameKo: 'Parkland Formula (화상 수액)',
  nameEn: 'Parkland Burn Resuscitation',
  category: 'critical_care',
  categoryKo: '중환자/응급',
  description: '화상 환자 첫 24시간 수액량',
  formulaKo: '4 mL × kg × %TBSA — 첫 8h 절반, 나머지 16h 절반',
  source: 'ATLS 10th',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'wt', labelKo: '체중', unit: 'kg', example: '70' },
    { kind: 'number', key: 'tbsa', labelKo: '%TBSA', unit: '%', example: '30' },
  ],
  compute: (i): CalcResult | null => {
    const wt = num(i,'wt');
    const tbsa = num(i,'tbsa');
    if (wt == null || tbsa == null) return null;
    const total = 4 * wt * tbsa;
    const first8h = total / 2;
    return {
      value: total,
      formatted: total.toFixed(0),
      unit: 'mL/24h',
      tierLabelKo: 'LR 24시간',
      tierSubtitle: `첫 8h: ${first8h.toFixed(0)} mL · 다음 16h: ${first8h.toFixed(0)} mL`,
    };
  },
};

// ───────────────── GI / Hepatology ─────────────────

export const RANSON_DEF: CalcDef = {
  code: 'ranson',
  nameKo: 'Ranson Criteria (췌장염)',
  nameEn: 'Ranson Criteria for Pancreatitis',
  category: 'gastroenterology',
  categoryKo: '소화기',
  description: '급성 췌장염 중증도 (입원시)',
  formulaKo: '입원시 5항목 — 만족 시 점수 1점',
  source: 'Ranson 1974',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'age', labelKo: '나이 > 55', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'wbc', labelKo: 'WBC > 16,000', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'glu', labelKo: 'Glucose > 200', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'ldh', labelKo: 'LDH > 350', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'ast', labelKo: 'AST > 250', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
  ],
  compute: (i): CalcResult | null => {
    const total = ['age','wbc','glu','ldh','ast'].reduce((s,k) => s+(Number(i[k])||0), 0);
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: total >= 3 ? '중증 가능' : '경증',
      tierSeverity: total >= 3 ? 'high' : 'normal',
      tierSubtitle: '입원 후 48h 추가 6항목 평가 별도',
    };
  },
};

// ───────────────── Endo / Hyperglycemia ─────────────────

export const CORRECTED_NA_HYPERGLYCEMIA_DEF: CalcDef = {
  code: 'corrected_na_hyperglycemia',
  nameKo: '교정 Na (고혈당)',
  nameEn: 'Corrected Na for Hyperglycemia',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '고혈당 시 측정 Na 보정 (Katz 1973)',
  formulaKo: 'Na + 1.6 × (glucose − 100) / 100',
  source: 'Katz 1973',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'na', labelKo: '측정 Na', unit: 'mEq/L', example: '130' },
    { kind: 'number', key: 'glu', labelKo: 'Glucose', unit: 'mg/dL', example: '500' },
  ],
  compute: (i): CalcResult | null => {
    const na = num(i,'na');
    const glu = num(i,'glu');
    if (na == null || glu == null) return null;
    const corrected = na + 1.6 * (glu - 100) / 100;
    return {
      value: corrected,
      formatted: corrected.toFixed(1),
      unit: 'mEq/L',
      tierLabelKo: '교정 Na',
      tierSubtitle: '정상 135–145',
    };
  },
};

// ───────────────── Anesthesia ─────────────────

export const ASA_PHYSICAL_STATUS_DEF: CalcDef = {
  code: 'asa_status',
  nameKo: 'ASA Physical Status',
  nameEn: 'ASA Physical Status Classification',
  category: 'anesthesia',
  categoryKo: '마취',
  description: '마취 전 환자 위험도 분류',
  formulaKo: 'ASA I (정상) – V (사망 임박)',
  source: 'ASA 2020',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'class', labelKo: '환자 상태', options: [
      {value:'1', labelKo:'정상 건강'},
      {value:'2', labelKo:'경미한 전신질환'},
      {value:'3', labelKo:'중증 전신질환'},
      {value:'4', labelKo:'생명위협 동반'},
      {value:'5', labelKo:'24h 사망 임박'},
      {value:'6', labelKo:'뇌사 (장기기증)'},
    ], defaultValue:'1' },
  ],
  compute: (i): CalcResult | null => {
    const c = Number(i.class);
    if (!Number.isFinite(c)) return null;
    const labels = ['정상','경미','중증','생명위협','임박','뇌사'];
    return {
      value: c,
      formatted: `ASA ${'I'.repeat(c).replace(/IIIII/, 'V').replace(/IIII/, 'IV')}`,
      unit: '',
      tierLabelKo: labels[c-1] ?? '?',
      tierSeverity: c >= 4 ? 'high' : c === 3 ? 'medium' : 'normal',
    };
  },
};

// ───────────────── Pulm ─────────────────

export const FEV1_PRED_DEF: CalcDef = {
  code: 'fev1_pred',
  nameKo: 'FEV1 예측치 (Knudson)',
  nameEn: 'Predicted FEV1 (Knudson)',
  category: 'pulmonary',
  categoryKo: '호흡',
  description: '한국인 평균 FEV1 예측치',
  formulaKo: '남: 0.0414×ht − 0.0244×age − 2.190 / 여: 0.0342×ht − 0.0255×age − 1.578',
  source: 'Knudson 1983',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'ht', labelKo: '키', unit: 'cm', example: '170' },
    { kind: 'number', key: 'age', labelKo: '나이', unit: '세', example: '55' },
    { kind: 'choice', key: 'sex', labelKo: '성별', options: [{value:'M', labelKo:'남'},{value:'F',labelKo:'여'}], defaultValue:'M' },
  ],
  compute: (i): CalcResult | null => {
    const ht = num(i,'ht');
    const age = num(i,'age');
    if (ht == null || age == null) return null;
    const sex = String(i.sex || 'M');
    const pred = sex === 'F'
      ? 0.0342 * ht - 0.0255 * age - 1.578
      : 0.0414 * ht - 0.0244 * age - 2.190;
    return {
      value: pred,
      formatted: pred.toFixed(2),
      unit: 'L',
      tierLabelKo: '예측 FEV1',
      tierSubtitle: '실측치 / 예측치 비율로 COPD GOLD stage 판정',
    };
  },
};

// ───────────────── Pediatrics ─────────────────

export const PED_WEIGHT_AGE_DEF: CalcDef = {
  code: 'ped_weight_age',
  nameKo: '소아 추정 체중 (Luscombe)',
  nameEn: 'Pediatric Weight Estimation (Luscombe)',
  category: 'pediatrics',
  categoryKo: '소아',
  description: '소아 추정 체중 — 응급 상황 약물 dosing',
  formulaKo: '(나이 × 3) + 7  (12개월 ~ 10세)',
  source: 'Luscombe 2011',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'age_yr', labelKo: '나이', unit: '세', example: '5' },
  ],
  compute: (i): CalcResult | null => {
    const age = num(i,'age_yr');
    if (age == null || age < 1 || age > 10) return null;
    const wt = age * 3 + 7;
    return {
      value: wt,
      formatted: wt.toFixed(0),
      unit: 'kg',
      tierLabelKo: '추정 체중',
      tierSubtitle: '실제 체중 측정이 우선 — 응급시 빠른 추정용',
    };
  },
};

// ───────────────── ICU ─────────────────

export const NEWS2_DEF: CalcDef = {
  code: 'news2',
  nameKo: 'NEWS2 (성인 조기경고)',
  nameEn: 'National Early Warning Score 2',
  category: 'critical_care',
  categoryKo: '중환자',
  description: '병동 환자 악화 조기 인지',
  formulaKo: 'V/S 7항목 점수 합산',
  source: 'RCP UK 2017',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'rr', labelKo: '호흡수', unit: '/min', example: '20' },
    { kind: 'number', key: 'spo2', labelKo: 'SpO2', unit: '%', example: '95' },
    { kind: 'number', key: 'sbp', labelKo: 'SBP', unit: 'mmHg', example: '110' },
    { kind: 'number', key: 'hr', labelKo: 'HR', unit: '/min', example: '85' },
    { kind: 'number', key: 'temp', labelKo: '체온', unit: '°C', example: '37.2' },
    { kind: 'choice', key: 'avpu', labelKo: '의식', options: [{value:'0',labelKo:'각성'},{value:'3',labelKo:'CVPU'}], defaultValue:'0' },
    { kind: 'choice', key: 'o2_supp', labelKo: 'O2 보조', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
  ],
  compute: (i): CalcResult | null => {
    const rr = num(i,'rr'); const spo2 = num(i,'spo2'); const sbp = num(i,'sbp');
    const hr = num(i,'hr'); const temp = num(i,'temp');
    if ([rr,spo2,sbp,hr,temp].some(v => v == null)) return null;
    const r = rr!, s = spo2!, b = sbp!, h = hr!, t = temp!;
    let total = 0;
    // RR
    if (r <= 8) total += 3; else if (r <= 11) total += 1;
    else if (r <= 20) total += 0; else if (r <= 24) total += 2; else total += 3;
    // SpO2
    if (s <= 91) total += 3; else if (s <= 93) total += 2; else if (s <= 95) total += 1;
    // SBP
    if (b <= 90) total += 3; else if (b <= 100) total += 2; else if (b <= 110) total += 1;
    else if (b <= 219) total += 0; else total += 3;
    // HR
    if (h <= 40) total += 3; else if (h <= 50) total += 1; else if (h <= 90) total += 0;
    else if (h <= 110) total += 1; else if (h <= 130) total += 2; else total += 3;
    // Temp
    if (t <= 35) total += 3; else if (t <= 36) total += 1; else if (t <= 38) total += 0;
    else if (t <= 39) total += 1; else total += 2;
    total += Number(i.avpu) || 0;
    total += Number(i.o2_supp) || 0;
    const tier = total <= 2 ? '저위험' : total <= 4 ? '중등도' : total <= 6 ? '높음' : '매우 높음';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: total >= 7 ? 'high' : total >= 5 ? 'medium' : 'normal',
      tierSubtitle: total >= 5 ? '병동 호출 + 의사 평가 권장' : '',
    };
  },
};

// ───────────────── Maintenance fluid (4-2-1) ─────────────────

export const MAINTENANCE_FLUID_421_DEF: CalcDef = {
  code: 'maint_fluid_421',
  nameKo: '유지 수액 4-2-1 rule',
  nameEn: 'Maintenance IV Fluid (4-2-1 rule)',
  category: 'pediatrics',
  categoryKo: '소아·수액',
  description: '유지 수액 시간당 mL',
  formulaKo: '0-10kg: 4 mL/kg/h · 11-20: +2 mL/kg/h · >20: +1 mL/kg/h',
  source: 'Holliday-Segar 1957',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'wt', labelKo: '체중', unit: 'kg', example: '25' },
  ],
  compute: (i): CalcResult | null => {
    const wt = num(i,'wt');
    if (wt == null || wt <= 0) return null;
    let rate = 0;
    rate += Math.min(10, wt) * 4;
    if (wt > 10) rate += Math.min(10, wt - 10) * 2;
    if (wt > 20) rate += (wt - 20) * 1;
    return {
      value: rate,
      formatted: rate.toFixed(0),
      unit: 'mL/h',
      tierLabelKo: '유지 속도',
      tierSubtitle: '24h 총량 = 시간당 × 24',
    };
  },
};

// ───────────────── Glasgow-Blatchford ─────────────────

export const GLASGOW_BLATCHFORD_DEF: CalcDef = {
  code: 'glasgow_blatchford',
  nameKo: 'Glasgow-Blatchford (상부GI출혈)',
  nameEn: 'Glasgow-Blatchford Bleeding Score',
  category: 'gastroenterology',
  categoryKo: '소화기',
  description: '상부 GI 출혈 입원/시술 필요성 평가',
  formulaKo: 'BUN + Hgb + SBP + HR + 기타',
  source: 'Lancet 2000',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'bun', labelKo: 'BUN', unit: 'mg/dL', example: '18' },
    { kind: 'number', key: 'hgb', labelKo: 'Hgb', unit: 'g/dL', example: '12' },
    { kind: 'number', key: 'sbp', labelKo: 'SBP', unit: 'mmHg', example: '110' },
    { kind: 'choice', key: 'sex', labelKo: '성별', options: [{value:'M',labelKo:'남'},{value:'F',labelKo:'여'}], defaultValue:'M' },
    { kind: 'choice', key: 'tachy', labelKo: '맥박 ≥ 100', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'melena', labelKo: '흑변', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'syncope', labelKo: '실신', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'liver', labelKo: '간질환', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'cardiac', labelKo: '심부전', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
  ],
  compute: (i): CalcResult | null => {
    const bun = num(i,'bun');
    const hgb = num(i,'hgb');
    const sbp = num(i,'sbp');
    if (bun == null || hgb == null || sbp == null) return null;
    let s = 0;
    // BUN (mg/dL) — 원 표의 혈중 요소 6.5 / 8 / 10 / 25 mmol/L 에 해당하는 값
    if (bun >= 70) s += 6; else if (bun >= 28) s += 4; else if (bun >= 22.4) s += 3; else if (bun >= 18.2) s += 2;
    // Hgb (sex-specific)
    const sex = String(i.sex || 'M');
    if (sex === 'M') {
      if (hgb < 10) s += 6; else if (hgb < 12) s += 3; else if (hgb < 13) s += 1;
    } else {
      if (hgb < 10) s += 6; else if (hgb < 12) s += 1;
    }
    // SBP
    if (sbp < 90) s += 3; else if (sbp < 100) s += 2; else if (sbp < 110) s += 1;
    s += Number(i.tachy)||0;
    s += Number(i.melena)||0;
    s += Number(i.syncope)||0;
    s += Number(i.liver)||0;
    s += Number(i.cardiac)||0;
    return {
      value: s,
      formatted: String(s),
      unit: '점',
      tierLabelKo: s === 0 ? '저위험 (외래)' : s >= 6 ? '높음' : '중등도',
      tierSeverity: s >= 6 ? 'high' : s >= 1 ? 'medium' : 'low',
      tierSubtitle: s === 0 ? '안전한 외래 follow' : '입원/내시경 고려',
    };
  },
};

// ───────────────── HEART score ─────────────────

export const HEART_SCORE_DEF: CalcDef = {
  code: 'heart_score',
  nameKo: 'HEART Score (흉통)',
  nameEn: 'HEART Score for Chest Pain',
  category: 'cardiology',
  categoryKo: '순환기',
  description: 'ER 흉통 환자 MACE 위험',
  formulaKo: 'History + EKG + Age + Risk + Troponin (각 0-2)',
  source: 'Backus 2013',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'h', labelKo: 'History', options: [{value:'0',labelKo:'무관'},{value:'1',labelKo:'의심'},{value:'2',labelKo:'전형적'}], defaultValue:'0' },
    { kind: 'choice', key: 'e', labelKo: 'EKG', options: [{value:'0',labelKo:'정상'},{value:'1',labelKo:'비특이'},{value:'2',labelKo:'ST 편위'}], defaultValue:'0' },
    { kind: 'choice', key: 'a', labelKo: '나이', options: [{value:'0',labelKo:'<45'},{value:'1',labelKo:'45-64'},{value:'2',labelKo:'≥65'}], defaultValue:'0' },
    { kind: 'choice', key: 'r', labelKo: '위험인자', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'1-2개'},{value:'2',labelKo:'≥3개 또는 ASCVD'}], defaultValue:'0' },
    { kind: 'choice', key: 't', labelKo: 'Troponin', options: [{value:'0',labelKo:'정상'},{value:'1',labelKo:'1-3× 정상'},{value:'2',labelKo:'>3× 정상'}], defaultValue:'0' },
  ],
  compute: (i): CalcResult | null => {
    const total = ['h','e','a','r','t'].reduce((s,k) => s+(Number(i[k])||0), 0);
    const tier = total <= 3 ? '저위험 (1.7%)' : total <= 6 ? '중등도 (16.6%)' : '고위험 (50.1%)';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: total >= 7 ? 'high' : total >= 4 ? 'medium' : 'low',
      tierSubtitle: '6주 MACE 위험',
    };
  },
};

// ───────────────── Caprini VTE ─────────────────

export const CAPRINI_DEF: CalcDef = {
  code: 'caprini',
  nameKo: 'Caprini VTE Risk',
  nameEn: 'Caprini VTE Risk Assessment',
  category: 'critical_care',
  categoryKo: '중환자',
  description: '수술/입원 환자 VTE 위험',
  formulaKo: '40+ 항목 점수 (간소화 버전)',
  source: 'Caprini 2005',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'choice', key: 'age', labelKo: '나이', options: [
      {value:'0',labelKo:'<40'},{value:'1',labelKo:'41-60'},{value:'2',labelKo:'61-74'},{value:'3',labelKo:'≥75'},
    ], defaultValue:'0' },
    { kind: 'choice', key: 'minor_surg', labelKo: '경한 수술', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'major_surg', labelKo: '대수술 (>45min)', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'sepsis', labelKo: 'Sepsis (<1mo)', options: [{value:'0',labelKo:'없음'},{value:'1',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'cancer', labelKo: '악성종양', options: [{value:'0',labelKo:'없음'},{value:'2',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'vte_hx', labelKo: 'VTE 과거력', options: [{value:'0',labelKo:'없음'},{value:'3',labelKo:'있음'}], defaultValue:'0' },
    { kind: 'choice', key: 'bedrest', labelKo: '와상 ≥72h', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
    { kind: 'choice', key: 'obesity', labelKo: '비만 (BMI>25)', options: [{value:'0',labelKo:'아님'},{value:'1',labelKo:'그렇음'}], defaultValue:'0' },
  ],
  compute: (i): CalcResult | null => {
    const total = ['age','minor_surg','major_surg','sepsis','cancer','vte_hx','bedrest','obesity']
      .reduce((s,k) => s+(Number(i[k])||0), 0);
    const tier = total <= 1 ? '낮음' : total <= 2 ? '중간' : total <= 4 ? '높음' : '매우 높음';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: total >= 5 ? 'high' : total >= 3 ? 'medium' : 'low',
      tierSubtitle: total >= 5 ? '약물 + 기계적 예방' : total >= 3 ? '기계적 예방' : '조기 ambulation',
    };
  },
};

export const EXTRA_DEFS_2 = [
  CORRECTED_CALCIUM_DEF,
  CHA2DS2_VASC_DEF,
  HAS_BLED_DEF,
  PARKLAND_DEF,
  RANSON_DEF,
  CORRECTED_NA_HYPERGLYCEMIA_DEF,
  ASA_PHYSICAL_STATUS_DEF,
  FEV1_PRED_DEF,
  PED_WEIGHT_AGE_DEF,
  NEWS2_DEF,
  MAINTENANCE_FLUID_421_DEF,
  GLASGOW_BLATCHFORD_DEF,
  HEART_SCORE_DEF,
  CAPRINI_DEF,
];
