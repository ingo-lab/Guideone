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

  // ---------------------------------------------------------------------------
  // Round 169b — 신규 약물 15종
  // ---------------------------------------------------------------------------

  // 호흡기 분과 (4)
  salbutamol: {
    id: 'salbutamol',
    nameKo: '살부타몰 (알부테롤)',
    nameEn: 'Salbutamol (Albuterol)',
    categoryKo: '단기 기관지 확장제 — β2 작용제 흡입제 (R03AC02)',
    departments: ['Pulm', 'EM', 'Peds'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '90 mcg/dose (MDI 1-2 puff); 급성 발작 시 20분 간격 최대 3회 반복 참고',
      maxDailyDose: '성인 기준 하루 최대 8 puff 이하 참고',
    },
    notesKo:
      '단기 기관지 확장 참고 용량. 급성 기관지 수축 발생 시 흡입기 사용 방법 숙지 참고.',
    sourceUrl: 'https://www.aard.or.kr/file/guideline-asthma-management.pdf',
  },

  budesonide_formoterol: {
    id: 'budesonide_formoterol',
    nameKo: '부데소니드/포르모테롤 (심비코트)',
    nameEn: 'Budesonide/Formoterol (Symbicort)',
    categoryKo: '흡입 코르티코스테로이드 + 장기 β2 작용제 복합제 (R03AK07)',
    departments: ['Pulm'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '160/4.5 mcg 또는 320/9 mcg 1-2 puff BID 참고 (용량 단계 선택)',
      maxDailyDose: '포르모테롤 성분 일 최대 36 mcg 이하 참고',
    },
    notesKo:
      '천식·COPD 유지 흡입 참고 용량. 흡입 기법 및 스페이서 사용 교육 참고.',
    sourceUrl: 'https://www.aard.or.kr/file/guideline-asthma-management.pdf',
  },

  theophylline: {
    id: 'theophylline',
    nameKo: '테오필린',
    nameEn: 'Theophylline',
    categoryKo: '메틸잔틴 기관지 확장제 (R03DA04)',
    departments: ['Pulm'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '목표 혈중 농도 5-15 μg/mL 참고 (TDM 기반 개별 조정)',
      maxDailyDose: '혈중 농도 모니터링 필수 — 독성 범위 >20 μg/mL 참고',
    },
    notesKo:
      '치료 범위 좁음 — 혈중 농도 모니터링 필수 참고. 약물 상호작용 다수 — 전문 자료 확인 참고.',
    sourceUrl: 'https://www.aard.or.kr/file/guideline-copd-management.pdf',
  },

  roflumilast: {
    id: 'roflumilast',
    nameKo: '로플루밀라스트',
    nameEn: 'Roflumilast',
    categoryKo: 'PDE-4 억제제 (R03DX07)',
    departments: ['Pulm'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '500 mcg 경구 1일 1회 참고',
      maxDailyDose: '500 mcg/day 고정 — 초기 4주 250 mcg/day 시작 시 위장 부작용 감소 참고',
    },
    notesKo:
      '중증 COPD 급성 악화 빈번 환자 참고 용량. 체중 감소·정신 증상 모니터링 참고.',
    sourceUrl: 'https://www.aard.or.kr/file/guideline-copd-management.pdf',
  },

  // 내분비 (3)
  empagliflozin: {
    id: 'empagliflozin',
    nameKo: '엠파글리플로진',
    nameEn: 'Empagliflozin',
    categoryKo: 'SGLT2 억제제 (A10BK03)',
    departments: ['IM', 'FM'],
    formulaType: 'weight-eGFR',
    params: {
      formulaType: 'weight-eGFR',
      mgPerKgMin: 0,
      mgPerKgMax: 0,
      frequency: '경구 q24h',
      eGFRCutoffContraindicated: 20,
      eGFRCutoffReduce: 45,
      reducedDose:
        'eGFR 20-45 → 혈당 조절 효과 감소 참고; 심부전·신장 보호 목적 유지 가능 참고',
    },
    notesKo:
      '고정 용량 (10 mg 또는 25 mg/day). eGFR<20 금기 참고. 심부전·CKD 보호 효과 별도 참고.',
    sourceUrl:
      'https://www.diabetes.or.kr/file/clinical-practice-guideline.pdf',
  },

  semaglutide: {
    id: 'semaglutide',
    nameKo: '세마글루타이드',
    nameEn: 'Semaglutide',
    categoryKo: 'GLP-1 수용체 작용제 (A10BJ06)',
    departments: ['IM', 'FM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '주 1회 피하 주사 — 0.25 mg/week 시작 → 4주 후 0.5 mg → 필요 시 1 mg 참고',
      maxDailyDose: '최대 2 mg/week 참고 (비만 적응증)',
    },
    notesKo:
      '주 1회 피하 주사 참고 용량 (단계적 증량). 위장 부작용 모니터링 참고. 임신 중 금기 참고.',
    sourceUrl:
      'https://www.diabetes.or.kr/file/clinical-practice-guideline.pdf',
  },

  methimazole: {
    id: 'methimazole',
    nameKo: '메티마졸',
    nameEn: 'Methimazole',
    categoryKo: '항갑상선제 (H03BB02)',
    departments: ['IM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '5-15 mg/day (경증-중등도 갑상선 기능 항진증 참고)',
      maxDailyDose: '중증 시 40-60 mg/day 분할 가능 참고',
    },
    notesKo:
      '갑상선 기능 항진증 참고 용량. 무과립구증·간독성 초기 증상 모니터링 참고.',
    sourceUrl:
      'https://www.thyroid.or.kr/file/clinical-guideline-hyperthyroidism.pdf',
  },

  // 이비인후·알레르기 (2)
  loratadine: {
    id: 'loratadine',
    nameKo: '로라타딘',
    nameEn: 'Loratadine',
    categoryKo: '2세대 항히스타민제 (R06AX13)',
    departments: ['ENT', 'FM', 'Peds'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '성인 10 mg/day; 소아 2-5세 5 mg/day; 소아 6세 이상 10 mg/day 참고',
      maxDailyDose: '성인 10 mg/day 참고',
    },
    notesKo:
      '알레르기 비염·두드러기 참고 용량. 진정 효과 적음 — 운전·기계 조작 주의 최소 참고.',
    sourceUrl: 'https://www.koreaallergy.or.kr/file/guideline-allergic-rhinitis.pdf',
  },

  fluticasone_nasal: {
    id: 'fluticasone_nasal',
    nameKo: '플루티카손 비강 스프레이',
    nameEn: 'Fluticasone Propionate Nasal Spray',
    categoryKo: '비강 내 코르티코스테로이드 (R01AD08)',
    departments: ['ENT', 'FM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '성인·12세 이상 50 mcg/spray 양측 각 2 puff (200 mcg/day) 1일 1회 참고; 증상 호전 후 각 1 puff 유지 참고',
      maxDailyDose: '400 mcg/day (4 puff/측) 초과 지양 참고',
    },
    notesKo:
      '알레르기 비염 비강 내 참고 용량. 코피·비강 건조 부작용 모니터링 참고.',
    sourceUrl: 'https://www.koreaallergy.or.kr/file/guideline-allergic-rhinitis.pdf',
  },

  // 소아 추가 (2)
  ibuprofen_peds: {
    id: 'ibuprofen_peds',
    nameKo: '이부프로펜 (소아)',
    nameEn: 'Ibuprofen (Pediatric)',
    categoryKo: '비스테로이드 소염진통제 (M01AE01)',
    departments: ['Peds', 'FM'],
    formulaType: 'weight-mg-per-kg',
    params: {
      formulaType: 'weight-mg-per-kg',
      mgPerKgMin: 5,
      mgPerKgMax: 10,
      frequency: 'q6h (1일 최대 4회)',
      maxDoseMg: 400,
      maxDailyMg: 40,
      pediatricOnly: true,
    },
    notesKo:
      '소아 체중 기반 참고 용량 (5-10 mg/kg q6h). 일 최대 40 mg/kg 상한 참고. 6개월 미만 소아 적용 주의 참고.',
    sourceUrl: 'https://www.kpeds.or.kr/file/guideline-pain-fever-management.pdf',
  },

  cetirizine: {
    id: 'cetirizine',
    nameKo: '세티리진',
    nameEn: 'Cetirizine',
    categoryKo: '2세대 항히스타민제 (R06AE07)',
    departments: ['Peds', 'FM', 'ENT'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '소아 2-5세 2.5 mg/day; 소아 6-11세 5 mg/day; 12세 이상·성인 10 mg/day 참고',
      maxDailyDose: '성인 10 mg/day 참고',
    },
    notesKo:
      '연령별 참고 용량. 졸음 부작용 드물게 발생 — 집중력 요구 활동 시 주의 참고.',
    sourceUrl: 'https://www.koreaallergy.or.kr/file/guideline-allergic-rhinitis.pdf',
  },

  // 심혈관 추가 (2)
  bisoprolol: {
    id: 'bisoprolol',
    nameKo: '비소프롤롤',
    nameEn: 'Bisoprolol',
    categoryKo: '선택적 β1 차단제 (C07AB07)',
    departments: ['IM', 'FM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '심부전 시작 1.25 mg/day → 2주마다 2배 증량 → 목표 10 mg/day 참고',
      maxDailyDose: '고혈압·협심증: 최대 20 mg/day 참고',
    },
    notesKo:
      '심부전 저용량 시작 후 단계적 증량 참고 용량. 서맥·저혈압 모니터링 참고.',
    sourceUrl: 'https://www.kaim.or.kr/file/guideline-heart-failure.pdf',
  },

  spironolactone: {
    id: 'spironolactone',
    nameKo: '스피로노락톤',
    nameEn: 'Spironolactone',
    categoryKo: '알도스테론 길항제 — 칼륨 보존 이뇨제 (C03DA01)',
    departments: ['IM'],
    formulaType: 'eGFR-stage',
    params: {
      formulaType: 'eGFR-stage',
      stages: [
        {
          min: 45,
          max: null,
          dose: '25 mg/day 시작 → 최대 50 mg/day (HFrEF) 참고',
          contraindicated: false,
        },
        {
          min: 30,
          max: 45,
          dose: '25 mg 격일 또는 감량 참고 — 고칼륨혈증 위험 모니터링 참고',
          contraindicated: false,
        },
        {
          min: 0,
          max: 30,
          dose: '극도 주의 참고 — 고칼륨혈증 위험 높음',
          contraindicated: false,
        },
      ],
      notes: 'eGFR<30 시 고칼륨혈증 위험 높음 — 전해질 밀접 모니터링 참고.',
    },
    notesKo:
      'HFrEF 참고 용량. eGFR<30 주의 참고 (고칼륨혈증). 혈청 칼륨·크레아티닌 주기적 모니터링 참고.',
    sourceUrl: 'https://www.kaim.or.kr/file/guideline-heart-failure.pdf',
  },

  // 정신과 (2)
  sertraline: {
    id: 'sertraline',
    nameKo: '서트랄린',
    nameEn: 'Sertraline',
    categoryKo: '선택적 세로토닌 재흡수 억제제 (N06AB06)',
    departments: ['Psych', 'FM'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '25-50 mg/day 시작 → 1-2주 후 50 mg/day → 목표 50-200 mg/day 참고',
      maxDailyDose: '최대 200 mg/day 참고',
    },
    notesKo:
      '우울증·불안장애 참고 용량. 초기 2-4주 내 증상 변화 모니터링 참고. 갑작스러운 중단 금기 참고.',
    sourceUrl: 'https://www.knpa.or.kr/file/clinical-guideline-depression.pdf',
  },

  risperidone: {
    id: 'risperidone',
    nameKo: '리스페리돈',
    nameEn: 'Risperidone',
    categoryKo: '비정형 항정신병제 (N05AX08)',
    departments: ['Psych'],
    formulaType: 'fixed',
    params: {
      formulaType: 'fixed',
      dose: '성인 0.5-2 mg/day 분할 시작; 노인 0.25-0.5 mg/day 시작 — 극저용량 참고',
      maxDailyDose: '성인 최대 16 mg/day 참고; 노인 최대 4 mg/day 참고',
    },
    notesKo:
      '항정신병 참고 용량. 노인 저용량 시작 참고 (낙상·과진정 위험). EPS·대사 부작용 모니터링 참고.',
    sourceUrl: 'https://www.knpa.or.kr/file/clinical-guideline-schizophrenia.pdf',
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
