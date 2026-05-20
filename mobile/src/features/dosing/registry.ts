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
  /**
   * R196 Fix 3 — explicit unit label displayed alongside doseRange.
   * e.g. 'g', 'mg', 'mEq/L', 'IU'.  Rendered as a suffix tag in DosePanel.
   */
  units?: string;
  /**
   * R196 Fix 3 — monitoring requirement flag.
   * When true, DosePanel shows a "모니터링 필요" badge (i18n: dose.units.monitoring).
   */
  requiresMonitoring?: boolean;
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

  // ---------------------------------------------------------------------------
  // Round 195 Phase C — 소아 (β5), 산부인과 (β6), 감염 매트릭스 (β8)
  // ---------------------------------------------------------------------------

  // --- 소아 추가 (β5) ---
  {
    id: 'amoxicillin_clavulanate_peds',
    nameKo: '아목시실린/클라불란산 (소아)',
    nameEn: 'Amoxicillin-Clavulanate (Pediatric)',
    drugClass: '페니실린계 + β-락타마아제 억제제',
    indications: ['급성 중이염', '부비동염', '지역사회 획득 폐렴 (소아)', '피부연조직 감염'],
    doses: [
      {
        indication: '경증-중등도 감염',
        route: '경구',
        doseRange: '25-45 mg/kg/일 (아목시실린 성분 기준) 분할 2-3회',
        maxDose: '1,500 mg/일 (아목시실린 성분 참고)',
        notes: '14:1 제형(고용량) vs 4:1 제형 구분 참고.',
      },
      {
        indication: '중증 감염',
        route: '경구',
        doseRange: '45-90 mg/kg/일 분할 2-3회',
        maxDose: '3,000 mg/일 (아목시실린 성분 참고)',
      },
    ],
    renalAdjustment: 'eGFR < 30: 간격 연장 (q12h → q24h) 참고.',
    warnings: [
      '페니실린 알레르기 교차 반응 가능',
      '아목시실린 성분 기준으로 용량 계산 — 클라불란산 비율 별도 확인 참고',
    ],
    references: ['AAP AOM Guidelines 2024', 'KPEDS 항생제 가이드라인 2024'],
  },
  {
    id: 'azithromycin_peds',
    nameKo: '아지트로마이신 (소아)',
    nameEn: 'Azithromycin (Pediatric)',
    drugClass: '마크로라이드계 항생제',
    indications: ['지역사회 획득 폐렴 (소아)', '세균성 인두염 (페니실린 알레르기)', '중이염'],
    doses: [
      {
        indication: '폐렴 (5일 코스)',
        route: '경구',
        doseRange: '10 mg/kg 1일차 (최대 500 mg) → 5 mg/kg 2-5일차 (최대 250 mg)',
        notes: '비정형균 (Mycoplasma, Chlamydia) 포함 참고.',
      },
      {
        indication: '인두염 (5일 코스)',
        route: '경구',
        doseRange: '12 mg/kg/일 × 5일 (최대 500 mg/일)',
      },
    ],
    warnings: [
      'QT 연장 주의 — QT 연장 약물 병용 시',
      '간독성 드물게 보고',
      '마크로라이드 내성 증가 추세 — 내성 확인 참고',
    ],
    references: ['IDSA CAP Guidelines 2019', 'KPEDS 항생제 가이드라인 2024'],
  },
  {
    id: 'ceftriaxone_peds',
    nameKo: '세프트리악손 (소아)',
    nameEn: 'Ceftriaxone (Pediatric)',
    drugClass: '3세대 세팔로스포린',
    indications: ['중증 지역사회 획득 폐렴', '세균성 수막염', '패혈증', '중이염 (1회 요법)'],
    doses: [
      {
        indication: '폐렴 / 패혈증',
        route: '정맥/근육',
        doseRange: '50-75 mg/kg q24h',
        maxDose: '2,000 mg/일',
      },
      {
        indication: '세균성 수막염',
        route: '정맥',
        doseRange: '100 mg/kg/일 분할 q12h',
        maxDose: '4,000 mg/일',
        notes: 'Dexamethasone 병용 여부 별도 판단 참고.',
      },
      {
        indication: '중이염 (1회 요법)',
        route: '근육',
        doseRange: '50 mg/kg 단회',
        maxDose: '1,000 mg',
      },
    ],
    renalAdjustment: '신기능 저하 시 일반적 감량 불필요 (담즙 배설 우세). 중증 신부전 시 모니터링 참고.',
    warnings: [
      '칼슘 함유 수액과 혼합 금기 (신생아 기간 IV 투여 시 침전 위험)',
      '담즙 슬러지 — 장기 사용 시',
    ],
    references: ['KPEDS 소아 항생제 가이드라인 2024', 'IDSA 2023'],
  },
  {
    id: 'ondansetron_peds',
    nameKo: '온단세트론 (소아)',
    nameEn: 'Ondansetron (Pediatric)',
    drugClass: '5-HT3 수용체 길항제 (구토 억제)',
    indications: ['급성 위장염 구토', '항암제 유발 구역/구토', '수술 후 구역/구토'],
    doses: [
      {
        indication: '급성 위장염 (경구)',
        route: '경구',
        doseRange: '체중 8-15 kg: 2 mg · 15-30 kg: 4 mg · >30 kg: 8 mg (각 1회)',
        notes: '반복 시 8h 간격 참고. 탈수 경구 수액 병행 참고.',
      },
      {
        indication: '항암제 유발 구역/구토',
        route: '정맥',
        doseRange: '0.15 mg/kg q4h × 3회 (항암 전, 4h 후, 8h 후)',
        maxDose: '8 mg/회',
      },
    ],
    warnings: [
      'QT 연장 — 선천성 QT 연장 증후군, 저칼륨혈증 환자 주의',
      '세로토닌 증후군 — 세로토닌 작용 약물 병용 시 드물게',
    ],
    references: ['AAP Acute Gastroenteritis Guidelines 2023', 'KPEDS 2024'],
  },
  {
    id: 'dexamethasone_peds',
    nameKo: '덱사메타손 (소아)',
    nameEn: 'Dexamethasone (Pediatric)',
    drugClass: '코르티코스테로이드',
    indications: ['세균성 수막염', '크루프 (의사후두염)', '천식 급성 악화', '뇌부종'],
    doses: [
      {
        indication: '세균성 수막염',
        route: '정맥',
        doseRange: '0.15 mg/kg q6h × 4일',
        maxDose: '10 mg/회',
        notes: '항생제 투여 10-20분 전 또는 동시 투여 참고.',
      },
      {
        indication: '크루프 (중등도-중증)',
        route: '경구/IM',
        doseRange: '0.6 mg/kg 단회',
        maxDose: '16 mg',
      },
      {
        indication: '천식 급성 악화',
        route: '경구',
        doseRange: '1-2 mg/kg/일 × 3-5일',
        maxDose: '40 mg/일',
      },
    ],
    warnings: [
      '면역 억제 — 감염 악화 위험',
      '혈당 상승',
      '장기 사용 시 성장 억제 (소아 주의)',
    ],
    references: ['KPEDS 소아 응급 가이드라인 2024', 'IDSA Bacterial Meningitis 2023'],
  },
  {
    id: 'methylprednisolone_peds',
    nameKo: '메틸프레드니솔론 (소아)',
    nameEn: 'Methylprednisolone (Pediatric)',
    drugClass: '전신 코르티코스테로이드',
    indications: ['천식 중증 악화', '알레르기 반응', '류마티스 질환 (소아)', '척수 손상'],
    doses: [
      {
        indication: '천식 중증 악화 (IV)',
        route: '정맥',
        doseRange: '1-2 mg/kg q6h (초기 처치)',
        maxDose: '125 mg/회',
      },
      {
        indication: '아나필락시스 (IV)',
        route: '정맥',
        doseRange: '1-2 mg/kg 단회',
        maxDose: '125 mg',
      },
    ],
    warnings: [
      '혈당 급격 상승 (IV 투여 시)',
      '전해질 불균형',
      '급성 스테로이드 근병증 — 고용량 장기 사용',
    ],
    references: ['KPEDS 소아 알레르기 가이드라인 2024', 'NIH Asthma Guidelines 2020'],
  },
  {
    id: 'fluticasone_peds',
    nameKo: '플루티카손 흡입 (소아)',
    nameEn: 'Fluticasone Inhaled (Pediatric)',
    drugClass: '흡입 코르티코스테로이드 (ICS)',
    indications: ['소아 지속성 천식 (유지)', '알레르기 비염'],
    doses: [
      {
        indication: '경증 지속성 천식 (MDI)',
        route: '흡입',
        doseRange: '88-176 mcg/일 (2회 분할)',
        notes: '나이·중증도에 따라 용량 범위 상이. 스페이서 사용 필수 참고.',
      },
      {
        indication: '중등도-중증 지속성 천식',
        route: '흡입',
        doseRange: '176-440 mcg/일 (2회 분할)',
        maxDose: '440 mcg/일 (소아 참고)',
      },
    ],
    warnings: [
      '구인두 칸디다증 — 흡입 후 양치 참고',
      '성장 속도 경미 감소 (고용량 장기 사용) — 모니터링 참고',
      '부신 억제 — 고용량 장기 사용',
    ],
    references: ['GINA Guidelines 2024', 'KPEDS 소아 천식 가이드라인 2024'],
  },
  {
    id: 'levothyroxine_peds',
    nameKo: '레보티록신 (소아)',
    nameEn: 'Levothyroxine (Pediatric)',
    drugClass: '갑상선 호르몬제',
    indications: ['소아 갑상선 기능 저하증', '선천성 갑상선 기능 저하증'],
    doses: [
      {
        indication: '선천성 갑상선 기능 저하증 (신생아)',
        route: '경구',
        doseRange: '10-15 μg/kg/일 (초기 치료)',
        notes: 'TSH 목표 0.5-2.0 mIU/L (치료 초기 1-2년). 조기 시작 참고.',
      },
      {
        indication: '소아 갑상선 기능 저하증 (나이별)',
        route: '경구',
        doseRange: '1-12개월: 5-6 μg/kg/일 · 1-5세: 4-5 μg/kg/일 · 6-12세: 3-4 μg/kg/일',
      },
    ],
    warnings: [
      '용량 과다 시 심계항진·성장 가속·행동 변화',
      '철분·칼슘 제제와 동시 복용 흡수 저해 — 최소 4h 간격 참고',
    ],
    references: ['대한갑상선학회 소아 갑상선 가이드라인 2024', 'AAP Congenital Hypothyroidism 2006'],
  },
  {
    id: 'montelukast_peds',
    nameKo: '몬테루카스트 (소아)',
    nameEn: 'Montelukast (Pediatric)',
    drugClass: '루코트리엔 수용체 길항제',
    indications: ['소아 천식 (유지)', '알레르기 비염 (소아)', '운동 유발 기관지 수축'],
    doses: [
      {
        indication: '천식/알레르기 비염',
        route: '경구',
        doseRange: '6-23개월: 4 mg/일 (과립) · 2-5세: 4 mg/일 · 6-14세: 5 mg/일',
        notes: '취침 전 복용 참고. ICS 보조제로 사용 참고.',
      },
    ],
    warnings: [
      'FDA 블랙박스 경고: 신경정신계 부작용 (악몽·자살 사고·행동 변화) — 모니터링 참고',
    ],
    references: ['FDA Montelukast Boxed Warning 2020', 'GINA Guidelines 2024'],
  },
  {
    id: 'salbutamol_peds',
    nameKo: '살부타몰 (소아 급성 천식)',
    nameEn: 'Salbutamol (Pediatric Acute Asthma)',
    drugClass: '단기 β2 작용제 (SABA)',
    indications: ['소아 급성 천식 발작', '기관지 수축'],
    doses: [
      {
        indication: '급성 발작 (MDI + 스페이서)',
        route: '흡입',
        doseRange: '<20 kg: 200-400 mcg q20min × 3회',
        maxDose: '600-800 mcg/1시간 참고',
      },
      {
        indication: '중증 발작 (네뷸라이저)',
        route: '흡입',
        doseRange: '2.5-5 mg q20-30min (<20 kg: 2.5 mg · ≥20 kg: 5 mg)',
      },
    ],
    warnings: [
      '빈맥·저칼륨혈증 (고용량/반복 사용)',
      '스페이서 사용 효율 향상 참고',
    ],
    references: ['GINA Pediatric Asthma Guidelines 2024', 'KPEDS 소아 천식 가이드라인 2024'],
  },
  {
    id: 'ranitidine_alt_ppi_peds',
    nameKo: 'PPI (소아 GERD)',
    nameEn: 'Proton Pump Inhibitor (Pediatric GERD)',
    drugClass: '양성자 펌프 억제제 (PPI)',
    indications: ['소아 위식도역류질환 (GERD)', '소화성 궤양', 'H. pylori 제균 (소아)'],
    doses: [
      {
        indication: 'GERD (오메프라졸 기준)',
        route: '경구',
        doseRange: '<20 kg: 10 mg/일 · ≥20 kg: 20 mg/일',
        notes: '식전 30분 복용. 1 mg/kg/일 참고.',
      },
    ],
    warnings: [
      '장기 사용 시 마그네슘·칼슘 흡수 저해',
      'C. difficile 감염 위험 경미 증가',
    ],
    references: ['NASPGHAN GERD Guidelines 2022', 'KPEDS 2024'],
  },

  // --- 산부인과 추가 (β6) ---
  {
    id: 'methyldopa_ob',
    nameKo: '메틸도파 (임신 고혈압)',
    nameEn: 'Methyldopa (Obstetric Hypertension)',
    drugClass: '중추성 α2 작용제',
    indications: ['임신 중 만성 고혈압', '전자간증 혈압 조절'],
    doses: [
      {
        indication: '임신 중 만성 고혈압',
        route: '경구',
        doseRange: '250 mg BID-TID (시작) → 250-500 mg TID-QID (유지)',
        maxDose: '3,000 mg/일',
        notes: '1차 선택 약물. 태반 통과 — 장기 안전성 데이터 많음 참고.',
      },
    ],
    hepaticAdjustment: '심한 간기능 저하: 사용 주의 참고.',
    warnings: [
      '기립성 저혈압',
      '졸음·피로 (투여 초기)',
      '용혈성 빈혈 (드물게, 장기 사용 시)',
    ],
    references: ['ACOG Practice Bulletin 203 2020', '대한산부인과학회 임신 고혈압 지침 2024'],
  },
  {
    id: 'labetalol_ob',
    nameKo: '라베탈롤 (임신 급성 중증 고혈압)',
    nameEn: 'Labetalol IV (Acute Severe HTN in Pregnancy)',
    drugClass: 'α/β 차단제',
    indications: ['임신 중 급성 중증 고혈압 (SBP ≥160 or DBP ≥110)', '전자간증·자간증'],
    doses: [
      {
        indication: '급성 중증 고혈압 (IV)',
        route: '정맥',
        doseRange: '20 mg → 40 mg (10분 후) → 80 mg (10분 후) IV',
        maxDose: '300 mg 누적 참고',
        notes: '목표 SBP 140-159 / DBP 90-109 mmHg 범위 참고.',
      },
    ],
    warnings: [
      '천식 환자 사용 주의 (β차단 효과)',
      '신생아 서맥·저혈당 — 분만 전 사용 시 모니터링 참고',
    ],
    references: ['ACOG Committee Opinion 767 2022', 'SMFM Consult Series 38 2022'],
  },
  {
    id: 'nifedipine_ob',
    nameKo: '니페디핀 (임신 고혈압/조기진통)',
    nameEn: 'Nifedipine (Obstetric)',
    drugClass: '칼슘채널차단제 (DHP)',
    indications: ['임신 중 급성 중증 고혈압', '조기진통 억제'],
    doses: [
      {
        indication: '급성 중증 고혈압 (즉시방출)',
        route: '경구',
        doseRange: '10-20 mg q20-30min × 3회 참고',
        notes: '혀 밑 투여 금지 (급격한 혈압 강하 위험) — 반드시 경구 삼킴 참고.',
      },
      {
        indication: '조기진통 억제',
        route: '경구',
        doseRange: 'loading 30 mg PO → 10-20 mg q4-6h 유지',
      },
      {
        indication: '만성 고혈압 (서방형)',
        route: '경구',
        doseRange: '30-60 mg/일',
      },
    ],
    warnings: [
      '황산마그네슘 병용 시 저혈압 및 신경근 차단 가능',
      '혈압 급격 강하 주의 (즉시방출형)',
    ],
    references: ['ACOG Committee Opinion 767 2022', 'Cochrane Tocolytics Review 2023'],
  },
  {
    id: 'magnesium_sulfate_ob',
    nameKo: '황산마그네슘 (전자간증/자간증)',
    nameEn: 'Magnesium Sulfate (Pre-eclampsia / Eclampsia)',
    drugClass: 'MgSO4 — 자간 예방 + 태아 신경 보호',
    indications: ['전자간증 자간 예방', '자간증 경련 조절', '태아 신경 보호 (<32주)', '조기진통 억제 (단기)'],
    doses: [
      {
        indication: '자간 예방/치료 (IV)',
        route: '정맥',
        doseRange: '부하 4-6 g IV × 15-20분 → 유지 1-2 g/h 지속 주입',
        units: 'g',
        requiresMonitoring: true,
        notes: '참고 용량 범위 — 심건반사·호흡수·소변량 모니터링 필수. 길항제 칼슘 gluconate 1 g IV 비치 참고.',
      },
      {
        indication: '태아 신경 보호 (<32주)',
        route: '정맥',
        doseRange: '부하 4 g IV × 20-30분 → 유지 1 g/h × 12h 참고',
        units: 'g',
        requiresMonitoring: true,
        notes: '참고 용량 범위 — 신기능 저하 시 축적 위험, 소변량 모니터링 참고.',
      },
    ],
    warnings: [
      '독성 징후: 심건반사 소실 (혈중 7-10 mEq/L) → 호흡 억제 (>10 mEq/L) 참고 — 용량 단위 g/h',
      '신기능 저하 시 축적 위험 — 소변량 25 mL/h 이상 유지 확인 참고',
    ],
    references: ['ACOG Practice Bulletin 222 2021', 'Magpie Trial Collaborative 2002'],
  },
  {
    id: 'oxytocin_ob',
    nameKo: '옥시토신',
    nameEn: 'Oxytocin',
    drugClass: '자궁 수축제',
    indications: ['분만 유도/촉진', '산후 출혈 예방·치료'],
    doses: [
      {
        indication: '분만 유도/촉진',
        route: '정맥',
        doseRange: '0.5-2 mU/min (시작) → 1-2 mU/min씩 증량 (30-60분마다)',
        maxDose: '20-40 mU/min 이하 참고',
        notes: '전자 태아 모니터링 하 투여 참고.',
      },
      {
        indication: '산후 출혈 예방',
        route: '정맥/근육',
        doseRange: '10-20 IU IV (서서히) 또는 10 IU IM',
        notes: '태반 만출 후 즉시 투여 참고.',
      },
    ],
    warnings: [
      '과자극 (Tachysystole) — 태아 심박수 이상 시 주입 중단 참고',
      '저나트륨혈증 — 다량 수액 병용 시',
    ],
    references: ['ACOG Practice Bulletin 107 2009 (reaffirmed 2022)', '대한산부인과학회 분만 지침 2024'],
  },
  {
    id: 'heparin_lmwh_ob',
    nameKo: '헤파린/LMWH (임신 중 항응고)',
    nameEn: 'Heparin / LMWH (Obstetric Anticoagulation)',
    drugClass: '항응고제 (임신 안전)',
    indications: ['임신 중 VTE 치료', 'VTE 예방 (고위험)', '인공판막 항응고', 'APS (항인지질항체증후군)'],
    doses: [
      {
        indication: 'VTE 치료 (에녹사파린)',
        route: '피하주사',
        doseRange: '1 mg/kg q12h (실제 체중 기준)',
        notes: '임신 중 용량 증가 필요 가능 — 항 Xa 모니터링 참고 (목표 0.6-1.0 IU/mL).',
      },
      {
        indication: 'VTE 예방',
        route: '피하주사',
        doseRange: '40 mg q24h (에녹사파린) 또는 체중 기반 조정',
      },
    ],
    warnings: [
      '와파린 — 임신 1기·분만 전 태아 독성으로 사용 금기',
      'LMWH는 태반 통과 없음 — 임신 중 선호 참고',
      '경막외마취 전 중단 시점 — 마취과 협의 참고',
    ],
    references: ['ACOG Practice Bulletin 197 2018', 'ASH VTE Guidelines 2021'],
  },
  {
    id: 'folic_acid_ob',
    nameKo: '엽산 (임신 전·중)',
    nameEn: 'Folic Acid (Periconceptional)',
    drugClass: '비타민 B9',
    indications: ['신경관 결손 예방', '임신 중 엽산 보충'],
    doses: [
      {
        indication: '일반 임신 예방',
        route: '경구',
        doseRange: '0.4-0.8 mg/일 (임신 전 최소 1개월 ~ 임신 12주)',
      },
      {
        indication: '고위험 (이전 신경관 결손 분만)',
        route: '경구',
        doseRange: '4 mg/일 (임신 전 최소 1개월 ~ 12주)',
      },
    ],
    warnings: [
      '비타민 B12 결핍 가리기 가능 — 대용량 복용 시',
    ],
    references: ['ACOG Committee Opinion 804 2020', '대한산부인과학회 산전 진찰 지침 2024'],
  },
  {
    id: 'iron_supplement_ob',
    nameKo: '철분제 (임신 중)',
    nameEn: 'Iron Supplementation (Pregnancy)',
    drugClass: '철분제 (oral)',
    indications: ['임신 중 철결핍성 빈혈', '임신 중 철분 보충'],
    doses: [
      {
        indication: '예방적 보충',
        route: '경구',
        doseRange: '27-30 mg/일 (원소 철 기준)',
        notes: '공복 복용 시 흡수 우수. 오렌지주스 병용 참고.',
      },
      {
        indication: '철결핍성 빈혈 치료',
        route: '경구',
        doseRange: '120-200 mg/일 (원소 철 기준) 분할 복용',
        notes: 'ferrous sulfate 325 mg = 원소 철 65 mg 참고.',
      },
    ],
    warnings: [
      '변비·오심·위장 장애 흔함',
      '제산제·칼슘제·차/커피와 동시 복용 흡수 저해',
    ],
    references: ['WHO Iron Supplementation in Pregnancy 2020', '대한산부인과학회 2024'],
  },
  {
    id: 'betamethasone_ob',
    nameKo: '베타메타손 (태아 폐성숙)',
    nameEn: 'Betamethasone (Antenatal Corticosteroid)',
    drugClass: '장기작용 코르티코스테로이드',
    indications: ['태아 폐성숙 (24-34주 조기분만 위험)', '신생아 호흡곤란증후군 예방'],
    doses: [
      {
        indication: '태아 폐성숙',
        route: '근육',
        doseRange: '12 mg IM × 2회 (24h 간격)',
        notes: '분만 예상 1주 이내 투여 시 효과 최대. 34주 미만 권장.',
      },
    ],
    warnings: [
      '산모 혈당 상승 — 임신성 당뇨 환자 주의',
      '반복 코스 — 태아 성장·신경 발달에 영향 가능 (단일 코스 선호) 참고',
    ],
    references: ['ACOG Practice Bulletin 171 2020', 'Crowley P. Cochrane 2006'],
  },

  // --- 감염 매트릭스 추가 (β8) ---
  {
    id: 'aztreonam',
    nameKo: '아즈트레오남',
    nameEn: 'Aztreonam',
    drugClass: '모노박탐계 항생제',
    indications: ['중증 그람음성균 감염 (페니실린 알레르기 대안)', '녹농균 감염'],
    doses: [
      {
        indication: '중증 감염',
        route: '정맥',
        doseRange: '1-2 g q8h',
        notes: '그람음성균 단독 (그람양성·혐기성 무효). 페니실린 알레르기 대안.',
      },
      {
        indication: '중등도 감염 (UTI 등)',
        route: '정맥/근육',
        doseRange: '1 g q8-12h',
      },
    ],
    renalAdjustment: 'eGFR 10-30: 50% 감량 또는 간격 연장 참고. eGFR < 10: 부하 500mg → 25% 유지.',
    warnings: [
      '그람양성균·혐기성균 무효 — 추가 항생제 병용 고려 참고',
      '페니실린 교차 알레르기 매우 드물게 보고',
    ],
    references: ['KAID 2024', 'Sanford Guide 2024'],
  },
  {
    id: 'meropenem',
    nameKo: '메로페넴',
    nameEn: 'Meropenem',
    drugClass: '카르바페넴계 항생제',
    indications: ['중증 그람음성 감염', 'ESBL 생성균 감염', '발열성 호중구감소증', '세균성 수막염'],
    doses: [
      {
        indication: '중등도-중증 감염',
        route: '정맥',
        doseRange: '500 mg-1 g q8h',
      },
      {
        indication: '중증 감염/뇌막염',
        route: '정맥',
        doseRange: '2 g q8h (연장 주입 3h 고려)',
        notes: 'AUC 최적화 위해 연장 주입 참고.',
      },
    ],
    renalAdjustment: 'eGFR 26-50: q12h 참고. eGFR 10-25: 50% 감량 q12h. eGFR < 10: 50% 감량 q24h.',
    warnings: [
      'CRE (카르바페넴 내성 장내세균) 증가 추세 — 내성 감시 참고',
      '경련 역치 저하 (imipenem보다 낮음)',
    ],
    references: ['KAID 2024', 'IDSA HAP/VAP Guidelines 2023'],
  },
  {
    id: 'ertapenem',
    nameKo: '에르타페넴',
    nameEn: 'Ertapenem',
    drugClass: '카르바페넴계 항생제 (장기작용)',
    indications: ['복잡성 복강 내 감염', '복잡성 요로감염', 'ESBL 생성균 감염', '지역사회 획득 폐렴 (중등도-중증)'],
    doses: [
      {
        indication: '복잡성 감염',
        route: '정맥/근육',
        doseRange: '1 g q24h',
        notes: 'P.aeruginosa·Acinetobacter 무효 — 병원 획득 감염에는 사용 주의.',
      },
    ],
    renalAdjustment: 'eGFR < 30: 500 mg q24h 참고.',
    warnings: [
      'Pseudomonas·Acinetobacter 활성 없음',
      'P.aeruginosa 위험 병원 획득 감염에 단독 사용 부적합',
    ],
    references: ['KAID 2024', 'Sanford Guide 2024'],
  },
  {
    id: 'ceftazidime',
    nameKo: '세프타지딤',
    nameEn: 'Ceftazidime',
    drugClass: '3세대 세팔로스포린 (항녹농균)',
    indications: ['P.aeruginosa 감염', '발열성 호중구감소증', '중증 요로감염', '뇌막염 (그람음성)'],
    doses: [
      {
        indication: '중등도-중증 감염',
        route: '정맥',
        doseRange: '1-2 g q8h',
      },
      {
        indication: '뇌막염',
        route: '정맥',
        doseRange: '2 g q8h',
      },
    ],
    renalAdjustment: 'eGFR 31-50: 1 g q12h. eGFR 16-30: 1 g q24h. eGFR < 16: 500 mg q24-48h.',
    warnings: [
      '그람양성 활성 약함 — 병용 필요 여부 판단 참고',
      '혐기성균 무효',
      'ESBL 생성 장내세균 무효',
    ],
    references: ['KAID 2024', 'Sanford Guide 2024'],
  },
  {
    id: 'piperacillin_tazobactam',
    nameKo: '피페라실린-타조박탐',
    nameEn: 'Piperacillin-Tazobactam',
    drugClass: '광범위 β-락탐/β-락타마아제 억제제',
    indications: ['병원 획득 폐렴', '복잡성 복강 내 감염', '중증 요로감염', '발열성 호중구감소증', 'P.aeruginosa 포함 그람음성 감염'],
    doses: [
      {
        indication: '중등도 감염',
        route: '정맥',
        doseRange: '3.375 g q6h IV',
      },
      {
        indication: '중증 감염 / HAP / VAP',
        route: '정맥',
        doseRange: '4.5 g q6h IV (연장 주입 4h 고려)',
        notes: 'P.aeruginosa 고위험 시 연장 주입 참고.',
      },
    ],
    renalAdjustment: 'eGFR 20-40: 2.25 g q8h. eGFR < 20: 2.25 g q12h. CRRT: 2.25-3.375 g q8h.',
    warnings: [
      'Vancomycin 병용 시 AKI 위험 증가 연구 결과 참고 (MERINO trial)',
      '저칼륨혈증·저나트륨혈증 (나트륨 함량 높음)',
    ],
    references: ['KAID 2024', 'IDSA HAP/VAP 2023', 'MERINO Trial 2018'],
  },

  // ---------------------------------------------------------------------------
  // Round 196 Phase E — NICU v2 drug registry (10 entries)
  // ---------------------------------------------------------------------------

  {
    id: 'gentamicin_nicu',
    nameKo: '젠타마이신 (NICU·PMA 계층화)',
    nameEn: 'Gentamicin (NICU PMA-stratified)',
    drugClass: '아미노글리코사이드계 (NICU)',
    indications: ['신생아 패혈증 경험적', 'GBS 감염 (synergy)', '그람음성 요로감염 (신생아)'],
    doses: [
      { indication: 'PMA <28주', route: 'IV', doseRange: '4-5 mg/kg q36-48h', requiresMonitoring: true, notes: 'TDM trough <1 mcg/mL 참고' },
      { indication: 'PMA 28-34주', route: 'IV', doseRange: '4-5 mg/kg q36h', requiresMonitoring: true, notes: 'TDM 참고' },
      { indication: 'PMA 35-37주', route: 'IV', doseRange: '4 mg/kg q24h', requiresMonitoring: true, notes: 'TDM 참고' },
      { indication: 'PMA >=38주', route: 'IV', doseRange: '4 mg/kg q24h', requiresMonitoring: true, notes: 'TDM 참고' },
    ],
    warnings: [
      '신독성·이독성 — TDM 필수 (trough <1, peak 5-10 mcg/mL 참고)',
      'GA 낮을수록 반감기 연장 — 간격 연장 필수',
    ],
    references: ['Young TE et al. Neofax 2024.', '대한신생아학회 진료지침 2023.'],
  },
  {
    id: 'ampicillin_nicu',
    nameKo: '암피실린 (NICU)',
    nameEn: 'Ampicillin (NICU)',
    drugClass: '아미노페니실린계 (신생아)',
    indications: ['신생아 패혈증 경험적 (GBS, Listeria)', '신생아 수막염', '신생아 요로감염'],
    doses: [
      { indication: 'PMA <28주', route: 'IV', doseRange: '50 mg/kg q12h', notes: '수막염: 100 mg/kg q8h 참고' },
      { indication: 'PMA 28-33주', route: 'IV', doseRange: '50 mg/kg q8-12h' },
      { indication: 'PMA >=34주', route: 'IV', doseRange: '50 mg/kg q6-8h' },
    ],
    warnings: [
      '단독 사용 시 그람음성 coverage 불충분 — 젠타마이신 병용 참고',
      '페니실린 알레르기 교차 반응 가능',
    ],
    references: ['Young TE et al. Neofax 2024.', 'KPEDS 2024.'],
  },
  {
    id: 'cefotaxime_nicu',
    nameKo: '세포탁심 (NICU)',
    nameEn: 'Cefotaxime (NICU)',
    drugClass: '3세대 세팔로스포린 (신생아)',
    indications: ['신생아 수막염 (그람음성)', '신생아 패혈증', '신생아 요로감염'],
    doses: [
      { indication: 'PMA <28주', route: 'IV', doseRange: '50 mg/kg q12h' },
      { indication: 'PMA 28-33주', route: 'IV', doseRange: '50 mg/kg q8-12h' },
      { indication: 'PMA >=34주', route: 'IV', doseRange: '50 mg/kg q6-8h' },
    ],
    warnings: [
      '광범위 사용 시 ESBL 선택압 위험 — 꼭 필요 시 참고',
      '세프트리악손 대신 신생아 수막염에 더 선호 (칼슘 침전 위험 없음)',
    ],
    references: ['Young TE et al. Neofax 2024.', 'KPEDS 2024.'],
  },
  {
    id: 'vancomycin_nicu',
    nameKo: '반코마이신 (NICU·PMA 계층화)',
    nameEn: 'Vancomycin (NICU PMA-stratified)',
    drugClass: '글라이코펩타이드계 (NICU)',
    indications: ['MRSA 신생아 감염', '코아귤라아제 음성 포도구균 (CoNS) sepsis', '심내막염 (신생아)'],
    doses: [
      { indication: 'PMA <28주', route: 'IV', doseRange: '15 mg/kg q18-24h', requiresMonitoring: true, notes: 'AUC-TDM 참고' },
      { indication: 'PMA 28-31주', route: 'IV', doseRange: '15 mg/kg q12-18h', requiresMonitoring: true, notes: 'AUC-TDM 참고' },
      { indication: 'PMA 32-35주', route: 'IV', doseRange: '15 mg/kg q12h', requiresMonitoring: true, notes: 'AUC-TDM 참고' },
      { indication: 'PMA >=36주', route: 'IV', doseRange: '15 mg/kg q8-12h', requiresMonitoring: true, notes: 'AUC-TDM 참고' },
    ],
    warnings: [
      'AUC/MIC 기반 TDM 필수 — 목표 AUC 400-600 mg·h/L 참고',
      '신독성 — 타 신독성 약물 병용 시 위험 증가',
    ],
    references: ['PIDS/IDSA Vancomycin TDM Guidance 2024.', 'Young TE et al. Neofax 2024.'],
  },
  {
    id: 'caffeine_citrate',
    nameKo: '카페인 시트르산염 (미숙아 무호흡)',
    nameEn: 'Caffeine Citrate (Apnea of Prematurity)',
    drugClass: '메틸잔틴계 (무호흡 예방)',
    indications: ['미숙아 무호흡 (AOP)', '발관 보조 (extubation)', '기관지폐이형성 예방'],
    doses: [
      { indication: '부하 (loading)', route: 'IV/PO', doseRange: '20 mg/kg', maxDose: '20 mg/kg 단회', notes: '카페인 시트르산염 기준 (base의 2배). 24h 후 유지 시작 참고.' },
      { indication: '유지 (maintenance)', route: 'IV/PO', doseRange: '5-10 mg/kg q24h', notes: 'CAF trial: 3 mg/kg/day 최소 → 10 mg/kg/day 범위 참고.' },
    ],
    warnings: [
      '빈맥 — 심박수 >180 시 감량 참고',
      '고혈당 주의 (일시적)',
      'NEC 발생 시 중단 고려 참고',
    ],
    references: ['Schmidt B et al. CAF Trial NEJM 2006.', 'Young TE et al. Neofax 2024.'],
  },
  {
    id: 'surfactant_nicu',
    nameKo: '계면활성제 (신생아 RDS)',
    nameEn: 'Surfactant (Neonatal RDS)',
    drugClass: '계면활성제 (폐성숙 보조)',
    indications: ['신생아 호흡곤란증후군 (RDS)', '태변 흡인 증후군', '폐출혈 (선택적)'],
    doses: [
      { indication: '예방적 (<30주, INSURE/LISA)', route: '기관내', doseRange: '100-200 mg/kg 단회', notes: 'Poractant alfa: 200 mg/kg 초회 선호. INSURE 또는 LISA 기법 참고.' },
      { indication: '치료적 RDS', route: '기관내', doseRange: '100-200 mg/kg', maxDose: 'q12h x 2-3회 참고', notes: 'FiO2 >0.30 또는 MAP >7 cmH2O 기준 참고.' },
    ],
    warnings: [
      '일시적 산소포화도 저하 — 투여 후 모니터링 필수',
      '폐출혈 위험 (투여 직후) — 혈압 보정 참고',
    ],
    references: ['Polin RA et al. AAP 2014.', '대한신생아학회 RDS 지침 2023.'],
  },
  {
    id: 'phenobarbital_nicu',
    nameKo: '페노바르비탈 (신생아 경련)',
    nameEn: 'Phenobarbital (Neonatal Seizure)',
    drugClass: '바르비투르산계 항경련제',
    indications: ['신생아 경련 1차 선택', '히포산소성-허혈성 뇌증 (HIE) 경련'],
    doses: [
      { indication: '부하 (loading)', route: 'IV', doseRange: '20 mg/kg', maxDose: '추가 5-10 mg/kg q30min, 누적 최대 40 mg/kg 참고', notes: '10분 이상 천천히 주입 참고.' },
      { indication: '유지 (maintenance)', route: 'IV/PO', doseRange: '3-5 mg/kg q24h', requiresMonitoring: true, notes: 'TDM 목표 20-40 mcg/mL 참고. 24-48h 후 시작.' },
    ],
    warnings: [
      '호흡 억제 — 부하 투여 시 ventilatory support 준비 참고',
      'TDM 필수 (독성: >40 mcg/mL)',
    ],
    references: ['Painter MJ et al. NEJM 1999.', 'Young TE et al. Neofax 2024.'],
  },
  {
    id: 'fluconazole_nicu',
    nameKo: '플루코나졸 (NICU 칸디다 예방)',
    nameEn: 'Fluconazole (NICU Candida Prophylaxis)',
    drugClass: '트리아졸계 항진균제',
    indications: ['ELBW (<1000g) 칸디다 감염 예방', '신생아 칸디다 혈증 치료'],
    doses: [
      { indication: '예방 (PMA <28주, ELBW)', route: 'IV/PO', doseRange: '3-6 mg/kg 주 2회', notes: '4-6주 참고. 내성 모니터링 필요.' },
      { indication: '치료 (신생아 칸디다 혈증)', route: 'IV', doseRange: '12 mg/kg q24h', maxDose: '첫 날 부하 12 mg/kg 참고', notes: '2-4주 참고 (혈액 배양 음성화 + 2주).' },
    ],
    warnings: [
      '간독성 모니터링 참고 (LFT)',
      '비뇨기계 칸디다: 경구 참고',
    ],
    references: ['Kaufman DA et al. Pediatrics 2014.', 'Young TE et al. Neofax 2024.'],
  },
  {
    id: 'indomethacin_nicu',
    nameKo: '인도메타신 (PDA)',
    nameEn: 'Indomethacin (Patent Ductus Arteriosus)',
    drugClass: 'COX 억제제 (동맥관 폐쇄)',
    indications: ['증상적 동맥관 개존증 (PDA)', 'PDA 예방적 (초극소 미숙아)'],
    doses: [
      { indication: 'PMA <28주 (PDA 치료)', route: 'IV', doseRange: '0.1-0.2 mg/kg q24h x 3회', notes: '소변량 1 mL/kg/h 확인 참고. 혈소판·신기능 모니터링.' },
      { indication: 'PMA 28-33주 (PDA 치료)', route: 'IV', doseRange: '0.2 mg/kg q12-24h x 3회', requiresMonitoring: true, notes: '저출력 에코 확인 후 참고.' },
    ],
    warnings: [
      '신기능 저하 — 소변량 <1 mL/kg/h 시 중단 참고',
      '혈소판 감소 주의',
      'NEC 위험 — 장 혈류 감소 가능',
    ],
    references: ['Schmidt B et al. Cochrane 2011.', 'Young TE et al. Neofax 2024.'],
  },
  {
    id: 'dexamethasone_nicu_bpd',
    nameKo: '덱사메타손 (NICU·BPD)',
    nameEn: 'Dexamethasone (NICU BPD)',
    drugClass: '코르티코스테로이드 (발관 보조)',
    indications: ['기관지폐이형성 (BPD) 발관 보조', 'extubation 준비'],
    doses: [
      { indication: 'BPD 발관 보조 (DART 프로토콜)', route: 'IV/PO', doseRange: '0.075 mg/kg q12h x 3일 → 0.05 q12h x 3일 → 0.025 q12h x 2일 → 0.01 q12h x 2일', notes: 'DART 단기 저용량 프로토콜 참고.' },
    ],
    warnings: [
      '장기 고용량 스테로이드: 신경 발달 영향 가능 (단기 저용량 DART 기준)',
      '혈당 상승 모니터링 참고',
    ],
    references: ['Doyle LW et al. DART Trial Lancet 2006.', 'Young TE et al. Neofax 2024.'],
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
