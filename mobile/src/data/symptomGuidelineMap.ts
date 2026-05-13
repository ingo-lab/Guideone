/**
 * Round 170 — 증상별 가이드라인 + missed items catalog
 *
 * 설계 원칙:
 *   - 이 파일은 정적 const 데이터만 포함. DB / 백엔드 호출 없음.
 *   - guidelineIds 는 기존 guidelines-index.json 의 id 참조 (메타데이터 + deep link 만).
 *   - F250 강제: missedItems 의 labelKo 는 명사형/확인형만.
 *     "처방" / "투여" / "시행" / "권고" / "처치" 절대 X.
 *   - relatedScoreIds 는 clinicalScores.ts 의 ClinicalScoreId 참조.
 */

import type { ClinicalScoreId } from './clinicalScores';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MissedItem {
  /** kebab-case unique id within the symptom entry */
  id: string;
  /**
   * 명사형/확인형 레이블. F250 준수 — 액션 동사 금지.
   * 예: "Troponin 0/3h 확인", "ABG 확인"
   */
  labelKo: string;
  /**
   * 근거 설명 (명사형, 선택). 최대 80자.
   */
  rationale?: string;
}

export type Specialty =
  | 'cardiology'
  | 'pulmonology'
  | 'neurology'
  | 'gastroenterology'
  | 'infectious'
  | 'nephrology'
  | 'hematology'
  | 'emergency'
  | 'orthopedics'
  | 'internal';

export interface SymptomEntry {
  /** kebab-case 고유 ID. 예: 'chest-pain' */
  id: string;
  /** 한국어 증상명. 예: "흉통" */
  symptomKo: string;
  /** 영어 증상명 (선택). 예: "Chest Pain" */
  symptomEn?: string;
  /**
   * 검색 매칭용 키워드 목록.
   * 한국어 / 영어 / 약어 포함.
   */
  keywords: string[];
  /** 주 분과 (UI 색상 + filter 용). */
  specialty: Specialty;
  /**
   * 관련 가이드라인 ID 목록.
   * guidelines-index.json 의 id 참조 — 메타데이터 + deep link 만.
   */
  guidelineIds: string[];
  /**
   * 분과 표준 missed items.
   * F250 강제: labelKo 는 명사형/확인형만. 액션 동사 금지.
   */
  missedItems: MissedItem[];
  /**
   * 관련 임상 점수 ID 목록.
   * clinicalScores.ts 의 ClinicalScoreId 참조.
   */
  relatedScoreIds?: ClinicalScoreId[];
}

// ---------------------------------------------------------------------------
// Specialty color mapping (for UI consumers)
// ---------------------------------------------------------------------------

export const SPECIALTY_COLOR: Record<Specialty, string> = {
  cardiology: '#DC2626',
  pulmonology: '#2563EB',
  neurology: '#7C3AED',
  gastroenterology: '#D97706',
  infectious: '#059669',
  nephrology: '#0891B2',
  hematology: '#DB2777',
  emergency: '#EA580C',
  orthopedics: '#65A30D',
  internal: '#6B7280',
};

// ---------------------------------------------------------------------------
// Symptom entries (12 한국 임상 표준)
// ---------------------------------------------------------------------------

