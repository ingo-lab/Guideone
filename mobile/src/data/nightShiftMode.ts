/**
 * Round 196 — DR01 당직 모드 (Night Shift Mode) 데이터
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 escalationTriggers 는 상황 설명형(명사형/조건형)만.
 *     "처방"/"투여"/"시행"/"권고"/"처치" 절대 X.
 *   - emergencyDrugs → drugDoseCatalog.ts 의 실제 drug id 참조.
 *   - criticalProtocols → nightShiftKit.ts 의 실제 protocol id 참조.
 *   - quickCalcs → clinicalScores.ts 의 실제 ClinicalScoreId 참조.
 *   - 9개 분과 각각 5 emergency drugs, 5 protocols, 3 calcs, 4-5 escalation triggers.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type NightShiftDeptCode =
  | 'im'
  | 'sx'
  | 'er'
  | 'peds'
  | 'obgyn'
  | 'psych'
  | 'neuro'
  | 'ortho'
  | 'anes';

export interface NightShiftDepartmentConfig {
  /** 분과 코드 */
  code: NightShiftDeptCode;
  /** 한국어 분과명 */
  nameKo: string;
  /** 짧은 영문 이름 */
  nameEn: string;
  /** drugDoseCatalog.ts 의 drug id — 이 분과 top 5 응급 약물 */
  emergencyDrugs: string[];
  /** nightShiftKit.ts 의 protocol id — 이 분과 핵심 5개 프로토콜 */
  criticalProtocols: string[];
  /** 빠른 계산기 참조 (score id 또는 설명 문자열) — top 3 */
  quickCalcs: string[];
  /**
   * 시니어 연락 기준 — 한국어 상황 설명 (F250 준수)
   * 조건형 서술: "~~~ 시", "~~~ 경우" 형태
   */
  escalationTriggers: string[];
}

// ---------------------------------------------------------------------------
// Department configs × 9
// ---------------------------------------------------------------------------

export const NIGHT_SHIFT_DEPT_CONFIGS: Record<
  NightShiftDeptCode,
  NightShiftDepartmentConfig
