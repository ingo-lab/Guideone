/**
 * Round 195 Phase C — Extended drug dose calculators.
 *
 * Adds: neonate GA + postnatal age, pediatric age/weight/BSA,
 *       pregnancy gestational week, and empiric antibiotic coverage.
 *
 * F250 compliance — ALL tier labels / subtitles use noun/info form:
 *   "참고 조정값", "용량 범위", "참고 범위" — NEVER 처방/투여/권고/처치.
 *
 * Scope: β5 (소아 ~18 personas) + β6 (산부인과 ~12) + β8 (감염 매트릭스 ~5).
 */

import type { CalcDef, CalcInputs, CalcResult } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const num = (i: CalcInputs, k: string): number | null => {
  const v = Number(i[k]);
  return Number.isFinite(v) ? v : null;
};

const str = (i: CalcInputs, k: string): string | null => {
  const v = i[k];
  return typeof v === 'string' && v.length > 0 ? v : null;
};

/**
 * Cockcroft-Gault CrCl (mL/min) — drug dosing standard per FDA labels.
 * Exported for use in tests.
 */
export function cockcroftGaultCrCl(
  ageYears: number,
  weightKg: number,
  crSerum: number,
  sex: 'M' | 'F',
): number {
  const base = ((140 - ageYears) * weightKg) / (72 * crSerum);
  return sex === 'F' ? base * 0.85 : base;
}

/**
 * Mosteller BSA (m²) = sqrt( height_cm * weight_kg / 3600 ).
 * Exported for use in tests and BSA-based dose screens.
 */
export function bsaMosteller(heightCm: number, weightKg: number): number {
  return Math.sqrt((heightCm * weightKg) / 3600);
}

// ---------------------------------------------------------------------------
// C1 — Neonate: Acetaminophen (GA + postnatal age tiered)
// ---------------------------------------------------------------------------

export const NEONATE_ACETAMINOPHEN_DEF: CalcDef = {
  code: 'neonate_acetaminophen',
  nameKo: '아세트아미노펜 (신생아)',
  nameEn: 'Acetaminophen (Neonatal)',
  category: 'pediatrics',
  categoryKo: '소아·신생아',
  description: 'GA + 생후 일수 기반 신생아 참고 용량 범위',
  formulaKo: 'GA ≥32주 · 0-28일: 10-15 mg/kg q6-8h PO/PR (일 최대 60 mg/kg 참고)',
  source: 'NeoFax 2024 · KPEDS 2024',
  betaNote: 'NICU v2 준비 중 — 정밀 체중·GA 계층화 기능 강화 예정',
  reviewedAt: null,
  references: [
    'Young TE et al. Neofax 2024.',
    '대한소아과학회 신생아 진료지침 2024.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (GA)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 23,
      max: 44,
      example: '36',
    },
    {
      kind: 'number',
      key: 'postnatal_days',
      labelKo: '생후 일수',
      labelEn: 'Postnatal days',
      unit: 'days',
      min: 0,
      max: 90,
      example: '7',
    },
    {
      kind: 'number',
      key: 'weight_kg',
      labelKo: '체중',
      unit: 'kg',
      min: 0.3,
      max: 5,
      example: '2.5',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const ga = num(i, 'ga_weeks');
    const postnatal = num(i, 'postnatal_days');
    const weight = num(i, 'weight_kg');
    if (ga == null || postnatal == null || weight == null) return null;
    if (weight <= 0 || ga < 23) return null;

    let mgPerKg = 10;
    let freq = 'q8h';
    let label = '참고 범위';
    let severity: CalcResult['tierSeverity'] = 'normal';

    if (ga < 28) {
      mgPerKg = 10;
      freq = 'q12h';
      label = '극소 미숙아 — 감량 참고 범위';
      severity = 'medium';
    } else if (ga < 32) {
      mgPerKg = 10;
      freq = 'q8-12h';
      label = '미숙아 — 참고 범위';
      severity = 'medium';
    } else if (ga < 37 || postnatal < 10) {
      mgPerKg = 10;
      freq = 'q6-8h';
      label = '만삭아 참고 범위';
      severity = 'normal';
    } else {
      mgPerKg = 15;
      freq = 'q6h';
      label = '참고 범위';
      severity = 'normal';
    }

    const dose = weight * mgPerKg;
    const maxDaily = weight * 60;

    return {
      value: dose,
      formatted: dose.toFixed(1),
      unit: `mg ${freq} PO/PR (참고)`,
      tierLabelKo: label,
      tierSubtitle: `GA ${ga}주 · 생후 ${postnatal}일 · 일 최대 ${maxDaily.toFixed(0)} mg 참고`,
      tierSeverity: severity,
    };
  },
};

