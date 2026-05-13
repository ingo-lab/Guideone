/**
 * Round 167 — 한국 임상 표준 약물 dose catalog (info-only)
 *
 * 설계 원칙:
 *   - 이 파일은 정적 const 데이터만 포함. DB / 백엔드 호출 없음.
 *   - F250: 모든 notesKo 는 명사형/정보형만.
 *     "처방"/"투여"/"시행"/"권고"/"처치" 절대 X.
 *   - sourceUrl 은 KFDA / 한국 학회 deep link (본문 저장 X, 메타데이터 + 링크만).
 *   - 계산 결과는 참고용 수치 출력 — 진단/치료 결정 대체 X.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DoseFormulaType =
  | 'fixed'            // 고정 dose (예: 500mg q12h)
  | 'weight-mg-per-kg' // weight × mg/kg
  | 'weight-eGFR'      // weight + eGFR 조합 (신기능 조정)
  | 'eGFR-stage';      // eGFR stage 별 dose

// ---------------------------------------------------------------------------
// Params per formulaType
// ---------------------------------------------------------------------------

export interface FixedParams {
  formulaType: 'fixed';
  dose: string;
  maxDailyDose?: string;
}

export interface WeightMgPerKgParams {
  formulaType: 'weight-mg-per-kg';
  mgPerKgMin: number;
  mgPerKgMax: number;
  /** 예: 'q8h', 'q4-6h', 'q24h' */
  frequency: string;
  /** 단회 최대 (mg 또는 U) */
  maxDoseMg?: number;
  /** 일 최대 (mg) */
  maxDailyMg?: number;
  pediatricOnly?: boolean;
}

export interface WeightEGFRParams {
  formulaType: 'weight-eGFR';
  mgPerKgMin: number;
  mgPerKgMax: number;
  frequency: string;
  /** 이 eGFR 미만 시 감량 참고 */
  eGFRCutoffReduce?: number;
  /** 이 eGFR 미만 시 금기 참고 */
  eGFRCutoffContraindicated?: number;
  reducedDose?: string;
}

export interface EGFRStageEntry {
  /** eGFR 하한 (inclusive) */
  min: number;
  /** eGFR 상한 (exclusive). null = 상한 없음 */
  max: number | null;
  dose: string;
  contraindicated?: boolean;
}

export interface EGFRStageParams {
  formulaType: 'eGFR-stage';
  stages: EGFRStageEntry[];
  notes?: string;
}

/** Discriminated union for type-safe param access */
export type DrugParams =
  | FixedParams
  | WeightMgPerKgParams
  | WeightEGFRParams
  | EGFRStageParams;

// ---------------------------------------------------------------------------
// DrugDose
// ---------------------------------------------------------------------------

export interface DrugDose {
  id: string;
  nameKo: string;
  nameEn: string;
  /** ATC code 또는 KFDA 분류 명칭 */
  categoryKo: string;
  /** 분과 매핑 (검색 + chip 연동) */
  departments: string[];
  formulaType: DoseFormulaType;
  /**
   * 공식 파라미터.
   * Record<string, unknown> 으로 저장 — 계산기에서 DrugParams 로 캐스팅.
   */
  params: Record<string, unknown>;
  /**
   * 참고 안내문 (명사형). F250 준수.
   * 예: "체중 기반 참고 용량 — 임상 상황에 따라 개별 조정 필요"
   */
  notesKo: string;
  /** KFDA / 학회 참고 URL */
  sourceUrl: string;
}

// ---------------------------------------------------------------------------
// Catalog
// ---------------------------------------------------------------------------

