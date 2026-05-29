/**
 * LB01 — 검사 수치 해석 참고 (Lab Value Reference)
 *
 * 검사명 → 정상 참고범위 + 상승/감소 시 연관 소견(참고 정보).
 *
 * 설계 원칙:
 *   - 정상범위는 사실 데이터 (성인 표준값, 검사실/방법별 변동 있음).
 *   - 연관 소견(highAssocKo / lowAssocKo)은 "~에서 관찰될 수 있음" 형태의
 *     서술적·연관적 표현만 사용 — F250: 진단/처방/권고 동사 절대 X.
 *   - 모든 텍스트는 원본 서술 (일반 의학 지식), 특정 출처 본문 미복제.
 *
 * 참고: src/data/criticalLabsRefs.ts 는 별개 목적 — CriticalLabsAlert 의
 *       값 분류(severity) 엔진용 사전. 본 파일은 사용자가 탐색하는 카탈로그.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type LabCategory =
  | 'cbc'
  | 'chemistry'
  | 'electrolyte'
  | 'liver'
  | 'renal'
  | 'cardiac'
  | 'inflammation'
  | 'endocrine'
  | 'coagulation'
  | 'urine';

export interface LabReferenceRange {
  /** 단순 수치 하한 (없으면 null). */
  low: number | null;
  /** 단순 수치 상한 (없으면 null). */
  high: number | null;
  /** 사람이 읽는 범위 표기. */
  text: string;
}

export interface LabValue {
  id: string;
  nameKo: string;
  nameEn: string;
  abbr: string;
  category: LabCategory;
  unit: string;
  refRange: LabReferenceRange;
  /** 위험 수치 참고 (선택, 서술형). */
  criticalText?: string;
  /** 상승 시 연관 소견 (참고). */
  highAssocKo: string[];
  /** 감소 시 연관 소견 (참고). */
  lowAssocKo: string[];
  /** 추가 참고 메모 (선택). */
  noteKo?: string;
}

// ---------------------------------------------------------------------------
// Category metadata
// ---------------------------------------------------------------------------

export const LAB_CATEGORY_META: Record<LabCategory, { labelKo: string }> = {
  cbc: { labelKo: '혈액' },
  chemistry: { labelKo: '생화학' },
  electrolyte: { labelKo: '전해질' },
  liver: { labelKo: '간기능' },
  renal: { labelKo: '신장' },
  cardiac: { labelKo: '심장' },
  inflammation: { labelKo: '염증' },
  endocrine: { labelKo: '내분비' },
  coagulation: { labelKo: '응고' },
  urine: { labelKo: '소변' },
};

export const LAB_CATEGORY_ORDER: LabCategory[] = [
  'cbc',
  'chemistry',
  'electrolyte',
  'liver',
  'renal',
  'cardiac',
  'inflammation',
  'endocrine',
  'coagulation',
  'urine',
];

// ---------------------------------------------------------------------------
// Data — 30 labs (3 per category)
// ---------------------------------------------------------------------------