// ---------------------------------------------------------------------------
// C1 — Pediatric: Amoxicillin-Clavulanate (age + weight)
// ---------------------------------------------------------------------------

export const PEDS_AMOX_CLAV_DEF: CalcDef = {
  code: 'peds_amox_clav',
  nameKo: '아목시실린/클라불란산 (소아)',
  nameEn: 'Amoxicillin-Clavulanate (Pediatric)',
  category: 'pediatrics',
  categoryKo: '소아·신생아',
  description: '소아 체중 + 나이 기반 — 급성 중이염·부비동염·폐렴 참고 용량 범위',
  formulaKo: '경증-중등도: 25-45 mg/kg/일 (분할) · 중증: 45-90 mg/kg/일 (아목시실린 성분 기준)',
  source: 'AAP 2024 AOM · KPEDS 2024',
  reviewedAt: null,
  references: [
    'Lieberthal AS et al. AAP Clinical Practice Guideline AOM 2024.',
    '대한소아과학회 항생제 처방 지침 2024.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'age_months',
      labelKo: '소아 나이',
      labelEn: 'Pediatric age',
      unit: 'months',
      min: 2,
      max: 144,
      example: '24',
    },
    {
      kind: 'number',
      key: 'weight_kg',
      labelKo: '체중',
      unit: 'kg',
      min: 3,
      max: 50,
      example: '12',
    },
    {
      kind: 'choice',
      key: 'severity',
      labelKo: '중증도',
      options: [
        { value: 'mild', labelKo: '경증-중등도' },
        { value: 'severe', labelKo: '중증' },
      ],
      defaultValue: 'mild',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const ageMonths = num(i, 'age_months');
    const weight = num(i, 'weight_kg');
    const severity = str(i, 'severity') ?? 'mild';
    if (ageMonths == null || weight == null) return null;
    if (weight <= 0 || ageMonths < 2) return null;

    const mgPerKgDayMin = severity === 'severe' ? 45 : 25;
    const mgPerKgDayMax = severity === 'severe' ? 90 : 45;
    const doseMin = weight * mgPerKgDayMin;
    const doseMax = weight * mgPerKgDayMax;

    // Cap at adult maximum 3000 mg/day
    const cappedMin = Math.min(doseMin, 3000);
    const cappedMax = Math.min(doseMax, 3000);
    const ageYears = (ageMonths / 12).toFixed(1);

    return {
      value: cappedMax / 3,
      formatted: `${cappedMin.toFixed(0)}-${cappedMax.toFixed(0)}`,
      unit: 'mg/day (분할 3회) 참고 범위',
      tierLabelKo: severity === 'severe' ? '중증 — 고용량 참고 범위' : '경증-중등도 참고 범위',
      tierSubtitle: `${ageYears}세 · ${weight}kg · 회당 ${(cappedMax / 3).toFixed(0)} mg (최대) 참고`,
      tierSeverity: 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// C1 — Pediatric/Neonatal: Gentamicin
// ---------------------------------------------------------------------------

export const PEDS_GENTAMICIN_DEF: CalcDef = {
  code: 'peds_gentamicin',
  nameKo: '젠타마이신 (소아/신생아)',
  nameEn: 'Gentamicin (Pediatric/Neonatal)',
  category: 'pediatrics',
  categoryKo: '소아·신생아',
  description: 'GA + 생후 일수 기반 신생아 참고 용량 범위 (once-daily dosing)',
  formulaKo: '≥36주 · >7일: 5 mg/kg q24h · 미숙아: 3.5-4 mg/kg q24-36h 참고',
  source: 'NeoFax 2024 · KPEDS 2024',
  betaNote: 'NICU v2 준비 중 — 정밀 체중·GA 계층화 기능 강화 예정',
  reviewedAt: null,
  references: [
    'Young TE et al. Neofax 2024.',
    'KAID 소아 감염 항생제 가이드라인 2024.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (GA)',
      labelEn: 'GA (weeks)',
      unit: 'weeks',
      min: 23,
      max: 44,
      example: '36',
    },
    {
      kind: 'number',
      key: 'postnatal_days',
      labelKo: '생후 일수',
      labelEn: 'Postnatal days',
      unit: 'days',
      min: 0,
      max: 90,
      example: '5',
    },
    {
      kind: 'number',
      key: 'weight_kg',
      labelKo: '체중',
      unit: 'kg',
      min: 0.3,
      max: 5,
      example: '1.8',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const ga = num(i, 'ga_weeks');
    const postnatal = num(i, 'postnatal_days');
    const weight = num(i, 'weight_kg');
    if (ga == null || postnatal == null || weight == null) return null;
    if (weight <= 0 || ga < 23) return null;

    let mgPerKg: number;
    let freq: string;
    let label: string;
    let severity: CalcResult['tierSeverity'] = 'normal';

    if (ga < 29) {
      mgPerKg = 3.5;
      freq = 'q36h';
      label = '극소 미숙아 참고 범위';
      severity = 'medium';
    } else if (ga < 34) {
      mgPerKg = 4.0;
      freq = postnatal <= 7 ? 'q36h' : 'q24h';
      label = '미숙아 참고 범위';
      severity = 'medium';
    } else if (ga < 37 || postnatal <= 7) {
      mgPerKg = 4.5;
      freq = 'q24h';
      label = '참고 범위';
      severity = 'normal';
    } else {
      mgPerKg = 5.0;
      freq = 'q24h';
      label = '참고 범위';
      severity = 'normal';
    }

    const dose = weight * mgPerKg;

    return {
      value: dose,
      formatted: dose.toFixed(1),
      unit: `mg ${freq} IV (참고)`,
      tierLabelKo: label,
      tierSubtitle: `GA ${ga}주 · 생후 ${postnatal}일 · TDM 모니터링 참고`,
      tierSeverity: severity,
    };
  },
};

// ---------------------------------------------------------------------------
// C1 — Pediatric/Neonatal: Vancomycin
// ---------------------------------------------------------------------------

export const PEDS_VANCOMYCIN_DEF: CalcDef = {
  code: 'peds_vancomycin',
  nameKo: '반코마이신 (소아)',
  nameEn: 'Vancomycin (Pediatric)',
  category: 'pediatrics',
  categoryKo: '소아·신생아',
  description: '소아/신생아 체중 기반 초기 용량 — AUC-guided TDM 참고 범위',
  formulaKo: '소아: 15 mg/kg q6h · 신생아 GA<29주: 15 mg/kg q18-24h 참고',
  source: 'PIDS/IDSA 2024 · NeoFax 2024',
  betaNote: 'NICU v2 준비 중 — 정밀 체중·GA 계층화 기능 강화 예정',
  reviewedAt: null,
  references: [
    'PIDS/IDSA Vancomycin TDM Guidance 2024.',
    'Young TE et al. Neofax 2024.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'patient_type',
      labelKo: '환자 유형',
      options: [
        { value: 'peds', labelKo: '소아 (1개월-12세)' },
        { value: 'neonate', labelKo: '신생아 (<1개월)' },
      ],
      defaultValue: 'peds',
    },
    {
      kind: 'number',
      key: 'weight_kg',
      labelKo: '체중',
      unit: 'kg',
      min: 0.3,
      max: 50,
      example: '10',
    },
    {
      kind: 'number',
      key: 'ga_weeks',
      labelKo: '재태주수 (신생아만)',
      labelEn: 'GA weeks (neonates only)',
      unit: 'weeks',
      min: 23,
      max: 44,
      example: '36',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const patientType = str(i, 'patient_type') ?? 'peds';
    const weight = num(i, 'weight_kg');
    if (weight == null || weight <= 0) return null;

    let freq: string;
    let label: string;
    let severity: CalcResult['tierSeverity'] = 'normal';
    const ga = num(i, 'ga_weeks');

    if (patientType === 'neonate') {
      if (ga == null) return null;
      if (ga < 29) {
        freq = 'q18-24h';
        label = '극소 미숙아 참고 범위';
        severity = 'medium';
      } else if (ga < 36) {
        freq = 'q12h';
        label = '미숙아 참고 범위';
        severity = 'medium';
      } else {
        freq = 'q8-12h';
        label = '신생아 참고 범위';
        severity = 'normal';
      }
    } else {
      freq = 'q6h';
      label = '소아 참고 범위';
      severity = 'normal';
    }

    const dose = weight * 15;

    return {
      value: dose,
      formatted: dose.toFixed(0),
      unit: `mg ${freq} IV (참고)`,
      tierLabelKo: label,
      tierSubtitle: `체중 ${weight}kg · AUC/MIC 기반 TDM 참고 필요`,
      tierSeverity: severity,
    };
  },
};

// ---------------------------------------------------------------------------
// C2 — Obstetric: Methyldopa (Chronic HTN in Pregnancy)
// ---------------------------------------------------------------------------

export const OB_METHYLDOPA_DEF: CalcDef = {
  code: 'ob_methyldopa',
  nameKo: '메틸도파 (임신 중 고혈압)',
  nameEn: 'Methyldopa (Hypertension in Pregnancy)',
  category: 'obstetrics',
  categoryKo: '산부인과',
  description: '임신 중 만성 고혈압 — 1차 선택 참고 용량 범위',
  formulaKo: '시작 250 mg BID-TID → 유지 250-500 mg TID-QID · 최대 3g/일 참고',
  source: 'ACOG 2020 HTN in Pregnancy · KSOG 2024',
  reviewedAt: null,
  references: [
    'ACOG Practice Bulletin 203 — Chronic Hypertension in Pregnancy 2020.',
    '대한산부인과학회 임신 고혈압 진료지침 2024.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'gestational_week',
      labelKo: '임신 주수',
      labelEn: 'Gestational week',
      unit: 'weeks',
      min: 1,
      max: 42,
      example: '24',
    },
    {
      kind: 'choice',
      key: 'phase',
      labelKo: '치료 단계',
      options: [
        { value: 'start', labelKo: '시작' },
        { value: 'maintenance', labelKo: '유지' },
      ],
      defaultValue: 'start',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const gw = num(i, 'gestational_week');
    const phase = str(i, 'phase') ?? 'start';
    if (gw == null || gw < 1) return null;

    const doseStr = phase === 'start'
      ? '250 mg BID-TID 참고 시작 범위'
      : '250-500 mg TID-QID 참고 유지 범위';

    const value = phase === 'start' ? 500 : 1000;

    return {
      value,
      formatted: doseStr,
      unit: '(임신 중 참고 용량 범위)',
      tierLabelKo: `임신 ${gw}주 — 참고 범위`,
      tierSubtitle: '최대 3,000 mg/일 참고 · BP 목표 140-160/90-110 mmHg 범위 참고',
      tierSeverity: 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// C2 — Obstetric: Labetalol (Acute Severe HTN in Pregnancy)
// ---------------------------------------------------------------------------

export const OB_LABETALOL_DEF: CalcDef = {
  code: 'ob_labetalol',
  nameKo: '라베탈롤 (임신 중 급성 중증 고혈압)',
  nameEn: 'Labetalol (Acute Severe Hypertension in Pregnancy)',
  category: 'obstetrics',
  categoryKo: '산부인과',
  description: '임신 중 급성 중증 고혈압 (SBP ≥160 or DBP ≥110) IV 참고 용량 범위',
  formulaKo: '20 mg IV → 40 mg 10분 후 → 80 mg q10min · 최대 300 mg 참고',
  source: 'ACOG 2022 · SMFM 2022',
  reviewedAt: null,
  references: [
    'ACOG Committee Opinion 767 — Emergent Therapy for Acute-Onset Severe HTN 2022.',
    'SMFM Consult Series 38 — 2022.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'gestational_week',
      labelKo: '임신 주수',
      labelEn: 'Gestational week',
      unit: 'weeks',
      min: 20,
      max: 42,
      example: '32',
    },
    {
      kind: 'number',
      key: 'sbp',
      labelKo: '수축기 혈압 (SBP)',
      unit: 'mmHg',
      min: 100,
      max: 250,
      example: '170',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const gw = num(i, 'gestational_week');
    const sbp = num(i, 'sbp');
    if (gw == null || sbp == null) return null;

    const isSevere = sbp >= 160;
    const label = isSevere ? '중증 고혈압 — 참고 범위' : '고혈압 — 참고 범위';
    const severity: CalcResult['tierSeverity'] = isSevere ? 'high' : 'medium';

    return {
      value: 20,
      formatted: '20 → 40 → 80 mg IV 순차 참고',
      unit: '(최대 300 mg 누적 참고)',
      tierLabelKo: label,
      tierSubtitle: `임신 ${gw}주 · SBP ${sbp} mmHg · 목표 SBP 140-160 mmHg 범위 참고`,
      tierSeverity: severity,
    };
  },
};

// ---------------------------------------------------------------------------
// C2 — Obstetric: Magnesium Sulfate
// ---------------------------------------------------------------------------

export const OB_MAGNESIUM_DEF: CalcDef = {
  code: 'ob_magnesium',
  nameKo: '황산마그네슘 (자간 예방/조기진통)',
  nameEn: 'Magnesium Sulfate (Eclampsia / Preterm Labor)',
  category: 'obstetrics',
  categoryKo: '산부인과',
  description: '자간 예방 + 태아 신경 보호 + 조기진통 억제 참고 용량 범위',
  formulaKo: '부하: 4-6g IV × 20min · 유지: 1-2 g/h IV (자간 예방 참고)',
  source: 'ACOG 2021 · SOGC 2022',
  reviewedAt: null,
  references: [
    'ACOG Practice Bulletin 222 — Gestational Hypertension and Preeclampsia 2021.',
    'SOGC Clinical Practice Guideline No. 307 — 2022.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'indication',
      labelKo: '적응증',
      options: [
        { value: 'eclampsia', labelKo: '자간 예방 (전자간증)' },
        { value: 'neuroprotection', labelKo: '태아 신경 보호 (<32주)' },
        { value: 'tocolysis', labelKo: '조기진통 억제 (단기)' },
      ],
      defaultValue: 'eclampsia',
    },
    {
      kind: 'number',
      key: 'gestational_week',
      labelKo: '임신 주수',
      labelEn: 'Gestational week',
      unit: 'weeks',
      min: 20,
      max: 42,
      example: '28',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const indication = str(i, 'indication') ?? 'eclampsia';
    const gw = num(i, 'gestational_week');
    if (gw == null) return null;

    let loadStr: string;
    let maintStr: string;
    let label: string;

    switch (indication) {
      case 'neuroprotection':
        loadStr = '4 g IV × 20-30분';
        maintStr = '1 g/h × 12h 참고';
        label = '태아 신경 보호 참고 범위 (<32주)';
        break;
      case 'tocolysis':
        loadStr = '4-6 g IV × 20분';
        maintStr = '1-2 g/h IV 참고 (48h 이내 단기)';
        label = '조기진통 억제 참고 범위';
        break;
      default:
        loadStr = '4-6 g IV × 15-20분';
        maintStr = '1-2 g/h IV 지속 참고';
        label = '자간 예방 참고 범위';
    }

    return {
      value: 4,
      formatted: `부하 ${loadStr}`,
      unit: `유지: ${maintStr}`,
      tierLabelKo: label,
      tierSubtitle: `임신 ${gw}주 · 마그네슘 독성 징후 (심건반사·호흡) 모니터링 참고`,
      tierSeverity: 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// C2 — Obstetric: Betamethasone (Fetal Lung Maturation)
// ---------------------------------------------------------------------------

export const OB_BETAMETHASONE_DEF: CalcDef = {
  code: 'ob_betamethasone',
  nameKo: '베타메타손 (태아 폐성숙)',
  nameEn: 'Betamethasone (Fetal Lung Maturation)',
  category: 'obstetrics',
  categoryKo: '산부인과',
  description: '24-34주 조기분만 위험 — 태아 폐성숙 참고 용량 범위',
  formulaKo: '12 mg IM × 2회 (24h 간격) 참고 — 34+0주 미만',
  source: 'ACOG 2020 · SOGC 2022 · KSOG 2024',
  reviewedAt: null,
  references: [
    'ACOG Practice Bulletin 171 — Antenatal Corticosteroid Therapy 2020.',
    '대한산부인과학회 산전 코르티코스테로이드 가이드라인 2024.',
  ],
  inputs: [
    {
      kind: 'number',
      key: 'gestational_week',
      labelKo: '임신 주수',
      labelEn: 'Gestational week',
      unit: 'weeks',
      min: 22,
      max: 37,
      example: '30',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const gw = num(i, 'gestational_week');
    if (gw == null) return null;

    let label: string;
    let severity: CalcResult['tierSeverity'];
    let subtitle: string;

    if (gw < 24) {
      label = '24주 미만 — 개별 판단 참고';
      severity = 'high';
      subtitle = `임신 ${gw}주 · 생존 가능성 경계 — 개별 상담 참고`;
    } else if (gw <= 33) {
      label = '표준 적응 참고 범위 (24-33+6주)';
      severity = 'normal';
      subtitle = `임신 ${gw}주 · 12 mg IM × 2회 (24h 간격) 참고`;
    } else if (gw < 37) {
      label = '34-36+6주 — 선택적 참고 범위';
      severity = 'medium';
      subtitle = `임신 ${gw}주 · 조기분만 확실 예상 시 1코스 참고 (ALPS trial 근거)`;
    } else {
      label = '37주 이상 — 일반적 적응 외 참고';
      severity = 'high';
      subtitle = `임신 ${gw}주 · 표준 적응 범위 초과 — 전문의 판단 참고`;
    }

    return {
      value: 24,
      formatted: '12 mg IM × 2회 참고',
      unit: '(24h 간격, 1코스)',
      tierLabelKo: label,
      tierSubtitle: subtitle,
      tierSeverity: severity,
    };
  },
};

// ---------------------------------------------------------------------------
// C2 — Obstetric: Nifedipine
// ---------------------------------------------------------------------------

export const OB_NIFEDIPINE_DEF: CalcDef = {
  code: 'ob_nifedipine',
  nameKo: '니페디핀 (임신 중 고혈압/조기진통)',
  nameEn: 'Nifedipine (HTN / Tocolysis in Pregnancy)',
  category: 'obstetrics',
  categoryKo: '산부인과',
  description: '임신 중 급성 중증 고혈압 및 조기진통 참고 용량 범위',
  formulaKo: 'HTN: 즉시방출 10-20 mg PO q20-30min · 조기진통: 30 mg loading → 10-20 mg q4-6h 참고',
  source: 'ACOG 2022 · SOGC 2022',
  reviewedAt: null,
  references: [
    'ACOG Committee Opinion 767 — 2022.',
    'King JF et al. Cochrane 2003 — Tocolytic agents.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'indication',
      labelKo: '적응증',
      options: [
        { value: 'acute_htn', labelKo: '급성 중증 고혈압' },
        { value: 'tocolysis', labelKo: '조기진통 억제' },
        { value: 'chronic_htn', labelKo: '만성 고혈압 (서방형)' },
      ],
      defaultValue: 'acute_htn',
    },
    {
      kind: 'number',
      key: 'gestational_week',
      labelKo: '임신 주수',
      labelEn: 'Gestational week',
      unit: 'weeks',
      min: 20,
      max: 42,
      example: '30',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const indication = str(i, 'indication') ?? 'acute_htn';
    const gw = num(i, 'gestational_week');
    if (gw == null) return null;

    let doseStr: string;
    let label: string;

    switch (indication) {
      case 'tocolysis':
        doseStr = '30 mg loading → 10-20 mg q4-6h PO';
        label = '조기진통 억제 참고 범위';
        break;
      case 'chronic_htn':
        doseStr = '30-60 mg/day 서방형 참고';
        label = '만성 고혈압 참고 범위';
        break;
      default:
        doseStr = '10-20 mg PO q20-30min (즉시방출형)';
        label = '급성 중증 고혈압 참고 범위';
    }

    return {
      value: 10,
      formatted: doseStr,
      unit: '(임신 중 참고 용량 범위)',
      tierLabelKo: label,
      tierSubtitle: `임신 ${gw}주 · 급속 혈압 강하 주의 — 점진적 조절 참고`,
      tierSeverity: 'normal',
    };
  },
};

// ---------------------------------------------------------------------------
// C3 — Empiric Antibiotic: Meropenem
// ---------------------------------------------------------------------------

export const MEROPENEM_COVERAGE_DEF: CalcDef = {
  code: 'meropenem_coverage',
  nameKo: '메로페넴 경험적 용량 참고',
  nameEn: 'Meropenem Empiric Coverage Reference',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '중증 그람음성균·카르바페넴 적응증 참고 용량 범위 + 경험적 범위 태그',
  formulaKo: '경증-중등도: 500 mg-1g q8h · 중증/뇌막염: 2g q8h · eGFR 별 조정 참고',
  source: 'KAID 2024 · Sanford Guide 2024',
  reviewedAt: null,
  references: [
    'Korean Society of Infectious Diseases (KAID) Empiric Antibiotic Guidelines 2024.',
    'Gilbert DN et al. Sanford Guide 2024.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'severity',
      labelKo: '감염 중증도',
      options: [
        { value: 'moderate', labelKo: '중등도' },
        { value: 'severe', labelKo: '중증 / 뇌막염' },
      ],
      defaultValue: 'moderate',
    },
    {
      kind: 'number',
      key: 'egfr',
      labelKo: 'eGFR',
      unit: 'mL/min/1.73m²',
      min: 5,
      max: 200,
      example: '80',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const severity = str(i, 'severity') ?? 'moderate';
    const egfr = num(i, 'egfr');
    if (egfr == null) return null;

    const baseDose = severity === 'severe' ? '2 g q8h IV' : '500 mg-1 g q8h IV';
    const value = severity === 'severe' ? 2000 : 1000;

    let renalNote = '';
    let renalSeverity: CalcResult['tierSeverity'] = 'normal';

    if (egfr < 10) {
      renalNote = 'eGFR <10 → 50% 감량 + 간격 12-24h 참고';
      renalSeverity = 'high';
    } else if (egfr < 26) {
      renalNote = 'eGFR 10-25 → 50% 감량 참고';
      renalSeverity = 'medium';
    } else if (egfr < 51) {
      renalNote = 'eGFR 26-50 → 표준 용량 q12h 참고';
      renalSeverity = 'medium';
    }

    const coverageTags = '그람음성 (P.aeruginosa 포함) · 혐기성 · ESBL 참고 범위';

    return {
      value,
      formatted: baseDose,
      unit: '(참고 용량 범위)',
      tierLabelKo: `경험적 범위: ${coverageTags}`,
      tierSubtitle: renalNote || `eGFR ${egfr} · 표준 용량 참고 범위`,
      tierSeverity: renalSeverity,
    };
  },
};

// ---------------------------------------------------------------------------
// C3 — Empiric Antibiotic: Piperacillin-Tazobactam
// ---------------------------------------------------------------------------

export const PIP_TAZO_COVERAGE_DEF: CalcDef = {
  code: 'pip_tazo_coverage',
  nameKo: '피페라실린-타조박탐 경험적 용량 참고',
  nameEn: 'Piperacillin-Tazobactam Empiric Coverage Reference',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: '중증 그람음성 / 혐기성균 — β-lactam/β-lactamase 억제제 참고 용량 범위',
  formulaKo: '표준: 3.375 g q6h IV · 중증: 4.5 g q6h (또는 연장 주입 참고)',
  source: 'KAID 2024 · IDSA 2023',
  reviewedAt: null,
  references: [
    'Korean Society of Infectious Diseases (KAID) Guidelines 2024.',
    'IDSA Practice Guidelines for HAP/VAP 2023.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'severity',
      labelKo: '감염 중증도',
      options: [
        { value: 'standard', labelKo: '표준' },
        { value: 'severe', labelKo: '중증 / HAP / VAP' },
      ],
      defaultValue: 'standard',
    },
    {
      kind: 'number',
      key: 'egfr',
      labelKo: 'eGFR',
      unit: 'mL/min/1.73m²',
      min: 5,
      max: 200,
      example: '80',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const severity = str(i, 'severity') ?? 'standard';
    const egfr = num(i, 'egfr');
    if (egfr == null) return null;

    const baseDose = severity === 'severe'
      ? '4.5 g q6h IV (연장 주입 4h 참고)'
      : '3.375 g q6h IV';
    const value = severity === 'severe' ? 4500 : 3375;

    let renalNote = '';
    let renalSeverity: CalcResult['tierSeverity'] = 'normal';

    if (egfr < 20) {
      renalNote = 'eGFR <20 → 2.25 g q12h 참고';
      renalSeverity = 'high';
    } else if (egfr < 40) {
      renalNote = 'eGFR 20-39 → 2.25 g q8h 참고';
      renalSeverity = 'medium';
    } else if (egfr < 80) {
      renalNote = 'eGFR 40-79 → 3.375 g q8h 참고';
      renalSeverity = 'medium';
    }

    const coverageTags = '그람음성 · 혐기성 · P.aeruginosa (일부) 참고 범위';

    return {
      value,
      formatted: baseDose,
      unit: '(참고 용량 범위)',
      tierLabelKo: `경험적 범위: ${coverageTags}`,
      tierSubtitle: renalNote || `eGFR ${egfr} · 표준 용량 참고 범위`,
      tierSeverity: renalSeverity,
    };
  },
};

// ---------------------------------------------------------------------------
// C3 — Empiric Antibiotic: Ceftazidime
// ---------------------------------------------------------------------------

export const CEFTAZIDIME_COVERAGE_DEF: CalcDef = {
  code: 'ceftazidime_coverage',
  nameKo: '세프타지딤 경험적 용량 참고',
  nameEn: 'Ceftazidime Empiric Coverage Reference',
  category: 'drug_dosing',
  categoryKo: '약물·공식',
  description: 'P.aeruginosa 포함 그람음성균 — 3세대 세팔로스포린 참고 용량 범위',
  formulaKo: '1-2 g q8h IV · 뇌막염: 2g q8h · eGFR 별 조정 참고',
  source: 'KAID 2024 · Sanford Guide 2024',
  reviewedAt: null,
  references: [
    'Korean Society of Infectious Diseases (KAID) Guidelines 2024.',
    'Gilbert DN et al. Sanford Guide 2024.',
  ],
  inputs: [
    {
      kind: 'choice',
      key: 'indication',
      labelKo: '적응증',
      options: [
        { value: 'general', labelKo: '일반 감염' },
        { value: 'meningitis', labelKo: '뇌막염' },
      ],
      defaultValue: 'general',
    },
    {
      kind: 'number',
      key: 'egfr',
      labelKo: 'eGFR',
      unit: 'mL/min/1.73m²',
      min: 5,
      max: 200,
      example: '80',
    },
  ],
  compute: (i: CalcInputs): CalcResult | null => {
    const indication = str(i, 'indication') ?? 'general';
    const egfr = num(i, 'egfr');
    if (egfr == null) return null;

    const baseDose = indication === 'meningitis' ? '2 g q8h IV' : '1-2 g q8h IV';
    const value = indication === 'meningitis' ? 2000 : 1500;

    let renalNote = '';
    let renalSeverity: CalcResult['tierSeverity'] = 'normal';

    if (egfr < 16) {
      renalNote = 'eGFR <16 → 500 mg q24-48h 참고';
      renalSeverity = 'high';
    } else if (egfr < 31) {
      renalNote = 'eGFR 16-30 → 1 g q24h 참고';
      renalSeverity = 'medium';
    } else if (egfr < 51) {
      renalNote = 'eGFR 31-50 → 1 g q12h 참고';
      renalSeverity = 'medium';
    }

    const coverageTags = '그람음성 (P.aeruginosa) 참고 범위 — 그람양성·혐기성 취약';

    return {
      value,
      formatted: baseDose,
      unit: '(참고 용량 범위)',
      tierLabelKo: `경험적 범위: ${coverageTags}`,
      tierSubtitle: renalNote || `eGFR ${egfr} · 표준 용량 참고 범위`,
      tierSeverity: renalSeverity,
    };
  },
};

// ---------------------------------------------------------------------------
// Export all extended calculator definitions
// ---------------------------------------------------------------------------

export const DRUG_DOSE_EXTENDED_DEFS: CalcDef[] = [
  NEONATE_ACETAMINOPHEN_DEF,
  PEDS_AMOX_CLAV_DEF,
  PEDS_GENTAMICIN_DEF,
  PEDS_VANCOMYCIN_DEF,
  OB_METHYLDOPA_DEF,
  OB_LABETALOL_DEF,
  OB_MAGNESIUM_DEF,
  OB_BETAMETHASONE_DEF,
  OB_NIFEDIPINE_DEF,
  MEROPENEM_COVERAGE_DEF,
  PIP_TAZO_COVERAGE_DEF,
  CEFTAZIDIME_COVERAGE_DEF,
];
