/**
 * Round 196 — DR02 로테이션 퀵스타트 (Rotation Quick-Start Guide) 데이터
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 item.text 는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"처치" 절대 X.
 *   - relatedFeatureId 는 drugDoseCatalog / clinicalScores 참조 키.
 *   - 9개 분과 × 4-5 섹션 × 각 섹션 ≥3 항목 = ~225 항목 총계.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ItemPriority = 'must-know' | 'helpful' | 'nice-to-know';

export interface RotationItem {
  id: string;
  /** 한국어 정보형 텍스트 (F250 준수) */
  text: string;
  priority: ItemPriority;
  /** drugDoseCatalog drug id 또는 clinicalScores score id */
  relatedFeatureId?: string;
}

export interface RotationSection {
  id: string;
  titleKo: string;
  items: RotationItem[];
}

export interface RotationQuickStart {
  departmentCode: string;
  departmentNameKo: string;
  /** lucide-react-native 아이콘 이름 */
  icon: string;
  sections: RotationSection[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function item(
  id: string,
  text: string,
  priority: ItemPriority,
  relatedFeatureId?: string,
): RotationItem {
  return { id, text, priority, relatedFeatureId };
}

// ---------------------------------------------------------------------------
// Quick-start guides × 9 departments
// ---------------------------------------------------------------------------

export const ROTATION_QUICK_STARTS: RotationQuickStart[] = [
  // ==========================================================================
  // 내과 (Internal Medicine)
  // ==========================================================================
  {
    departmentCode: 'im',
    departmentNameKo: '내과',
    icon: 'Stethoscope',
    sections: [
      {
        id: 'im-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('im-d1-1', '병동 담당 간호사 이름과 연락처 (내선번호) 확인', 'must-know'),
          item('im-d1-2', '입원 환자 리스트 + 각 환자 주진단 및 현재 이슈 확인', 'must-know'),
          item('im-d1-3', '오전/오후 라운드 시간 및 팀 미팅 일정 확인', 'must-know'),
          item('im-d1-4', '병동 비품 위치 파악 — 혈당 측정기, 심전도기, 비상 약 보관함', 'must-know'),
          item('im-d1-5', '당직 연락 체계 확인 — 시니어 레지던트·교수 호출 번호', 'must-know'),
          item('im-d1-6', '드레싱룸·소독 물품 위치 파악 (채혈, IV 라인 준비)', 'helpful'),
        ],
      },
      {
        id: 'im-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('im-adm-1', '지역사회획득폐렴 (CAP) — CURB-65 중증도 분류 참고', 'must-know'),
          item('im-adm-2', '울혈성 심부전 악화 (CHF) — BNP, 흉부 X-ray, 체중 변화 확인', 'must-know'),
          item('im-adm-3', '요로감염 (UTI/Pyelonephritis) — 소변 배양 채취 후 항생제 참고', 'must-know'),
          item('im-adm-4', '당뇨 급성 합병증 (DKA/HHS) — 혈당, 전해질, 산염기 확인', 'must-know'),
          item('im-adm-5', 'COPD 급성 악화 — SpO₂ 목표 88-92%, 기관지 확장제 참고', 'helpful'),
        ],
      },
      {
        id: 'im-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('im-drg-1', '생리식염수 IV (Normal Saline) — 수액 요법 기본', 'must-know'),
          item('im-drg-2', '퓨로세미드 (Furosemide) — 이뇨제, eGFR 별 용량 참고', 'must-know', 'furosemide'),
          item('im-drg-3', '세프트리악손 (Ceftriaxone) — 지역사회 폐렴·UTI 경험적 항생제 참고', 'must-know', 'ceftriaxone'),
          item('im-drg-4', '헤파린 UFH (Heparin) — 항응고, aPTT 모니터링 참고', 'must-know', 'heparin_ufh'),
          item('im-drg-5', '인슐린 글라진 (Insulin Glargine) — 기저 인슐린 참고 용량', 'helpful', 'insulin_glargine'),
          item('im-drg-6', '메트포르민 (Metformin) — eGFR 별 용량 조정 참고', 'helpful', 'metformin'),
        ],
      },
      {
        id: 'im-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('im-calc-1', 'NEWS2 — 조기 경보 점수, 입원 환자 악화 감지 참고', 'must-know', 'news2'),
          item('im-calc-2', 'qSOFA — 패혈증 스크리닝 (호흡수 + 의식 + 혈압)', 'must-know', 'qsofa'),
          item('im-calc-3', 'KDIGO AKI 분류 — 크레아티닌 변화량 또는 소변량 기준 병기 참고', 'must-know', 'kdigo-aki'),
          item('im-calc-4', 'CHA₂DS₂-VASc — 심방세동 뇌졸중 위험도 참고', 'helpful', 'cha2ds2-vasc'),
        ],
      },
      {
        id: 'im-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('im-esc-1', '수축기 혈압 80 mmHg 미만 또는 SpO₂ 90% 미만 지속 시', 'must-know'),
          item('im-esc-2', '심전도 새로운 STEMI·광범위 ST 변화 확인 시', 'must-know'),
          item('im-esc-3', '혈당 50 mg/dL 미만 또는 의식 변화 동반 저혈당 시', 'must-know'),
          item('im-esc-4', '패혈증 qSOFA 2점 이상 + Lactate 2 mmol/L 이상 시', 'must-know'),
          item('im-esc-5', '갑자기 의식 변화 (AVPU: P 이하) 새로 발생 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 외과 (Surgery)
  // ==========================================================================
  {
    departmentCode: 'sx',
    departmentNameKo: '외과',
    icon: 'Scissors',
    sections: [
      {
        id: 'sx-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('sx-d1-1', '수술 일정 및 담당 수술 종류 확인 (당일 수술실 배정)', 'must-know'),
          item('sx-d1-2', '수술 전 환자 NPO(금식) 상태 및 동의서 확인', 'must-know'),
          item('sx-d1-3', '수술 후 드레인 종류와 관리 방법 (JP / Hemovac / 비위관 구별)', 'must-know'),
          item('sx-d1-4', '병동 당직 연락 체계 + 응급 수술실 연락 경로 확인', 'must-know'),
          item('sx-d1-5', '항생제 예방적 사용 프로토콜 확인 (수술 전 1시간 기준)', 'must-know'),
          item('sx-d1-6', '수혈 동의서 및 혈액형 검사 확인 (예정 수술 전)', 'helpful'),
        ],
      },
      {
        id: 'sx-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('sx-adm-1', '급성 충수돌기염 — WBC, CRP, CT 소견 확인, 수술 적응증 참고', 'must-know'),
          item('sx-adm-2', '담낭염 / 담도염 — 초음파, 간기능 검사, Tokyo 분류 참고', 'must-know'),
          item('sx-adm-3', '장폐색 (SBO/LBO) — 복부 X-ray, NPO, 비위관 감압 참고', 'must-know'),
          item('sx-adm-4', '탈장 — 환납 가능 여부, 교액성 감별 확인', 'helpful'),
          item('sx-adm-5', '창상 감염 (SSI) — 창상 발적·삼출 범위 기록, 배양 채취 참고', 'helpful'),
        ],
      },
      {
        id: 'sx-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('sx-drg-1', '세프트리악손 (Ceftriaxone) — 수술 전후 예방적 항생제 참고', 'must-know', 'ceftriaxone'),
          item('sx-drg-2', '반코마이신 (Vancomycin) — MRSA 의심 수술 부위 감염 참고', 'must-know', 'vancomycin'),
          item('sx-drg-3', '에녹사파린 (Enoxaparin) — 수술 후 DVT 예방 참고 용량', 'must-know', 'enoxaparin'),
          item('sx-drg-4', '아세트아미노펜 (Acetaminophen) — 수술 후 통증 조절 참고', 'helpful', 'acetaminophen'),
          item('sx-drg-5', '타크로리무스 (Tacrolimus) — 이식 외과 시 면역억제제 혈중 농도 참고', 'nice-to-know', 'tacrolimus'),
        ],
      },
      {
        id: 'sx-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('sx-calc-1', 'NEWS2 — 수술 후 악화 조기 감지 참고', 'must-know', 'news2'),
          item('sx-calc-2', 'Wells DVT 점수 — 수술 후 DVT 임상 가능성 참고', 'must-know', 'wells-dvt'),
          item('sx-calc-3', 'RCRI — 수술 전 심장 위험도 평가 참고', 'helpful', 'rcri'),
        ],
      },
      {
        id: 'sx-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('sx-esc-1', '수술 후 드레인 신선혈 출혈 시간당 200 mL 이상 또는 급증 시', 'must-know'),
          item('sx-esc-2', '수술 후 혈압 저하 + 빈맥 동반 (수축기 90 미만 + HR 100 이상) 시', 'must-know'),
          item('sx-esc-3', '복부 수술 후 복막염 징후 (복통 + 반발 압통 + 발열) 확인 시', 'must-know'),
          item('sx-esc-4', '드레인에서 담즙, 장 내용물 유출 의심 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 응급의학과 (Emergency Medicine)
  // ==========================================================================
  {
    departmentCode: 'er',
    departmentNameKo: '응급의학과',
    icon: 'Zap',
    sections: [
      {
        id: 'er-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('er-d1-1', '응급실 구역 배치 파악 — 소생 구역, 중증도 분류 구역 (Triage) 위치', 'must-know'),
          item('er-d1-2', '제세동기(AED/Defibrillator) 및 응급 카트 위치 확인', 'must-know'),
          item('er-d1-3', '중증도 분류 기준 (KTAS 1-5) 숙지', 'must-know'),
          item('er-d1-4', '전산 오더 시스템 및 응급 검사 전송 경로 확인', 'must-know'),
          item('er-d1-5', '당직 시니어 및 각 전문과 온콜 연락처 확인', 'must-know'),
          item('er-d1-6', '혈액은행 긴급 수혈 요청 절차 확인', 'helpful'),
        ],
      },
      {
        id: 'er-admissions',
        titleKo: '흔한 내원 사유',
        items: [
          item('er-adm-1', '급성 흉통 — 심전도, Troponin 검사 즉시 확인 (ACS 배제)', 'must-know'),
          item('er-adm-2', '급성 뇌졸중 — FAST 확인, Last Known Well 시각 파악', 'must-know'),
          item('er-adm-3', '패혈증 — qSOFA, 혈액 배양 후 항생제 1시간 이내 목표', 'must-know'),
          item('er-adm-4', '다발성 외상 — ATLS Primary Survey (ABCDE 순서)', 'must-know'),
          item('er-adm-5', '급성 복통 — 복막염 징후, 복부 CT 필요성 확인', 'helpful'),
        ],
      },
      {
        id: 'er-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('er-drg-1', '헤파린 UFH (Heparin) — ACS·PE 항응고 참고', 'must-know', 'heparin_ufh'),
          item('er-drg-2', '세프트리악손 (Ceftriaxone) — 패혈증·수막염 경험적 항생제 참고', 'must-know', 'ceftriaxone'),
          item('er-drg-3', '살부타몰 (Salbutamol) — 급성 기관지 수축 흡입 참고', 'must-know', 'salbutamol'),
          item('er-drg-4', '반코마이신 (Vancomycin) — MRSA 의심 패혈증 참고', 'helpful', 'vancomycin'),
          item('er-drg-5', '아픽사반 (Apixaban) — AF 관련 항응고 참고', 'helpful', 'apixaban'),
          item('er-drg-6', '아세트아미노펜 (Acetaminophen) — 발열·통증 조절 참고', 'helpful', 'acetaminophen'),
        ],
      },
      {
        id: 'er-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('er-calc-1', 'NIHSS — 급성 뇌졸중 중증도 참고 평가', 'must-know', 'nihss'),
          item('er-calc-2', 'NEWS2 — 입원 여부 결정 및 중증도 조기 경보 참고', 'must-know', 'news2'),
          item('er-calc-3', 'qSOFA — 패혈증 신속 스크리닝 참고', 'must-know', 'qsofa'),
        ],
      },
      {
        id: 'er-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('er-esc-1', '심정지 또는 무반응 환자 확인 시 즉시', 'must-know'),
          item('er-esc-2', 'GCS 8 이하 기도 보호 능력 저하 확인 시', 'must-know'),
          item('er-esc-3', '외상 다발성 손상 의심 (혈역학적 불안정) 시', 'must-know'),
          item('er-esc-4', '뇌졸중 증상 + Last Known Well 4.5시간 이내 시', 'must-know'),
          item('er-esc-5', '소아 패혈증 또는 영아 심각한 탈수 확인 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 소아과 (Pediatrics)
  // ==========================================================================
  {
    departmentCode: 'peds',
    departmentNameKo: '소아과',
    icon: 'Baby',
    sections: [
      {
        id: 'peds-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('peds-d1-1', '소아 정상 활력징후 범위 숙지 — 연령별 심박수·호흡수·혈압 차이', 'must-know'),
          item('peds-d1-2', '소아 체중 기반 약물 계산 방법 파악 (mg/kg 기준)', 'must-know'),
          item('peds-d1-3', '보호자 동의 절차 및 부모 연락처 확인 방법', 'must-know'),
          item('peds-d1-4', '신생아 병동 격리 / 접촉 주의 구역 파악', 'must-know'),
          item('peds-d1-5', '소아 혈당 측정기 위치 및 사용법 확인', 'helpful'),
          item('peds-d1-6', '소아 전용 IV 라인 (24G/22G) 및 주사기 위치 확인', 'helpful'),
        ],
      },
      {
        id: 'peds-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('peds-adm-1', '발열 (FUO) — 감염 focus 탐색, 연령별 접근 차이 확인', 'must-know'),
          item('peds-adm-2', '세기관지염 (RSV) — SpO₂, 수유 상태, 흉부 함몰 정도 확인', 'must-know'),
          item('peds-adm-3', '위장관염 + 탈수 — 탈수 중증도 평가, 경구 수분 보충 우선', 'must-know'),
          item('peds-adm-4', '소아 천식 악화 — 중증도 분류 후 SABA 흡입 반응 확인', 'must-know'),
          item('peds-adm-5', '신생아 황달 — 출생 시각 확인, TSB 수치와 광선 요법 기준 비교', 'helpful'),
        ],
      },
      {
        id: 'peds-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('peds-drg-1', '아세트아미노펜 (Acetaminophen) — 체중 기반 해열·진통 참고 (10-15 mg/kg)', 'must-know', 'acetaminophen'),
          item('peds-drg-2', '이부프로펜 소아 (Ibuprofen) — 6개월 이상 체중 기반 참고 (5-10 mg/kg)', 'must-know', 'ibuprofen_peds'),
          item('peds-drg-3', '아목시실린 (Amoxicillin) — 중이염·인두염 경험적 항생제 참고', 'must-know', 'amoxicillin'),
          item('peds-drg-4', '살부타몰 (Salbutamol) — 천식 발작 흡입 기관지 확장 참고', 'must-know', 'salbutamol'),
          item('peds-drg-5', '세프트리악손 (Ceftriaxone) — 중등도 이상 감염 항생제 참고', 'helpful', 'ceftriaxone'),
        ],
      },
      {
        id: 'peds-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('peds-calc-1', 'Bhutani Nomogram — 신생아 황달 광선 요법 기준 참고', 'must-know'),
          item('peds-calc-2', 'NEWS2 (소아 적용 주의) — 활력징후 조기 경보 참고', 'must-know', 'news2'),
          item('peds-calc-3', '소아 탈수 점수 — 피부 긴장도·눈물·구강 점막 종합 평가 참고', 'helpful'),
        ],
      },
      {
        id: 'peds-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('peds-esc-1', '경련 15분 이상 지속 또는 24시간 내 재발 (복잡 발열 경련) 시', 'must-know'),
          item('peds-esc-2', '영아 SpO₂ 90% 미만 또는 무호흡 발생 시', 'must-know'),
          item('peds-esc-3', '신생아 생후 24시간 이내 황달 확인 시', 'must-know'),
          item('peds-esc-4', '소아 천식 흡입 치료 후 silent chest 지속 시', 'must-know'),
          item('peds-esc-5', '소아 탈수 + 의식 저하 + 핍뇨 동반 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 산부인과 (OB/GYN)
  // ==========================================================================
  {
    departmentCode: 'obgyn',
    departmentNameKo: '산부인과',
    icon: 'Heart',
    sections: [
      {
        id: 'obgyn-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('obgyn-d1-1', '분만실·수술실·병동 구조 파악 — CTG 모니터 위치', 'must-know'),
          item('obgyn-d1-2', '입원 환자 임신 주수 및 현재 상태 (분만 진행 여부) 확인', 'must-know'),
          item('obgyn-d1-3', '응급 제왕절개 전환 기준 및 수술실 팀 연락 방법 확인', 'must-know'),
          item('obgyn-d1-4', '마지막 생리일 (LMP) 및 초음파 기반 임신 주수 산정 방법', 'must-know'),
          item('obgyn-d1-5', '산후 출혈 응급 약물 보관 위치 확인', 'helpful'),
        ],
      },
      {
        id: 'obgyn-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('obgyn-adm-1', '조기 진통 (37주 미만) — 자궁 수축 간격·경관 상태·양수 파열 여부 확인', 'must-know'),
          item('obgyn-adm-2', '자간전증 — 혈압, 단백뇨, HELLP 증후군 감별 확인', 'must-know'),
          item('obgyn-adm-3', '산후 출혈 (PPH) — 4T (Tone/Tissue/Trauma/Thrombin) 원인 감별', 'must-know'),
          item('obgyn-adm-4', '임신 중 요로감염 — 고열 시 신우신염 가능성, 항생제 안전성 확인', 'helpful'),
          item('obgyn-adm-5', '자궁외임신 의심 — hCG 수치 + 경질 초음파 소견 확인', 'helpful'),
        ],
      },
      {
        id: 'obgyn-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('obgyn-drg-1', '세프트리악손 (Ceftriaxone) — 분만 전후 감염 항생제 참고', 'must-know', 'ceftriaxone'),
          item('obgyn-drg-2', '에녹사파린 (Enoxaparin) — 임신 중 DVT 항응고 참고', 'must-know', 'enoxaparin'),
          item('obgyn-drg-3', '아세트아미노펜 (Acetaminophen) — 임신 중 발열·통증 참고 (1차)', 'must-know', 'acetaminophen'),
          item('obgyn-drg-4', '반코마이신 (Vancomycin) — MRSA 의심 산후 감염 참고', 'helpful', 'vancomycin'),
          item('obgyn-drg-5', '헤파린 UFH (Heparin) — 분만 직전 항응고 전환 참고', 'helpful', 'heparin_ufh'),
        ],
      },
      {
        id: 'obgyn-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('obgyn-calc-1', 'NEWS2 — 산모 조기 경보 참고', 'must-know', 'news2'),
          item('obgyn-calc-2', 'Wells DVT 점수 — 임신 중 DVT 위험 평가 참고', 'helpful', 'wells-dvt'),
          item('obgyn-calc-3', '임신 주수 계산 — LMP 또는 초음파 기준 참고', 'must-know'),
        ],
      },
      {
        id: 'obgyn-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('obgyn-esc-1', '분만 후 출혈 500 mL 초과 (질식) 또는 1,000 mL 초과 (제왕절개) 시', 'must-know'),
          item('obgyn-esc-2', 'CTG Category III 패턴 확인 시 즉시', 'must-know'),
          item('obgyn-esc-3', '자간전증 + 두통·시각 이상·상복부 통증 동반 시', 'must-know'),
          item('obgyn-esc-4', '쇼크 징후 동반 복통 + hCG 양성 (자궁외임신 의심) 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 정신건강의학과 (Psychiatry)
  // ==========================================================================
  {
    departmentCode: 'psych',
    departmentNameKo: '정신건강의학과',
    icon: 'Brain',
    sections: [
      {
        id: 'psych-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('psych-d1-1', '폐쇄 병동 / 개방 병동 구조 및 보안 시스템 확인', 'must-know'),
          item('psych-d1-2', '자살·자해 위험 환자 안전 관리 프로토콜 숙지', 'must-know'),
          item('psych-d1-3', '입원 환자 복용 중 정신과 약물 목록 및 마지막 복용 시각 확인', 'must-know'),
          item('psych-d1-4', '격리·억제 (Seclusion/Restraint) 사용 기준 및 절차 확인', 'must-know'),
          item('psych-d1-5', '응급 진정 약물 위치 확인 (PRN 오더 체계)', 'helpful'),
        ],
      },
      {
        id: 'psych-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('psych-adm-1', '자살 시도 / 자해 — 신체 손상 평가 후 안전 환경 확보', 'must-know'),
          item('psych-adm-2', '급성 정신병 (조현병 악화) — 기질성 원인 배제 우선', 'must-know'),
          item('psych-adm-3', '주요 우울 삽화 — 자살 위험도 C-SSRS 참고 평가', 'must-know'),
          item('psych-adm-4', '조증 삽화 (양극성 장애) — 리튬 혈중 농도 확인', 'helpful', 'lithium'),
          item('psych-adm-5', '알코올 금단 — CIWA-Ar 점수, 티아민 보충 필요성 확인', 'helpful'),
        ],
      },
      {
        id: 'psych-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('psych-drg-1', '리스페리돈 (Risperidone) — 급성 정신병·섬망 참고 용량', 'must-know', 'risperidone'),
          item('psych-drg-2', '서트랄린 (Sertraline) — 우울증·불안장애 참고 용량', 'must-know', 'sertraline'),
          item('psych-drg-3', '리튬 (Lithium) — 양극성 장애, 혈중 농도 모니터링 필수 참고', 'must-know', 'lithium'),
          item('psych-drg-4', '세프트리악손 (Ceftriaxone) — 기질성 원인 (감염) 배제 시 참고', 'helpful', 'ceftriaxone'),
        ],
      },
      {
        id: 'psych-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('psych-calc-1', 'C-SSRS — 자살 위험 평가 척도 참고', 'must-know'),
          item('psych-calc-2', 'CAM — 섬망 평가 (Confusion Assessment Method) 참고', 'must-know'),
          item('psych-calc-3', 'CIWA-Ar — 알코올 금단 중증도 참고 평가', 'helpful'),
        ],
      },
      {
        id: 'psych-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('psych-esc-1', '자살 계획 + 구체적 수단 보유 확인 시 (즉각적 고위험)', 'must-know'),
          item('psych-esc-2', '타해 위험 행동 (공격성) 확인 시', 'must-know'),
          item('psych-esc-3', '알코올 금단 경련 발생 시', 'must-know'),
          item('psych-esc-4', 'NMS 4대 징후 (고열 + 강직 + 의식 변화 + 자율신경 이상) 동시 확인 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 신경과 (Neurology)
  // ==========================================================================
  {
    departmentCode: 'neuro',
    departmentNameKo: '신경과',
    icon: 'Activity',
    sections: [
      {
        id: 'neuro-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('neuro-d1-1', '신경학적 검진 기본기 숙지 — 뇌신경, 운동, 감각, 반사, 협조 운동', 'must-know'),
          item('neuro-d1-2', 'NIHSS 점수 계산 방법 숙지 (뇌졸중 중증도 참고)', 'must-know', 'nihss'),
          item('neuro-d1-3', '뇌졸중 팀 연락 체계 및 tPA 프로토콜 경로 확인', 'must-know'),
          item('neuro-d1-4', '항경련제 종류 및 병동 약물 경로(경구/IV) 확인', 'must-know'),
          item('neuro-d1-5', 'LP (요추 천자) 절차 및 준비물 위치 확인', 'helpful'),
        ],
      },
      {
        id: 'neuro-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('neuro-adm-1', '급성 허혈성 뇌졸중 — Last Known Well 확인, tPA 금기 체크', 'must-know'),
          item('neuro-adm-2', '뇌전증 / 경련 — 경련 유형, 지속 시간, 항경련제 순응도 확인', 'must-know'),
          item('neuro-adm-3', '세균성 수막염 — 발열 + 경부 강직 + 의식 변화, 혈액 배양 후 항생제 참고', 'must-know'),
          item('neuro-adm-4', '두통 위험 징후 (SNOOP4) — 번개 두통 시 SAH 배제', 'must-know'),
          item('neuro-adm-5', 'GBS — 상행성 마비 + 반사 소실, FVC 모니터링 참고', 'helpful'),
        ],
      },
      {
        id: 'neuro-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('neuro-drg-1', '헤파린 UFH (Heparin) — 허혈성 뇌졸중 항응고 참고', 'must-know', 'heparin_ufh'),
          item('neuro-drg-2', '아픽사반 (Apixaban) — AF 관련 뇌졸중 예방 항응고 참고', 'must-know', 'apixaban'),
          item('neuro-drg-3', '세프트리악손 (Ceftriaxone) — 세균성 수막염 경험적 항생제 참고', 'must-know', 'ceftriaxone'),
          item('neuro-drg-4', '반코마이신 (Vancomycin) — 내성균 수막염 가능성 참고', 'helpful', 'vancomycin'),
          item('neuro-drg-5', '아세트아미노펜 (Acetaminophen) — 발열 조절 참고', 'helpful', 'acetaminophen'),
        ],
      },
      {
        id: 'neuro-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('neuro-calc-1', 'NIHSS — 급성 뇌졸중 중증도 참고 평가', 'must-know', 'nihss'),
          item('neuro-calc-2', 'NEWS2 — 신경과 입원 환자 악화 조기 감지 참고', 'must-know', 'news2'),
          item('neuro-calc-3', 'Wells PE — 폐색전증 임상 가능성 참고 (뇌졸중 감별)', 'helpful'),
        ],
      },
      {
        id: 'neuro-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('neuro-esc-1', '경련 5분 이상 지속 (뇌전증 지속상태 기준) 시', 'must-know'),
          item('neuro-esc-2', '뇌졸중 증상 + Last Known Well 4.5시간 이내 시 (tPA 윈도우)', 'must-know'),
          item('neuro-esc-3', '발열 + 경부 강직 + 의식 변화 3징후 동반 시', 'must-know'),
          item('neuro-esc-4', 'GBS 환자 FVC 저하 또는 연하 기능 악화 확인 시', 'must-know'),
          item('neuro-esc-5', '"번개 두통" 새로 발생 + CT 정상 시 (LP 필요성 판단)', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 정형외과 (Orthopedics)
  // ==========================================================================
  {
    departmentCode: 'ortho',
    departmentNameKo: '정형외과',
    icon: 'Bone',
    sections: [
      {
        id: 'ortho-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('ortho-d1-1', '수술 예정 환자 골절 부위·수술 방식 사전 확인', 'must-know'),
          item('ortho-d1-2', '골절 분류 체계 숙지 — AO 분류, Gustilo 분류 (개방성 골절)', 'must-know'),
          item('ortho-d1-3', '수술 후 드레인 종류 (Hemovac) 및 관리 방법 확인', 'must-know'),
          item('ortho-d1-4', '신경혈관 상태 평가 — 맥박, 모세혈관 충전, 감각, 운동 확인 순서', 'must-know'),
          item('ortho-d1-5', '항생제 예방적 사용 시점 확인 (수술 전 60분 이내)', 'helpful'),
          item('ortho-d1-6', '석고 고정 (Cast) / 부목 (Splint) 준비물 위치 확인', 'helpful'),
        ],
      },
      {
        id: 'ortho-admissions',
        titleKo: '흔한 입원 사유',
        items: [
          item('ortho-adm-1', '고관절 골절 (고령 낙상) — ASA 분류, 수술 전 내과 협진 참고', 'must-know'),
          item('ortho-adm-2', '개방성 골절 — Gustilo 분류, 항생제 3시간 이내 참고', 'must-know'),
          item('ortho-adm-3', '구획증후군 — 6P 징후 조기 확인 (Pain + Paresthesia 단계 중요)', 'must-know'),
          item('ortho-adm-4', '척수 손상 — ASIA 분류, 호흡 기능 모니터링 참고', 'helpful'),
          item('ortho-adm-5', 'DVT (수술 후) — Wells 점수, 하지 정맥 초음파 참고', 'helpful'),
        ],
      },
      {
        id: 'ortho-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('ortho-drg-1', '세프트리악손 (Ceftriaxone) — 개방성 골절 항생제 참고', 'must-know', 'ceftriaxone'),
          item('ortho-drg-2', '에녹사파린 (Enoxaparin) — 수술 후 DVT 예방 항응고 참고', 'must-know', 'enoxaparin'),
          item('ortho-drg-3', '아세트아미노펜 (Acetaminophen) — 통증 조절 참고', 'must-know', 'acetaminophen'),
          item('ortho-drg-4', '반코마이신 (Vancomycin) — MRSA 골수염·관절염 참고', 'helpful', 'vancomycin'),
          item('ortho-drg-5', '아픽사반 (Apixaban) — 수술 후 경구 항응고 전환 참고', 'helpful', 'apixaban'),
        ],
      },
      {
        id: 'ortho-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('ortho-calc-1', 'Wells DVT 점수 — 수술 후 DVT 임상 가능성 참고', 'must-know', 'wells-dvt'),
          item('ortho-calc-2', 'ASA 신체상태 분류 — 수술 위험도 참고', 'must-know', 'asa-ps'),
          item('ortho-calc-3', 'RCRI — 수술 전 심장 위험도 참고', 'helpful', 'rcri'),
        ],
      },
      {
        id: 'ortho-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('ortho-esc-1', '구획증후군 조기 징후 (극심한 통증 + 감각 이상) 확인 시', 'must-know'),
          item('ortho-esc-2', '개방성 골절 + 말단 맥박 소실 (혈관 손상 의심) 시', 'must-know'),
          item('ortho-esc-3', '척수 손상 환자에서 새로운 호흡 부전 또는 서맥 + 저혈압 시', 'must-know'),
          item('ortho-esc-4', '장골/골반 골절 후 호흡 부전 + 점상 출혈 (지방색전 의심) 시', 'must-know'),
        ],
      },
    ],
  },

  // ==========================================================================
  // 마취통증의학과 (Anesthesiology)
  // ==========================================================================
  {
    departmentCode: 'anes',
    departmentNameKo: '마취통증의학과',
    icon: 'Wind',
    sections: [
      {
        id: 'anes-day1',
        titleKo: '첫날 필수 확인 사항',
        items: [
          item('anes-d1-1', '수술실 기기 점검 방법 확인 — 마취기, 흡인기, 기도 관리 물품', 'must-know'),
          item('anes-d1-2', '수술 전 방문 (Pre-op visit) 체크리스트 숙지 (마지막 식사·음료 시각)', 'must-know'),
          item('anes-d1-3', 'ASA 신체상태 분류 기준 숙지', 'must-know', 'asa-ps'),
          item('anes-d1-4', 'Dantrolene 및 Lipid Emulsion (20%) 위치 확인 (응급 약물)', 'must-know'),
          item('anes-d1-5', 'PONV (수술 후 오심구토) 예방 프로토콜 확인', 'helpful'),
          item('anes-d1-6', '환자 알레르기 이력 (특히 라텍스, 약물) 확인', 'must-know'),
        ],
      },
      {
        id: 'anes-admissions',
        titleKo: '흔한 마취 관련 이슈',
        items: [
          item('anes-adm-1', '어려운 기도 예상 — LEMON 평가 (Mallampati, 개구 제한, 목 움직임)', 'must-know'),
          item('anes-adm-2', '악성 고열증 위험 — 과거력 또는 가족력 확인 + Dantrolene 준비', 'must-know'),
          item('anes-adm-3', '수술 후 통증 조절 — IV PCA vs 신경 차단 vs 경구 진통 참고', 'must-know'),
          item('anes-adm-4', '수술 중 아나필락시스 — 원인 물질 중단 후 에피네프린 참고', 'helpful'),
          item('anes-adm-5', '대량수혈 프로토콜 (MTP) — 혈액은행 연락, 비율 참고 (pRBC:FFP:Plt 1:1:1)', 'helpful'),
        ],
      },
      {
        id: 'anes-drugs',
        titleKo: '기본 약물 참고',
        items: [
          item('anes-drg-1', '헤파린 UFH (Heparin) — 대량수혈 프로토콜 / 항응고 참고', 'must-know', 'heparin_ufh'),
          item('anes-drg-2', '살부타몰 (Salbutamol) — 수술 중 기관지 수축 대응 참고', 'must-know', 'salbutamol'),
          item('anes-drg-3', '세프트리악손 (Ceftriaxone) — 수술 전 예방적 항생제 참고', 'must-know', 'ceftriaxone'),
          item('anes-drg-4', '에녹사파린 (Enoxaparin) — 수술 후 DVT 예방 참고', 'helpful', 'enoxaparin'),
          item('anes-drg-5', '반코마이신 (Vancomycin) — MRSA 위험 수술 예방적 항생제 참고', 'helpful', 'vancomycin'),
        ],
      },
      {
        id: 'anes-calcs',
        titleKo: '주요 계산기·점수',
        items: [
          item('anes-calc-1', 'ASA 신체상태 분류 — 마취 위험도 참고', 'must-know', 'asa-ps'),
          item('anes-calc-2', 'STOP-BANG — OSA 수면 무호흡 위험도 참고', 'must-know', 'stop-bang'),
          item('anes-calc-3', 'RCRI — 수술 전 심장 위험도 참고', 'must-know', 'rcri'),
        ],
      },
      {
        id: 'anes-escalation',
        titleKo: '시니어 연락 기준',
        items: [
          item('anes-esc-1', '흡입 마취 후 체온 급상승 + 근육 강직 + ETCO2 급증 시 (악성 고열증)', 'must-know'),
          item('anes-esc-2', '기관 삽관 3회 시도 실패 + SpO₂ 저하 시 (CICO 상황)', 'must-know'),
          item('anes-esc-3', '국소마취제 주입 후 경련 또는 심부정맥 발생 시 (LAST)', 'must-know'),
          item('anes-esc-4', '수술 중 혈압 급저하 + 기관지 경련 + 발진 동반 시 (아나필락시스)', 'must-know'),
          item('anes-esc-5', '예상 외 과다 출혈로 MTP 기준 충족 가능성 확인 시', 'must-know'),
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function getRotationByCode(code: string): RotationQuickStart | undefined {
  return ROTATION_QUICK_STARTS.find((r) => r.departmentCode === code);
}

export const ROTATION_DEPT_ORDER: string[] = [
  'im', 'sx', 'er', 'peds', 'obgyn', 'psych', 'neuro', 'ortho', 'anes',
];
