/**
 * Round 34 — additional clinical calculators (27 → 46 total).
 *
 * 추가 카테고리 키: 'er' (응급), 추가 점수 도구 (Wells, CURB-65, TIMI, Alvarado,
 * Centor, MEWS, ABCD2, Padua) 와 공식 도구 (FENa, FEUrea, BUN/Cr, Osm, Osmolar
 * gap, QTc, MAP, Shock Index, Maddrey DF).
 *
 * 정책 — extras.ts / extras2.ts 와 동일: 점수만 출력 + 짧은 tier subtitle.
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

// ───────────────── ER · Triage / Risk ─────────────────

export const WELLS_PE_DEF: CalcDef = {
  code: 'wells_pe',
  nameKo: 'Wells PE',
  nameEn: 'Wells Score for PE',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '폐색전증(PE) 임상 가능성 평가',
  formulaKo:
    'DVT 징후(3) + PE가 다른 진단보다 가능성 ↑(3) + HR>100(1.5) + 4주 내 immobilization/수술(1.5) + PE/DVT 과거력(1.5) + 객혈(1) + 활동성 암(1)',
  source: 'Wells PJ et al., 2000',
  reviewedAt: null,
  references: [],
  inputs: [
    {
      kind: 'choice',
      key: 'dvt_signs',
      labelKo: 'DVT 임상 징후',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '3', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'pe_likely',
      labelKo: 'PE가 다른 진단보다 가능성 높음',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '3', labelKo: '예' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'hr',
      labelKo: 'HR > 100',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '1.5', labelKo: '예' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'immob',
      labelKo: '4주 내 immobilization / 수술',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '1.5', labelKo: '예' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'hx',
      labelKo: 'PE / DVT 과거력',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '1.5', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    yn('hemoptysis', '객혈'),
    yn('cancer', '활동성 암(6개월 내 치료/완화)'),
  ],
  compute: (i): CalcResult | null => {
    const keys = ['dvt_signs', 'pe_likely', 'hr', 'immob', 'hx', 'hemoptysis', 'cancer'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    let tier = '저위험';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '저위험 — D-dimer 권장 (PERC 동시 평가)';
    if (total > 6) {
      tier = '고위험';
      sev = 'high';
      sub = '고위험 — CTA 검토';
    } else if (total >= 2) {
      tier = '중간';
      sev = 'medium';
      sub = '중간 — D-dimer / 영상 검토';
    }
    return {
      value: total,
      formatted: total.toFixed(1),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const WELLS_DVT_DEF: CalcDef = {
  code: 'wells_dvt',
  nameKo: 'Wells DVT',
  nameEn: 'Wells Score for DVT',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '심부정맥혈전증(DVT) 임상 가능성',
  formulaKo:
    '활성 암(1) + paralysis/석고(1) + 3일 이상 와상 또는 4주 내 수술(1) + 깊은 정맥 압통(1) + 다리 전체 부종(1) + 종아리 부종 차이 ≥3cm(1) + pitting edema(1) + collateral vein(1) + 다른 진단 가능성 ↑(-2)',
  source: 'Wells PJ, 1997',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('cancer', '활성 암'),
    yn('paralysis', 'Paralysis/마비/석고'),
    yn('bedrest', '3일 이상 와상 / 4주 내 수술'),
    yn('tenderness', '깊은 정맥 압통'),
    yn('whole_leg', '다리 전체 부종'),
    yn('calf_swell', '종아리 둘레 차이 ≥ 3cm'),
    yn('pitting', 'Pitting edema'),
    yn('collateral', 'Collateral vein'),
    {
      kind: 'choice',
      key: 'alt_dx',
      labelKo: '다른 진단 가능성 ≥ DVT',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '-2', labelKo: '예' },
      ],
      defaultValue: '0',
    },
  ],
  compute: (i): CalcResult | null => {
    const keys = [
      'cancer',
      'paralysis',
      'bedrest',
      'tenderness',
      'whole_leg',
      'calf_swell',
      'pitting',
      'collateral',
      'alt_dx',
    ];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    const tier = total >= 3 ? '높음' : total >= 1 ? '중간' : '낮음';
    const sev: 'low' | 'medium' | 'high' = total >= 3 ? 'high' : total >= 1 ? 'medium' : 'low';
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: total >= 2 ? 'D-dimer 또는 도플러 초음파 검토' : '저확률',
    };
  },
};

export const CURB65_DEF: CalcDef = {
  code: 'curb_65',
  nameKo: 'CURB-65',
  nameEn: 'CURB-65',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '지역사회획득폐렴(CAP) 중증도',
  formulaKo: '의식 혼탁(1) + BUN > 19 mg/dL(1) + RR ≥ 30(1) + SBP < 90 또는 DBP ≤ 60(1) + 나이 ≥ 65(1)',
  source: 'BTS CAP 2009',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('confusion', '의식 혼탁(AMT ≤ 8)'),
    yn('bun', 'BUN > 19 mg/dL (또는 BUN > 7 mmol/L)'),
    yn('rr', 'RR ≥ 30'),
    yn('bp', 'SBP < 90 또는 DBP ≤ 60'),
    yn('age', '나이 ≥ 65'),
  ],
  compute: (i): CalcResult | null => {
    const keys = ['confusion', 'bun', 'rr', 'bp', 'age'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    let tier = '경증';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '외래 검토 가능';
    if (total >= 3) {
      tier = '중증';
      sev = 'high';
      sub = 'ICU 검토';
    } else if (total === 2) {
      tier = '중등도';
      sev = 'medium';
      sub = '입원 검토';
    }
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const TIMI_NSTEMI_DEF: CalcDef = {
  code: 'timi_nstemi',
  nameKo: 'TIMI (UA/NSTEMI)',
  nameEn: 'TIMI Risk for UA/NSTEMI',
  category: 'cardiology',
  categoryKo: '순환기',
  description: '불안정 협심증/NSTEMI 14일 이내 사망/MI/응급 재관류',
  formulaKo:
    '나이 ≥ 65(1) + CAD 위험인자 ≥ 3개(1) + 기존 CAD 협착 ≥ 50%(1) + 7일 내 ASA 사용(1) + 24시간 내 ≥ 2회 흉통(1) + ST 변화 ≥ 0.5mm(1) + cardiac marker ↑(1)',
  source: 'Antman EM et al., 2000',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('age', '나이 ≥ 65'),
    yn('rf3', 'CAD 위험인자 ≥ 3 (HTN/DM/이상지질/흡연/가족력)'),
    yn('cad', '기존 CAD 협착 ≥ 50%'),
    yn('asa', '7일 내 ASA 사용'),
    yn('angina', '24시간 내 ≥ 2회 심한 흉통'),
    yn('st', 'ST 변화 ≥ 0.5mm'),
    yn('marker', '심근효소 상승'),
  ],
  compute: (i): CalcResult | null => {
    const keys = ['age', 'rf3', 'cad', 'asa', 'angina', 'st', 'marker'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    const tier = total >= 5 ? '고위험' : total >= 3 ? '중간' : '저위험';
    const sev: 'low' | 'medium' | 'high' = total >= 5 ? 'high' : total >= 3 ? 'medium' : 'low';
    // 인덱스 = 총점 0–7. 원 논문은 0/1점과 6/7점을 각각 한 구간으로 보고함
    const risks = ['4.7%', '4.7%', '8.3%', '13.2%', '19.9%', '26.2%', '40.9%', '40.9%'];
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: `14일 이내 event ~${risks[total] ?? '?'}`,
    };
  },
};

export const ALVARADO_DEF: CalcDef = {
  code: 'alvarado',
  nameKo: 'Alvarado (충수염)',
  nameEn: 'Alvarado Score',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '급성 충수염 임상 가능성 (MANTRELS)',
  formulaKo:
    'RLQ 압통(2) + leukocytosis ≥ 10k(2) + RLQ 통증 이동(1) + 식욕부진(1) + 오심/구토(1) + 반발통(1) + 발열 ≥ 37.3(1) + 좌방분포(1)',
  source: 'Alvarado A, 1986',
  reviewedAt: null,
  references: [],
  inputs: [
    {
      kind: 'choice',
      key: 'rlq',
      labelKo: 'RLQ 압통',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '2', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'wbc',
      labelKo: 'WBC ≥ 10,000',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '2', labelKo: '예' },
      ],
      defaultValue: '0',
    },
    yn('migration', '통증 RLQ 이동'),
    yn('anorexia', '식욕부진'),
    yn('nausea', '오심 / 구토'),
    yn('rebound', '반발통'),
    yn('fever', '발열 ≥ 37.3°C'),
    yn('left_shift', '백혈구 좌방분포 (Neut ≥ 75%)'),
  ],
  compute: (i): CalcResult | null => {
    const keys = ['rlq', 'wbc', 'migration', 'anorexia', 'nausea', 'rebound', 'fever', 'left_shift'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    let tier = '저확률';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '대안 진단 검토';
    if (total >= 7) {
      tier = '고확률';
      sev = 'high';
      sub = '외과 협의';
    } else if (total >= 5) {
      tier = '가능성 있음';
      sev = 'medium';
      sub = '추가 평가 (영상)';
    }
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const CENTOR_DEF: CalcDef = {
  code: 'centor',
  nameKo: 'Centor (인두염)',
  nameEn: 'Modified Centor Score',
  category: 'er',
  categoryKo: '응급·중환자',
  description: 'GAS 인두염 임상 가능성',
  formulaKo:
    '편도 삼출(1) + 압통성 림프절(1) + 발열 > 38°C(1) + 기침 없음(1) + 나이 3-14(1) / 15-44(0) / ≥45(-1)',
  source: 'McIsaac WJ, 1998',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('exudate', '편도 삼출'),
    yn('nodes', '압통성 전경부 림프절'),
    yn('fever', '발열 > 38°C'),
    yn('no_cough', '기침 없음'),
    {
      kind: 'choice',
      key: 'age',
      labelKo: '나이',
      options: [
        { value: '1', labelKo: '3-14세' },
        { value: '0', labelKo: '15-44세' },
        { value: '-1', labelKo: '≥ 45세' },
      ],
      defaultValue: '0',
    },
  ],
  compute: (i): CalcResult | null => {
    const keys = ['exudate', 'nodes', 'fever', 'no_cough', 'age'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    let tier = '저위험';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = 'GAS 가능성 < 10%';
    if (total >= 4) {
      tier = '높음';
      sev = 'high';
      sub = 'GAS 가능성 ~50%';
    } else if (total >= 2) {
      tier = '중간';
      sev = 'medium';
      sub = 'rapid antigen 검사 검토';
    }
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const MEWS_DEF: CalcDef = {
  code: 'mews',
  nameKo: 'MEWS',
  nameEn: 'Modified Early Warning Score',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '병동 환자의 급성 악화 조기 경고',
  formulaKo: 'SBP / HR / RR / 체온 / 의식 5축 합산',
  source: 'Subbe CP, 2001',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'sbp', labelKo: 'SBP', unit: 'mmHg', example: '110' },
    { kind: 'number', key: 'hr', labelKo: 'HR', unit: 'bpm', example: '85' },
    { kind: 'number', key: 'rr', labelKo: 'RR', unit: '/min', example: '16' },
    { kind: 'number', key: 'temp', labelKo: '체온', unit: '°C', example: '37.0' },
    {
      kind: 'choice',
      key: 'avpu',
      labelKo: '의식 (AVPU)',
      options: [
        { value: '0', labelKo: 'Alert' },
        { value: '1', labelKo: 'Voice' },
        { value: '2', labelKo: 'Pain' },
        { value: '3', labelKo: 'Unresponsive' },
      ],
      defaultValue: '0',
    },
  ],
  compute: (i): CalcResult | null => {
    const sbp = num(i, 'sbp');
    const hr = num(i, 'hr');
    const rr = num(i, 'rr');
    const temp = num(i, 'temp');
    if (sbp == null || hr == null || rr == null || temp == null) return null;
    let s = 0;
    if (sbp < 70) s += 3;
    else if (sbp < 81) s += 2;
    else if (sbp < 101) s += 1;
    else if (sbp >= 200) s += 2;
    if (hr < 40) s += 2;
    else if (hr < 51) s += 1;
    else if (hr > 129) s += 3;
    else if (hr > 110) s += 2;
    else if (hr > 100) s += 1;
    if (rr < 9) s += 2;
    else if (rr > 29) s += 3;
    else if (rr > 20) s += 2;
    else if (rr > 14) s += 1;
    if (temp < 35) s += 2;
    else if (temp >= 38.5) s += 2;
    s += Number(i.avpu) || 0;
    let tier = '안정';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '주기적 관찰';
    if (s >= 5) {
      tier = '고위험';
      sev = 'high';
      sub = '의료진 호출 (rapid response)';
    } else if (s >= 3) {
      tier = '주의';
      sev = 'medium';
      sub = 'V/S 빈도 ↑';
    }
    return {
      value: s,
      formatted: String(s),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const ABCD2_DEF: CalcDef = {
  code: 'abcd2',
  nameKo: 'ABCD² (TIA)',
  nameEn: 'ABCD2 Score',
  category: 'neurology',
  categoryKo: '신경',
  description: 'TIA 후 2일 내 stroke 위험',
  formulaKo:
    'Age ≥ 60(1) + BP ≥ 140/90(1) + 단측 위약(2) / 위약 없는 언어장애(1) + 증상 ≥ 60분(2) / 10-59분(1) + DM(1)',
  source: 'Johnston SC, 2007',
  reviewedAt: null,
  references: [],
  inputs: [
    yn('age', '나이 ≥ 60'),
    yn('bp', 'BP ≥ 140/90'),
    {
      kind: 'choice',
      key: 'features',
      labelKo: '임상 양상',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '1', labelKo: '언어장애 (위약 없음)' },
        { value: '2', labelKo: '단측 위약' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'duration',
      labelKo: '증상 지속',
      options: [
        { value: '0', labelKo: '< 10분' },
        { value: '1', labelKo: '10-59분' },
        { value: '2', labelKo: '≥ 60분' },
      ],
      defaultValue: '0',
    },
    yn('dm', '당뇨'),
  ],
  compute: (i): CalcResult | null => {
    const keys = ['age', 'bp', 'features', 'duration', 'dm'];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    let tier = '저위험';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '2일 위험 ~1%';
    if (total >= 6) {
      tier = '고위험';
      sev = 'high';
      sub = '2일 위험 ~8%';
    } else if (total >= 4) {
      tier = '중간';
      sev = 'medium';
      sub = '2일 위험 ~4%';
    }
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const PADUA_DEF: CalcDef = {
  code: 'padua',
  nameKo: 'Padua VTE',
  nameEn: 'Padua Prediction Score',
  category: 'critical_care',
  categoryKo: '중환자',
  description: '입원 환자 VTE 위험 예측',
  formulaKo:
    '활성 암(3) + VTE 과거력(3) + 와상 ≥ 3일(3) + 혈전성향(3) + 1개월 내 외상/수술(2) + 나이 ≥ 70(1) + 심부전/호흡부전(1) + AMI/허혈성 stroke(1) + 급성 감염/류마티스(1) + BMI ≥ 30(1) + 호르몬 치료(1)',
  source: 'Barbar S, 2010',
  reviewedAt: null,
  references: [],
  inputs: [
    {
      kind: 'choice',
      key: 'cancer',
      labelKo: '활성 암',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '3', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'vte_hx',
      labelKo: 'VTE 과거력',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '3', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'bedrest',
      labelKo: '와상 ≥ 3일',
      options: [
        { value: '0', labelKo: '아니오' },
        { value: '3', labelKo: '예' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'thrombo',
      labelKo: '혈전성향(thrombophilia)',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '3', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    {
      kind: 'choice',
      key: 'trauma',
      labelKo: '1개월 내 외상/수술',
      options: [
        { value: '0', labelKo: '없음' },
        { value: '2', labelKo: '있음' },
      ],
      defaultValue: '0',
    },
    yn('age', '나이 ≥ 70'),
    yn('hf', '심부전 / 호흡부전'),
    yn('mi_stroke', '급성 MI / 허혈성 stroke'),
    yn('infection', '급성 감염 / 류마티스'),
    yn('bmi', 'BMI ≥ 30'),
    yn('hormone', '호르몬 치료'),
  ],
  compute: (i): CalcResult | null => {
    const keys = [
      'cancer',
      'vte_hx',
      'bedrest',
      'thrombo',
      'trauma',
      'age',
      'hf',
      'mi_stroke',
      'infection',
      'bmi',
      'hormone',
    ];
    const total = keys.reduce((s, k) => s + (Number(i[k]) || 0), 0);
    const high = total >= 4;
    return {
      value: total,
      formatted: String(total),
      unit: '점',
      tierLabelKo: high ? '고위험' : '저위험',
      tierSeverity: high ? 'high' : 'low',
      tierSubtitle: high ? '예방 검토 (출혈 위험 함께 고려)' : '저위험',
    };
  },
};

// ───────────────── Renal / Acid-base ─────────────────

export const FENA_DEF: CalcDef = {
  code: 'fena',
  nameKo: 'FENa',
  nameEn: 'Fractional Excretion of Sodium',
  category: 'nephrology',
  categoryKo: '신장',
  description: '급성 신손상의 prerenal vs intrinsic 감별',
  formulaKo: '(UNa × PCr) / (PNa × UCr) × 100',
  source: 'Standard formula',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'una', labelKo: 'Urine Na', unit: 'mEq/L', example: '20' },
    { kind: 'number', key: 'pna', labelKo: 'Plasma Na', unit: 'mEq/L', example: '140' },
    { kind: 'number', key: 'ucr', labelKo: 'Urine Cr', unit: 'mg/dL', example: '60' },
    { kind: 'number', key: 'pcr', labelKo: 'Plasma Cr', unit: 'mg/dL', example: '1.5' },
  ],
  compute: (i): CalcResult | null => {
    const una = num(i, 'una');
    const pna = num(i, 'pna');
    const ucr = num(i, 'ucr');
    const pcr = num(i, 'pcr');
    if (una == null || pna == null || ucr == null || pcr == null) return null;
    if (pna === 0 || ucr === 0) return null;
    const fena = ((una * pcr) / (pna * ucr)) * 100;
    let tier = 'Intrinsic 시사';
    let sub = 'FENa > 2% (ATN 등)';
    let sev: 'low' | 'medium' | 'high' = 'medium';
    if (fena < 1) {
      tier = 'Prerenal 시사';
      sub = 'FENa < 1% (저혈량/심부전)';
      sev = 'low';
    } else if (fena < 2) {
      tier = '경계';
      sub = '1-2% — 임상 종합 판단';
      sev = 'medium';
    }
    return {
      value: fena,
      formatted: fena.toFixed(2),
      unit: '%',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const FEUREA_DEF: CalcDef = {
  code: 'feurea',
  nameKo: 'FEUrea',
  nameEn: 'Fractional Excretion of Urea',
  category: 'nephrology',
  categoryKo: '신장',
  description: '이뇨제 사용 환자에서 prerenal 감별',
  formulaKo: '(UUrea × PCr) / (BUN × UCr) × 100',
  source: 'Carvounis CP, 2002',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'uurea', labelKo: 'Urine Urea', unit: 'mg/dL', example: '300' },
    { kind: 'number', key: 'bun', labelKo: 'BUN', unit: 'mg/dL', example: '40' },
    { kind: 'number', key: 'ucr', labelKo: 'Urine Cr', unit: 'mg/dL', example: '60' },
    { kind: 'number', key: 'pcr', labelKo: 'Plasma Cr', unit: 'mg/dL', example: '1.5' },
  ],
  compute: (i): CalcResult | null => {
    const uurea = num(i, 'uurea');
    const bun = num(i, 'bun');
    const ucr = num(i, 'ucr');
    const pcr = num(i, 'pcr');
    if (uurea == null || bun == null || ucr == null || pcr == null) return null;
    if (bun === 0 || ucr === 0) return null;
    const fe = ((uurea * pcr) / (bun * ucr)) * 100;
    const prerenal = fe < 35;
    return {
      value: fe,
      formatted: fe.toFixed(1),
      unit: '%',
      tierLabelKo: prerenal ? 'Prerenal 시사' : 'Intrinsic 시사',
      tierSeverity: prerenal ? 'low' : 'medium',
      tierSubtitle: prerenal ? '< 35% (이뇨제 영향 적음)' : '> 35% (ATN 가능)',
    };
  },
};

export const BUN_CR_RATIO_DEF: CalcDef = {
  code: 'bun_cr_ratio',
  nameKo: 'BUN / Cr 비',
  nameEn: 'BUN/Creatinine Ratio',
  category: 'nephrology',
  categoryKo: '신장',
  description: 'AKI 원인 단서',
  formulaKo: 'BUN / sCr',
  source: 'Standard',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'bun', labelKo: 'BUN', unit: 'mg/dL', example: '40' },
    { kind: 'number', key: 'cr', labelKo: 'sCr', unit: 'mg/dL', example: '1.5' },
  ],
  compute: (i): CalcResult | null => {
    const bun = num(i, 'bun');
    const cr = num(i, 'cr');
    if (bun == null || cr == null || cr === 0) return null;
    const r = bun / cr;
    let tier = '정상';
    let sub = '10-20:1 정상 범위';
    let sev: 'low' | 'medium' | 'high' = 'low';
    if (r > 20) {
      tier = '높음';
      sub = '> 20 — prerenal / 위장관 출혈 / 단백 섭취 ↑';
      sev = 'medium';
    } else if (r < 10) {
      tier = '낮음';
      sub = '< 10 — intrinsic / 영양실조 / 간부전';
      sev = 'medium';
    }
    return {
      value: r,
      formatted: r.toFixed(1),
      unit: ':1',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const SERUM_OSM_DEF: CalcDef = {
  code: 'serum_osm',
  nameKo: '혈청 삼투압',
  nameEn: 'Calculated Serum Osmolality',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '계산 삼투압 (osmolar gap 의 입력)',
  formulaKo: '2×Na + Glucose/18 + BUN/2.8',
  source: 'Standard',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'na', labelKo: 'Na', unit: 'mEq/L', example: '140' },
    { kind: 'number', key: 'glucose', labelKo: 'Glucose', unit: 'mg/dL', example: '100' },
    { kind: 'number', key: 'bun', labelKo: 'BUN', unit: 'mg/dL', example: '14' },
  ],
  compute: (i): CalcResult | null => {
    const na = num(i, 'na');
    const g = num(i, 'glucose');
    const bun = num(i, 'bun');
    if (na == null || g == null || bun == null) return null;
    const osm = 2 * na + g / 18 + bun / 2.8;
    return {
      value: osm,
      formatted: osm.toFixed(0),
      unit: 'mOsm/kg',
      tierLabelKo: '계산 삼투압',
      tierSubtitle: '정상 275-295 mOsm/kg',
    };
  },
};

export const OSMOLAR_GAP_DEF: CalcDef = {
  code: 'osmolar_gap',
  nameKo: '삼투압 격차',
  nameEn: 'Osmolar Gap',
  category: 'electrolytes',
  categoryKo: '전해질',
  description: '독성 알코올 (메탄올/에틸렌글리콜) 단서',
  formulaKo: '측정 Osm − 계산 Osm',
  source: 'Standard',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'measured', labelKo: '측정 Osm', unit: 'mOsm/kg', example: '300' },
    { kind: 'number', key: 'na', labelKo: 'Na', unit: 'mEq/L', example: '140' },
    { kind: 'number', key: 'glucose', labelKo: 'Glucose', unit: 'mg/dL', example: '100' },
    { kind: 'number', key: 'bun', labelKo: 'BUN', unit: 'mg/dL', example: '14' },
  ],
  compute: (i): CalcResult | null => {
    const m = num(i, 'measured');
    const na = num(i, 'na');
    const g = num(i, 'glucose');
    const bun = num(i, 'bun');
    if (m == null || na == null || g == null || bun == null) return null;
    const calc = 2 * na + g / 18 + bun / 2.8;
    const gap = m - calc;
    const high = gap > 10;
    return {
      value: gap,
      formatted: gap.toFixed(1),
      unit: 'mOsm/kg',
      tierLabelKo: high ? '증가' : '정상',
      tierSeverity: high ? 'medium' : 'low',
      tierSubtitle: high ? '> 10 — toxic alcohol / mannitol 등 검토' : '< 10 정상',
    };
  },
};

// ───────────────── Cardiology — vitals ─────────────────

export const QTC_BAZETT_DEF: CalcDef = {
  code: 'qtc_bazett',
  nameKo: 'QTc (Bazett)',
  nameEn: 'QTc (Bazett)',
  category: 'cardiology',
  categoryKo: '순환기',
  description: '심박수 보정 QT 간격',
  formulaKo: 'QTc = QT / √(RR)  (RR = 60 / HR)',
  source: 'Bazett HC, 1920',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'qt', labelKo: 'QT', unit: 'ms', example: '400' },
    { kind: 'number', key: 'hr', labelKo: 'HR', unit: 'bpm', example: '70' },
  ],
  compute: (i): CalcResult | null => {
    const qt = num(i, 'qt');
    const hr = num(i, 'hr');
    if (qt == null || hr == null || hr <= 0) return null;
    const rr = 60 / hr;
    const qtc = qt / Math.sqrt(rr);
    let tier = '정상';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '남 < 450, 여 < 460 ms';
    if (qtc >= 500) {
      tier = '연장 (현저)';
      sev = 'high';
      sub = '≥ 500 ms — TdP 위험 ↑';
    } else if (qtc > 460) {
      tier = '연장';
      sev = 'medium';
      sub = '약물 / 전해질 검토';
    }
    return {
      value: qtc,
      formatted: qtc.toFixed(0),
      unit: 'ms',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const MAP_DEF: CalcDef = {
  code: 'map_calc',
  nameKo: 'MAP (평균동맥압)',
  nameEn: 'Mean Arterial Pressure',
  category: 'cardiology',
  categoryKo: '순환기',
  description: '관류 압력의 척도',
  formulaKo: '(2×DBP + SBP) / 3',
  source: 'Standard',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'sbp', labelKo: 'SBP', unit: 'mmHg', example: '120' },
    { kind: 'number', key: 'dbp', labelKo: 'DBP', unit: 'mmHg', example: '80' },
  ],
  compute: (i): CalcResult | null => {
    const s = num(i, 'sbp');
    const d = num(i, 'dbp');
    if (s == null || d == null) return null;
    const map = (2 * d + s) / 3;
    let tier = '정상';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '> 65 — 장기 관류 보존';
    if (map < 60) {
      tier = '저하';
      sev = 'high';
      sub = '< 60 — 관류 부족';
    } else if (map < 65) {
      tier = '경계';
      sev = 'medium';
      sub = '60-65 — sepsis target 60-65';
    }
    return {
      value: map,
      formatted: map.toFixed(0),
      unit: 'mmHg',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

export const SHOCK_INDEX_DEF: CalcDef = {
  code: 'shock_index',
  nameKo: 'Shock Index',
  nameEn: 'Shock Index',
  category: 'er',
  categoryKo: '응급·중환자',
  description: '잠재 쇼크 빠른 식별',
  formulaKo: 'HR / SBP',
  source: 'Allgöwer M, 1967',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'hr', labelKo: 'HR', unit: 'bpm', example: '110' },
    { kind: 'number', key: 'sbp', labelKo: 'SBP', unit: 'mmHg', example: '100' },
  ],
  compute: (i): CalcResult | null => {
    const hr = num(i, 'hr');
    const sbp = num(i, 'sbp');
    if (hr == null || sbp == null || sbp <= 0) return null;
    const si = hr / sbp;
    let tier = '정상';
    let sev: 'low' | 'medium' | 'high' = 'low';
    let sub = '0.5-0.7 정상';
    if (si >= 1.0) {
      tier = '잠재 쇼크';
      sev = 'high';
      sub = '≥ 1.0 — 쇼크 가능성';
    } else if (si > 0.7) {
      tier = '주의';
      sev = 'medium';
      sub = '0.7-1.0 — 추세 관찰';
    }
    return {
      value: si,
      formatted: si.toFixed(2),
      unit: '',
      tierLabelKo: tier,
      tierSeverity: sev,
      tierSubtitle: sub,
    };
  },
};

// ───────────────── Hepatology ─────────────────

export const MADDREY_DF_DEF: CalcDef = {
  code: 'maddrey_df',
  nameKo: 'Maddrey DF',
  nameEn: 'Maddrey Discriminant Function',
  category: 'hepatology',
  categoryKo: '간/소화기',
  description: '알코올성 간염 중증도',
  formulaKo: '4.6 × (PT − control) + Bilirubin',
  source: 'Maddrey WC, 1978',
  reviewedAt: null,
  references: [],
  inputs: [
    { kind: 'number', key: 'pt', labelKo: 'PT (환자)', unit: 's', example: '20' },
    { kind: 'number', key: 'pt_ctrl', labelKo: 'PT (control)', unit: 's', example: '12' },
    { kind: 'number', key: 'bil', labelKo: 'Bilirubin', unit: 'mg/dL', example: '8' },
  ],
  compute: (i): CalcResult | null => {
    const pt = num(i, 'pt');
    const ctl = num(i, 'pt_ctrl');
    const bil = num(i, 'bil');
    if (pt == null || ctl == null || bil == null) return null;
    const df = 4.6 * (pt - ctl) + bil;
    const severe = df >= 32;
    return {
      value: df,
      formatted: df.toFixed(1),
      unit: '',
      tierLabelKo: severe ? '중증' : '경증',
      tierSeverity: severe ? 'high' : 'low',
      tierSubtitle: severe ? '≥ 32 — 1개월 사망률 ~30-50%' : '< 32 — 양호',
    };
  },
};

export const EXTRA_DEFS_3: CalcDef[] = [
  WELLS_PE_DEF,
  WELLS_DVT_DEF,
  CURB65_DEF,
  TIMI_NSTEMI_DEF,
  ALVARADO_DEF,
  CENTOR_DEF,
  MEWS_DEF,
  ABCD2_DEF,
  PADUA_DEF,
  FENA_DEF,
  FEUREA_DEF,
  BUN_CR_RATIO_DEF,
  SERUM_OSM_DEF,
  OSMOLAR_GAP_DEF,
  QTC_BAZETT_DEF,
  MAP_DEF,
  SHOCK_INDEX_DEF,
  MADDREY_DF_DEF,
];