> = {
  // ===========================================================================
  // 내과 (Internal Medicine)
  // ===========================================================================
  im: {
    code: 'im',
    nameKo: '내과',
    nameEn: 'Internal Medicine',
    emergencyDrugs: [
      'heparin_ufh',
      'furosemide',
      'ceftriaxone',
      'vancomycin',
      'enoxaparin',
    ],
    criticalProtocols: [
      'im-hyperkalemia',
      'im-hypoglycemia',
      'im-chest-pain',
      'im-febrile-neutropenia',
      'im-aki',
    ],
    quickCalcs: [
      'news2',
      'qsofa',
      'kdigo-aki',
    ],
    escalationTriggers: [
      '수축기 혈압 80 mmHg 미만 지속 또는 기저치 대비 30 mmHg 이상 저하 시',
      'SpO₂ 90% 미만 산소 보충에도 지속 저하 시',
      '의식 변화 (AVPU: P 이하) 새로 발생 시',
      '심전도에서 새로운 STEMI 패턴, 광범위 ST 변화 또는 광범위 QRS 확인 시',
      '혈당 50 mg/dL 미만 또는 포도당 보충 후에도 의식 미회복 시',
    ],
  },

  // ===========================================================================
  // 외과 (Surgery)
  // ===========================================================================
  sx: {
    code: 'sx',
    nameKo: '외과',
    nameEn: 'Surgery',
    emergencyDrugs: [
      'ceftriaxone',
      'vancomycin',
      'enoxaparin',
      'heparin_ufh',
      'apixaban',
    ],
    criticalProtocols: [
      'sx-postop-bleeding',
      'sx-bowel-obstruction',
      'sx-ssi',
      'sx-dvt',
      'sx-postop-fever',
    ],
    quickCalcs: [
      'wells-dvt',
      'news2',
      'rcri',
    ],
    escalationTriggers: [
      '수술 후 드레인 신선혈 출혈 시간당 200 mL 이상 또는 급격한 증가 확인 시',
      '수술 후 수축기 혈압 90 mmHg 미만 + 심박수 100 이상 동반 시',
      '복부 수술 후 복통 + 반발 압통 + 발열 3징후 동반 시',
      '수술 후 72시간 이내 새로운 편마비 또는 언어 장애 발생 시',
    ],
  },

  // ===========================================================================
  // 응급의학과 (Emergency Medicine)
  // ===========================================================================
  er: {
    code: 'er',
    nameKo: '응급의학과',
    nameEn: 'Emergency Medicine',
    emergencyDrugs: [
      'heparin_ufh',
      'ceftriaxone',
      'vancomycin',
      'salbutamol',
      'apixaban',
    ],
    criticalProtocols: [
      'em-cardiac-arrest',
      'em-anaphylaxis',
      'em-stroke',
      'em-sepsis',
      'em-airway',
    ],
    quickCalcs: [
      'nihss',
      'news2',
      'qsofa',
    ],
    escalationTriggers: [
      '무맥박 + 무호흡 확인 시 즉시 (심정지)',
      'GCS 8 이하로 기도 보호 반사 상실 확인 시',
      '아나필락시스 에피네프린 반복 후 혈압 미회복 시',
      '뇌졸중 증상 발생 시각 Last Known Well 기준 4.5시간 이내 시 (tPA 윈도우)',
      '패혈쇼크 기준 (Lactate ≥ 2 + 적극적 수액에도 MAP 65 미만) 충족 시',
    ],
  },

  // ===========================================================================
  // 소아과 (Pediatrics)
  // ===========================================================================
  peds: {
    code: 'peds',
    nameKo: '소아과',
    nameEn: 'Pediatrics',
    emergencyDrugs: [
      'acetaminophen',
      'salbutamol',
      'ibuprofen_peds',
      'ceftriaxone',
      'amoxicillin',
    ],
    criticalProtocols: [
      'peds-febrile-seizure',
      'peds-bronchiolitis',
      'peds-dehydration',
      'peds-asthma',
      'peds-neonatal-jaundice',
    ],
    quickCalcs: [
      'news2',
      'wells-dvt',
      'qsofa',
    ],
    escalationTriggers: [
      '경련 15분 이상 지속 또는 24시간 내 재발 시 (복잡 발열 경련 기준)',
      '영아 SpO₂ 90% 미만 또는 무호흡 발생 시',
      '신생아 생후 24시간 이내 황달 발생 시 (병적 황달 기준)',
      '소아 천식 흡입기 사용 후 "silent chest" (청진 소리 없음) 지속 시',
      '소아 탈수 + 의식 저하 + 피부 긴장도 심한 저하 동반 시',
    ],
  },

  // ===========================================================================
  // 산부인과 (OB/GYN)
  // ===========================================================================
  obgyn: {
    code: 'obgyn',
    nameKo: '산부인과',
    nameEn: 'OB/GYN',
    emergencyDrugs: [
      'enoxaparin',
      'heparin_ufh',
      'ceftriaxone',
      'vancomycin',
      'apixaban',
    ],
    criticalProtocols: [
      'obgyn-pph',
      'obgyn-preeclampsia',
      'obgyn-fetal-distress',
      'obgyn-preterm-labor',
      'obgyn-ectopic',
    ],
    quickCalcs: [
      'news2',
      'wells-dvt',
      'rcri',
    ],
    escalationTriggers: [
      '분만 후 출혈 500 mL 초과 (질식분만) 또는 1,000 mL 초과 (제왕절개) 시',
      '태아 심박수 CTG Category III 패턴 확인 시',
      '자간전증 + 두통·시각 이상·상복부 통증 중 1개 이상 동반 시 (중증 자간전증)',
      '임신 중 복통 + hCG 양성 + 자궁 내 임신낭 미확인 시 (자궁외임신 의심)',
    ],
  },

  // ===========================================================================
  // 정신건강의학과 (Psychiatry)
  // ===========================================================================
  psych: {
    code: 'psych',
    nameKo: '정신건강의학과',
    nameEn: 'Psychiatry',
    emergencyDrugs: [
      'risperidone',
      'sertraline',
      'lithium',
      'loratadine',
      'ceftriaxone',
    ],
    criticalProtocols: [
      'psych-suicide-risk',
      'psych-acute-psychosis',
      'psych-delirium',
      'psych-alcohol-withdrawal',
      'psych-nms',
    ],
    quickCalcs: [
      'news2',
      'qsofa',
      'nihss',
    ],
    escalationTriggers: [
      '자살 계획 + 구체적 수단 보유 확인 시 (즉각적 고위험)',
      '급성 정신병 환자에서 타해 위험 행동 (공격적 행동) 확인 시',
      '알코올 금단 경련 발생 시',
      'NMS 4대 징후 (고열 + 강직 + 의식 변화 + 자율신경 이상) 동시 확인 시',
      'CK 수만 이상 상승 + 의식 변화 동반 시 (횡문근 용해 의심)',
    ],
  },

  // ===========================================================================
  // 신경과 (Neurology)
  // ===========================================================================
  neuro: {
    code: 'neuro',
    nameKo: '신경과',
    nameEn: 'Neurology',
    emergencyDrugs: [
      'heparin_ufh',
      'apixaban',
      'ceftriaxone',
      'vancomycin',
      'acetaminophen',
    ],
    criticalProtocols: [
      'neuro-status-epilepticus',
      'neuro-acute-stroke',
      'neuro-meningitis',
      'neuro-gbs',
      'neuro-headache-red-flags',
    ],
    quickCalcs: [
      'nihss',
      'news2',
      'qsofa',
    ],
    escalationTriggers: [
      '경련 5분 이상 지속 또는 2회 이상 경련 간 의식 미회복 시 (뇌전증 지속상태)',
      '급성 신경학적 결손 + Last Known Well 4.5시간 이내 시 (tPA 윈도우)',
      '발열 + 경부 강직 + 의식 변화 3징후 동반 시 (수막염 의심)',
      'GBS 환자 FVC 20 mL/kg 미만 또는 연하 곤란 악화 시',
      '"번개 두통" (최대 강도 즉각 도달) 새로 발생 시 (SAH 배제 전)',
    ],
  },

  // ===========================================================================
  // 정형외과 (Orthopedics)
  // ===========================================================================
  ortho: {
    code: 'ortho',
    nameKo: '정형외과',
    nameEn: 'Orthopedics',
    emergencyDrugs: [
      'ceftriaxone',
      'vancomycin',
      'enoxaparin',
      'acetaminophen',
      'apixaban',
    ],
    criticalProtocols: [
      'ortho-compartment-syndrome',
      'ortho-open-fracture',
      'ortho-hip-fracture',
      'ortho-spinal-cord-injury',
      'ortho-fat-embolism',
    ],
    quickCalcs: [
      'wells-dvt',
      'news2',
      'rcri',
    ],
    escalationTriggers: [
      '구획증후군 조기 징후 (수동 스트레칭 시 극심한 통증 + 감각 이상) 확인 시',
      '개방성 골절 창상 + 말단 맥박 소실 또는 창백 확인 시 (혈관 손상 의심)',
      '척수 손상 환자에서 새로운 호흡 부전 또는 서맥 + 저혈압 동반 시',
      '장골/골반 골절 후 24-72시간 내 호흡 부전 + 의식 변화 + 점상 출혈 확인 시 (지방색전)',
    ],
  },

  // ===========================================================================
  // 마취통증의학과 (Anesthesiology)
  // ===========================================================================
  anes: {
    code: 'anes',
    nameKo: '마취통증의학과',
    nameEn: 'Anesthesiology',
    emergencyDrugs: [
      'heparin_ufh',
      'salbutamol',
      'ceftriaxone',
      'vancomycin',
      'enoxaparin',
    ],
    criticalProtocols: [
      'anes-malignant-hyperthermia',
      'anes-difficult-airway',
      'anes-last',
      'anes-intraop-anaphylaxis',
      'anes-mtp',
    ],
    quickCalcs: [
      'asa-ps',
      'stop-bang',
      'rcri',
    ],
    escalationTriggers: [
      '흡입 마취 후 체온 급상승 + 근육 강직 + ETCO2 급증 확인 시 (악성 고열증)',
      '기관 삽관 3회 시도 실패 + SpO₂ 저하 시 (CICO 상황)',
      '국소마취제 주입 후 경련 또는 심부정맥 발생 시 (LAST)',
      '수술 중 혈압 급저하 + 기관지 경련 + 발진 동반 시 (수술 중 아나필락시스)',
    ],
  },
};

// ---------------------------------------------------------------------------
// Ordered array for display
// ---------------------------------------------------------------------------

export const NIGHT_SHIFT_DEPT_ORDER: NightShiftDeptCode[] = [
  'im', 'sx', 'er', 'peds', 'obgyn', 'psych', 'neuro', 'ortho', 'anes',
];

export const NIGHT_SHIFT_DEPT_LIST: NightShiftDepartmentConfig[] =
  NIGHT_SHIFT_DEPT_ORDER.map((code) => NIGHT_SHIFT_DEPT_CONFIGS[code]);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function getNightShiftConfig(
  code: NightShiftDeptCode,
): NightShiftDepartmentConfig {
  return NIGHT_SHIFT_DEPT_CONFIGS[code];
}