export const SYMPTOM_GUIDELINE_MAP: readonly SymptomEntry[] = [
  // -------------------------------------------------------------------------
  // 1. 흉통
  // -------------------------------------------------------------------------
  {
    id: 'chest-pain',
    symptomKo: '흉통',
    symptomEn: 'Chest Pain',
    keywords: ['흉통', '가슴 통증', '가슴통증', '흉부통증', 'chest pain', 'CP', '흉부 불편감'],
    specialty: 'cardiology',
    guidelineIds: [
      'kr-stemi-2022',
      'kr-nstemi-2023',
      'kr-cad-2022',
      'kr-aortic-2023',
    ],
    missedItems: [
      {
        id: 'troponin-0-3h',
        labelKo: 'Troponin 0/3h 확인',
        rationale: 'ACS 조기 배제를 위한 high-sensitivity troponin serial 측정 참고',
      },
      {
        id: 'ecg-30min-repeat',
        labelKo: 'ECG 30분 후 repeat 확인',
        rationale: '초기 ECG 정상이어도 STEMI 진화 가능성 참고',
      },
      {
        id: 'aspirin-contraindication',
        labelKo: 'Aspirin contraindication 점검',
        rationale: '출혈성 소화기 질환 등 금기 여부 참고',
      },
      {
        id: 'ddimer-pe-rule',
        labelKo: 'D-dimer PE 감별 참고',
        rationale: 'Wells PE score 기반 검사 전 확률 참고',
      },
      {
        id: 'bp-both-arms',
        labelKo: '양팔 혈압 측정 확인',
        rationale: '대동맥 박리 의심 시 양팔 혈압 차이 참고',
      },
    ],
    relatedScoreIds: ['curb-65', 'wells-dvt', 'news2'],
  },

  // -------------------------------------------------------------------------
  // 2. 호흡곤란
  // -------------------------------------------------------------------------
  {
    id: 'dyspnea',
    symptomKo: '호흡곤란',
    symptomEn: 'Dyspnea',
    keywords: [
      '호흡곤란', '숨참', '숨이 참', '호흡 곤란', 'dyspnea', 'SOB',
      'shortness of breath', '숨가쁨',
    ],
    specialty: 'pulmonology',
    guidelineIds: [
      'kr-gina-asthma-2023',
      'kr-copd-2023',
      'kr-hf-2022',
      'kr-pe-2023',
    ],
    missedItems: [
      {
        id: 'abg-check',
        labelKo: 'ABG 확인',
        rationale: '호흡부전 유형 (I형/II형) 및 산염기 상태 참고',
      },
      {
        id: 'ddimer-normal-range',
        labelKo: 'D-dimer 정상범위 확인',
        rationale: '폐색전증 배제를 위한 검사 전 확률 기반 판단 참고',
      },
      {
        id: 'pe-risk-score',
        labelKo: 'PE risk score 참고',
        rationale: 'Wells PE score 기반 CT 폐혈관조영 적응증 참고',
      },
      {
        id: 'bnp-ntprobnp',
        labelKo: 'BNP / NT-proBNP 확인',
        rationale: '심부전과의 감별을 위한 natriuretic peptide 참고',
      },
      {
        id: 'spo2-trend',
        labelKo: 'SpO₂ 추이 점검',
        rationale: '보충 산소 요구량 변화 및 목표 포화도 범위 확인',
      },
    ],
    relatedScoreIds: ['curb-65', 'wells-dvt', 'news2', 'qsofa'],
  },

  // -------------------------------------------------------------------------
  // 3. 의식변화
  // -------------------------------------------------------------------------
  {
    id: 'altered-mental-status',
    symptomKo: '의식변화',
    symptomEn: 'Altered Mental Status',
    keywords: [
      '의식변화', '의식 변화', '의식저하', '의식 저하', 'AMS',
      'altered mental status', '혼수', '혼돈', '섬망', 'confusion', 'delirium', '혼미',
    ],
    specialty: 'neurology',
    guidelineIds: [
      'kr-stroke-2021',
      'kr-encephalopathy-2022',
      'kr-sepsis-bundle-2023',
    ],
    missedItems: [
      {
        id: 'nihss-evaluation',
        labelKo: 'NIHSS 평가 참고',
        rationale: '급성 뇌졸중 중증도 초기 평가 참고',
      },
      {
        id: 'glucose-check',
        labelKo: '혈당 확인',
        rationale: '저혈당/고혈당에 의한 의식 변화 감별 참고',
      },
      {
        id: 'ct-brain-indication',
        labelKo: 'CT brain 적응증 점검',
        rationale: '뇌졸중/출혈 의심 시 영상 촬영 우선순위 참고',
      },
      {
        id: 'electrolytes-check',
        labelKo: '전해질 이상 확인',
        rationale: 'Na/K/Ca/Mg 이상에 의한 대사성 뇌증 참고',
      },
      {
        id: 'medication-review',
        labelKo: '복용 약물 목록 점검',
        rationale: '진정제/항콜린제 등 의식 변화 유발 약물 참고',
      },
    ],
    relatedScoreIds: ['nihss', 'news2', 'qsofa'],
  },

  // -------------------------------------------------------------------------
  // 4. 복통
  // -------------------------------------------------------------------------
  {
    id: 'abdominal-pain',
    symptomKo: '복통',
    symptomEn: 'Abdominal Pain',
    keywords: [
      '복통', '배 아픔', '배통증', '복부 통증', 'abdominal pain', 'AP',
      '우하복부 통증', '상복부 통증', '복부통증',
    ],
    specialty: 'gastroenterology',
    guidelineIds: [
      'kr-appendicitis-2022',
      'kr-pancreatitis-2023',
      'kr-ibd-2023',
    ],
    missedItems: [
      {
        id: 'alvarado-score',
        labelKo: 'Alvarado score 참고',
        rationale: '급성 충수염 임상적 진단 가능성 참고',
      },
      {
        id: 'lipase-check',
        labelKo: 'Lipase 확인',
        rationale: '급성 췌장염 진단 기준 (3× ULN 이상) 참고',
      },
      {
        id: 'abdominal-ct-indication',
        labelKo: '복부 CT 적응증 점검',
        rationale: '복강 내 응급 상태 감별을 위한 영상 적응증 참고',
      },
      {
        id: 'peritoneal-signs',
        labelKo: '복막 자극 징후 확인',
        rationale: 'Rebound tenderness / guarding 유무 점검',
      },
      {
        id: 'last-meal-time',
        labelKo: '마지막 식사 시간 점검',
        rationale: '수술 전 금식 상태 확인 참고',
      },
    ],
    relatedScoreIds: ['news2', 'qsofa'],
  },

  // -------------------------------------------------------------------------
  // 5. 원인불명 발열 (FUO)
  // -------------------------------------------------------------------------
  {
    id: 'fever-without-source',
    symptomKo: '원인불명 발열',
    symptomEn: 'Fever without Source',
    keywords: [
      '발열', '열', 'FUO', 'fever', 'fever without source', '원인불명 발열',
      '고열', '미열', '체온 상승',
    ],
    specialty: 'infectious',
    guidelineIds: [
      'kr-sepsis-bundle-2023',
      'kr-bacteremia-2022',
      'kr-febrile-neutropenia-2023',
    ],
    missedItems: [
      {
        id: 'qsofa-evaluation',
        labelKo: 'qSOFA 평가 참고',
        rationale: '패혈증 위험도 간이 선별 참고',
      },
      {
        id: 'blood-culture-2sets',
        labelKo: 'Blood culture 2 sets 확인',
        rationale: '항생제 사용 전 혈액배양 2세트 채취 참고',
      },
      {
        id: 'lactate-check',
        labelKo: 'Lactate 확인',
        rationale: '조직 관류 저하 및 패혈증 중증도 참고',
      },
      {
        id: 'antibiotic-timing',
        labelKo: '항생제 시작 시점 점검',
        rationale: '패혈증 번들 — 1시간 이내 시작 근거 참고',
      },
      {
        id: 'source-control',
        labelKo: '감염 병소 확인 점검',
        rationale: '요로감염/폐렴/피부연조직 등 가능한 감염원 참고',
      },
    ],
    relatedScoreIds: ['qsofa', 'news2'],
  },

  // -------------------------------------------------------------------------
  // 6. 급성 신손상 (AKI)
  // -------------------------------------------------------------------------
  {
    id: 'acute-kidney-injury',
    symptomKo: '급성 신손상',
    symptomEn: 'Acute Kidney Injury',
    keywords: [
      'AKI', '급성 신손상', '급성신손상', '신부전', '크레아티닌 상승', 'creatinine',
      'acute kidney injury', '소변량 감소', '무뇨',
    ],
    specialty: 'nephrology',
    guidelineIds: [
      'kr-kdigo-aki-2024',
      'kr-ckd-2023',
      'kr-contrast-nephropathy-2022',
    ],
    missedItems: [
      {
        id: 'cr-trend',
        labelKo: 'Cr trend 확인',
        rationale: 'KDIGO 기준 — 48시간 내 0.3 mg/dL 이상 상승 참고',
      },
      {
        id: 'drug-dose-adjustment',
        labelKo: '약물 dose 조정 점검',
        rationale: 'eGFR 기반 신기능 조정 약물 목록 참고',
      },
      {
        id: 'volume-status',
        labelKo: 'Volume status 평가',
        rationale: '전신 혈관 저항 및 수분 상태 평가 참고',
      },
      {
        id: 'nephrotoxin-review',
        labelKo: '신독성 약물 점검',
        rationale: 'NSAIDs / aminoglycoside / contrast 등 신독성 약물 참고',
      },
      {
        id: 'urine-output-monitoring',
        labelKo: '소변량 모니터링 확인',
        rationale: 'KDIGO 기준 0.5 mL/kg/h 미만 6시간 지속 참고',
      },
    ],
    relatedScoreIds: ['kdigo-aki', 'news2'],
  },

  // -------------------------------------------------------------------------
  // 7. 뇌졸중 증상
  // -------------------------------------------------------------------------
  {
    id: 'stroke-symptoms',
    symptomKo: '뇌졸중 증상',
    symptomEn: 'Stroke Symptoms',
    keywords: [
      '뇌졸중', '중풍', 'stroke', '편마비', '안면 마비', '언어 장애', '실어증',
      '반신마비', 'TIA', '일과성 뇌허혈', 'FAST', '뇌경색', '뇌출혈',
    ],
    specialty: 'neurology',
    guidelineIds: [
      'kr-stroke-2021',
      'kr-tia-2022',
      'kr-thrombolysis-2023',
    ],
    missedItems: [
      {
        id: 'last-known-well',
        labelKo: 'Last Known Well 시간 확인',
        rationale: 'tPA 가능 시간 창 판단 기준 참고 (4.5시간 이내)',
      },
      {
        id: 'nihss-scoring',
        labelKo: 'NIHSS 평가 참고',
        rationale: '급성 뇌졸중 중증도 초기 평가 및 추이 모니터링 참고',
      },
      {
        id: 'aspects-check',
        labelKo: 'ASPECTS 확인',
        rationale: 'CT 기반 허혈 범위 평가 — 혈관내치료 적응증 참고',
      },
      {
        id: 'bp-management',
        labelKo: '혈압 조절 목표 점검',
        rationale: '초급성기 혈압 조절 기준 참고 (reperfusion 여부에 따라 다름)',
      },
      {
        id: 'antiplatelet-timing',
        labelKo: '항혈소판제 시작 시점 점검',
        rationale: '뇌출혈 배제 후 항혈소판 치료 참고',
      },
    ],
    relatedScoreIds: ['nihss', 'news2'],
  },

  // -------------------------------------------------------------------------
  // 8. 출혈
  // -------------------------------------------------------------------------
  {
    id: 'bleeding',
    symptomKo: '출혈',
    symptomEn: 'Bleeding',
    keywords: [
      '출혈', '피', '혈변', '토혈', '혈뇨', 'bleeding', 'hemorrhage',
      '혈액 손실', '지혈', 'GI bleeding', '상부 위장관 출혈',
    ],
    specialty: 'hematology',
    guidelineIds: [
      'kr-dic-2022',
      'kr-gi-bleeding-2023',
      'kr-anticoagulation-reversal-2023',
    ],
    missedItems: [
      {
        id: 'inr-aptt-check',
        labelKo: 'INR / aPTT 확인',
        rationale: '응고 상태 평가 및 DIC 스크리닝 참고',
      },
      {
        id: 'plt-check',
        labelKo: 'PLT 확인',
        rationale: '혈소판 감소에 의한 출혈 위험도 참고',
      },
      {
        id: 'reversal-indication',
        labelKo: 'Reversal 적응증 점검',
        rationale: '항응고제 역전제 적응증 참고',
      },
      {
        id: 'transfusion-threshold',
        labelKo: '수혈 기준 점검',
        rationale: 'Hb < 7 g/dL (비심장환자) 수혈 기준 참고',
      },
      {
        id: 'bleeding-source',
        labelKo: '출혈 부위 확인 점검',
        rationale: '상부/하부 GI, 비뇨기, 후복막 등 위치 확인 참고',
      },
    ],
    relatedScoreIds: ['news2'],
  },

  // -------------------------------------------------------------------------
  // 9. 실신
  // -------------------------------------------------------------------------
  {
    id: 'syncope',
    symptomKo: '실신',
    symptomEn: 'Syncope',
    keywords: [
      '실신', '기절', '의식 소실', 'syncope', 'loss of consciousness', 'LOC',
      '기립성 저혈압', '미주신경성 실신',
    ],
    specialty: 'cardiology',
    guidelineIds: [
      'kr-syncope-2022',
      'kr-arrhythmia-2023',
    ],
    missedItems: [
      {
        id: 'ecg-syncope',
        labelKo: 'ECG 확인',
        rationale: '부정맥성 원인 (QT 연장 / AV block / WPW) 감별 참고',
      },
      {
        id: 'orthostatic-vital',
        labelKo: 'Orthostatic vital 확인',
        rationale: '기립 후 혈압/맥박 변화 참고 (20 mmHg 이상 SBP 감소)',
      },
      {
        id: 'sf-syncope-rule',
        labelKo: 'San Francisco Syncope Rule 참고',
        rationale: '단기 심각한 결과 예측 임상 도구 참고',
      },
      {
        id: 'prodrome-history',
        labelKo: '전구 증상 병력 점검',
        rationale: '미주신경성 vs 심인성 감별을 위한 병력 참고',
      },
      {
        id: 'echo-indication',
        labelKo: '심초음파 적응증 점검',
        rationale: '구조적 심질환 배제 적응증 참고',
      },
    ],
    relatedScoreIds: ['news2'],
  },

  // -------------------------------------------------------------------------
  // 10. 요통
  // -------------------------------------------------------------------------
  {
    id: 'back-pain',
    symptomKo: '요통',
    symptomEn: 'Back Pain',
    keywords: [
      '요통', '허리 통증', '허리통증', '등 통증', 'back pain', 'LBP',
      '척추 통증', '신경통', '추간판', '허리디스크',
    ],
    specialty: 'orthopedics',
    guidelineIds: [
      'kr-lbp-2023',
      'kr-cauda-equina-2022',
    ],
    missedItems: [
      {
        id: 'cauda-equina-sign',
        labelKo: 'Cauda equina 징후 확인',
        rationale: '마미 증후군 의심 시 응급 MRI 적응증 참고',
      },
      {
        id: 'saddle-anesthesia',
        labelKo: 'Saddle anesthesia 점검',
        rationale: '회음부 감각 저하 — cauda equina 긴급 신호 참고',
      },
      {
        id: 'red-flag-matching',
        labelKo: 'Red flag 매칭 점검',
        rationale: '악성 종양 / 감염 / 골절 / 신경학적 결손 등 위험 신호 참고',
      },
      {
        id: 'bladder-bowel-function',
        labelKo: '방광/장 기능 확인',
        rationale: '배뇨 장애 및 변비 — 신경학적 압박 초기 징후 참고',
      },
      {
        id: 'neurological-exam',
        labelKo: '신경학적 검사 점검',
        rationale: '하지 근력 / 감각 / 반사 평가 참고',
      },
    ],
    relatedScoreIds: ['news2'],
  },

  // -------------------------------------------------------------------------
  // 11. 고칼륨혈증
  // -------------------------------------------------------------------------
  {
    id: 'hyperkalemia',
    symptomKo: '고칼륨혈증',
    symptomEn: 'Hyperkalemia',
    keywords: [
      '고칼륨혈증', '칼륨 상승', 'hyperkalemia', 'K+ 상승', '고칼리혈증',
      '칼륨 이상', '전해질 이상', '칼리혈증',
    ],
    specialty: 'nephrology',
    guidelineIds: [
      'kr-kdigo-aki-2024',
      'kr-ckd-2023',
      'kr-hyperkalemia-management-2023',
    ],
    missedItems: [
      {
        id: 'ecg-hyperkalemia',
        labelKo: 'ECG 변화 확인',
        rationale: 'K+ > 6.0 mEq/L 시 peaked T-wave / QRS 변화 참고',
      },
      {
        id: 'egfr-check',
        labelKo: 'eGFR 확인',
        rationale: '신기능 저하에 의한 칼륨 배설 장애 참고',
      },
      {
        id: 'causative-drug-review',
        labelKo: '원인 약물 점검',
        rationale: 'ACEi / ARB / K-sparing diuretic / NSAIDs 등 참고',
      },
      {
        id: 'calcium-gluconate-timing',
        labelKo: 'Calcium gluconate 적응증 점검',
        rationale: '심장 안정화 목적 — ECG 변화 동반 시 참고',
      },
      {
        id: 'repeat-lab',
        labelKo: '반복 검사 확인 점검',
        rationale: '가성 고칼륨혈증 배제를 위한 검체 재채취 참고',
      },
    ],
    relatedScoreIds: ['kdigo-aki', 'news2'],
  },

  // -------------------------------------------------------------------------
  // 12. 패혈증
  // -------------------------------------------------------------------------
  {
    id: 'sepsis',
    symptomKo: '패혈증',
    symptomEn: 'Sepsis',
    keywords: [
      '패혈증', 'sepsis', '패혈성 쇼크', 'septic shock', 'SIRS',
      '감염 쇼크', '균혈증', '중증 감염', 'bacteremia',
    ],
    specialty: 'emergency',
    guidelineIds: [
      'kr-sepsis-bundle-2023',
      'kr-icu-sepsis-2022',
      'kr-bacteremia-2022',
    ],
    missedItems: [
      {
        id: 'qsofa-sofa',
        labelKo: 'qSOFA / SOFA 평가 참고',
        rationale: '패혈증 정의 기준 및 장기 부전 중증도 참고',
      },
      {
        id: 'lactate-sepsis',
        labelKo: 'Lactate 확인',
        rationale: '> 2 mmol/L — 조직 관류 저하 표지자 참고',
      },
      {
        id: 'antibiotic-timing-sepsis',
        labelKo: '항생제 시작 시점 점검',
        rationale: '패혈증 번들 — 진단 후 1시간 이내 참고',
      },
      {
        id: 'fluid-resuscitation',
        labelKo: '수액 소생 용량 참고',
        rationale: '초기 30 mL/kg 정질액 투여 근거 참고',
      },
      {
        id: 'vasopressor-consideration',
        labelKo: '승압제 적응증 점검',
        rationale: 'MAP < 65 mmHg 시 norepinephrine 사용 기준 참고',
      },
    ],
    relatedScoreIds: ['qsofa', 'news2', 'kdigo-aki'],
  },
] as const;

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

/**
 * ID 로 증상 항목 반환. 없는 ID 는 undefined.
 */
export function getSymptomEntry(id: string): SymptomEntry | undefined {
  return SYMPTOM_GUIDELINE_MAP.find((entry) => entry.id === id);
}

/**
 * 분과 필터. specialty 가 일치하는 항목 반환.
 */
export function getSymptomsBySpecialty(specialty: Specialty): readonly SymptomEntry[] {
  return SYMPTOM_GUIDELINE_MAP.filter((entry) => entry.specialty === specialty);
}
