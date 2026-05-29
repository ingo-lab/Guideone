/**
 * MS03 — OSCE/CPX 준비 (Clinical Skills Station Prep) seed data
 *
 * 본과 3·4학년 OSCE(객관구조화임상시험)·CPX(임상수행평가) 준비용 —
 * 스테이션별 병력청취·의사소통·신체진찰·술기 체크리스트.
 *
 * 완전 오프라인 — bundled seed data. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형 (확인 항목·질문 항목·참고 소견).
 *       액션 동사 (처방/투여/권고/시행/처치/"하세요"/"해야 합니다") 절대 X.
 * PHI: 모든 시나리오는 가상·비식별 (환자 A/B, OO세 등). 실명·주민번호·차트번호 X.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type StationType = 'history' | 'communication' | 'physical' | 'skill';

export interface ChecklistItem {
  id: string;
  /** 확인/질문 항목 (정보형 명사 표현만) */
  textKo: string;
  /** 채점 비중 참고 */
  weight: 'critical' | 'standard' | 'bonus';
}

export interface OsceStation {
  id: string;
  type: StationType;
  titleKo: string;
  /** 시나리오 (가상·비식별 — 환자 A/B, OO세 등) */
  scenarioKo: string;
  /** 표준 station 시간 (분) */
  timeLimitMin: number;
  checklist: ChecklistItem[];
  /** 핵심 포인트 (참고) */
  keyPointsKo: string[];
  /** 흔한 감점 요인 (참고) */
  commonPitfallsKo: string[];
}

// ---------------------------------------------------------------------------
// Station type metadata (Korean labels for filter pills / badges)
// ---------------------------------------------------------------------------

export const STATION_TYPE_ORDER: StationType[] = [
  'history',
  'communication',
  'physical',
  'skill',
];

export const STATION_TYPE_META: Record<StationType, { labelKo: string }> = {
  history: { labelKo: '병력청취' },
  communication: { labelKo: '의사소통' },
  physical: { labelKo: '신체진찰' },
  skill: { labelKo: '술기' },
};

export const CHECKLIST_WEIGHT_META: Record<
  ChecklistItem['weight'],
  { labelKo: string }
> = {
  critical: { labelKo: '필수' },
  standard: { labelKo: '기본' },
  bonus: { labelKo: '가점' },
};

// ---------------------------------------------------------------------------
// Stations
// ---------------------------------------------------------------------------