export const DRUG_DOSE_CATALOG: Record<string, DrugDose> = {
  acetaminophen: {
    id: 'acetaminophen',
    nameKo: '아세트아미노펜',
    nameEn: 'Acetaminophen (Paracetamol)',
    categoryKo: '해열진통제 (N02BE01)',
    departments: ['Peds', 'FM', 'EM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 10,
      mgPerKgMax: 15,
      frequency: 'q4-6h',
      maxDoseMg: 1000,
      maxDailyMg: 4000,
      pediatricOnly: false,
    },
    notesKo:
      '체중 기반 참고 용량. 소아 일 최대 75 mg/kg, 성인 일 최대 4,000 mg 상한 참고.',
    sourceUrl: 'https://www.kpeds.or.kr/file/guideline-acetaminophen.pdf',
  },

  amoxicillin: {
    id: 'amoxicillin',
    nameKo: '아목시실린',
    nameEn: 'Amoxicillin',
    categoryKo: '페니실린계 항생제 (J01CA04)',
    departments: ['Peds', 'FM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 25,
      mgPerKgMax: 50,
      frequency: 'q8h (div TID)',
      maxDailyMg: 3000,
      pediatricOnly: true,
    },
    notesKo:
      '소아 체중 기반 참고 용량 (1일 3회 분할). 중이염·인두염 등 적응증별 기간 상이.',
    sourceUrl: 'https://www.kpeds.or.kr/file/guideline-antibiotics.pdf',
  },

  vancomycin: {
    id: 'vancomycin',
    nameKo: '반코마이신',
    nameEn: 'Vancomycin',
    categoryKo: '글리코펩타이드 항생제 (J01XA01)',
    departments: ['IM', 'ID'],
    formulaType: 'weight-eGFR',
    params: {
      formulaType: 'weight-eGFR',
      mgPerKgMin: 15,
      mgPerKgMax: 20,
      frequency: 'q8-12h',
      eGFRCutoffReduce: 50,
      reducedDose:
        'eGFR 30-50 → q12-24h 간격 연장 참고; eGFR<30 → TDM 필수 참고',
    },
    notesKo:
      '체중 기반 참고 초기 용량. 신기능 저하 시 간격 조정 + 혈중 농도 모니터링 참고.',
    sourceUrl: 'https://www.ksid.or.kr/file/guideline-vancomycin-tdm.pdf',
  },

  enoxaparin: {
    id: 'enoxaparin',
    nameKo: '에녹사파린',
    nameEn: 'Enoxaparin (LMWH)',
    categoryKo: '저분자 헤파린 (B01AB05)',
    departments: ['IM', 'Sx'],
    formulaType: 'weight-eGFR',
    params: {
      formulaType: 'weight-eGFR',
      mgPerKgMin: 1,
      mgPerKgMax: 1,
      frequency: 'q12h',
      eGFRCutoffReduce: 30,
      reducedDose: 'eGFR<30 → 1 mg/kg q24h 참고',
    },
    notesKo:
      '치료 용량 참고 (1 mg/kg q12h). 신기능 저하 시 간격 조정 참고. anti-Xa 모니터링 참고.',
    sourceUrl: 'https://www.kaim.or.kr/file/guideline-anticoagulation.pdf',
  },

  heparin_ufh: {
    id: 'heparin_ufh',
    nameKo: '헤파린 UFH',
    nameEn: 'Unfractionated Heparin',
    categoryKo: '항응고제 — 비분획 헤파린 (B01AB01)',
    departments: ['IM', 'EM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 80,
      mgPerKgMax: 80,
      frequency: 'IV bolus 후 18 U/kg/h 유지 참고',
      maxDoseMg: 10000,
      pediatricOnly: false,
    },
    notesKo:
      '체중 기반 초기 bolus 참고 (80 U/kg). 유지 주입 18 U/kg/h 참고 — aPTT 모니터링 참고.',
    sourceUrl: 'https://www.kaim.or.kr/file/guideline-anticoagulation.pdf',
  },

  tacrolimus: {
    id: 'tacrolimus',
    nameKo: '타크로리무스',
    nameEn: 'Tacrolimus',
    categoryKo: '면역억제제 (L04AD02)',
    departments: ['Sx', 'IM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '목표 혈중 농도 5-15 ng/mL (이식 후 초기)',
      maxDailyDose: '개인별 TDM 기반 조정 참고',
    },
    notesKo:
      '고형 장기 이식 후 목표 혈중 농도 참고 범위. 기간 및 장기 종류에 따라 목표 상이.',
    sourceUrl: 'https://www.kst.or.kr/file/immunosuppression-guideline.pdf',
  },

  metformin: {
    id: 'metformin',
    nameKo: '메트포르민',
    nameEn: 'Metformin',
    categoryKo: '비구아나이드 경구 혈당강하제 (A10BA02)',
    departments: ['IM', 'FM'],
    formulaType: 'eGFR-stage',
    params: {
      formulaType: 'eGFR-stage',
      stages: [
        {
          min: 60,
          max: null,
          dose: '500-2,000 mg/day 분할 참고',
          contraindicated: false,
        },
        {
          min: 45,
          max: 60,
          dose: '최대 1,000 mg/day 참고 — 주기적 신기능 모니터링 참고',
          contraindicated: false,
        },
        {
          min: 30,
          max: 45,
          dose: '최대 500 mg/day 참고 — 주의 참고',
          contraindicated: false,
        },
        {
          min: 0,
          max: 30,
          dose: '사용 금기 참고 (젖산 산증 위험)',
          contraindicated: true,
        },
      ],
    },
    notesKo:
      'eGFR 단계별 참고 용량. eGFR<30 금기 참고 (젖산 산증 위험). 조영제 검사 전 일시 중단 참고.',
    sourceUrl:
      'https://www.diabetes.or.kr/file/clinical-practice-guideline.pdf',
  },

  lithium: {
    id: 'lithium',
    nameKo: '리튬',
    nameEn: 'Lithium Carbonate',
    categoryKo: '기분 안정제 (N05AN01)',
    departments: ['Psych'],
    formulaType: 'eGFR-stage',
    params: {
      formulaType: 'eGFR-stage',
      stages: [
        {
          min: 60,
          max: null,
          dose: '목표 혈중 농도 0.6-1.2 mEq/L 참고',
          contraindicated: false,
        },
        {
          min: 30,
          max: 60,
          dose: '목표 혈중 농도 0.4-0.8 mEq/L 참고 — 감량 + 빈번 모니터링 참고',
          contraindicated: false,
        },
        {
          min: 0,
          max: 30,
          dose: '극도 주의 참고 — 독성 위험 높음',
          contraindicated: false,
        },
      ],
      notes:
        '혈중 농도 모니터링 필수 참고. 탈수·NSAIDs·ACEi 병용 시 독성 위험 증가 참고.',
    },
    notesKo:
      '목표 혈중 농도 0.6-1.2 mEq/L (유지기). 신기능 저하 시 독성 위험 증가 — 빈번 모니터링 참고.',
    sourceUrl: 'https://www.knpa.or.kr/file/clinical-guideline-bipolar.pdf',
  },

  ceftriaxone: {
    id: 'ceftriaxone',
    nameKo: '세프트리악손',
    nameEn: 'Ceftriaxone',
    categoryKo: '3세대 세팔로스포린 (J01DD04)',
    departments: ['IM', 'EM', 'Peds'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 50,
      mgPerKgMax: 100,
      frequency: 'q24h',
      maxDoseMg: 2000,
      pediatricOnly: false,
    },
    notesKo:
      '소아 50-100 mg/kg/day q24h 참고. 성인 1-2g q24h 참고. 적응증별 기간 상이.',
    sourceUrl:
      'https://www.ksid.or.kr/file/guideline-empiric-antibiotics.pdf',
  },

  furosemide: {
    id: 'furosemide',
    nameKo: '퓨로세미드',
    nameEn: 'Furosemide',
    categoryKo: '루프 이뇨제 (C03CA01)',
    departments: ['IM'],
    formulaType: 'eGFR-stage',
    params: {
      formulaType: 'eGFR-stage',
      stages: [
        {
          min: 60,
          max: null,
          dose: '20-40 mg q12-24h 참고 (경구/IV)',
          contraindicated: false,
        },
        {
          min: 30,
          max: 60,
          dose: '40-80 mg q12-24h 참고 — 반응 감소 시 증량 참고',
          contraindicated: false,
        },
        {
          min: 0,
          max: 30,
          dose: '80-200 mg q12-24h 참고 — 고용량 필요 가능성 참고',
          contraindicated: false,
        },
      ],
    },
    notesKo:
      'eGFR 감소 시 이뇨 반응 저하로 용량 증가 필요 가능성 참고. 전해질 모니터링 참고.',
    sourceUrl: 'https://www.kaim.or.kr/file/guideline-heart-failure.pdf',
  },

  insulin_glargine: {
    id: 'insulin_glargine',
    nameKo: '인슐린 글라진',
    nameEn: 'Insulin Glargine',
    categoryKo: '기저 인슐린 (A10AE04)',
    departments: ['IM', 'FM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 0.2,
      mgPerKgMax: 0.3,
      frequency: 'q24h (취침 전)',
      pediatricOnly: false,
    },
    notesKo:
      '초기 기저 인슐린 참고 용량 (0.2-0.3 U/kg/day). 혈당 목표에 따라 개별 적정 참고.',
    sourceUrl:
      'https://www.diabetes.or.kr/file/clinical-practice-guideline.pdf',
  },

  morphine: {
    id: 'morphine',
    nameKo: '모르핀',
    nameEn: 'Morphine Sulfate',
    categoryKo: '마약성 진통제 (N02AA01)',
    departments: ['Peds', 'EM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 0.1,
      mgPerKgMax: 0.1,
      frequency: 'q3-4h IV/SC',
      maxDoseMg: 15,
      pediatricOnly: true,
    },
    notesKo:
      '소아 체중 기반 참고 용량 (0.1 mg/kg q3-4h). 진통 반응 및 호흡 상태 모니터링 참고.',
    sourceUrl: 'https://www.kpeds.or.kr/file/guideline-pain-management.pdf',
  },

  levothyroxine: {
    id: 'levothyroxine',
    nameKo: '레보티록신',
    nameEn: 'Levothyroxine (T4)',
    categoryKo: '갑상선 호르몬제 (H03AA01)',
    departments: ['IM', 'FM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 1.6,
      mgPerKgMax: 1.6,
      frequency: 'q24h (공복)',
      pediatricOnly: false,
    },
    notesKo:
      '성인 갑상선 기능 저하증 참고 초기 용량 (1.6 μg/kg/day). 고령·심질환 시 저용량 시작 참고.',
    sourceUrl:
      'https://www.thyroid.or.kr/file/clinical-guideline-hypothyroidism.pdf',
  },

  apixaban: {
    id: 'apixaban',
    nameKo: '아픽사반',
    nameEn: 'Apixaban',
    categoryKo: '경구 항응고제 — Factor Xa 억제제 (B01AF02)',
    departments: ['IM', 'Sx'],
    formulaType: 'eGFR-stage',
    params: {
      formulaType: 'eGFR-stage',
      stages: [
        {
          min: 30,
          max: null,
          dose: '5 mg BID 참고 (표준); NVAF 감량 기준 별도 참고',
          contraindicated: false,
        },
        {
          min: 15,
          max: 30,
          dose: '2.5 mg BID 참고 — 감량 기준 충족 시',
          contraindicated: false,
        },
        {
          min: 0,
          max: 15,
          dose: '극도 주의 참고 — 데이터 부족',
          contraindicated: false,
        },
      ],
      notes:
        'NVAF 감량 기준: 혈청 creatinine ≥1.5 mg/dL + (나이 ≥80세 OR 체중 ≤60 kg) 2개 이상 충족 시 2.5 mg BID 참고.',
    },
    notesKo:
      'eGFR 단계별 참고 용량. NVAF 용량 감량 기준 (나이/체중/신기능) 복합 참고 — 전문 자료 확인 참고.',
    sourceUrl: 'https://www.circulation.or.kr/file/guideline-af-anticoagulation.pdf',
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** ID 로 단일 약물 조회. 없으면 undefined. */
export function getDrug(id: string): DrugDose | undefined {
  return DRUG_DOSE_CATALOG[id];
}

/** 복수 ID 배열 → DrugDose 배열. 존재하지 않는 ID 는 건너뜀. */
export function getDrugs(ids: string[]): DrugDose[] {
  return ids.flatMap((id) => {
    const drug = DRUG_DOSE_CATALOG[id];
    return drug ? [drug] : [];
  });
}

/** 분과 필터. 대소문자 구분 없이 비교. */
export function getDrugsByDepartment(department: string): DrugDose[] {
  const lower = department.toLowerCase();
  return Object.values(DRUG_DOSE_CATALOG).filter((d) =>
    d.departments.some((dep) => dep.toLowerCase() === lower),
  );
}
