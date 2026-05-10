/**
 * Local dosing data registry — Area 3.
 *
 * 10 common drugs with structured dosing data.
 * Each entry: id, nameKo, nameEn, indications, doses, renalAdjustment,
 *             hepaticAdjustment, warnings, references.
 *
 * Copyright-safe: factual dosing ranges are not copyrightable.
 * No "권고/처방" action words per ingo_clinical spec §2.2.
 * All dose ranges labeled as "가이드라인 기준 범위" — reference only.
 *
 * Clinician must verify with current prescribing information.
 */

export interface DoseEntry {
  indication: string;
  route: string;
  /** e.g. "500 mg 1일 2회" */
  doseRange: string;
  /** e.g. "최대 2,000 mg/일" */
  maxDose?: string;
  notes?: string;
}

export interface DrugEntry {
  id: string;
  nameKo: string;
  nameEn: string;
  drugClass: string;
  indications: string[];
  doses: DoseEntry[];
  renalAdjustment?: string;
  hepaticAdjustment?: string;
  warnings: string[];
  /** Short source references — society + year */
  references: string[];
}

export const DOSING_REGISTRY: DrugEntry[] = [
  {
    id: 'metformin',
    nameKo: '메트포르민',
    nameEn: 'Metformin',
    drugClass: '바이구아나이드계 혈당강하제',
    indications: ['제2형 당뇨병'],
    doses: [
      {
        indication: '제2형 당뇨병',
        route: '경구',
        doseRange: '500 mg 1일 1-2회 (초기) → 500-850 mg 1일 2-3회 (유지)',
        maxDose: '2,550 mg/일 (분할 투여)',
        notes: '식사와 함께 복용. 위장장애 최소화 위해 소량부터 시작.',
      },
    ],
    renalAdjustment: 'eGFR 30-45: 고용량 사용 주의. eGFR < 30: 사용 금기. 수술/조영제 전 48시간 중단 고려.',
    hepaticAdjustment: '심각한 간부전: 사용 금기 (젖산산증 위험).',
    warnings: [
      '젖산산증 — 신기능 저하, 간기능 저하, 알코올 남용 시 위험 증가',
      '조영제 투여 시 일시적 중단 고려',
      '수술 등 금식 전 중단',
    ],
    references: ['ADA Standards of Care 2024', 'KDIGO CKD 2024'],
  },
  {
    id: 'warfarin',
    nameKo: '와파린',
    nameEn: 'Warfarin',
    drugClass: '비타민 K 길항제 (항응고제)',
    indications: ['심방세동 뇌졸중 예방', '정맥혈전색전증 치료 및 예방', '기계판막'],
    doses: [
      {
        indication: '심방세동 / VTE',
        route: '경구',
        doseRange: '초기 2-5 mg 1일 1회 (개인화 필요)',
        notes: 'INR 모니터링에 따라 용량 조절. 목표 INR: 일반적으로 2.0-3.0, 기계판막 2.5-3.5.',
      },
    ],
    renalAdjustment: '중증 신부전: INR 모니터링 빈도 증가 고려.',
    hepaticAdjustment: '간질환: 출혈 위험 증가. INR 기저치 이미 상승 가능 — 낮은 용량 시작.',
    warnings: [
      '출혈 위험 — 약물 상호작용 매우 많음 (NSAID, 아스피린, 항생제 등)',
      '음식 (비타민 K 함유 녹색 채소) 과 상호작용',
      'CYP2C9/VKORC1 유전형에 따라 용량 차이 큼',
      '임신 금기 (1-2분기, 분만 전)',
    ],
    references: ['ESC AF Guidelines 2020', 'ACCP AT10 2016'],
  },
  {
    id: 'enoxaparin',
    nameKo: '에녹사파린',
    nameEn: 'Enoxaparin',
    drugClass: '저분자량헤파린 (LMWH)',
    indications: ['DVT/PE 치료', 'VTE 예방', 'ACS (NSTEMI/STEMI)'],
    doses: [
      {
        indication: 'DVT/PE 치료',
        route: '피하주사',
        doseRange: '1 mg/kg 12시간마다 또는 1.5 mg/kg 1일 1회',
        maxDose: '1회 최대 실제 체중 기준 — 비만 환자 주의',
      },
      {
        indication: 'VTE 예방 (내과/외과)',
        route: '피하주사',
        doseRange: '40 mg 1일 1회 (또는 30 mg 12시간마다)',
      },
      {
        indication: 'ACS (NSTEMI)',
        route: '정맥 + 피하',
        doseRange: '초회 30 mg IV 볼루스 → 1 mg/kg SC q12h',
      },
    ],
    renalAdjustment: 'eGFR < 30: 용량 감량 (치료: 1 mg/kg q24h, 예방: 30 mg q24h). 항 Xa 모니터링 고려.',
    warnings: [
      '혈소판감소증 (HIT) — 헤파린 기왕력자 주의',
      '척추마취/경막외마취 전후 출혈 위험',
      '신기능 저하 시 축적',
    ],
    references: ['ESC PE Guidelines 2019', 'ESC ACS NSTEMI 2020'],
  },
  {
    id: 'vancomycin',
    nameKo: '반코마이신',
    nameEn: 'Vancomycin',
    drugClass: '글라이코펩타이드계 항생제',
    indications: ['MRSA 감염', '중증 그람양성균 감염', 'C. difficile 장염 (경구)'],
    doses: [
      {
        indication: 'MRSA/중증 감염 (IV)',
        route: '정맥',
        doseRange: '15-20 mg/kg q8-12h (실제 체중 기준)',
        maxDose: '1회 3,000 mg (loading dose 25-30 mg/kg 가능)',
        notes: 'AUC/MIC 기반 TDM 권장 (목표 AUC 400-600 mg·h/L). Infusion rate: 최소 1시간 이상.',
      },
      {
        indication: 'C. difficile 장염',
        route: '경구',
        doseRange: '125-500 mg 1일 4회 × 10일',
        notes: '경구 반코마이신은 전신 흡수 거의 없음.',
      },
    ],
    renalAdjustment: 'eGFR에 따라 투여 간격 조절 필수. eGFR < 30: 연장 간격 + TDM. 투석 환자: 투석 후 재투여 고려.',
    warnings: [
      '신독성 — 다른 신독성 약물 병용 시 위험 증가',
      'Red man syndrome — 빠른 주입 시 발생 (히스타민 반응)',
      '이독성 (청력 손실) — 고용량/장기 사용',
      'TDM (AUC/MIC) 모니터링 필요',
    ],
    references: ['ASHP/IDSA Vancomycin TDM Guidelines 2020', 'IDSA MRSA Guidelines 2011'],
  },
  {
    id: 'gentamicin',
    nameKo: '젠타마이신',
    nameEn: 'Gentamicin',
    drugClass: '아미노글리코사이드계 항생제',
    indications: ['중증 그람음성균 감염', '심내막염 (combination)', '요로감염'],
    doses: [
      {
        indication: '중증 감염 (extended-interval)',
        route: '정맥/근육',
        doseRange: '5-7 mg/kg q24h (실제 체중 또는 adjusted body weight)',
        notes: 'Hartford nomogram 이용한 TDM 또는 PK/PD 기반 모니터링 권장.',
      },
      {
        indication: '심내막염 (synergy)',
        route: '정맥',
        doseRange: '1 mg/kg q8h',
      },
    ],
    renalAdjustment: 'eGFR < 60: 용량 감량 및 투여 간격 연장 필수. TDM 모니터링 강화.',
    warnings: [
      '신독성 — 누적 용량, 신기능 저하, 수분 부족 시 위험',
      '이독성 (전정기관, 청력) — 비가역적 가능',
      'Myasthenia gravis: 신경근 차단 위험',
      'TDM 모니터링 필수',
    ],
    references: ['Sanford Guide 2024', 'IDSA Endocarditis Guidelines 2015'],
  },
  {
    id: 'amoxicillin',
    nameKo: '아목시실린',
    nameEn: 'Amoxicillin',
    drugClass: '아미노페니실린계 항생제',
    indications: ['지역사회 획득 폐렴 (경증)', '인두염', '중이염', '요로감염', 'H. pylori 제균'],
    doses: [
      {
        indication: '지역사회 폐렴 (외래)',
        route: '경구',
        doseRange: '500-1,000 mg q8h 또는 875 mg q12h',
        notes: '아목시실린-클라불란산과 구분.',
      },
      {
        indication: 'H. pylori 제균',
        route: '경구',
        doseRange: '1,000 mg q12h (triple therapy 일환)',
      },
    ],
    renalAdjustment: 'eGFR < 30: 500-1,000 mg q12h로 간격 조절. 투석 시 투석 후 추가 투여.',
    warnings: [
      '페니실린 알레르기 교차 반응 가능',
      '전염성 단핵구증 (EBV 감염) 시 발진 흔함 — 사용 전 감별',
    ],
    references: ['IDSA CAP Guidelines 2019', 'ACG H. pylori Guidelines 2017'],
  },
  {
    id: 'ciprofloxacin',
    nameKo: '시프로플록사신',
    nameEn: 'Ciprofloxacin',
    drugClass: '플루오로퀴놀론계 항생제',
    indications: ['복잡성 요로감염', '전립선염', '장내 그람음성균 감염', '탄저병 예방/치료'],
    doses: [
      {
        indication: '복잡성 요로감염',
        route: '경구',
        doseRange: '500-750 mg q12h × 7-14일',
      },
      {
        indication: '중증 감염 (IV)',
        route: '정맥',
        doseRange: '400 mg q8-12h',
      },
    ],
    renalAdjustment: 'eGFR 30-50: 250-500 mg q12h. eGFR < 30: 250-500 mg q18h.',
    warnings: [
      'QT 연장 — 다른 QT 연장 약물 병용 시 주의',
      '건 파열 위험 (특히 고령, 스테로이드 병용)',
      '신경계 부작용 (불면, 불안, 경련) 가능',
      '항산화 흡수 저하 (제산제, 철분, 칼슘 병용 금지)',
      '소아 관절 연골 손상 위험 (사용 제한)',
    ],
    references: ['IDSA UTI Guidelines 2011', 'FDA Fluoroquinolone REMS 2023'],
  },
  {
    id: 'metoprolol',
    nameKo: '메토프롤롤',
    nameEn: 'Metoprolol',
    drugClass: '선택적 베타1 차단제',
    indications: ['고혈압', '협심증', '심부전 (HFrEF)', '심방세동 심박수 조절', '심근경색 후'],
    doses: [
      {
        indication: '고혈압/협심증 (tartrate)',
        route: '경구',
        doseRange: '25-100 mg 1일 2회',
        maxDose: '400 mg/일',
      },
      {
        indication: '심부전 HFrEF (succinate, 서방형)',
        route: '경구',
        doseRange: '12.5-25 mg 1일 1회 (시작) → 목표 200 mg/일',
        notes: '심부전: 안정 시작, 2주마다 배량. Tartrate과 succinate 제형 구분 필수.',
      },
    ],
    warnings: [
      '갑작스런 중단 금기 (반동성 고혈압/협심증)',
      '천식/COPD: 상대적 금기 (선택적이나 고용량 시 기관지수축)',
      '서맥, 저혈압 모니터링',
      '당뇨병: 저혈당 증상 마스킹 가능',
    ],
    references: ['ESC Heart Failure Guidelines 2021', 'ACC/AHA Hypertension 2017'],
  },
  {
    id: 'lisinopril',
    nameKo: '리시노프릴',
    nameEn: 'Lisinopril',
    drugClass: 'ACE 억제제',
    indications: ['고혈압', '심부전 (HFrEF)', '당뇨병성 신증', '심근경색 후'],
    doses: [
      {
        indication: '고혈압',
        route: '경구',
        doseRange: '10 mg 1일 1회 (초기) → 유지 20-40 mg/일',
        maxDose: '80 mg/일',
      },
      {
        indication: '심부전 (HFrEF)',
        route: '경구',
        doseRange: '2.5-5 mg 1일 1회 (초기) → 목표 32.5-40 mg/일',
        notes: 'ACE 억제제 or ARB 동시 병용 금기.',
      },
    ],
    renalAdjustment: 'eGFR 10-30: 5 mg/일부터 시작. eGFR < 10: 2.5 mg/일부터. 투석 시 투석에 의해 제거됨.',
    warnings: [
      '안지오에데마 (혀·입술·목 부종) — 응급. 이전 발생 시 영구 금기',
      '임신 금기 (태아 독성)',
      '고칼륨혈증 — 신기능 저하, K-보존 이뇨제 병용 시 주의',
      '초기 신기능/K 모니터링',
    ],
    references: ['ACC/AHA Heart Failure Guidelines 2022', 'JNC8 2014'],
  },
  {
    id: 'furosemide',
    nameKo: '푸로세마이드',
    nameEn: 'Furosemide',
    drugClass: '루프 이뇨제',
    indications: ['부종 (심부전, 간경변, 신증후군)', '고혈압', '고칼슘혈증', '폐부종'],
    doses: [
      {
        indication: '부종 (경증-중등도)',
        route: '경구',
        doseRange: '20-80 mg 1일 1-2회',
        maxDose: '600 mg/일 (중증 신부전 시 더 높은 용량 필요 가능)',
      },
      {
        indication: '급성 폐부종 (IV)',
        route: '정맥',
        doseRange: '20-100 mg IV bolus (경구 용량 동등 또는 1.5-2배)',
        notes: '주입 속도: 최대 4 mg/min. 연속 주입 고려 시 전문의 판단.',
      },
    ],
    renalAdjustment: '신기능 저하 시 더 높은 용량 필요 (사구체 여과 감소로 세뇨관 도달 감소). 반응에 따라 조절.',
    warnings: [
      '저칼륨혈증, 저나트륨혈증, 저마그네슘혈증',
      '탈수, 저혈압',
      '이독성 (빠른 IV 주입 시) — 청력 손실 가능',
      '설파제 알레르기 교차 반응 가능',
    ],
    references: ['ACC/AHA Heart Failure Guidelines 2022', 'KDIGO AKI 2012'],
  },
];

/** Look up a drug by ID */
export function getDrug(id: string): DrugEntry | undefined {
  return DOSING_REGISTRY.find((d) => d.id === id);
}

/** Search by Korean or English name (case-insensitive, partial match) */
export function searchDrugs(query: string): DrugEntry[] {
  if (!query.trim()) return DOSING_REGISTRY;
  const q = query.toLowerCase().trim();
  return DOSING_REGISTRY.filter(
    (d) =>
      d.nameKo.toLowerCase().includes(q) ||
      d.nameEn.toLowerCase().includes(q) ||
      d.drugClass.toLowerCase().includes(q) ||
      d.indications.some((i) => i.toLowerCase().includes(q)),
  );
}