export const LAB_VALUES: LabValue[] = [
  // ── CBC (혈액) ──────────────────────────────────────────────────────────
  {
    id: 'lab-wbc',
    nameKo: '백혈구',
    nameEn: 'White Blood Cell',
    abbr: 'WBC',
    category: 'cbc',
    unit: '×10³/µL',
    refRange: { low: 4.0, high: 10.0, text: '4.0–10.0 ×10³/µL' },
    criticalText: '< 1.0 또는 > 30 ×10³/µL은 위험 수치로 분류되는 경우가 많음',
    highAssocKo: [
      '세균 감염·염증 상태에서 관찰될 수 있음',
      '스테로이드 사용·스트레스와 연관될 수 있음',
      '백혈병 등 혈액질환에서 보일 수 있음',
    ],
    lowAssocKo: [
      '바이러스 감염·패혈증 초기에서 관찰될 수 있음',
      '항암제·골수억제와 연관될 수 있음',
    ],
  },
  {
    id: 'lab-hb',
    nameKo: '헤모글로빈',
    nameEn: 'Hemoglobin',
    abbr: 'Hb',
    category: 'cbc',
    unit: 'g/dL',
    refRange: { low: 12, high: 17.5, text: '남 13.5–17.5 · 여 12.0–16.0 g/dL' },
    criticalText: '< 7 g/dL은 수혈 검토 기준으로 참고되는 경우가 많음',
    highAssocKo: [
      '탈수·다혈구증에서 관찰될 수 있음',
      '만성 저산소 상태와 연관될 수 있음',
    ],
    lowAssocKo: [
      '철결핍·출혈성 빈혈에서 관찰될 수 있음',
      '만성질환·골수억제와 연관될 수 있음',
    ],
  },
  {
    id: 'lab-plt',
    nameKo: '혈소판',
    nameEn: 'Platelet',
    abbr: 'PLT',
    category: 'cbc',
    unit: '×10³/µL',
    refRange: { low: 150, high: 400, text: '150–400 ×10³/µL' },
    criticalText: '< 20 ×10³/µL은 출혈 위험 수치로 참고됨',
    highAssocKo: [
      '염증·철결핍·비장절제 후 관찰될 수 있음',
      '골수증식질환과 연관될 수 있음',
    ],
    lowAssocKo: [
      '패혈증·DIC에서 관찰될 수 있음',
      '간경변·면역혈소판감소증과 연관될 수 있음',
    ],
  },

  // ── Chemistry (생화학) ────────────────────────────────────────────────────
  {
    id: 'lab-glucose',
    nameKo: '공복 혈당',
    nameEn: 'Fasting Glucose',
    abbr: 'FBS',
    category: 'chemistry',
    unit: 'mg/dL',
    refRange: { low: 70, high: 100, text: '70–100 mg/dL (공복)' },
    criticalText: '< 50 또는 > 400 mg/dL은 위험 수치로 참고됨',
    highAssocKo: [
      '당뇨병·내당능장애에서 관찰될 수 있음',
      '스테로이드·스트레스 상태와 연관될 수 있음',
    ],
    lowAssocKo: [
      '인슐린 과다·기아 상태에서 관찰될 수 있음',
      '간부전·부신기능저하와 연관될 수 있음',
    ],
  },
  {
    id: 'lab-hba1c',
    nameKo: '당화혈색소',
    nameEn: 'Hemoglobin A1c',
    abbr: 'HbA1c',
    category: 'chemistry',
    unit: '%',
    refRange: { low: 4.0, high: 5.6, text: '4.0–5.6 % (정상)' },
    highAssocKo: [
      '5.7–6.4%는 당뇨 전단계 범위로 참고됨',
      '6.5% 이상은 당뇨 기준 범위로 참고됨',
    ],
    lowAssocKo: [
      '최근 출혈·용혈·수혈 후 위낮음으로 보일 수 있음',
    ],
    noteKo: '최근 2–3개월 평균 혈당을 반영함',
  },
  {
    id: 'lab-albumin',
    nameKo: '알부민',
    nameEn: 'Albumin',
    abbr: 'Alb',
    category: 'chemistry',
    unit: 'g/dL',
    refRange: { low: 3.5, high: 5.2, text: '3.5–5.2 g/dL' },
    highAssocKo: ['탈수 상태에서 상대적으로 높게 보일 수 있음'],
    lowAssocKo: [
      '간기능 저하·영양결핍에서 관찰될 수 있음',
      '신증후군·염증 상태와 연관될 수 있음',
    ],
  },

  // ── Electrolyte (전해질) ──────────────────────────────────────────────────
  {
    id: 'lab-na',
    nameKo: '나트륨',
    nameEn: 'Sodium',
    abbr: 'Na',
    category: 'electrolyte',
    unit: 'mmol/L',
    refRange: { low: 135, high: 145, text: '135–145 mmol/L' },
    criticalText: '< 120 또는 > 160 mmol/L은 위험 수치로 참고됨',
    highAssocKo: [
      '탈수·수분 섭취 부족에서 관찰될 수 있음',
      '요붕증과 연관될 수 있음',
    ],
    lowAssocKo: [
      'SIADH·심부전·간경변에서 관찰될 수 있음',
      '이뇨제 사용과 연관될 수 있음',
    ],
  },
  {
    id: 'lab-k',
    nameKo: '칼륨',
    nameEn: 'Potassium',
    abbr: 'K',
    category: 'electrolyte',
    unit: 'mmol/L',
    refRange: { low: 3.5, high: 5.1, text: '3.5–5.1 mmol/L' },
    criticalText: '< 2.5 또는 > 6.5 mmol/L은 부정맥 위험 수치로 참고됨',
    highAssocKo: [
      '신부전·대사성산증에서 관찰될 수 있음',
      '용혈 검체에서 위양성으로 보일 수 있음',
    ],
    lowAssocKo: [
      '구토·설사에서 관찰될 수 있음',
      '이뇨제·인슐린 사용과 연관될 수 있음',
    ],
  },
  {
    id: 'lab-ca',
    nameKo: '칼슘',
    nameEn: 'Calcium',
    abbr: 'Ca',
    category: 'electrolyte',
    unit: 'mg/dL',
    refRange: { low: 8.6, high: 10.2, text: '8.6–10.2 mg/dL' },
    highAssocKo: [
      '부갑상선기능항진·악성종양에서 관찰될 수 있음',
    ],
    lowAssocKo: [
      '신부전·비타민D 결핍에서 관찰될 수 있음',
      '저알부민혈증에서 보정 필요',
    ],
    noteKo: '알부민 1 g/dL 감소당 보정 칼슘 약 0.8 mg/dL 상향 참고',
  },

  // ── Liver (간기능) ────────────────────────────────────────────────────────
  {
    id: 'lab-ast',
    nameKo: 'AST',
    nameEn: 'Aspartate Aminotransferase',
    abbr: 'AST',
    category: 'liver',
    unit: 'U/L',
    refRange: { low: 0, high: 40, text: '0–40 U/L' },
    highAssocKo: [
      '간세포 손상·간염에서 관찰될 수 있음',
      '근육 손상·심근경색과도 연관될 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },
  {
    id: 'lab-alt',
    nameKo: 'ALT',
    nameEn: 'Alanine Aminotransferase',
    abbr: 'ALT',
    category: 'liver',
    unit: 'U/L',
    refRange: { low: 0, high: 41, text: '0–41 U/L' },
    highAssocKo: [
      '간세포 손상에 비교적 특이적으로 관찰될 수 있음',
      '지방간·약물성 간손상과 연관될 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },
  {
    id: 'lab-tbil',
    nameKo: '총 빌리루빈',
    nameEn: 'Total Bilirubin',
    abbr: 'T.bil',
    category: 'liver',
    unit: 'mg/dL',
    refRange: { low: 0.2, high: 1.2, text: '0.2–1.2 mg/dL' },
    highAssocKo: [
      '담도 폐쇄·간세포 손상에서 관찰될 수 있음',
      '용혈에서 간접빌리루빈 상승으로 보일 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },

  // ── Renal (신장) ──────────────────────────────────────────────────────────
  {
    id: 'lab-bun',
    nameKo: 'BUN',
    nameEn: 'Blood Urea Nitrogen',
    abbr: 'BUN',
    category: 'renal',
    unit: 'mg/dL',
    refRange: { low: 8, high: 20, text: '8–20 mg/dL' },
    highAssocKo: [
      '신기능 저하·탈수에서 관찰될 수 있음',
      '위장관 출혈·고단백 식이와 연관될 수 있음',
    ],
    lowAssocKo: ['간부전·영양결핍에서 보일 수 있음'],
  },
  {
    id: 'lab-cr',
    nameKo: '크레아티닌',
    nameEn: 'Creatinine',
    abbr: 'Cr',
    category: 'renal',
    unit: 'mg/dL',
    refRange: { low: 0.6, high: 1.3, text: '0.6–1.3 mg/dL' },
    highAssocKo: [
      '급성·만성 신기능 저하에서 관찰될 수 있음',
      '근육량 많을 때 상대적으로 높게 보일 수 있음',
    ],
    lowAssocKo: ['근육량 감소·악액질에서 보일 수 있음'],
  },
  {
    id: 'lab-egfr',
    nameKo: '사구체여과율',
    nameEn: 'Estimated GFR',
    abbr: 'eGFR',
    category: 'renal',
    unit: 'mL/min/1.73m²',
    refRange: { low: 90, high: null, text: '≥ 90 (정상) · < 60 지속 시 만성신질환 범위' },
    highAssocKo: ['일반적으로 높을수록 신기능 양호로 참고됨'],
    lowAssocKo: [
      '신기능 저하 단계 분류에 활용됨',
      '< 15는 말기신부전 범위로 참고됨',
    ],
  },

  // ── Cardiac (심장) ────────────────────────────────────────────────────────
  {
    id: 'lab-troponin',
    nameKo: '트로포닌 I',
    nameEn: 'Troponin I',
    abbr: 'TnI',
    category: 'cardiac',
    unit: 'ng/mL',
    refRange: { low: 0, high: 0.04, text: '< 0.04 ng/mL (검사실별 상이)' },
    highAssocKo: [
      '심근 손상·급성관동맥증후군에서 관찰될 수 있음',
      '심부전·신부전·패혈증에서도 상승할 수 있음',
    ],
    lowAssocKo: ['정상 범위'],
    noteKo: '검사실 cutoff·고감도 여부에 따라 기준 상이',
  },
  {
    id: 'lab-ckmb',
    nameKo: 'CK-MB',
    nameEn: 'Creatine Kinase-MB',
    abbr: 'CK-MB',
    category: 'cardiac',
    unit: 'ng/mL',
    refRange: { low: 0, high: 5.0, text: '0–5.0 ng/mL' },
    highAssocKo: [
      '심근 손상에서 관찰될 수 있음',
      '골격근 손상에서도 일부 상승할 수 있음',
    ],
    lowAssocKo: ['정상 범위'],
  },
  {
    id: 'lab-ntprobnp',
    nameKo: 'NT-proBNP',
    nameEn: 'NT-proBNP',
    abbr: 'NT-proBNP',
    category: 'cardiac',
    unit: 'pg/mL',
    refRange: { low: 0, high: 125, text: '< 125 pg/mL (연령별 상이)' },
    highAssocKo: [
      '심부전·심실 부하 상태에서 관찰될 수 있음',
      '신기능 저하·고령에서 상승할 수 있음',
    ],
    lowAssocKo: ['심부전 가능성 낮음 참고 지표'],
  },

  // ── Inflammation (염증) ───────────────────────────────────────────────────
  {
    id: 'lab-crp',
    nameKo: 'CRP',
    nameEn: 'C-Reactive Protein',
    abbr: 'CRP',
    category: 'inflammation',
    unit: 'mg/dL',
    refRange: { low: 0, high: 0.5, text: '< 0.5 mg/dL' },
    highAssocKo: [
      '세균 감염·염증·조직 손상에서 관찰될 수 있음',
      '수술 후·자가면역질환과 연관될 수 있음',
    ],
    lowAssocKo: ['염증 활성도 낮음 참고'],
  },
  {
    id: 'lab-esr',
    nameKo: '적혈구침강속도',
    nameEn: 'Erythrocyte Sedimentation Rate',
    abbr: 'ESR',
    category: 'inflammation',
    unit: 'mm/hr',
    refRange: { low: 0, high: 20, text: '남 0–15 · 여 0–20 mm/hr (연령 보정)' },
    highAssocKo: [
      '만성 염증·감염·자가면역질환에서 관찰될 수 있음',
      '빈혈·임신·고령에서도 상승할 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },
  {
    id: 'lab-pct',
    nameKo: '프로칼시토닌',
    nameEn: 'Procalcitonin',
    abbr: 'PCT',
    category: 'inflammation',
    unit: 'ng/mL',
    refRange: { low: 0, high: 0.5, text: '< 0.5 ng/mL' },
    highAssocKo: [
      '세균성 패혈증에서 비교적 특이적으로 관찰될 수 있음',
      '높을수록 전신 세균 감염 가능성 참고 지표',
    ],
    lowAssocKo: ['세균 감염 가능성 낮음 참고'],
  },

  // ── Endocrine (내분비) ────────────────────────────────────────────────────
  {
    id: 'lab-tsh',
    nameKo: '갑상선자극호르몬',
    nameEn: 'Thyroid-Stimulating Hormone',
    abbr: 'TSH',
    category: 'endocrine',
    unit: 'µIU/mL',
    refRange: { low: 0.4, high: 4.0, text: '0.4–4.0 µIU/mL' },
    highAssocKo: ['갑상선기능저하증에서 관찰될 수 있음'],
    lowAssocKo: ['갑상선기능항진증에서 관찰될 수 있음'],
    noteKo: 'Free T4와 함께 해석하는 것이 참고됨',
  },
  {
    id: 'lab-ft4',
    nameKo: '유리 T4',
    nameEn: 'Free T4',
    abbr: 'fT4',
    category: 'endocrine',
    unit: 'ng/dL',
    refRange: { low: 0.8, high: 1.8, text: '0.8–1.8 ng/dL' },
    highAssocKo: ['갑상선기능항진증에서 관찰될 수 있음'],
    lowAssocKo: ['갑상선기능저하증에서 관찰될 수 있음'],
  },
  {
    id: 'lab-cortisol',
    nameKo: '코르티솔',
    nameEn: 'Cortisol (AM)',
    abbr: 'Cortisol',
    category: 'endocrine',
    unit: 'µg/dL',
    refRange: { low: 6, high: 23, text: '오전 6–23 µg/dL' },
    highAssocKo: [
      '쿠싱증후군·스트레스 상태에서 관찰될 수 있음',
    ],
    lowAssocKo: [
      '부신기능저하에서 관찰될 수 있음',
    ],
    noteKo: '일중 변동이 크므로 채혈 시각 참고',
  },

  // ── Coagulation (응고) ────────────────────────────────────────────────────
  {
    id: 'lab-inr',
    nameKo: 'PT / INR',
    nameEn: 'Prothrombin Time / INR',
    abbr: 'INR',
    category: 'coagulation',
    unit: '',
    refRange: { low: 0.8, high: 1.2, text: 'INR 0.8–1.2 (비항응고 상태)' },
    criticalText: 'INR > 5는 출혈 위험 수치로 참고됨',
    highAssocKo: [
      '와파린 효과·간기능 저하에서 관찰될 수 있음',
      '비타민K 결핍·DIC와 연관될 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },
  {
    id: 'lab-aptt',
    nameKo: 'aPTT',
    nameEn: 'Activated Partial Thromboplastin Time',
    abbr: 'aPTT',
    category: 'coagulation',
    unit: 'sec',
    refRange: { low: 28, high: 40, text: '28–40 초 (검사실별 상이)' },
    highAssocKo: [
      '헤파린 효과·혈우병에서 관찰될 수 있음',
      '항인지질항체·DIC와 연관될 수 있음',
    ],
    lowAssocKo: ['임상적 의미 낮음'],
  },
  {
    id: 'lab-ddimer',
    nameKo: 'D-dimer',
    nameEn: 'D-dimer',
    abbr: 'D-dimer',
    category: 'coagulation',
    unit: 'µg/mL FEU',
    refRange: { low: 0, high: 0.5, text: '< 0.5 µg/mL FEU' },
    highAssocKo: [
      '혈전 형성·폐색전증·DVT에서 관찰될 수 있음',
      '수술 후·임신·고령에서도 상승할 수 있음',
    ],
    lowAssocKo: ['혈전 가능성 낮음 참고 지표(높은 음성예측도)'],
  },

  // ── Urine (소변) ──────────────────────────────────────────────────────────
  {
    id: 'lab-uprot',
    nameKo: '요단백',
    nameEn: 'Urine Protein',
    abbr: 'U-prot',
    category: 'urine',
    unit: '',
    refRange: { low: null, high: null, text: '음성 ~ 미량 (정상)' },
    highAssocKo: [
      '신사구체 질환·신증후군에서 관찰될 수 있음',
      '발열·운동 후 일시적으로 보일 수 있음',
    ],
    lowAssocKo: ['정상'],
  },
  {
    id: 'lab-uglu',
    nameKo: '요당',
    nameEn: 'Urine Glucose',
    abbr: 'U-glu',
    category: 'urine',
    unit: '',
    refRange: { low: null, high: null, text: '음성 (정상)' },
    highAssocKo: [
      '혈당이 신역치(약 180 mg/dL) 초과 시 관찰될 수 있음',
      '당뇨 조절 불량과 연관될 수 있음',
    ],
    lowAssocKo: ['정상'],
  },
  {
    id: 'lab-urbc',
    nameKo: '요잠혈 (적혈구)',
    nameEn: 'Urine RBC',
    abbr: 'U-RBC',
    category: 'urine',
    unit: '/HPF',
    refRange: { low: 0, high: 2, text: '0–2 /HPF' },
    highAssocKo: [
      '요로감염·결석·사구체질환에서 관찰될 수 있음',
      '월경 혼입으로 위양성 보일 수 있음',
    ],
    lowAssocKo: ['정상'],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function getLabsByCategory(category: LabCategory | 'all'): LabValue[] {
  if (category === 'all') return LAB_VALUES;
  return LAB_VALUES.filter((l) => l.category === category);
}

export function searchLabs(query: string): LabValue[] {
  const q = query.trim().toLowerCase();
  if (!q) return LAB_VALUES;
  return LAB_VALUES.filter((l) => {
    const haystack = [l.nameKo, l.nameEn, l.abbr].join(' ').toLowerCase();
    return haystack.includes(q);
  });
}
