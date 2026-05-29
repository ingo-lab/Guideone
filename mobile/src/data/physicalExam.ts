/**
 * MS01 — 신체 진찰 가이드 (Physical Examination Guide) seed data
 *
 * 본과 3학년 임상 실습 시작 학생용 — 계통별 진찰 단계 체크리스트 + 참고 정상 소견.
 *
 * 완전 오프라인 — bundled seed data. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형 (관찰 항목·확인 항목·참고 소견).
 *       액션 동사 (처방/투여/권고/시행/처치/"하세요"/"해야 합니다") 절대 X.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ExamSystem =
  | 'vitals'
  | 'heent'
  | 'cardiovascular'
  | 'respiratory'
  | 'abdominal'
  | 'neuro'
  | 'musculoskeletal'
  | 'skin';

export type ExamTechnique =
  | 'inspection'
  | 'palpation'
  | 'percussion'
  | 'auscultation'
  | 'special';

export interface ExamStep {
  id: string;
  technique: ExamTechnique;
  /** 관찰/확인 항목 (정보형 명사 표현만) */
  stepKo: string;
  /** 참고 정상 소견 */
  normalFindingKo?: string;
  /** 학생 참고 팁 */
  pearlKo?: string;
}

export interface ExamGuide {
  id: string;
  system: ExamSystem;
  titleKo: string;
  overviewKo: string;
  positioningKo: string;
  steps: ExamStep[];
  /** 주의 관찰 소견 (참고용 — 액션 아님) */
  redFlagsKo: string[];
  estimatedMinutes: number;
}

// ---------------------------------------------------------------------------
// System metadata (Korean labels for filter pills / badges)
// ---------------------------------------------------------------------------

export const EXAM_SYSTEM_ORDER: ExamSystem[] = [
  'vitals',
  'heent',
  'cardiovascular',
  'respiratory',
  'abdominal',
  'neuro',
  'musculoskeletal',
  'skin',
];

export const EXAM_SYSTEM_META: Record<ExamSystem, { labelKo: string }> = {
  vitals: { labelKo: '활력징후' },
  heent: { labelKo: '두경부' },
  cardiovascular: { labelKo: '심혈관계' },
  respiratory: { labelKo: '호흡기계' },
  abdominal: { labelKo: '복부' },
  neuro: { labelKo: '신경계' },
  musculoskeletal: { labelKo: '근골격계' },
  skin: { labelKo: '피부' },
};

export const EXAM_TECHNIQUE_META: Record<ExamTechnique, { labelKo: string }> = {
  inspection: { labelKo: '시진' },
  palpation: { labelKo: '촉진' },
  percussion: { labelKo: '타진' },
  auscultation: { labelKo: '청진' },
  special: { labelKo: '특수검사' },
};

// ---------------------------------------------------------------------------
// Guides
// ---------------------------------------------------------------------------