export const OSCE_STATIONS: OsceStation[] = [
  // ── 1. 병력청취: 복통 ──────────────────────────────────────────────────────
  {
    id: 'osce-abd-pain',
    type: 'history',
    titleKo: '복통 환자 병력청취',
    scenarioKo:
      '30세 환자 A가 하루 전부터 시작된 우하복부 통증으로 내원했습니다. 5분간 병력청취 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-abd-c1', textKo: '발병 시점·발생 양상 질문 항목 (Onset)', weight: 'critical' },
      { id: 'osce-abd-c2', textKo: '통증 위치·방사 여부 질문 항목 (Location/Radiation)', weight: 'critical' },
      { id: 'osce-abd-c3', textKo: '통증 양상·성격 질문 항목 (Quality)', weight: 'standard' },
      { id: 'osce-abd-c4', textKo: '통증 강도(NRS) 질문 항목 (Severity)', weight: 'standard' },
      { id: 'osce-abd-c5', textKo: '악화·완화 요인 질문 항목 (Provocation/Palliation)', weight: 'standard' },
      { id: 'osce-abd-c6', textKo: '시간 경과·지속성 질문 항목 (Timing)', weight: 'standard' },
      { id: 'osce-abd-c7', textKo: '동반 증상 확인 항목 (발열·구토·설사·혈변)', weight: 'critical' },
      { id: 'osce-abd-c8', textKo: '최종 월경·임신 가능성 질문 항목', weight: 'critical' },
      { id: 'osce-abd-c9', textKo: '과거력·수술력 질문 항목', weight: 'standard' },
      { id: 'osce-abd-c10', textKo: '약물력·알레르기 질문 항목', weight: 'standard' },
      { id: 'osce-abd-c11', textKo: '가족력 질문 항목', weight: 'bonus' },
      { id: 'osce-abd-c12', textKo: '사회력 질문 항목 (음주·흡연·식이)', weight: 'bonus' },
    ],
    keyPointsKo: [
      'OPQRST 순서로 통증을 빠짐없이 확인하는 것이 참고 흐름.',
      '가임기 여성은 임신 가능성·월경력 확인이 감별의 핵심 단서로 참고.',
      '동반 증상은 외과적 응급 감별의 중요한 정보 항목.',
    ],
    commonPitfallsKo: [
      '임신 가능성 질문 누락',
      '통증 외 동반 증상 확인 생략',
      '환자 말 끊기·폐쇄형 질문만 사용',
    ],
  },

  // ── 2. 병력청취: 흉통 ──────────────────────────────────────────────────────
  {
    id: 'osce-chest-pain',
    type: 'history',
    titleKo: '흉통 환자 병력청취',
    scenarioKo:
      '55세 환자 B가 1시간 전부터 시작된 가슴 통증으로 내원했습니다. 병력청취 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-chest-c1', textKo: '발병 시점·발생 상황 질문 항목 (Onset)', weight: 'critical' },
      { id: 'osce-chest-c2', textKo: '통증 위치·방사 여부 질문 항목 (어깨·턱·팔)', weight: 'critical' },
      { id: 'osce-chest-c3', textKo: '통증 양상 질문 항목 (압박감·찌르는·타는)', weight: 'standard' },
      { id: 'osce-chest-c4', textKo: '통증 강도(NRS) 질문 항목', weight: 'standard' },
      { id: 'osce-chest-c5', textKo: '악화·완화 요인 질문 항목 (체위·호흡·안정)', weight: 'standard' },
      { id: 'osce-chest-c6', textKo: '지속 시간·반복 양상 질문 항목', weight: 'standard' },
      { id: 'osce-chest-c7', textKo: '동반 증상 확인 항목 (호흡곤란·발한·오심)', weight: 'critical' },
      { id: 'osce-chest-c8', textKo: '심혈관 위험인자 질문 항목 (고혈압·당뇨·이상지질혈증)', weight: 'critical' },
      { id: 'osce-chest-c9', textKo: '과거 심장 질환력 질문 항목', weight: 'standard' },
      { id: 'osce-chest-c10', textKo: '약물력·알레르기 질문 항목', weight: 'standard' },
      { id: 'osce-chest-c11', textKo: '가족력 질문 항목 (조기 심혈관 질환)', weight: 'standard' },
      { id: 'osce-chest-c12', textKo: '사회력 질문 항목 (흡연·음주)', weight: 'bonus' },
    ],
    keyPointsKo: [
      '방사통·동반 증상은 허혈성 흉통 감별의 핵심 단서로 참고.',
      '심혈관 위험인자를 묶어서 빠르게 확인하는 흐름이 시간 관리에 도움.',
      '체위·호흡과의 관련성은 비심장성 원인 감별 단서로 참고.',
    ],
    commonPitfallsKo: [
      '심혈관 위험인자 확인 생략',
      '방사 양상 질문 누락',
      '시간 배분 실패로 사회력·가족력 미확인',
    ],
  },

  // ── 3. 병력청취: 두통 ──────────────────────────────────────────────────────
  {
    id: 'osce-headache',
    type: 'history',
    titleKo: '두통 환자 병력청취',
    scenarioKo:
      '28세 환자 A가 3일 전부터 지속되는 두통으로 내원했습니다. 병력청취 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-ha-c1', textKo: '발병 시점·발생 속도 질문 항목 (급성/점진)', weight: 'critical' },
      { id: 'osce-ha-c2', textKo: '두통 위치·양상 질문 항목', weight: 'standard' },
      { id: 'osce-ha-c3', textKo: '두통 강도(NRS)·일상 영향 질문 항목', weight: 'standard' },
      { id: 'osce-ha-c4', textKo: '악화·완화 요인 질문 항목 (자세·빛·소리)', weight: 'standard' },
      { id: 'osce-ha-c5', textKo: '시간 경과·빈도·지속성 질문 항목', weight: 'standard' },
      { id: 'osce-ha-c6', textKo: '벼락두통·생애 최악 두통 여부 확인 항목', weight: 'critical' },
      { id: 'osce-ha-c7', textKo: '신경학적 동반 증상 확인 항목 (시야·근력·언어)', weight: 'critical' },
      { id: 'osce-ha-c8', textKo: '발열·경부 강직 동반 여부 확인 항목', weight: 'critical' },
      { id: 'osce-ha-c9', textKo: '과거 두통력·유사 경험 질문 항목', weight: 'standard' },
      { id: 'osce-ha-c10', textKo: '약물력·진통제 사용 질문 항목', weight: 'standard' },
      { id: 'osce-ha-c11', textKo: '수면·스트레스·카페인 질문 항목', weight: 'bonus' },
      { id: 'osce-ha-c12', textKo: '가족력 질문 항목 (편두통)', weight: 'bonus' },
    ],
    keyPointsKo: [
      '벼락두통·신경학적 결손 동반 여부는 위험 두통 선별의 핵심 확인 항목.',
      '발열·경부 강직 동반 여부 확인이 중요한 정보 단서로 참고.',
      '과거 유사 두통과의 차이를 묻는 것이 감별 흐름에 도움.',
    ],
    commonPitfallsKo: [
      '벼락두통 여부 확인 누락',
      '신경학적 동반 증상 질문 생략',
      '수면·스트레스 등 유발 요인 미확인',
    ],
  },

  // ── 4. 병력청취: 호흡곤란 ──────────────────────────────────────────────────
  {
    id: 'osce-dyspnea',
    type: 'history',
    titleKo: '호흡곤란 환자 병력청취',
    scenarioKo:
      '62세 환자 B가 며칠 전부터 악화된 숨참으로 내원했습니다. 병력청취 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-dys-c1', textKo: '발병 시점·발생 속도 질문 항목', weight: 'critical' },
      { id: 'osce-dys-c2', textKo: '호흡곤란 정도·일상 활동 영향 질문 항목', weight: 'standard' },
      { id: 'osce-dys-c3', textKo: '체위 관련성 질문 항목 (좌위호흡·발작야간호흡)', weight: 'critical' },
      { id: 'osce-dys-c4', textKo: '악화·완화 요인 질문 항목 (운동·안정)', weight: 'standard' },
      { id: 'osce-dys-c5', textKo: '시간 경과·진행 양상 질문 항목', weight: 'standard' },
      { id: 'osce-dys-c6', textKo: '동반 증상 확인 항목 (흉통·기침·객담·부종)', weight: 'critical' },
      { id: 'osce-dys-c7', textKo: '발열·객혈 동반 여부 확인 항목', weight: 'standard' },
      { id: 'osce-dys-c8', textKo: '과거 호흡기·심장 질환력 질문 항목', weight: 'critical' },
      { id: 'osce-dys-c9', textKo: '약물력·알레르기 질문 항목', weight: 'standard' },
      { id: 'osce-dys-c10', textKo: '흡연력·직업력 질문 항목', weight: 'standard' },
      { id: 'osce-dys-c11', textKo: '최근 부동·장거리 이동 여부 확인 항목', weight: 'bonus' },
      { id: 'osce-dys-c12', textKo: '가족력 질문 항목', weight: 'bonus' },
    ],
    keyPointsKo: [
      '좌위호흡·발작야간호흡은 심인성 감별의 중요한 확인 항목.',
      '발병 속도(급성/만성)는 원인 범주 구분의 핵심 단서로 참고.',
      '부동·장거리 이동 여부는 색전 위험 단서로 참고.',
    ],
    commonPitfallsKo: [
      '체위 관련 호흡곤란 질문 누락',
      '흡연력·직업력 미확인',
      '동반 증상 묶음 확인 생략',
    ],
  },

  // ── 5. 병력청취: 요통 ──────────────────────────────────────────────────────
  {
    id: 'osce-back-pain',
    type: 'history',
    titleKo: '요통 환자 병력청취',
    scenarioKo:
      '45세 환자 A가 일주일 전부터 시작된 허리 통증으로 내원했습니다. 병력청취 항목을 확인합니다.',
    timeLimitMin: 7,
    checklist: [
      { id: 'osce-back-c1', textKo: '발병 시점·외상·유발 동작 질문 항목', weight: 'critical' },
      { id: 'osce-back-c2', textKo: '통증 위치·하지 방사 여부 질문 항목', weight: 'critical' },
      { id: 'osce-back-c3', textKo: '통증 양상·강도(NRS) 질문 항목', weight: 'standard' },
      { id: 'osce-back-c4', textKo: '악화·완화 요인 질문 항목 (자세·활동·휴식)', weight: 'standard' },
      { id: 'osce-back-c5', textKo: '주야간 통증 변화 질문 항목', weight: 'standard' },
      { id: 'osce-back-c6', textKo: '하지 위약·감각 이상 동반 확인 항목', weight: 'critical' },
      { id: 'osce-back-c7', textKo: '배뇨·배변 변화 동반 확인 항목 (마미증후군 단서)', weight: 'critical' },
      { id: 'osce-back-c8', textKo: '발열·체중감소·야간통 확인 항목 (적색 신호)', weight: 'critical' },
      { id: 'osce-back-c9', textKo: '과거 척추 질환·수술력 질문 항목', weight: 'standard' },
      { id: 'osce-back-c10', textKo: '약물력·알레르기 질문 항목', weight: 'standard' },
      { id: 'osce-back-c11', textKo: '직업·작업 자세 질문 항목', weight: 'bonus' },
      { id: 'osce-back-c12', textKo: '암·결핵 과거력 질문 항목', weight: 'bonus' },
    ],
    keyPointsKo: [
      '배뇨·배변 변화와 하지 위약은 응급 적색 신호 확인 항목.',
      '발열·체중감소·야간통은 비기계적 원인 단서로 참고.',
      '하지 방사 여부 확인이 신경근 침범 감별 흐름에 도움.',
    ],
    commonPitfallsKo: [
      '적색 신호(배뇨·배변·위약) 질문 누락',
      '직업·작업 자세 미확인',
      '하지 방사 양상 질문 생략',
    ],
  },

  // ── 6. 병력청취: 어지럼 ────────────────────────────────────────────────────
  {
    id: 'osce-dizziness',
    type: 'history',
    titleKo: '어지럼 환자 병력청취',
    scenarioKo:
      '70세 환자 B가 아침부터 시작된 어지럼으로 내원했습니다. 병력청취 항목을 확인합니다.',
    timeLimitMin: 7,
    checklist: [
      { id: 'osce-diz-c1', textKo: '어지럼 성격 구분 질문 항목 (회전성/실신감/불균형)', weight: 'critical' },
      { id: 'osce-diz-c2', textKo: '발병 시점·지속 시간 질문 항목', weight: 'standard' },
      { id: 'osce-diz-c3', textKo: '유발·완화 요인 질문 항목 (자세 변화·고개 돌림)', weight: 'critical' },
      { id: 'osce-diz-c4', textKo: '빈도·반복 양상 질문 항목', weight: 'standard' },
      { id: 'osce-diz-c5', textKo: '청각 증상 동반 확인 항목 (이명·청력저하)', weight: 'standard' },
      { id: 'osce-diz-c6', textKo: '신경학적 동반 증상 확인 항목 (복시·구음·위약)', weight: 'critical' },
      { id: 'osce-diz-c7', textKo: '실신·전실신 동반 여부 확인 항목', weight: 'standard' },
      { id: 'osce-diz-c8', textKo: '과거력 질문 항목 (고혈압·당뇨·부정맥)', weight: 'standard' },
      { id: 'osce-diz-c9', textKo: '약물력 질문 항목 (혈압약·이뇨제·진정제)', weight: 'critical' },
      { id: 'osce-diz-c10', textKo: '낙상·외상 여부 확인 항목', weight: 'standard' },
      { id: 'osce-diz-c11', textKo: '수분 섭취·식사 상태 질문 항목', weight: 'bonus' },
      { id: 'osce-diz-c12', textKo: '사회력 질문 항목 (음주)', weight: 'bonus' },
    ],
    keyPointsKo: [
      '어지럼의 성격 구분이 중추·말초 감별의 첫 단서로 참고.',
      '신경학적 동반 증상은 중추성 원인 선별의 핵심 확인 항목.',
      '복용 약물은 어지럼 유발 요인 단서로 참고.',
    ],
    commonPitfallsKo: [
      '어지럼 성격 구분 질문 누락',
      '약물력(특히 혈압약·진정제) 미확인',
      '신경학적 동반 증상 확인 생략',
    ],
  },

  // ── 7. 의사소통: 금연 상담 ─────────────────────────────────────────────────
  {
    id: 'osce-smoking-counsel',
    type: 'communication',
    titleKo: '금연 상담 의사소통',
    scenarioKo:
      '50세 환자 A에게 금연 상담을 진행하는 의사소통 스테이션입니다. 단계별 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-smk-c1', textKo: '흡연 현황 파악 항목 (양·기간·니코틴 의존도)', weight: 'critical' },
      { id: 'osce-smk-c2', textKo: '금연 준비도·동기 단계 확인 항목', weight: 'critical' },
      { id: 'osce-smk-c3', textKo: '과거 금연 시도·실패 경험 청취 항목', weight: 'standard' },
      { id: 'osce-smk-c4', textKo: '환자 우려·장애 요인 경청 항목', weight: 'standard' },
      { id: 'osce-smk-c5', textKo: '흡연의 건강 영향 정보 제공 항목', weight: 'standard' },
      { id: 'osce-smk-c6', textKo: '금연의 이점 정보 제공 항목', weight: 'standard' },
      { id: 'osce-smk-c7', textKo: '금연 지원 자원 안내 항목 (금연클리닉·상담전화)', weight: 'critical' },
      { id: 'osce-smk-c8', textKo: '환자 자율성 존중·공감 표현 항목', weight: 'standard' },
      { id: 'osce-smk-c9', textKo: '추후 관리·재방문 안내 항목', weight: 'standard' },
      { id: 'osce-smk-c10', textKo: '이해도 확인·요약 항목 (teach-back)', weight: 'bonus' },
    ],
    keyPointsKo: [
      '동기 단계 확인이 상담 방향 설정의 핵심 흐름.',
      '5A(Ask-Advise-Assess-Assist-Arrange) 구조를 따르는 것이 참고 흐름.',
      '환자 자율성 존중과 공감 표현이 의사소통 점수의 핵심.',
    ],
    commonPitfallsKo: [
      '일방적 정보 전달·환자 경청 부족',
      '금연 준비도 확인 생략',
      '지원 자원 안내 누락',
    ],
  },

  // ── 8. 의사소통: 투약 안내 설명 ────────────────────────────────────────────
  {
    id: 'osce-medication-explain',
    type: 'communication',
    titleKo: '투약 안내 설명 의사소통',
    scenarioKo:
      '65세 환자 B에게 새로 시작한 경구약 복용 방법을 설명하는 의사소통 스테이션입니다.',
    timeLimitMin: 7,
    checklist: [
      { id: 'osce-med-c1', textKo: '약물 이름·용도 설명 항목', weight: 'critical' },
      { id: 'osce-med-c2', textKo: '복용 방법·용량·시간 설명 항목', weight: 'critical' },
      { id: 'osce-med-c3', textKo: '식전·식후 등 복용 시점 안내 항목', weight: 'standard' },
      { id: 'osce-med-c4', textKo: '복용 누락 시 대처 안내 항목', weight: 'standard' },
      { id: 'osce-med-c5', textKo: '흔한 부작용 정보 제공 항목', weight: 'critical' },
      { id: 'osce-med-c6', textKo: '주의해야 할 상호작용·음식 안내 항목', weight: 'standard' },
      { id: 'osce-med-c7', textKo: '보관 방법 안내 항목', weight: 'bonus' },
      { id: 'osce-med-c8', textKo: '환자 질문 기회 제공·경청 항목', weight: 'standard' },
      { id: 'osce-med-c9', textKo: '쉬운 용어 사용·눈높이 설명 항목', weight: 'standard' },
      { id: 'osce-med-c10', textKo: '이해도 확인·요약 항목 (teach-back)', weight: 'critical' },
    ],
    keyPointsKo: [
      '쉬운 용어와 눈높이 설명이 의사소통 점수의 핵심.',
      'teach-back으로 환자의 이해를 확인하는 흐름이 참고에 유용.',
      '부작용 정보는 사실 전달 형태로 제공하는 것이 참고.',
    ],
    commonPitfallsKo: [
      '전문 용어 과다 사용',
      '이해도 확인(teach-back) 누락',
      '복용 누락 시 대처 안내 생략',
    ],
  },

  // ── 9. 의사소통: 검사 결과 설명 ────────────────────────────────────────────
  {
    id: 'osce-result-explain',
    type: 'communication',
    titleKo: '검사 결과 설명 의사소통',
    scenarioKo:
      '40세 환자 A에게 추가 검사가 필요한 결과를 설명하는 의사소통 스테이션입니다. SPIKES 구조를 참고합니다.',
    timeLimitMin: 10,
    checklist: [
      { id: 'osce-res-c1', textKo: '환경 준비·자기소개 항목 (Setting)', weight: 'standard' },
      { id: 'osce-res-c2', textKo: '환자의 인지·기대 파악 항목 (Perception)', weight: 'critical' },
      { id: 'osce-res-c3', textKo: '설명 수위 동의 확인 항목 (Invitation)', weight: 'standard' },
      { id: 'osce-res-c4', textKo: '핵심 결과 정보 전달 항목 (Knowledge)', weight: 'critical' },
      { id: 'osce-res-c5', textKo: '쉬운 용어·단계적 전달 항목', weight: 'standard' },
      { id: 'osce-res-c6', textKo: '환자 감정 인지·공감 항목 (Empathy)', weight: 'critical' },
      { id: 'osce-res-c7', textKo: '침묵 허용·감정 반응 경청 항목', weight: 'standard' },
      { id: 'osce-res-c8', textKo: '다음 단계·추가 검사 안내 항목 (Strategy)', weight: 'standard' },
      { id: 'osce-res-c9', textKo: '질문 기회 제공·연락처 안내 항목', weight: 'standard' },
      { id: 'osce-res-c10', textKo: '이해도 확인·요약 항목', weight: 'bonus' },
    ],
    keyPointsKo: [
      'SPIKES 6단계를 따르는 것이 나쁜 소식 전달의 참고 구조.',
      '환자의 인지(Perception)를 먼저 파악하는 흐름이 핵심.',
      '감정 인지와 공감 표현이 의사소통 점수의 큰 비중.',
    ],
    commonPitfallsKo: [
      '환자 인지 파악 없이 정보 전달부터 시작',
      '공감 표현·침묵 허용 부족',
      '한꺼번에 많은 정보 전달',
    ],
  },

  // ── 10. 신체진찰: 복부 진찰 station ────────────────────────────────────────
  {
    id: 'osce-abd-exam',
    type: 'physical',
    titleKo: '복부 진찰 스테이션',
    scenarioKo:
      '35세 환자 B의 복부 진찰을 수행하는 스테이션입니다. 시진→청진→타진→촉진 순서로 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-abe-c1', textKo: '손위생·자기소개·환자 동의 확인 항목', weight: 'critical' },
      { id: 'osce-abe-c2', textKo: '환자 자세·복벽 이완 준비 확인 항목', weight: 'standard' },
      { id: 'osce-abe-c3', textKo: '복부 윤곽·흉터·박동 시진 항목', weight: 'standard' },
      { id: 'osce-abe-c4', textKo: '장음 청진 항목 (촉진 전 순서)', weight: 'critical' },
      { id: 'osce-abe-c5', textKo: '복부 혈관 잡음 청진 항목', weight: 'standard' },
      { id: 'osce-abe-c6', textKo: '복부 전반 타진음 확인 항목', weight: 'standard' },
      { id: 'osce-abe-c7', textKo: '간 경계 타진 확인 항목', weight: 'standard' },
      { id: 'osce-abe-c8', textKo: '얕은 촉진으로 압통·강직 확인 항목', weight: 'critical' },
      { id: 'osce-abe-c9', textKo: '깊은 촉진으로 종괴 확인 항목', weight: 'standard' },
      { id: 'osce-abe-c10', textKo: '간·비장 촉진 확인 항목', weight: 'standard' },
      { id: 'osce-abe-c11', textKo: '반발통·복막 자극 징후 확인 항목', weight: 'critical' },
      { id: 'osce-abe-c12', textKo: '환자 통증 부위 마지막 촉진 배려 항목', weight: 'bonus' },
    ],
    keyPointsKo: [
      '복부는 시진→청진→타진→촉진 순서가 채점의 핵심 흐름.',
      '통증 부위를 가장 마지막에 촉진하는 배려가 점수 단서로 참고.',
      '손위생·환자 동의 확인이 스테이션 시작의 필수 항목.',
    ],
    commonPitfallsKo: [
      '청진보다 촉진을 먼저 하는 순서 오류',
      '손위생·환자 동의 확인 생략',
      '통증 부위를 먼저 촉진해 환자 불편 유발',
    ],
  },

  // ── 11. 신체진찰: 심장 진찰 station ────────────────────────────────────────
  {
    id: 'osce-cardiac-exam',
    type: 'physical',
    titleKo: '심장 진찰 스테이션',
    scenarioKo:
      '58세 환자 A의 심장 진찰을 수행하는 스테이션입니다. 시진→촉진→청진 순서로 항목을 확인합니다.',
    timeLimitMin: 8,
    checklist: [
      { id: 'osce-cae-c1', textKo: '손위생·자기소개·환자 동의 확인 항목', weight: 'critical' },
      { id: 'osce-cae-c2', textKo: '환자 자세·상체 각도 준비 확인 항목', weight: 'standard' },
      { id: 'osce-cae-c3', textKo: '전흉벽 박동·흉터 시진 항목', weight: 'standard' },
      { id: 'osce-cae-c4', textKo: '경정맥압(JVP) 관찰 항목', weight: 'standard' },
      { id: 'osce-cae-c5', textKo: '심첨박동(PMI) 촉진 항목', weight: 'critical' },
      { id: 'osce-cae-c6', textKo: '진동(thrill)·거상(heave) 촉진 항목', weight: 'standard' },
      { id: 'osce-cae-c7', textKo: '4개 판막 청진 부위 순서 확인 항목', weight: 'critical' },
      { id: 'osce-cae-c8', textKo: '제1·제2 심음(S1/S2) 청진 항목', weight: 'critical' },
      { id: 'osce-cae-c9', textKo: '심잡음·추가 심음 청진 항목', weight: 'standard' },
      { id: 'osce-cae-c10', textKo: '말초맥박 좌우 대칭 촉진 항목', weight: 'standard' },
      { id: 'osce-cae-c11', textKo: '하지 부종 확인 항목', weight: 'standard' },
      { id: 'osce-cae-c12', textKo: '좌측 와위 활용 심첨 청진 배려 항목', weight: 'bonus' },
    ],
    keyPointsKo: [
      '4개 판막 청진 부위를 순서대로 확인하는 흐름이 채점의 핵심.',
      '심첨박동 촉진은 좌측 와위 활용이 참고에 도움.',
      '손위생·환자 동의 확인이 스테이션 시작의 필수 항목.',
    ],
    commonPitfallsKo: [
      '판막 청진 부위 순서 누락',
      '경정맥압·말초맥박 확인 생략',
      '손위생·환자 동의 확인 생략',
    ],
  },

  // ── 12. 술기: 손위생·무균술 체크리스트 ─────────────────────────────────────
  {
    id: 'osce-hand-hygiene',
    type: 'skill',
    titleKo: '손위생·무균술 술기 체크리스트',
    scenarioKo:
      '술기 스테이션에서 환자 A 접촉 전 손위생과 멸균 장갑 착용 과정을 단계별로 확인합니다.',
    timeLimitMin: 5,
    checklist: [
      { id: 'osce-hh-c1', textKo: '손위생 시점 인식 확인 항목 (5 moments)', weight: 'critical' },
      { id: 'osce-hh-c2', textKo: '반지·시계·장신구 제거 확인 항목', weight: 'standard' },
      { id: 'osce-hh-c3', textKo: '손소독제 적정량 확보 확인 항목', weight: 'standard' },
      { id: 'osce-hh-c4', textKo: '손바닥·손등 문지름 단계 확인 항목', weight: 'standard' },
      { id: 'osce-hh-c5', textKo: '손가락 사이·손끝 문지름 단계 확인 항목', weight: 'critical' },
      { id: 'osce-hh-c6', textKo: '엄지·손목 문지름 단계 확인 항목', weight: 'standard' },
      { id: 'osce-hh-c7', textKo: '충분한 마찰 시간 확인 항목 (약 20–30초)', weight: 'critical' },
      { id: 'osce-hh-c8', textKo: '멸균 장갑 포장 개봉 무균 확인 항목', weight: 'standard' },
      { id: 'osce-hh-c9', textKo: '장갑 외면 비접촉 착용 단계 확인 항목', weight: 'critical' },
      { id: 'osce-hh-c10', textKo: '오염 시 교체·무균 영역 유지 확인 항목', weight: 'standard' },
    ],
    keyPointsKo: [
      '손위생 5 moments 인식이 술기 평가의 핵심 확인 항목.',
      '손가락 사이·손끝은 자주 누락되는 부위로 참고.',
      '멸균 장갑 외면 비접촉 유지가 무균술의 핵심.',
    ],
    commonPitfallsKo: [
      '손가락 사이·손끝 문지름 누락',
      '마찰 시간 부족',
      '멸균 장갑 외면 접촉으로 무균 영역 오염',
    ],
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

/** 유형별 스테이션 반환. 'all' 이면 전체 반환. */
export function getStationsByType(type: StationType | 'all'): OsceStation[] {
  if (type === 'all') return OSCE_STATIONS;
  return OSCE_STATIONS.filter((s) => s.type === type);
}

/** 제목·시나리오·체크리스트 텍스트 기준 검색. 빈 쿼리는 전체 반환. */
export function searchStations(query: string): OsceStation[] {
  const q = query.trim().toLowerCase();
  if (!q) return OSCE_STATIONS;
  return OSCE_STATIONS.filter((s) => {
    const haystack = [
      s.titleKo,
      s.scenarioKo,
      STATION_TYPE_META[s.type].labelKo,
      ...s.checklist.map((c) => c.textKo),
      ...s.keyPointsKo,
      ...s.commonPitfallsKo,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
