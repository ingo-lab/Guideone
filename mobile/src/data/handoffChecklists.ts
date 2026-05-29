/**
 * Round 196 — DR04 인수인계 체크리스트 (Handoff Checklist)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 항목은 정보형/명사형. "~하세요" "~시행" 절대 X.
 *     "~확인 필요", "~참고 항목", "~기재 참고" 등 정보형 표현만.
 *   - PHI 없음 — 체크리스트 항목에 환자 데이터 저장 구조 없음.
 *   - departmentCodes: ['all'] 또는 분과 코드 배열.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface HandoffItem {
  id: string;
  labelKo: string;
  descriptionKo: string;
  required: boolean;
}

export interface HandoffSection {
  id: string;
  titleKo: string;
  framework: string;
  items: HandoffItem[];
}

export interface HandoffTemplate {
  id: string;
  nameKo: string;
  nameEn: string;
  description: string;
  departmentCodes: string[];
  sections: HandoffSection[];
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export const HANDOFF_TEMPLATES: HandoffTemplate[] = [
  // =========================================================================
  // Template 1: SBAR 기본 (전 분과)
  // =========================================================================
  {
    id: 'sbar_general',
    nameKo: 'SBAR 기본 인수인계',
    nameEn: 'SBAR Handoff',
    description: '전 분과 적용 가능한 표준 SBAR 인수인계 체크리스트. Situation-Background-Assessment-Recommendation 4단계 구조.',
    departmentCodes: ['all'],
    sections: [
      {
        id: 'sbar_s',
        titleKo: 'S — Situation (상황)',
        framework: 'S',
        items: [
          {
            id: 'sbar_s_1',
            labelKo: '환자 기본 정보 확인',
            descriptionKo: '병동/병상 번호, 담당의 확인 참고. 이름 대신 별칭/병상 번호 활용 참고 (PHI 최소화).',
            required: true,
          },
          {
            id: 'sbar_s_2',
            labelKo: '현재 주 호소 및 문제',
            descriptionKo: '현재 당직 중 가장 주목해야 할 문제 1-2가지 요약 참고. "현재 가장 걱정되는 것은 ___입니다" 형식 참고.',
            required: true,
          },
          {
            id: 'sbar_s_3',
            labelKo: '현재 vital signs 범위',
            descriptionKo: '최근 vital signs 범위 및 트렌드 참고. 목표 수치 범위 기재 참고.',
            required: true,
          },
          {
            id: 'sbar_s_4',
            labelKo: '활성 라인/튜브/기기 목록',
            descriptionKo: 'IV 라인·도뇨관·배액관·O2 기기 등 현재 활성 의료기기 목록 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'sbar_b',
        titleKo: 'B — Background (배경)',
        framework: 'B',
        items: [
          {
            id: 'sbar_b_1',
            labelKo: '입원 사유 및 경과 요약',
            descriptionKo: '입원 날짜, 주 진단, 현재까지 주요 임상 경과 1-2문장 요약 참고.',
            required: true,
          },
          {
            id: 'sbar_b_2',
            labelKo: '주요 병력 및 알레르기',
            descriptionKo: '임상적으로 중요한 과거력, 알레르기 (특히 약물 알레르기) 확인 참고.',
            required: true,
          },
          {
            id: 'sbar_b_3',
            labelKo: '주요 검사 결과 확인',
            descriptionKo: '최근 주요 혈액검사·영상 결과 중 인수인계에 중요한 항목 참고. 이상 소견 및 추세 기재 참고.',
            required: true,
          },
          {
            id: 'sbar_b_4',
            labelKo: '현재 주요 약물 목록',
            descriptionKo: '야간 당직 중 특별 모니터링이 필요한 약물 (항응고제·인슐린·진정제 등) 확인 참고.',
            required: false,
          },
          {
            id: 'sbar_b_5',
            labelKo: 'DNR/특수 지시 사항',
            descriptionKo: 'DNR 상태, 가족 면회 제한, 격리 여부 등 특수 지시 사항 확인 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'sbar_a',
        titleKo: 'A — Assessment (평가)',
        framework: 'A',
        items: [
          {
            id: 'sbar_a_1',
            labelKo: '현재 상태 안정도 평가',
            descriptionKo: '안정(Stable) / 주의(Watch) / 위중(Critical) 중 하나로 분류 참고.',
            required: true,
          },
          {
            id: 'sbar_a_2',
            labelKo: '당일 주요 변화 사항',
            descriptionKo: '금일 새로 발생하거나 악화된 임상 소견, 검사 결과 변화 참고.',
            required: true,
          },
          {
            id: 'sbar_a_3',
            labelKo: '대기 중인 결과/검사',
            descriptionKo: '결과 미확인 혈액배양, 영상, 조직검사 등 대기 중인 검사 목록 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'sbar_r',
        titleKo: 'R — Recommendation (참고 사항)',
        framework: 'R',
        items: [
          {
            id: 'sbar_r_1',
            labelKo: '주의 관찰 항목',
            descriptionKo: '당직 중 특별히 모니터링 필요한 항목 (예: 혈압 범위, 소변량 목표, 혈당 범위 등) 참고.',
            required: true,
          },
          {
            id: 'sbar_r_2',
            labelKo: '예상 이벤트 및 대응 참고',
            descriptionKo: '"만약 혈압이 ___mmHg 이하로 떨어지면 ___담당의 연락 참고" 형식으로 사전 계획 기재 참고.',
            required: true,
          },
          {
            id: 'sbar_r_3',
            labelKo: '연락 기준 및 연락처',
            descriptionKo: '야간 당직 연락 기준, 담당 펠로우/교수 연락처 확인 참고.',
            required: true,
          },
          {
            id: 'sbar_r_4',
            labelKo: '보류 중인 오더',
            descriptionKo: '야간 중 예정된 검사·드레싱·기타 오더 확인 참고.',
            required: false,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // Template 2: I-PASS 야간 당직
  // =========================================================================
  {
    id: 'ipass_night',
    nameKo: 'I-PASS 야간 당직 인수인계',
    nameEn: 'I-PASS Night Shift Handoff',
    description: '야간 당직 교대 시 표준 I-PASS 체크리스트. Illness severity-Patient summary-Action list-Situation awareness-Synthesis 5단계 구조.',
    departmentCodes: ['all'],
    sections: [
      {
        id: 'ipass_i',
        titleKo: 'I — Illness Severity (상태 분류)',
        framework: 'I',
        items: [
          {
            id: 'ipass_i_1',
            labelKo: '안정(Stable) 분류 기준',
            descriptionKo: '야간 중 상태 변화 가능성이 낮고 정규 모니터링으로 충분한 환자 목록 확인 참고.',
            required: true,
          },
          {
            id: 'ipass_i_2',
            labelKo: '주의(Watcher) 분류 기준',
            descriptionKo: '상태 변화 가능성이 있어 추가 주시 필요한 환자 목록 및 주시 이유 참고.',
            required: true,
          },
          {
            id: 'ipass_i_3',
            labelKo: '위중(Critical) 분류 기준',
            descriptionKo: '즉각 대응 준비 필요 환자 목록. 야간 당직 최우선 확인 대상 참고.',
            required: true,
          },
        ],
      },
      {
        id: 'ipass_p',
        titleKo: 'P — Patient Summary (환자 요약)',
        framework: 'P',
        items: [
          {
            id: 'ipass_p_1',
            labelKo: '1-2문장 환자 요약',
            descriptionKo: '"___세 ___성, ___로 입원, 현재 ___ 상태" 형식 1-2문장 요약 참고. 핵심 맥락만 포함 참고.',
            required: true,
          },
          {
            id: 'ipass_p_2',
            labelKo: '입원 경과 핵심 요약',
            descriptionKo: '입원 이후 오늘까지의 주요 변화 사건 1-3가지 요약 참고 (불필요한 세부 사항 최소화).',
            required: true,
          },
          {
            id: 'ipass_p_3',
            labelKo: '현재 활성 문제 목록',
            descriptionKo: '야간 당직 중 관련 가능성 있는 활성 문제 목록 확인 참고.',
            required: true,
          },
        ],
      },
      {
        id: 'ipass_a',
        titleKo: 'A — Action List (대기 항목)',
        framework: 'A',
        items: [
          {
            id: 'ipass_a_1',
            labelKo: '대기 중인 검사 결과',
            descriptionKo: '결과 확인 대기 중인 검사 목록 (혈배양, 응급 CT 등). 결과 확인 후 대응 기준 참고.',
            required: true,
          },
          {
            id: 'ipass_a_2',
            labelKo: '야간 중 예정 항목 참고',
            descriptionKo: '야간 교대 중 예정된 항목 (수혈, 수액 조정, 드레싱 등) 확인 참고.',
            required: true,
          },
          {
            id: 'ipass_a_3',
            labelKo: '팔로업 필요 항목',
            descriptionKo: '익일 아침 전달해야 할 팔로업 항목 메모 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'ipass_s1',
        titleKo: 'S1 — Situation Awareness (상황 대비)',
        framework: 'S',
        items: [
          {
            id: 'ipass_s1_1',
            labelKo: '"만약 ~한다면" 시나리오 확인',
            descriptionKo: '"만약 혈압이 ___mmHg 이하가 되면" / "만약 SpO2가 ___% 이하면" 등 예상 시나리오 및 대응 기준 기재 참고.',
            required: true,
          },
          {
            id: 'ipass_s1_2',
            labelKo: '위기 상황 대응 참고 정보',
            descriptionKo: 'RRT(Rapid Response Team) 연락 기준, 코드 호출 기준 확인 참고.',
            required: true,
          },
          {
            id: 'ipass_s1_3',
            labelKo: '가족 연락 관련 사항',
            descriptionKo: '야간 중 가족 연락이 필요한 경우 기준 및 연락처 확인 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'ipass_s2',
        titleKo: 'S2 — Synthesis (수신자 확인)',
        framework: 'S',
        items: [
          {
            id: 'ipass_s2_1',
            labelKo: '수신자 인계 내용 확인',
            descriptionKo: '인계 받는 의사가 주요 내용을 반복 확인하는 "read-back" 수행 참고. 오해 가능 항목 재확인 참고.',
            required: true,
          },
          {
            id: 'ipass_s2_2',
            labelKo: '추가 질문 및 확인',
            descriptionKo: '인계 받는 의사의 추가 질문 항목 확인 참고. 불명확한 항목 즉시 명확화 참고.',
            required: true,
          },
          {
            id: 'ipass_s2_3',
            labelKo: '응급 연락 경로 확인',
            descriptionKo: '야간 응급 상황 시 연락 경로 (상급 의사·마취과·수술팀 등) 상호 확인 참고.',
            required: true,
          },
        ],
      },
    ],
  },

  // =========================================================================
  // Template 3: 외과 수술 후 인계
  // =========================================================================
  {
    id: 'postop_surgery',
    nameKo: '외과 수술 후 인수인계',
    nameEn: 'Surgical Post-operative Handoff',
    description: '수술 후 회복실에서 병동 또는 ICU로의 인계, 또는 당직 교대 시 외과계 수술 후 환자 특화 체크리스트.',
    departmentCodes: ['sx', 'ortho', 'obgyn', 'anes'],
    sections: [
      {
        id: 'postop_op_info',
        titleKo: '수술 정보 요약',
        framework: 'OP',
        items: [
          {
            id: 'postop_op_1',
            labelKo: '수술명 및 접근법',
            descriptionKo: '정확한 수술명, 복강경/개복 등 접근법 확인 참고.',
            required: true,
          },
          {
            id: 'postop_op_2',
            labelKo: '수술 소요 시간 및 예상 외 소견',
            descriptionKo: '수술 시작/종료 시간, 예상과 다른 수술 중 소견 (병기·해부학적 변이 등) 참고.',
            required: true,
          },
          {
            id: 'postop_op_3',
            labelKo: '출혈량 및 수혈 여부',
            descriptionKo: '수술 중 EBL(Estimated Blood Loss), 수혈 여부 및 양 확인 참고.',
            required: true,
          },
          {
            id: 'postop_op_4',
            labelKo: '수술 중 합병증 여부',
            descriptionKo: '수술 중 발생한 합병증 (혈관 손상·장기 손상 등) 확인 참고. 없으면 "없음" 기재 참고.',
            required: true,
          },
        ],
      },
      {
        id: 'postop_anes',
        titleKo: '마취 관련 정보',
        framework: 'ANES',
        items: [
          {
            id: 'postop_anes_1',
            labelKo: '마취 방법 확인',
            descriptionKo: '전신마취/척추마취/경막외마취/국소마취 방법 확인 참고. 마취 특이사항 참고.',
            required: true,
          },
          {
            id: 'postop_anes_2',
            labelKo: '삽관·발관 관련 사항',
            descriptionKo: '어려운 기도 관련 사항 확인 참고. 수술 후 발관 여부, 발관 시간 참고.',
            required: false,
          },
          {
            id: 'postop_anes_3',
            labelKo: '수술 중 수액 및 소변량',
            descriptionKo: '수술 중 총 수액 투입량, 소변 배출량 확인 참고.',
            required: true,
          },
        ],
      },
      {
        id: 'postop_care',
        titleKo: '수술 후 주의 관찰 항목',
        framework: 'POST',
        items: [
          {
            id: 'postop_care_1',
            labelKo: 'Vital signs 목표 범위',
            descriptionKo: '수술 후 목표 혈압·맥박·SpO2 범위 및 이상 시 연락 기준 확인 참고.',
            required: true,
          },
          {
            id: 'postop_care_2',
            labelKo: '소변량 목표',
            descriptionKo: '시간당 소변량 목표치 (예: ≥0.5mL/kg/hr) 확인 참고. 이상 시 대응 기준 참고.',
            required: true,
          },
          {
            id: 'postop_care_3',
            labelKo: '통증 관리 참고',
            descriptionKo: '통증 스케일 목표, 진통 방법 (PCA/경막외/IV PRN 등) 확인 참고.',
            required: true,
          },
          {
            id: 'postop_care_4',
            labelKo: '수술 부위 출혈 모니터링',
            descriptionKo: '창상 삼출물 성상·양 관찰 기준, 이상 시 대응 참고.',
            required: true,
          },
        ],
      },
      {
        id: 'postop_tubes',
        titleKo: '배액관/거즈/라인 현황',
        framework: 'TUBE',
        items: [
          {
            id: 'postop_tubes_1',
            labelKo: '배액관 종류 및 위치',
            descriptionKo: '삽입된 배액관 종류 (JP·penrose·흉관 등), 삽입 부위, 배출량 참고.',
            required: true,
          },
          {
            id: 'postop_tubes_2',
            labelKo: '배액 성상 및 목표량',
            descriptionKo: '현재 배액 성상 (혈성/담즙성/장액성 등), 이상 소견 기준 확인 참고.',
            required: true,
          },
          {
            id: 'postop_tubes_3',
            labelKo: 'IV 라인 현황',
            descriptionKo: '중심정맥관·말초정맥관 위치, 삽입 날짜, 현재 수액 종류 확인 참고.',
            required: false,
          },
          {
            id: 'postop_tubes_4',
            labelKo: '비위관/도뇨관 여부',
            descriptionKo: 'L-tube·Foley 카테터 등 삽입 여부 및 유지 기간 확인 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'postop_meds',
        titleKo: '수술 후 약물 참고',
        framework: 'MED',
        items: [
          {
            id: 'postop_meds_1',
            labelKo: '예방적 항생제 참고',
            descriptionKo: '예방적 항생제 종류·기간 확인 참고. 추가 항생제 필요 시 기준 참고.',
            required: true,
          },
          {
            id: 'postop_meds_2',
            labelKo: '혈전 예방 참고',
            descriptionKo: 'DVT 예방 헤파린·저분자헤파린 사용 여부, 시작 시점 참고.',
            required: true,
          },
          {
            id: 'postop_meds_3',
            labelKo: '진통 약물 참고',
            descriptionKo: '정규·PRN 진통제 종류 확인 참고. 오피오이드 사용 시 호흡 모니터링 참고.',
            required: true,
          },
          {
            id: 'postop_meds_4',
            labelKo: '기존 약물 재개 참고',
            descriptionKo: '수술 전 중단했던 약물 (항응고제·항혈소판제·당뇨약 등) 재개 시점 확인 참고.',
            required: false,
          },
        ],
      },
      {
        id: 'postop_plan',
        titleKo: '다음 일정 참고',
        framework: 'PLAN',
        items: [
          {
            id: 'postop_plan_1',
            labelKo: '드레싱 교환 일정',
            descriptionKo: '첫 드레싱 교환 시점 및 방법 참고.',
            required: true,
          },
          {
            id: 'postop_plan_2',
            labelKo: '발사/클립 제거 일정',
            descriptionKo: '봉합사/클립 제거 예정 날짜 참고.',
            required: false,
          },
          {
            id: 'postop_plan_3',
            labelKo: '식이 및 활동 참고',
            descriptionKo: '금식 해제 시점, 식이 단계 진행 계획, 조기 보행 참고.',
            required: true,
          },
          {
            id: 'postop_plan_4',
            labelKo: '배액관/튜브 제거 참고',
            descriptionKo: '배액관·도뇨관 등 제거 기준 및 예정 시점 참고.',
            required: false,
          },
          {
            id: 'postop_plan_5',
            labelKo: '특수 검사 팔로업',
            descriptionKo: '수술 후 추가 필요 영상·조직검사 결과 확인 일정 참고.',
            required: false,
          },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

export function getTemplateById(id: string): HandoffTemplate | undefined {
  return HANDOFF_TEMPLATES.find((t) => t.id === id);
}

export function getTemplatesForDepartment(deptCode: string): HandoffTemplate[] {
  return HANDOFF_TEMPLATES.filter(
    (t) => t.departmentCodes.includes('all') || t.departmentCodes.includes(deptCode),
  );
}

export function countRequiredItems(template: HandoffTemplate): number {
  return template.sections.reduce(
    (total, section) => total + section.items.filter((item) => item.required).length,
    0,
  );
}

export function countTotalItems(template: HandoffTemplate): number {
  return template.sections.reduce((total, section) => total + section.items.length, 0);
}