export const PHYSICAL_EXAM_GUIDES: ExamGuide[] = [
  // ── 1. 활력징후 ──────────────────────────────────────────────────────────
  {
    id: 'pe-vitals',
    system: 'vitals',
    titleKo: '활력징후 측정',
    overviewKo:
      '혈압·맥박·호흡수·체온·산소포화도의 측정값과 정상 범위를 참고하는 기본 항목.',
    positioningKo: '환자 안정 5분 후, 앉거나 누운 편안한 자세에서 측정값 기록.',
    steps: [
      {
        id: 'pe-vitals-s1',
        technique: 'inspection',
        stepKo: '전반적 외관 및 의식 상태 관찰',
        normalFindingKo: '깨어 있고 지남력 정상, 급성 통증 양상 없음',
        pearlKo: '첫인상(general appearance)은 중증도 분류의 첫 단서로 참고.',
      },
      {
        id: 'pe-vitals-s2',
        technique: 'special',
        stepKo: '혈압(BP) 측정값 확인 항목 — 적절한 커프 크기 확인',
        normalFindingKo: '성인 참고 범위 약 120/80 mmHg 미만',
        pearlKo: '커프 폭이 상완 둘레의 약 40%일 때 측정 오차가 작은 것으로 참고.',
      },
      {
        id: 'pe-vitals-s3',
        technique: 'palpation',
        stepKo: '맥박(HR) 횟수·규칙성 촉지 관찰',
        normalFindingKo: '안정 시 약 60–100회/분, 규칙적',
        pearlKo: '불규칙 맥박은 1분 전체를 세는 것이 참고값으로 더 정확.',
      },
      {
        id: 'pe-vitals-s4',
        technique: 'inspection',
        stepKo: '호흡수(RR)·호흡 양상 관찰',
        normalFindingKo: '약 12–20회/분, 보조근 사용 없음',
        pearlKo: '환자가 의식하지 않을 때 관찰한 호흡수가 참고값으로 더 정확.',
      },
      {
        id: 'pe-vitals-s5',
        technique: 'special',
        stepKo: '체온(Temp) 측정값 확인 항목',
        normalFindingKo: '약 36.1–37.2°C (측정 부위에 따라 차이)',
      },
      {
        id: 'pe-vitals-s6',
        technique: 'special',
        stepKo: '산소포화도(SpO2) 측정값 확인 항목',
        normalFindingKo: '실내 공기에서 약 95–100%',
        pearlKo: '말초 저관류·매니큐어는 측정값 오차 요인으로 참고.',
      },
    ],
    redFlagsKo: [
      '수축기 혈압 90 mmHg 미만 관찰 (저혈압 참고 소견)',
      '맥박 120회/분 초과 또는 40회/분 미만 관찰',
      '호흡수 30회/분 초과 또는 8회/분 미만 관찰',
      '산소포화도 90% 미만 관찰',
    ],
    estimatedMinutes: 4,
  },

  // ── 2. 두경부 (HEENT) ────────────────────────────────────────────────────
  {
    id: 'pe-heent',
    system: 'heent',
    titleKo: '두경부 진찰',
    overviewKo:
      '안검결막·구강인두·경부 림프절·갑상선·경정맥압의 관찰 항목과 참고 소견.',
    positioningKo: '환자 좌위, 검사자 정면 또는 측면. 경정맥압 관찰 시 상체 45도.',
    steps: [
      {
        id: 'pe-heent-s1',
        technique: 'inspection',
        stepKo: '안검결막 색조 관찰 (창백·황달 여부)',
        normalFindingKo: '결막 분홍색, 공막 황염 없음',
        pearlKo: '하안검을 가볍게 당겨 결막 색조 관찰이 참고에 용이.',
      },
      {
        id: 'pe-heent-s2',
        technique: 'inspection',
        stepKo: '구강·인두 점막 및 편도 관찰',
        normalFindingKo: '점막 분홍·습윤, 편도 비대·삼출 없음',
      },
      {
        id: 'pe-heent-s3',
        technique: 'palpation',
        stepKo: '경부 림프절 크기·압통·이동성 촉진 관찰',
        normalFindingKo: '촉지되지 않거나 1 cm 미만, 비압통, 이동성 양호',
        pearlKo: '양손 손끝으로 부드럽게 원을 그리며 촉지하는 것이 참고에 용이.',
      },
      {
        id: 'pe-heent-s4',
        technique: 'palpation',
        stepKo: '갑상선 크기·결절·압통 촉진 관찰',
        normalFindingKo: '대칭, 결절 없음, 삼킴 시 부드럽게 상승',
        pearlKo: '환자가 물을 삼킬 때 갑상선 이동 관찰이 참고에 도움.',
      },
      {
        id: 'pe-heent-s5',
        technique: 'inspection',
        stepKo: '경정맥압(JVP) 박동 높이 관찰',
        normalFindingKo: '흉골각 기준 수직 거리 약 3 cm 이하',
        pearlKo: '상체 45도, 고개를 약간 좌측으로 돌렸을 때 박동 관찰이 참고에 용이.',
      },
      {
        id: 'pe-heent-s6',
        technique: 'special',
        stepKo: '동공 크기·대광반사 관찰',
        normalFindingKo: '양측 동일, 직접·간접 대광반사 정상',
      },
    ],
    redFlagsKo: [
      '경정맥압 현저한 상승 관찰 (우심부전 참고 소견)',
      '고정·단단한 경부 림프절 관찰',
      '결막 현저한 창백 관찰 (빈혈 참고 소견)',
      '양측 동공 크기 비대칭 관찰',
    ],
    estimatedMinutes: 6,
  },

  // ── 3. 심혈관계 ──────────────────────────────────────────────────────────
  {
    id: 'pe-cardio',
    system: 'cardiovascular',
    titleKo: '심혈관계 진찰',
    overviewKo:
      '심첨박동·심음(S1/S2·잡음)·말초맥박·부종의 관찰 항목과 참고 정상 소견.',
    positioningKo: '환자 앙와위 또는 좌측 와위(심첨 청진 시), 상체 약 30도.',
    steps: [
      {
        id: 'pe-cardio-s1',
        technique: 'inspection',
        stepKo: '흉부 전흉벽 박동·흉터 관찰',
        normalFindingKo: '비정상 융기·과도한 박동 없음',
      },
      {
        id: 'pe-cardio-s2',
        technique: 'palpation',
        stepKo: '심첨박동(PMI) 위치·범위 촉진 관찰',
        normalFindingKo: '좌측 제5늑간 쇄골중앙선, 직경 약 2 cm 이내',
        pearlKo: '좌측 와위에서 심첨박동 촉지가 참고에 더 용이.',
      },
      {
        id: 'pe-cardio-s3',
        technique: 'palpation',
        stepKo: '진동(thrill)·거상(heave) 촉진 관찰',
        normalFindingKo: 'thrill·heave 없음',
      },
      {
        id: 'pe-cardio-s4',
        technique: 'auscultation',
        stepKo: '제1·제2 심음(S1/S2) 청진 관찰',
        normalFindingKo: 'S1·S2 명료, 호흡에 따른 S2 생리적 분열 가능',
        pearlKo: '판막 4개 청진 부위를 순서대로 듣는 것이 참고에 도움.',
      },
      {
        id: 'pe-cardio-s5',
        technique: 'auscultation',
        stepKo: '심잡음(murmur)·추가 심음 청진 관찰',
        normalFindingKo: '병적 잡음·S3·S4 없음',
        pearlKo: '잡음의 시기·강도·방사 방향을 함께 기록하는 것이 참고에 유용.',
      },
      {
        id: 'pe-cardio-s6',
        technique: 'palpation',
        stepKo: '말초맥박(요골·족배동맥) 좌우 대칭 촉지 관찰',
        normalFindingKo: '양측 대칭, 규칙적, 강도 양호',
      },
      {
        id: 'pe-cardio-s7',
        technique: 'inspection',
        stepKo: '하지 부종(pitting edema) 관찰',
        normalFindingKo: '함요부종 없음',
        pearlKo: '경골 전면을 약 5초간 눌러 함요 정도를 관찰하는 것이 참고에 용이.',
      },
    ],
    redFlagsKo: [
      'S3 심음 청진 관찰 (심부전 참고 소견)',
      '새로 관찰되는 확장기 잡음',
      '말초맥박 좌우 비대칭·소실 관찰',
      '양측 하지 함요부종 관찰',
    ],
    estimatedMinutes: 8,
  },

  // ── 4. 호흡기계 ──────────────────────────────────────────────────────────
  {
    id: 'pe-respiratory',
    system: 'respiratory',
    titleKo: '호흡기계 진찰',
    overviewKo:
      '흉곽 시진·타진·호흡음 청진·촉각진탕음의 관찰 항목과 참고 정상 소견.',
    positioningKo: '환자 좌위, 상의 탈의. 후흉부 청진 시 양팔 앞쪽 교차 자세 참고.',
    steps: [
      {
        id: 'pe-resp-s1',
        technique: 'inspection',
        stepKo: '흉곽 모양·호흡 양상·대칭성 관찰',
        normalFindingKo: '대칭적 확장, 보조근 사용·함몰 없음',
      },
      {
        id: 'pe-resp-s2',
        technique: 'palpation',
        stepKo: '흉곽 확장도 좌우 대칭 촉진 관찰',
        normalFindingKo: '양측 대칭적 확장',
        pearlKo: '양손 엄지를 척추 양옆에 두고 흡기 시 벌어짐 관찰이 참고에 용이.',
      },
      {
        id: 'pe-resp-s3',
        technique: 'palpation',
        stepKo: '촉각진탕음(tactile fremitus) 좌우 비교 관찰',
        normalFindingKo: '양측 대칭, 상부에서 약간 강함',
        pearlKo: '"아흔아홉" 발성 시 손바닥 진동을 좌우 비교 관찰하는 것이 참고에 도움.',
      },
      {
        id: 'pe-resp-s4',
        technique: 'percussion',
        stepKo: '흉부 타진음 좌우 비교 관찰',
        normalFindingKo: '폐야 전반에 공명음(resonance)',
        pearlKo: '좌우 대칭 부위를 번갈아 타진해 음 차이를 관찰하는 것이 참고에 유용.',
      },
      {
        id: 'pe-resp-s5',
        technique: 'percussion',
        stepKo: '횡격막 이동도(diaphragmatic excursion) 관찰',
        normalFindingKo: '약 3–5 cm 이동',
      },
      {
        id: 'pe-resp-s6',
        technique: 'auscultation',
        stepKo: '정상 호흡음 좌우 비교 청진 관찰',
        normalFindingKo: '폐포 호흡음 명료, 좌우 대칭',
      },
      {
        id: 'pe-resp-s7',
        technique: 'auscultation',
        stepKo: '부잡음(crackle·wheeze·rhonchi) 청진 관찰',
        normalFindingKo: '부잡음 없음',
        pearlKo: '흡기·호기 구분과 부위를 함께 기록하는 것이 참고에 유용.',
      },
    ],
    redFlagsKo: [
      '한쪽 호흡음 소실 관찰 (기흉·흉수 참고 소견)',
      '타진 시 둔탁음(dullness) 관찰',
      '안정 시 보조근 사용·기이호흡 관찰',
      '발성 시 비대칭 진탕음 관찰',
    ],
    estimatedMinutes: 8,
  },

  // ── 5. 복부 ──────────────────────────────────────────────────────────────
  {
    id: 'pe-abdominal',
    system: 'abdominal',
    titleKo: '복부 진찰',
    overviewKo:
      '시진 → 청진 → 타진 → 촉진 순서, 압통·간비종대·반발통의 관찰 항목과 참고 소견.',
    positioningKo: '환자 앙와위, 무릎 약간 굴곡으로 복벽 이완. 검사자는 우측에 위치.',
    steps: [
      {
        id: 'pe-abd-s1',
        technique: 'inspection',
        stepKo: '복부 윤곽·흉터·정맥·박동 관찰',
        normalFindingKo: '대칭, 팽만·가시적 박동 없음',
      },
      {
        id: 'pe-abd-s2',
        technique: 'auscultation',
        stepKo: '장음(bowel sound) 청진 관찰 (촉진 전 순서)',
        normalFindingKo: '약 5–34회/분, 정상 음조',
        pearlKo: '촉진보다 청진을 먼저 하는 순서가 장음 왜곡을 줄이는 참고 원칙.',
      },
      {
        id: 'pe-abd-s3',
        technique: 'auscultation',
        stepKo: '복부 혈관 잡음(bruit) 청진 관찰',
        normalFindingKo: '혈관 잡음 없음',
      },
      {
        id: 'pe-abd-s4',
        technique: 'percussion',
        stepKo: '복부 전반 타진음·고창 관찰',
        normalFindingKo: '대부분 고창음(tympany), 부분적 둔탁음 가능',
      },
      {
        id: 'pe-abd-s5',
        technique: 'percussion',
        stepKo: '간 경계 타진 관찰 (간 크기 추정)',
        normalFindingKo: '우측 쇄골중앙선 간 너비 약 6–12 cm',
      },
      {
        id: 'pe-abd-s6',
        technique: 'palpation',
        stepKo: '얕은·깊은 촉진으로 압통·종괴 관찰',
        normalFindingKo: '압통·종괴·근육 강직 없음',
        pearlKo: '통증 부위를 가장 마지막에 촉진하는 순서가 참고에 권장.',
      },
      {
        id: 'pe-abd-s7',
        technique: 'palpation',
        stepKo: '간·비장 종대(hepatosplenomegaly) 촉진 관찰',
        normalFindingKo: '간 늑골연 하 비촉지 또는 1–2 cm 이내, 비장 비촉지',
      },
      {
        id: 'pe-abd-s8',
        technique: 'special',
        stepKo: '반발통(rebound)·복막 자극 징후 관찰',
        normalFindingKo: '반발통·복막 자극 징후 없음',
        pearlKo: '복막 자극 징후는 복부 통증의 중증도 분류 단서로 참고.',
      },
    ],
    redFlagsKo: [
      '판자 같은 복벽 강직(rigidity) 관찰',
      '반발통 양성 관찰 (복막 자극 참고 소견)',
      '박동성 종괴 관찰 (복부 대동맥류 참고 소견)',
      '장음 완전 소실 관찰',
    ],
    estimatedMinutes: 9,
  },

  // ── 6. 신경계 ────────────────────────────────────────────────────────────
  {
    id: 'pe-neuro',
    system: 'neuro',
    titleKo: '신경계 진찰',
    overviewKo:
      '의식수준(GCS)·뇌신경·운동/감각·심부건반사·소뇌기능의 관찰 항목과 참고 소견.',
    positioningKo: '환자 좌위 또는 앙와위, 협조 가능 여부에 따라 단계 조정.',
    steps: [
      {
        id: 'pe-neuro-s1',
        technique: 'inspection',
        stepKo: '의식수준·GCS 점수 관찰 항목',
        normalFindingKo: 'GCS 15점(E4V5M6), 지남력 정상',
        pearlKo: '눈뜸·언어·운동 반응을 분리해 기록하는 것이 참고에 유용.',
      },
      {
        id: 'pe-neuro-s2',
        technique: 'special',
        stepKo: '뇌신경(CN I–XII) 기능 관찰 항목',
        normalFindingKo: '12개 뇌신경 기능 정상',
      },
      {
        id: 'pe-neuro-s3',
        technique: 'special',
        stepKo: '운동 근력(MRC 0–5등급) 관찰 항목',
        normalFindingKo: '주요 근군 5/5, 좌우 대칭',
        pearlKo: '근위·원위 근군을 좌우 비교 관찰하는 것이 참고에 도움.',
      },
      {
        id: 'pe-neuro-s4',
        technique: 'special',
        stepKo: '감각(통각·촉각·고유감각) 관찰 항목',
        normalFindingKo: '피부분절별 감각 정상, 좌우 대칭',
      },
      {
        id: 'pe-neuro-s5',
        technique: 'special',
        stepKo: '심부건반사(DTR) 좌우 대칭 관찰',
        normalFindingKo: '양측 2+ 대칭, 병적 반사 없음',
        pearlKo: '반사 등급(0–4+)과 좌우 차이를 함께 기록하는 것이 참고에 유용.',
      },
      {
        id: 'pe-neuro-s6',
        technique: 'special',
        stepKo: '족저반사(Babinski) 관찰',
        normalFindingKo: '성인에서 발가락 굴곡(음성)',
      },
      {
        id: 'pe-neuro-s7',
        technique: 'special',
        stepKo: '소뇌기능(손가락-코·교대운동·보행) 관찰',
        normalFindingKo: '실조·진전 없음, 보행 안정',
      },
    ],
    redFlagsKo: [
      '의식수준 급격한 저하 관찰',
      '편측 근력 약화 관찰 (국소 신경학적 결손 참고 소견)',
      '족저반사 신전(Babinski 양성) 관찰',
      '동공 부등·대광반사 소실 관찰',
    ],
    estimatedMinutes: 10,
  },

  // ── 7. 근골격계 ──────────────────────────────────────────────────────────
  {
    id: 'pe-msk',
    system: 'musculoskeletal',
    titleKo: '근골격계 진찰',
    overviewKo:
      '관절 가동범위(ROM)·종창·압통·특수검사의 관찰 항목과 참고 정상 소견.',
    positioningKo: '관찰 관절에 따라 좌위·와위 조정. 좌우 대칭 비교 관찰.',
    steps: [
      {
        id: 'pe-msk-s1',
        technique: 'inspection',
        stepKo: '관절 변형·정렬·근위축 관찰',
        normalFindingKo: '변형·비대칭·근위축 없음',
      },
      {
        id: 'pe-msk-s2',
        technique: 'inspection',
        stepKo: '관절 종창·발적 관찰',
        normalFindingKo: '종창·발적 없음',
      },
      {
        id: 'pe-msk-s3',
        technique: 'palpation',
        stepKo: '관절선 압통·국소 열감 촉진 관찰',
        normalFindingKo: '압통·열감 없음',
        pearlKo: '좌우 동일 부위를 비교 촉진하는 것이 참고에 유용.',
      },
      {
        id: 'pe-msk-s4',
        technique: 'palpation',
        stepKo: '관절 삼출(effusion)·염발음(crepitus) 관찰',
        normalFindingKo: '삼출·염발음 없음',
      },
      {
        id: 'pe-msk-s5',
        technique: 'special',
        stepKo: '능동·수동 관절 가동범위(ROM) 관찰',
        normalFindingKo: '연령 기준 정상 ROM, 좌우 대칭',
        pearlKo: '능동 ROM 먼저, 이어 수동 ROM 관찰 순서가 참고에 도움.',
      },
      {
        id: 'pe-msk-s6',
        technique: 'special',
        stepKo: '관절별 특수검사 결과 관찰 항목 (예: 슬관절 안정성)',
        normalFindingKo: '인대 불안정·충돌 징후 없음',
      },
    ],
    redFlagsKo: [
      '단일 관절 급성 종창·발적·열감 관찰 (화농성 관절 참고 소견)',
      '외상 후 관절 변형·체중부하 불가 관찰',
      '진행성 근력 약화 동반 관찰',
      '안장 마비·배뇨 변화 동반 요통 관찰',
    ],
    estimatedMinutes: 6,
  },

  // ── 8. 피부 ──────────────────────────────────────────────────────────────
  {
    id: 'pe-skin',
    system: 'skin',
    titleKo: '피부 진찰',
    overviewKo:
      '발진 형태·분포·색조 변화의 관찰 항목과 참고 정상 소견.',
    positioningKo: '충분한 조명 아래 전신 노출 부위 순서대로 관찰. 사생활 보호 유지.',
    steps: [
      {
        id: 'pe-skin-s1',
        technique: 'inspection',
        stepKo: '전반적 피부 색조 관찰 (창백·청색·황달)',
        normalFindingKo: '균일한 색조, 황염·청색증 없음',
      },
      {
        id: 'pe-skin-s2',
        technique: 'inspection',
        stepKo: '원발진(macule·papule·vesicle 등) 형태 관찰',
        normalFindingKo: '원발진 없음',
        pearlKo: '발진의 형태·크기·경계를 용어로 기록하는 것이 참고에 유용.',
      },
      {
        id: 'pe-skin-s3',
        technique: 'inspection',
        stepKo: '발진 분포 양상 관찰 (국소·전신·대칭)',
        normalFindingKo: '특이 분포 없음',
        pearlKo: '분포 양상(피부분절·간찰부 등)은 감별 단서로 참고.',
      },
      {
        id: 'pe-skin-s4',
        technique: 'palpation',
        stepKo: '피부 온도·습도·탄력(turgor) 촉진 관찰',
        normalFindingKo: '온도·습도 적절, 탄력 정상',
        pearlKo: '피부 탄력은 탈수 정도 추정의 참고 단서.',
      },
      {
        id: 'pe-skin-s5',
        technique: 'special',
        stepKo: '눌러서 사라지는지 여부(blanching) 관찰',
        normalFindingKo: '압박 시 퇴색(blanchable)',
        pearlKo: '퇴색되지 않는 발진은 자반(purpura) 감별 단서로 참고.',
      },
      {
        id: 'pe-skin-s6',
        technique: 'inspection',
        stepKo: '모발·손발톱 변화 관찰',
        normalFindingKo: '결손·곤봉지·색조 변화 없음',
      },
    ],
    redFlagsKo: [
      '퇴색되지 않는 자반·점상출혈 관찰',
      '점막 침범·물집 동반 광범위 발진 관찰',
      '빠르게 진행하는 홍반·통증·수포 관찰',
      '발열 동반 전신 발진 관찰',
    ],
    estimatedMinutes: 5,
  },
];

// ---------------------------------------------------------------------------
// Lookup helpers
// ---------------------------------------------------------------------------

/** 계통별 가이드 반환. 'all' 이면 전체 반환. */
export function getGuidesBySystem(system: ExamSystem | 'all'): ExamGuide[] {
  if (system === 'all') return PHYSICAL_EXAM_GUIDES;
  return PHYSICAL_EXAM_GUIDES.filter((g) => g.system === system);
}

/** 제목·단계 텍스트 기준 검색. 빈 쿼리는 전체 반환. */
export function searchGuides(query: string): ExamGuide[] {
  const q = query.trim().toLowerCase();
  if (!q) return PHYSICAL_EXAM_GUIDES;
  return PHYSICAL_EXAM_GUIDES.filter((g) => {
    const haystack = [
      g.titleKo,
      g.overviewKo,
      EXAM_SYSTEM_META[g.system].labelKo,
      ...g.steps.map((s) => `${s.stepKo} ${s.normalFindingKo ?? ''} ${s.pearlKo ?? ''}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
