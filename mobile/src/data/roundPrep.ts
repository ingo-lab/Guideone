/**
 * DR08 — 교수 라운드 프렙 데이터 (Professor Round Prep)
 *
 * 설계 원칙:
 *   - 완전 오프라인 번들 데이터. DB / 백엔드 호출 없음.
 *   - F250: 모든 항목 텍스트는 정보형/명사형만.
 *     "처방"/"투여"/"시행"/"권고"/"진단" 절대 X.
 *     "확인 항목", "준비 참고", "참고 사항" 형태 사용.
 *   - 12개 템플릿 × 8-15개 준비 항목 × 3-5개 빈출 질문.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type PrepCategory = 'general' | 'condition-specific' | 'post-op' | 'icu';

export interface RoundPrepItem {
  id: string;
  text: string;
  priority: 'essential' | 'recommended' | 'nice-to-have';
  dataSource?: string;
}

export interface ProfessorQuestion {
  id: string;
  questionKo: string;
  expectedTopics: string[];
  tipKo: string;
}

export interface RoundPrepTemplate {
  id: string;
  titleKo: string;
  specialty: string;
  category: PrepCategory;
  descriptionKo: string;
  prepItems: RoundPrepItem[];
  commonQuestions: ProfessorQuestion[];
  timeEstimateMin: number;
}

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------

export const ROUND_PREP_TEMPLATES: RoundPrepTemplate[] = [
  // ── 1. 일반 내과 회진 ──────────────────────────────────────────────────────
  {
    id: 'rp-001',
    titleKo: '일반 내과 회진 준비',
    specialty: 'im',
    category: 'general',
    descriptionKo: '내과 일반 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 10,
    prepItems: [
      {
        id: 'rp-001-01',
        text: '활력 징후 최근 8시간 추이 (BP / HR / RR / BT / SpO₂) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-001-02',
        text: '24시간 Intake / Output 수치 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-001-03',
        text: '오늘 아침 lab 결과 (CBC, BMP, 관련 수치) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-001-04',
        text: '전일 대비 lab 변화 추이 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-001-05',
        text: '현재 투약 중인 주요 약물 목록 및 최근 변경 사항 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 처방 목록',
      },
      {
        id: 'rp-001-06',
        text: '진행 중인 consult 결과 및 회신 내용 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 컨설트 기록',
      },
      {
        id: 'rp-001-07',
        text: '영상 검사 (X-ray / CT / MRI) 최근 결과 및 변화 여부',
        priority: 'recommended',
        dataSource: 'EMR 영상 판독',
      },
      {
        id: 'rp-001-08',
        text: '환자 주관적 증상 변화 (통증 NRS, 호흡곤란 등) 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-001-09',
        text: '오늘 계획된 검사 일정 파악 여부',
        priority: 'recommended',
        dataSource: 'EMR 오더 목록',
      },
      {
        id: 'rp-001-10',
        text: '혈당 모니터링 결과 (해당 환자) 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR 혈당 기록',
      },
      {
        id: 'rp-001-11',
        text: '수면 및 식욕 상태 파악 여부',
        priority: 'nice-to-have',
        dataSource: '간호기록',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-001-q1',
        questionKo: '어제 대비 lab 변화가 어떻습니까?',
        expectedTopics: ['CBC 변화', 'BMP 변화', 'CRP / ESR 추이', '신기능 수치'],
        tipKo: '수치 자체보다 추이와 임상 의미를 함께 파악하는 것이 중요한 참고 사항입니다.',
      },
      {
        id: 'rp-001-q2',
        questionKo: 'I/O 밸런스는 어떻게 됩니까?',
        expectedTopics: ['24시간 섭취량', '소변량', '드레인 출력', '부종 여부'],
        tipKo: '24시간 합계 외에 8시간 단위 세부 내역도 확인하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-001-q3',
        questionKo: '환자의 증상 변화가 있었습니까?',
        expectedTopics: ['주증상 호전/악화', '새로운 증상 발생', '통증 NRS 변화'],
        tipKo: '환자 직접 면담 내용과 간호기록 내용을 비교하여 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-001-q4',
        questionKo: '현재 항생제/주요 약물 반응은 어떻습니까?',
        expectedTopics: ['발열 반응', 'CRP 추이', '부작용 여부', '예상 투여 기간'],
        tipKo: '항생제 start date와 현재 day를 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-001-q5',
        questionKo: '컨설트 결과는 어떻게 되었습니까?',
        expectedTopics: ['컨설트 요청 사유', '컨설트 회신 내용', '추가 검사 계획'],
        tipKo: '컨설트 회신이 없는 경우 요청 시간과 현재 상황을 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 2. 일반 외과 회진 ──────────────────────────────────────────────────────
  {
    id: 'rp-002',
    titleKo: '일반 외과 회진 준비',
    specialty: 'sx',
    category: 'general',
    descriptionKo: '외과 일반 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 8,
    prepItems: [
      {
        id: 'rp-002-01',
        text: '상처 상태 (발적, 삼출물, 봉합 상태) 확인 여부',
        priority: 'essential',
        dataSource: '직접 확인 / 간호기록',
      },
      {
        id: 'rp-002-02',
        text: '드레인 위치별 출력량 및 성상 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-002-03',
        text: '활력 징후 추이 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-002-04',
        text: 'NPO 상태 및 식이 재개 가능성 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 오더',
      },
      {
        id: 'rp-002-05',
        text: '보행 시작 여부 및 이동 능력 확인 여부',
        priority: 'essential',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-002-06',
        text: '통증 NRS 수치 및 진통제 효과 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-002-07',
        text: '장음 (bowel sound) 청진 여부 및 가스 통과 확인 여부',
        priority: 'recommended',
        dataSource: '직접 확인',
      },
      {
        id: 'rp-002-08',
        text: '오늘 아침 lab (CBC, LFT, 전해질) 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-002-09',
        text: 'Foley catheter 유무 및 소변량 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-002-10',
        text: '퇴원 가능 여부 기준 항목 파악 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-002-q1',
        questionKo: '상처 상태는 어떻습니까?',
        expectedTopics: ['창상 발적/부종', '삼출물 성상', '봉합 상태', '드레인 출력'],
        tipKo: '사진 기록이 있으면 전일 대비 변화를 비교하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-002-q2',
        questionKo: '언제 식이를 재개할 수 있을 것 같습니까?',
        expectedTopics: ['장음 상태', '가스 통과 여부', 'NPO 유지 사유'],
        tipKo: '수술 종류에 따른 일반적인 식이 재개 시점을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-002-q3',
        questionKo: '드레인 제거는 언제 고려할 수 있을까요?',
        expectedTopics: ['드레인 출력량 추이', '성상 변화', '수술 후 경과일'],
        tipKo: '드레인 출력량과 성상을 날짜별로 정리하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-002-q4',
        questionKo: '통증 조절이 적절하게 되고 있습니까?',
        expectedTopics: ['NRS 수치 변화', '진통제 종류', '부작용 여부'],
        tipKo: '안정 시와 움직임 시 NRS를 구분하여 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 3. 수술 후 회진 ───────────────────────────────────────────────────────
  {
    id: 'rp-003',
    titleKo: '수술 후 회진 준비 (POD)',
    specialty: 'sx',
    category: 'post-op',
    descriptionKo: '수술 후 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 12,
    prepItems: [
      {
        id: 'rp-003-01',
        text: 'Op note 핵심 내용 (수술명, 특이 소견, intra-op 사건) 파악 여부',
        priority: 'essential',
        dataSource: 'EMR Op note',
      },
      {
        id: 'rp-003-02',
        text: '수술 후 경과일 (POD#) 파악 여부',
        priority: 'essential',
        dataSource: 'EMR',
      },
      {
        id: 'rp-003-03',
        text: '수술 후 합병증 징후 (발열, 빈맥, 저혈압) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-003-04',
        text: 'JP drain / Hemovac 출력량 및 성상 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-003-05',
        text: '식이 진행 단계 (NPO / 물 / 유동식 / 일반식) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 오더',
      },
      {
        id: 'rp-003-06',
        text: 'DVT 예방 조치 (Heparin, 압박 스타킹, 조기 보행) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 오더 / 간호기록',
      },
      {
        id: 'rp-003-07',
        text: '수술 전후 lab 비교 (Hb, 전해질, 간기능) 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-003-08',
        text: 'Foley catheter 유지 여부 및 소변량 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-003-09',
        text: '통증 NRS 및 PCA 사용량 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-003-10',
        text: '조기 보행 시작 여부 및 보행 거리 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-003-11',
        text: '수술 부위 영상 검사 결과 (해당 시) 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR 영상 판독',
      },
      {
        id: 'rp-003-12',
        text: '예상 퇴원 목표일 파악 여부',
        priority: 'nice-to-have',
        dataSource: '주치의 계획',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-003-q1',
        questionKo: '수술 중 특이 소견이 있었습니까?',
        expectedTopics: ['Op note 핵심 내용', 'Intra-op 특이 사항', '예상치 못한 소견'],
        tipKo: 'Op note를 미리 읽고 수술 경과를 요약하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-003-q2',
        questionKo: '합병증 가능성이 있는 징후가 보입니까?',
        expectedTopics: ['발열 패턴', '드레인 출력 변화', '복부 소견', '감염 지표'],
        tipKo: '수술 종류별 주요 합병증 timeline을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-003-q3',
        questionKo: 'DVT 예방은 어떻게 하고 있습니까?',
        expectedTopics: ['항응고제 투여 여부', '압박 스타킹', '조기 보행 횟수'],
        tipKo: 'DVT 위험도 평가 도구(Caprini score) 참고 내용을 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-003-q4',
        questionKo: '식이 진행이 가능한 상태입니까?',
        expectedTopics: ['장음 회복', '가스 통과', 'NPO 지속 여부', '오심/구토'],
        tipKo: '수술 종류에 따른 일반적인 식이 재개 기준을 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 4. 응급의학과 회진 ────────────────────────────────────────────────────
  {
    id: 'rp-004',
    titleKo: '응급의학과 회진 준비',
    specialty: 'er',
    category: 'general',
    descriptionKo: '응급의학과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 7,
    prepItems: [
      {
        id: 'rp-004-01',
        text: '주요 호소 증상 및 내원 경위 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 응급 기록',
      },
      {
        id: 'rp-004-02',
        text: '내원 당시 트리아지 등급 및 근거 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 트리아지 기록',
      },
      {
        id: 'rp-004-03',
        text: '현재까지 완료된 검사 결과 및 판독 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-004-04',
        text: '현재 활력 징후 추이 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-004-05',
        text: '예상 처분 방향 (입원 / 귀가 / 전원) 파악 여부',
        priority: 'essential',
        dataSource: '주치의 판단 / EMR',
      },
      {
        id: 'rp-004-06',
        text: '즉각 보고 필요 위험 징후 여부 확인',
        priority: 'essential',
        dataSource: 'EMR / 직접 확인',
      },
      {
        id: 'rp-004-07',
        text: '현재 투약 중인 약물 및 알레르기 이력 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 처방 기록',
      },
      {
        id: 'rp-004-08',
        text: '내원 후 증상 변화 방향 (호전 / 악화 / 유지) 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-004-09',
        text: '보호자 파악 여부 및 연락 가능 여부',
        priority: 'nice-to-have',
        dataSource: '직접 확인',
      },
      {
        id: 'rp-004-10',
        text: '과거 내원 이력 및 기저 질환 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR 과거 기록',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-004-q1',
        questionKo: '이 환자의 주호소와 응급도를 요약해보세요.',
        expectedTopics: ['주요 증상', '발생 시점', '트리아지 등급', '활력 징후'],
        tipKo: '1-2문장 요약 후 세부 내용을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-004-q2',
        questionKo: '감별 가능한 원인 목록을 이야기해보세요.',
        expectedTopics: ['주요 감별 가능 원인 나열', '각 가능성 근거', '배제된 원인 이유'],
        tipKo: '가장 위험한 가능성을 먼저 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-004-q3',
        questionKo: '이 환자를 어떻게 할 계획입니까?',
        expectedTopics: ['입원/귀가 기준', '추가 검사 계획', '팔로업 계획'],
        tipKo: '처분 계획과 그 근거를 함께 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-004-q4',
        questionKo: '이 검사 결과의 임상적 의미가 무엇입니까?',
        expectedTopics: ['수치의 정상 범위 참고', '임상 맥락 해석', '추가 검사 필요성'],
        tipKo: '수치 자체와 임상 맥락을 연결하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 5. 소아과 회진 ───────────────────────────────────────────────────────
  {
    id: 'rp-005',
    titleKo: '소아과 회진 준비',
    specialty: 'peds',
    category: 'general',
    descriptionKo: '소아과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 10,
    prepItems: [
      {
        id: 'rp-005-01',
        text: '체중 (오늘 / 입원 시 / 평소 percentile) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-005-02',
        text: '수유량 / 식이 섭취량 확인 여부 (연령별 기준 참고)',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-005-03',
        text: '활력 징후 (연령별 정상 범위 기준) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-005-04',
        text: '성장 곡선 위치 (키 / 체중 percentile) 파악 여부',
        priority: 'essential',
        dataSource: 'EMR / 성장 차트',
      },
      {
        id: 'rp-005-05',
        text: '예방접종 이력 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR / 예방접종 기록',
      },
      {
        id: 'rp-005-06',
        text: '발달 단계 이정표 도달 여부 확인 (해당 연령)',
        priority: 'recommended',
        dataSource: '보호자 면담 / EMR',
      },
      {
        id: 'rp-005-07',
        text: '활동성 및 보챔 정도 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-005-08',
        text: '소변 횟수 및 색상 확인 여부 (탈수 지표)',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-005-09',
        text: '관련 lab (CBC, CRP, 소변 검사 등) 결과 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-005-10',
        text: '가족력 및 형제 이환 여부 파악 여부',
        priority: 'nice-to-have',
        dataSource: '보호자 면담',
      },
      {
        id: 'rp-005-11',
        text: '보호자 이해도 및 불안 정도 파악 여부',
        priority: 'nice-to-have',
        dataSource: '직접 확인',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-005-q1',
        questionKo: '체중 변화가 어떻습니까?',
        expectedTopics: ['입원 전/후 체중', '탈수 정도 추정', 'percentile 위치'],
        tipKo: '소아 체중의 정상 범위를 연령별로 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-005-q2',
        questionKo: '수유/식이 상태는 어떻습니까?',
        expectedTopics: ['섭취량', '수유 횟수', '구토 여부', '연령별 적정량'],
        tipKo: '연령별 수유량 참고치를 미리 파악하는 것이 중요한 참고 사항입니다.',
      },
      {
        id: 'rp-005-q3',
        questionKo: '발달 이정표 도달 상태는 어떻습니까?',
        expectedTopics: ['해당 연령 발달 목표', '도달 여부', '지연 의심 항목'],
        tipKo: '연령별 발달 이정표를 참고하는 것이 유용한 참고 사항입니다.',
      },
      {
        id: 'rp-005-q4',
        questionKo: '예방접종은 모두 맞았습니까?',
        expectedTopics: ['예방접종 현황', '미접종 항목', '따라잡기 접종 가능성'],
        tipKo: '국가 예방접종 일정표를 미리 확인하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 6. 산부인과 회진 ──────────────────────────────────────────────────────
  {
    id: 'rp-006',
    titleKo: '산부인과 회진 준비',
    specialty: 'obgy',
    category: 'general',
    descriptionKo: '산부인과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 10,
    prepItems: [
      {
        id: 'rp-006-01',
        text: '임신 주수 (GA: gestational age) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR',
      },
      {
        id: 'rp-006-02',
        text: '태아 심박수 (FHR) 패턴 확인 여부',
        priority: 'essential',
        dataSource: 'EMR / NST 기록',
      },
      {
        id: 'rp-006-03',
        text: '주요 lab 수치 추이 (CBC, 소변 단백, 혈압 패턴) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-006-04',
        text: '분만 계획 및 현재 진행 단계 파악 여부',
        priority: 'essential',
        dataSource: 'EMR / 주치의',
      },
      {
        id: 'rp-006-05',
        text: '임신 합병증 여부 (전치태반, 전자간증, 조기진통 등) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR',
      },
      {
        id: 'rp-006-06',
        text: '활력 징후 추이 (혈압 변화 포함) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-006-07',
        text: '자궁 수축 패턴 및 빈도 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR / 태아감시 기록',
      },
      {
        id: 'rp-006-08',
        text: '초음파 소견 (최근 검사 기준) 파악 여부',
        priority: 'recommended',
        dataSource: 'EMR 영상 기록',
      },
      {
        id: 'rp-006-09',
        text: '산전 진찰 이력 및 이전 임신력 파악 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-006-q1',
        questionKo: '현재 태아 상태는 어떻습니까?',
        expectedTopics: ['FHR 패턴', 'NST 결과', '태동 여부'],
        tipKo: 'NST 결과 해석 기준을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-006-q2',
        questionKo: '혈압 추이와 단백뇨 결과는 어떻습니까?',
        expectedTopics: ['혈압 측정값 추이', '소변 단백 수치', '부종 여부'],
        tipKo: '전자간증 관련 기준 참고 내용을 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-006-q3',
        questionKo: '분만 계획이 어떻게 됩니까?',
        expectedTopics: ['예정일', '분만 방식', '고려 사항'],
        tipKo: '현재 임신 상태에서의 분만 기준을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-006-q4',
        questionKo: '현재 투약 중인 약물은 무엇이 있습니까?',
        expectedTopics: ['임신 중 투약 현황', '태아 안전성 고려', '복용 목적'],
        tipKo: '임신 중 약물 안전성 범주를 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 7. 정신건강의학과 회진 ────────────────────────────────────────────────
  {
    id: 'rp-007',
    titleKo: '정신건강의학과 회진 준비',
    specialty: 'psych',
    category: 'general',
    descriptionKo: '정신건강의학과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 10,
    prepItems: [
      {
        id: 'rp-007-01',
        text: '정신상태 검사 (MSE) 주요 항목 확인 여부 (외관, 행동, 언어, 감정, 사고)',
        priority: 'essential',
        dataSource: '직접 관찰 / 간호기록',
      },
      {
        id: 'rp-007-02',
        text: '수면 패턴 (취침 시간, 중간 각성, 기상 시간) 확인 여부',
        priority: 'essential',
        dataSource: '간호기록',
      },
      {
        id: 'rp-007-03',
        text: '자해 / 자살 사고 현재 상태 및 강도 확인 여부',
        priority: 'essential',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-007-04',
        text: '약물 순응도 (복용 여부 및 거부 사례) 확인 여부',
        priority: 'essential',
        dataSource: '간호기록',
      },
      {
        id: 'rp-007-05',
        text: '행동 관찰 기록 (공격성, 위축, 흥분 등) 확인 여부',
        priority: 'essential',
        dataSource: '간호기록',
      },
      {
        id: 'rp-007-06',
        text: '식욕 및 식이 섭취 상태 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록',
      },
      {
        id: 'rp-007-07',
        text: '활동 참여 여부 (집단 프로그램, 작업 치료) 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 치료팀',
      },
      {
        id: 'rp-007-08',
        text: '현재 정신과 약물 목록 및 최근 변경 사항 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 약물 목록',
      },
      {
        id: 'rp-007-09',
        text: '보호자 면담 내용 파악 여부',
        priority: 'nice-to-have',
        dataSource: '간호기록 / 직접 확인',
      },
      {
        id: 'rp-007-10',
        text: '입원 이후 기분 / 증상 변화 추이 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR / 간호기록',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-007-q1',
        questionKo: '오늘 환자의 정신상태 평가 결과를 이야기해보세요.',
        expectedTopics: ['외관 / 행동', '언어 / 사고', '기분 / 감정', '인식 / 판단'],
        tipKo: 'MSE의 각 항목을 순서대로 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-007-q2',
        questionKo: '자해 위험도는 어떻습니까?',
        expectedTopics: ['현재 사고 여부', '계획 여부', '위험 요인', '보호 요인'],
        tipKo: '자살 위험도 평가 도구를 미리 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-007-q3',
        questionKo: '약물 반응이 어떻습니까?',
        expectedTopics: ['증상 변화', '부작용 여부', '순응도'],
        tipKo: '약물 시작 날짜와 증상 변화 시점을 연관 짓는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-007-q4',
        questionKo: '퇴원 기준에 어느 정도 근접해 있습니까?',
        expectedTopics: ['현재 증상 수준', '퇴원 기준 항목', '사회적 지지 체계'],
        tipKo: '퇴원 후 지지 체계 파악이 중요한 참고 사항입니다.',
      },
    ],
  },

  // ── 8. 신경과 회진 ───────────────────────────────────────────────────────
  {
    id: 'rp-008',
    titleKo: '신경과 회진 준비',
    specialty: 'neuro',
    category: 'general',
    descriptionKo: '신경과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 12,
    prepItems: [
      {
        id: 'rp-008-01',
        text: '신경학적 검사 주요 소견 확인 여부 (의식, 운동, 감각, 반사)',
        priority: 'essential',
        dataSource: '직접 검사 / 간호기록',
      },
      {
        id: 'rp-008-02',
        text: 'GCS (Glasgow Coma Scale) 점수 및 변화 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-008-03',
        text: 'NIHSS (뇌졸중 해당 환자) 점수 및 변화 확인 여부',
        priority: 'essential',
        dataSource: 'EMR',
      },
      {
        id: 'rp-008-04',
        text: '최근 영상 검사 (MRI, CT) 소견 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 영상 판독',
      },
      {
        id: 'rp-008-05',
        text: '경련 발생 여부 및 발작 기록 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-008-06',
        text: '활력 징후 추이 (혈압 관리 포함) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-008-07',
        text: '재활 치료 시작 여부 및 진행 상태 확인 여부',
        priority: 'recommended',
        dataSource: '재활팀 / EMR',
      },
      {
        id: 'rp-008-08',
        text: '연하 기능 평가 여부 (흡인 위험 환자)',
        priority: 'recommended',
        dataSource: 'EMR / 언어치료팀',
      },
      {
        id: 'rp-008-09',
        text: 'EEG 검사 결과 확인 여부 (해당 환자)',
        priority: 'nice-to-have',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-008-10',
        text: '두통 / 어지럼 특성 변화 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록 / 직접 확인',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-008-q1',
        questionKo: '신경학적 검사 결과를 요약해보세요.',
        expectedTopics: ['의식 수준', '운동 기능', '감각 기능', '반사 이상'],
        tipKo: '전날 검사 결과와 비교하여 변화를 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-008-q2',
        questionKo: 'NIHSS / GCS 점수가 어떻게 됩니까?',
        expectedTopics: ['현재 점수', '이전 점수 대비 변화', '점수 의미'],
        tipKo: '점수 변화와 임상 소견을 연관 짓는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-008-q3',
        questionKo: '영상 소견이 어떻게 됩니까?',
        expectedTopics: ['병변 위치', '크기 변화', '새로운 소견'],
        tipKo: '이전 영상과 비교 분석 내용을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-008-q4',
        questionKo: '경련 조절 상태는 어떻습니까?',
        expectedTopics: ['발작 빈도', '항전간제 수치', '최근 EEG'],
        tipKo: '발작 패턴의 변화를 날짜별로 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 9. 정형외과 회진 ──────────────────────────────────────────────────────
  {
    id: 'rp-009',
    titleKo: '정형외과 회진 준비',
    specialty: 'ortho',
    category: 'general',
    descriptionKo: '정형외과 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 8,
    prepItems: [
      {
        id: 'rp-009-01',
        text: '관절 가동 범위 (ROM) 측정값 확인 여부',
        priority: 'essential',
        dataSource: '직접 검사 / 재활기록',
      },
      {
        id: 'rp-009-02',
        text: '혈관-신경 상태 (NV status: 말초 맥박, 감각, 운동) 확인 여부',
        priority: 'essential',
        dataSource: '직접 검사',
      },
      {
        id: 'rp-009-03',
        text: '창상 및 절개 부위 상태 확인 여부',
        priority: 'essential',
        dataSource: '직접 확인 / 간호기록',
      },
      {
        id: 'rp-009-04',
        text: '체중 부하 (weight bearing) 허용 범위 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 오더',
      },
      {
        id: 'rp-009-05',
        text: '물리치료 진행 상태 및 목표 확인 여부',
        priority: 'recommended',
        dataSource: '재활팀 / EMR',
      },
      {
        id: 'rp-009-06',
        text: '통증 NRS 및 진통제 사용 현황 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-009-07',
        text: '방사선 검사 소견 (골 유합, 정복 상태) 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 영상 판독',
      },
      {
        id: 'rp-009-08',
        text: '부목 / 석고 / 고정 기구 상태 확인 여부',
        priority: 'recommended',
        dataSource: '직접 확인',
      },
      {
        id: 'rp-009-09',
        text: '부종 및 피부색 변화 확인 여부',
        priority: 'recommended',
        dataSource: '직접 확인',
      },
      {
        id: 'rp-009-10',
        text: 'DVT 예방 조치 현황 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR 오더',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-009-q1',
        questionKo: '관절 가동 범위가 어떻게 됩니까?',
        expectedTopics: ['ROM 측정값', '목표 ROM', '재활 진행'],
        tipKo: '정상 ROM 기준을 파악하고 있으면 비교가 용이한 참고 사항입니다.',
      },
      {
        id: 'rp-009-q2',
        questionKo: '혈관/신경 상태는 이상이 없습니까?',
        expectedTopics: ['말초 맥박', '모세혈관 재충전', '감각 이상', '운동 이상'],
        tipKo: '수술 부위 원위부를 체계적으로 확인하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-009-q3',
        questionKo: '체중 부하는 어느 정도 가능합니까?',
        expectedTopics: ['현재 체중 부하 단계', 'PT 목표', '진행 계획'],
        tipKo: '체중 부하 단계 분류를 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-009-q4',
        questionKo: '방사선 검사 결과가 어떻습니까?',
        expectedTopics: ['골 유합 정도', '정복 상태', '이식물 위치'],
        tipKo: '이전 영상과 비교하여 변화를 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 10. ICU 회진 ──────────────────────────────────────────────────────────
  {
    id: 'rp-010',
    titleKo: 'ICU 회진 준비',
    specialty: 'im',
    category: 'icu',
    descriptionKo: '중환자실 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 15,
    prepItems: [
      {
        id: 'rp-010-01',
        text: '인공호흡기 설정 (Mode, FiO₂, PEEP, TV, RR) 확인 여부',
        priority: 'essential',
        dataSource: '인공호흡기 패널 / EMR',
      },
      {
        id: 'rp-010-02',
        text: '혈역학 수치 (BP, HR, CVP, MAP, CO) 추이 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 모니터링',
      },
      {
        id: 'rp-010-03',
        text: '진정 수준 (RASS, CPOT) 현재 목표 및 달성 여부 확인',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-010-04',
        text: '배양 검사 결과 및 항생제 감수성 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-010-05',
        text: '영양 공급 경로 및 현재 목표 칼로리 달성 여부 확인',
        priority: 'essential',
        dataSource: 'EMR / 영양팀',
      },
      {
        id: 'rp-010-06',
        text: '카테터 / 라인 위치 및 삽입 일수 확인 여부',
        priority: 'essential',
        dataSource: 'EMR / 직접 확인',
      },
      {
        id: 'rp-010-07',
        text: '24시간 I/O 밸런스 및 소변량 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-010-08',
        text: '오늘 아침 lab (ABG, CBC, BMP, coag) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-010-09',
        text: '피부 압박 손상 및 욕창 예방 조치 확인 여부',
        priority: 'recommended',
        dataSource: '간호기록',
      },
      {
        id: 'rp-010-10',
        text: 'VAP 예방 번들 이행 여부 (HOB 30도, 구강 위생 등) 확인',
        priority: 'recommended',
        dataSource: '간호기록',
      },
      {
        id: 'rp-010-11',
        text: '당일 발열 에피소드 여부 및 원인 파악 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-010-12',
        text: '장기 기능 평가 (SOFA score 또는 개별 장기별) 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-010-q1',
        questionKo: '인공호흡기 이탈 가능성이 있습니까?',
        expectedTopics: ['SBT 기준 충족 여부', 'FiO₂ 수준', '의식 상태', '분비물 양'],
        tipKo: 'SBT 준비 기준을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-010-q2',
        questionKo: '혈역학 상태가 안정적입니까?',
        expectedTopics: ['승압제 용량 추이', 'MAP 유지 여부', '수액 반응성'],
        tipKo: '승압제 weaning 기준을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-010-q3',
        questionKo: '감염 원인 파악이 되었습니까?',
        expectedTopics: ['배양 결과', '영상 소견', '감염 부위 추정'],
        tipKo: '배양 결과와 항생제 감수성을 함께 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-010-q4',
        questionKo: '영양 공급이 충분합니까?',
        expectedTopics: ['EN/PN 경로', '현재 공급량', '목표 칼로리', '내성 여부'],
        tipKo: '중환자 영양 지원 목표 칼로리 참고 기준을 미리 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-010-q5',
        questionKo: '라인 관리는 적절합니까?',
        expectedTopics: ['각 라인 삽입 일수', '감염 징후', '교체 필요성'],
        tipKo: '라인 종류별 교체 참고 일수를 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 11. 신생아 회진 ───────────────────────────────────────────────────────
  {
    id: 'rp-011',
    titleKo: '신생아 회진 준비',
    specialty: 'peds',
    category: 'condition-specific',
    descriptionKo: '신생아 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 12,
    prepItems: [
      {
        id: 'rp-011-01',
        text: '출생력 요약 (출생일, GA, 출생 체중, 분만 방식, Apgar 점수) 파악 여부',
        priority: 'essential',
        dataSource: 'EMR 출생 기록',
      },
      {
        id: 'rp-011-02',
        text: '오늘 체중 및 출생 후 체중 변화 추이 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-011-03',
        text: '수유 방법 및 섭취량 확인 여부 (모유/분유/위관)',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-011-04',
        text: '빌리루빈 수치 및 황달 진행 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-011-05',
        text: '호흡 상태 (호흡 지원 방법: O₂, CPAP, ventilator) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR / 직접 확인',
      },
      {
        id: 'rp-011-06',
        text: '혈당 모니터링 결과 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-011-07',
        text: '체온 조절 상태 (인큐베이터 설정 포함) 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-011-08',
        text: '신생아 선별 검사 결과 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-011-09',
        text: '주요 lab (CBC, 전해질, 빌리루빈) 추이 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-011-10',
        text: '광선 치료 여부 및 반응 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR / 간호기록',
      },
      {
        id: 'rp-011-11',
        text: '배꼽 및 피부 상태 확인 여부',
        priority: 'nice-to-have',
        dataSource: '직접 확인',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-011-q1',
        questionKo: '체중 변화가 어떻습니까?',
        expectedTopics: ['출생 체중 대비 변화율', '수유량', '수분 공급'],
        tipKo: '신생아는 생후 3-4일 내 생리적 체중 감소가 있을 수 있는 참고 사항입니다.',
      },
      {
        id: 'rp-011-q2',
        questionKo: '황달 경과는 어떻습니까?',
        expectedTopics: ['빌리루빈 추이', '광선치료 반응', '교환수혈 기준 여부'],
        tipKo: '황달 처치 기준 nomogram을 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-011-q3',
        questionKo: '호흡 지원이 적절합니까?',
        expectedTopics: ['FiO₂ 수준', 'SpO₂ 목표 범위', '이탈 가능성'],
        tipKo: '미숙아 SpO₂ 목표 범위를 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-011-q4',
        questionKo: '수유는 잘 되고 있습니까?',
        expectedTopics: ['수유 방법', '목표 수유량 달성 여부', '구토 여부'],
        tipKo: '수유량 목표 기준을 연령 및 체중별로 파악하는 것이 참고가 됩니다.',
      },
    ],
  },

  // ── 12. 혈액종양 회진 ─────────────────────────────────────────────────────
  {
    id: 'rp-012',
    titleKo: '혈액종양 회진 준비',
    specialty: 'im',
    category: 'condition-specific',
    descriptionKo: '혈액종양 회진에서 교수님께 보고할 핵심 항목 참고 자료',
    timeEstimateMin: 12,
    prepItems: [
      {
        id: 'rp-012-01',
        text: '항암 화학요법 현재 사이클 및 Day 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 처방 / 치료 계획',
      },
      {
        id: 'rp-012-02',
        text: 'ANC (호중구 절대 수치) 값 및 호중구 감소 기간 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-012-03',
        text: '수혈 필요성 판단 기준 수치 (Hb, Plt) 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-012-04',
        text: '발열 여부 및 호중구 감소 발열 기준 충족 여부 확인',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-012-05',
        text: '통증 NRS 및 현재 진통 요법 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 간호기록',
      },
      {
        id: 'rp-012-06',
        text: '감염 징후 및 배양 결과 확인 여부',
        priority: 'essential',
        dataSource: 'EMR 검사 결과',
      },
      {
        id: 'rp-012-07',
        text: '항암 약물 부작용 (오심/구토, 점막염, 신기능) 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR / 직접 확인',
      },
      {
        id: 'rp-012-08',
        text: '예방적 항생제/항진균제 사용 현황 확인 여부',
        priority: 'recommended',
        dataSource: 'EMR 약물 목록',
      },
      {
        id: 'rp-012-09',
        text: '이전 항암 치료 반응 및 현재 병기 파악 여부',
        priority: 'recommended',
        dataSource: 'EMR 과거 기록',
      },
      {
        id: 'rp-012-10',
        text: '최근 영상 검사 결과 및 반응 평가 확인 여부',
        priority: 'nice-to-have',
        dataSource: 'EMR 영상 판독',
      },
      {
        id: 'rp-012-11',
        text: '말초혈 도말 또는 골수 검사 결과 확인 여부 (해당 시)',
        priority: 'nice-to-have',
        dataSource: 'EMR 검사 결과',
      },
    ],
    commonQuestions: [
      {
        id: 'rp-012-q1',
        questionKo: '현재 항암 치료 일정 상태가 어떻습니까?',
        expectedTopics: ['사이클 번호', '현재 Day', '다음 사이클 예정일'],
        tipKo: '항암 프로토콜 일정표를 미리 파악하는 것이 참고가 됩니다.',
      },
      {
        id: 'rp-012-q2',
        questionKo: 'ANC 수치와 감염 위험도는 어떻습니까?',
        expectedTopics: ['ANC 수치', '호중구 감소 기간', '발열 여부', '감염 징후'],
        tipKo: '호중구 감소 발열 관련 기준 참고 내용을 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-012-q3',
        questionKo: '수혈이 필요합니까?',
        expectedTopics: ['Hb 수치', 'Plt 수치', '증상 여부', '수혈 기준'],
        tipKo: '혈액종양 환자 수혈 기준 참고치를 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-012-q4',
        questionKo: '통증 조절이 적절합니까?',
        expectedTopics: ['NRS 수치', '현재 진통 요법 단계', '부작용 여부'],
        tipKo: 'WHO 3단계 진통 사다리 참고 내용을 파악하는 것이 도움이 됩니다.',
      },
      {
        id: 'rp-012-q5',
        questionKo: '치료 반응이 어떻게 됩니까?',
        expectedTopics: ['영상 소견 변화', '종양 표지자 추이', '증상 변화'],
        tipKo: '반응 평가 기준 (PR / CR / SD / PD)을 파악하는 것이 참고가 됩니다.',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Utility functions
// ---------------------------------------------------------------------------

export function getTemplatesBySpecialty(specialty: string): RoundPrepTemplate[] {
  if (specialty === 'all') return ROUND_PREP_TEMPLATES;
  return ROUND_PREP_TEMPLATES.filter((t) => t.specialty === specialty);
}

export function getTemplatesByCategory(category: PrepCategory | 'all'): RoundPrepTemplate[] {
  if (category === 'all') return ROUND_PREP_TEMPLATES;
  return ROUND_PREP_TEMPLATES.filter((t) => t.category === category);
}
