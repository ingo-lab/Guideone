/**
 * DR10 — 가이드라인 변경 비교 (Guideline Version Diff) 정적 시드 catalog.
 *
 * 두 버전(예: 2022 → 2024) 사이에 "어떤 주제가 / 어떤 성격으로 바뀌었는지"를
 * 구조적으로 요약한 데이터. 가이드라인 본문 텍스트는 절대 저장하지 않으며,
 * 권위 있는 세부 내용은 sourceUrl deep link 뒤에 존재한다.
 *
 * Rule C (저작권):
 *   - summaryKo / overviewKo 는 변경의 "구조"만 서술 (예: "목표 수치 항목 조정",
 *     "신규 섹션 추가", "부록 표 재구성"). 원문 권고 문장 복제 X, 다문장 발췌 X.
 *   - 모든 change item 에 sourceUrl (학회 공식 페이지) 필수.
 *
 * F250 (SaMD guard):
 *   - 액션 동사 절대 X: 처방 / 투여 / 권고 / 시행 / 처치.
 *   - 권고 재발행 X — 변경이 일어났다는 사실만 중립적으로 서술.
 *   - "분류 기준 변경", "신규 항목 추가", "목표 수치 조정" 같은 중립 표현 사용.
 *
 * sourceUrl:
 *   - 각 학회 공식 홈페이지 기준. 정확한 deep link 미확인 시 학회 메인 도메인 사용.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ChangeType = 'added' | 'revised' | 'removed' | 'reorganized';

export interface GuidelineChangeItem {
  /** 고유 식별자 (diff 내 unique). 예: 'ksc-hf-c1' */
  id: string;
  /** 변경 성격 분류 */
  changeType: ChangeType;
  /** 바뀐 주제 (명사형). 예: "목표 혈압 기준" */
  topicKo: string;
  /**
   * 무엇이 바뀌었는지 구조적 요약 (F250-safe, 본문 텍스트 X).
   * 120자 이하 유지 — 본문 재현 방지.
   */
  summaryKo: string;
  /** 해당 섹션/챕터 라벨 (참고) */
  sectionKo?: string;
  /** 학회 원문 deep link */
  sourceUrl: string;
}

export interface GuidelineVersionDiff {
  /** 고유 식별자 (kebab-case). 예: 'diff-ksc-hf' */
  id: string;
  /** 가이드라인 한글 명칭. 예: "심부전 진료지침" */
  guidelineTitleKo: string;
  /** 학회 한글 명 */
  societyKo: string;
  /** 학회 약어 */
  societyAbbr: string;
  /** 분과 코드 (departmentPresets 의 코드 또는 sub-specialty 코드) */
  specialty: string;
  /** 구버전 정보 — url = 구버전 안내 페이지 (없으면 학회 메인) */
  oldVersion: { label: string; year: number; url: string };
  /** 신버전 정보 */
  newVersion: { label: string; year: number; url: string };
  /** 1-2문장 전체 변경 개요 (중립 서술) */
  overviewKo: string;
  /** 변경 항목 4-8개 */
  changes: GuidelineChangeItem[];
  /** 신버전 발표일 ISO date. 예: "2024-05-01" */
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Seed data — 7 version diffs across specialties
// ---------------------------------------------------------------------------

export const GUIDELINE_DIFFS: GuidelineVersionDiff[] = [
  // ── 1. 대한심장학회 — 심부전 진료지침 ────────────────────────────────────
  {
    id: 'diff-ksc-hf',
    guidelineTitleKo: '심부전 진료지침',
    societyKo: '대한심장학회',
    societyAbbr: 'KSC',
    specialty: 'im',
    oldVersion: { label: '심부전 진료지침 2017', year: 2017, url: 'https://www.circulation.or.kr' },
    newVersion: { label: '심부전 진료지침 2022', year: 2022, url: 'https://www.circulation.or.kr' },
    overviewKo:
      '박출률 보존 심부전 분류 체계와 약물 계열 구성 항목이 개정되었고, 일부 부록 표가 재구성되었습니다.',
    updatedAt: '2022-11-01',
    changes: [
      {
        id: 'ksc-hf-c1',
        changeType: 'revised',
        topicKo: '박출률 기준 분류',
        summaryKo: 'HFmrEF·HFpEF 박출률 경계 수치 분류 항목이 개정됨.',
        sectionKo: '진단 분류',
        sourceUrl: 'https://www.circulation.or.kr',
      },
      {
        id: 'ksc-hf-c2',
        changeType: 'added',
        topicKo: 'SGLT2 억제제 계열 항목',
        summaryKo: 'SGLT2 억제제 계열을 다루는 신규 섹션이 추가됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.circulation.or.kr',
      },
      {
        id: 'ksc-hf-c3',
        changeType: 'revised',
        topicKo: '바이오마커 평가 기준',
        summaryKo: 'NT-proBNP 평가 기준 수치 범위 항목이 조정됨.',
        sectionKo: '평가',
        sourceUrl: 'https://www.circulation.or.kr',
      },
      {
        id: 'ksc-hf-c4',
        changeType: 'reorganized',
        topicKo: '동반질환 부록 표',
        summaryKo: '동반질환 관리 부록 표가 단원별로 재구성됨.',
        sectionKo: '부록',
        sourceUrl: 'https://www.circulation.or.kr',
      },
      {
        id: 'ksc-hf-c5',
        changeType: 'removed',
        topicKo: '구형 단계 분류 표',
        summaryKo: '이전 단계 분류 표 항목이 삭제됨.',
        sectionKo: '진단 분류',
        sourceUrl: 'https://www.circulation.or.kr',
      },
    ],
  },

  // ── 2. 대한당뇨병학회 — 당뇨병 진료지침 ──────────────────────────────────
  {
    id: 'diff-kda-dm',
    guidelineTitleKo: '당뇨병 진료지침',
    societyKo: '대한당뇨병학회',
    societyAbbr: 'KDA',
    specialty: 'im',
    oldVersion: { label: '당뇨병 진료지침 2021', year: 2021, url: 'https://www.diabetes.or.kr' },
    newVersion: { label: '당뇨병 진료지침 2023', year: 2023, url: 'https://www.diabetes.or.kr' },
    overviewKo:
      '혈당 목표 수치 항목과 약물 계열 분류 구조가 개정되었고, 동반 위험 평가 섹션이 신설되었습니다.',
    updatedAt: '2023-05-01',
    changes: [
      {
        id: 'kda-dm-c1',
        changeType: 'revised',
        topicKo: 'HbA1c 목표 기준',
        summaryKo: 'HbA1c 목표 수치 구간 분류 항목이 조정됨.',
        sectionKo: '혈당 관리 목표',
        sourceUrl: 'https://www.diabetes.or.kr',
      },
      {
        id: 'kda-dm-c2',
        changeType: 'added',
        topicKo: '심혈관·신장 위험 평가',
        summaryKo: '심혈관·신장 위험 평가를 다루는 신규 항목이 추가됨.',
        sectionKo: '위험 평가',
        sourceUrl: 'https://www.diabetes.or.kr',
      },
      {
        id: 'kda-dm-c3',
        changeType: 'reorganized',
        topicKo: '약물 계열 구조',
        summaryKo: '경구 혈당강하제 계열 분류 구조가 재구성됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.diabetes.or.kr',
      },
      {
        id: 'kda-dm-c4',
        changeType: 'revised',
        topicKo: '저혈당 분류 기준',
        summaryKo: '저혈당 단계 분류 기준 항목이 개정됨.',
        sectionKo: '합병증',
        sourceUrl: 'https://www.diabetes.or.kr',
      },
      {
        id: 'kda-dm-c5',
        changeType: 'added',
        topicKo: '연속혈당측정 지표',
        summaryKo: '연속혈당측정(CGM) 지표 항목이 신규 추가됨.',
        sectionKo: '모니터링',
        sourceUrl: 'https://www.diabetes.or.kr',
      },
    ],
  },

  // ── 3. 대한고혈압학회 — 고혈압 진료지침 ──────────────────────────────────
  {
    id: 'diff-kshtn-htn',
    guidelineTitleKo: '고혈압 진료지침',
    societyKo: '대한고혈압학회',
    societyAbbr: 'KSH',
    specialty: 'im',
    oldVersion: { label: '고혈압 진료지침 2018', year: 2018, url: 'https://www.koreanhypertension.org' },
    newVersion: { label: '고혈압 진료지침 2022', year: 2022, url: 'https://www.koreanhypertension.org' },
    overviewKo:
      '목표 혈압 기준 항목과 위험도 분류 체계가 개정되었고, 가정혈압 측정 섹션이 확장되었습니다.',
    updatedAt: '2022-05-01',
    changes: [
      {
        id: 'kshtn-htn-c1',
        changeType: 'revised',
        topicKo: '목표 혈압 기준',
        summaryKo: '목표 혈압 수치 기준 항목이 위험군별로 개정됨.',
        sectionKo: '치료 목표',
        sourceUrl: 'https://www.koreanhypertension.org',
      },
      {
        id: 'kshtn-htn-c2',
        changeType: 'revised',
        topicKo: '위험도 분류',
        summaryKo: '심혈관 위험도 분류 기준 항목이 개정됨.',
        sectionKo: '위험 평가',
        sourceUrl: 'https://www.koreanhypertension.org',
      },
      {
        id: 'kshtn-htn-c3',
        changeType: 'added',
        topicKo: '가정혈압 측정 절차',
        summaryKo: '가정혈압 측정 절차를 다루는 신규 항목이 추가됨.',
        sectionKo: '진단·측정',
        sourceUrl: 'https://www.koreanhypertension.org',
      },
      {
        id: 'kshtn-htn-c4',
        changeType: 'reorganized',
        topicKo: '특수 인구 단원',
        summaryKo: '고령·임신 등 특수 인구 단원이 재구성됨.',
        sectionKo: '특수 상황',
        sourceUrl: 'https://www.koreanhypertension.org',
      },
    ],
  },

  // ── 4. 대한천식알레르기학회 — 천식 진료지침 ──────────────────────────────
  {
    id: 'diff-kaaci-asthma',
    guidelineTitleKo: '천식 진료지침',
    societyKo: '대한천식알레르기학회',
    societyAbbr: 'KAAACI',
    specialty: 'im',
    oldVersion: { label: '천식 진료지침 2021', year: 2021, url: 'https://www.kaaci.or.kr' },
    newVersion: { label: '천식 진료지침 2023', year: 2023, url: 'https://www.kaaci.or.kr' },
    overviewKo:
      '중증도 단계 분류 항목과 생물학적 제제 선정 지표가 개정되었고, 일부 흡입 요법 표가 재구성되었습니다.',
    updatedAt: '2023-09-01',
    changes: [
      {
        id: 'kaaci-asthma-c1',
        changeType: 'revised',
        topicKo: '단계별 중증도 분류',
        summaryKo: '천식 단계별 중증도 분류 기준 항목이 개정됨.',
        sectionKo: '평가',
        sourceUrl: 'https://www.kaaci.or.kr',
      },
      {
        id: 'kaaci-asthma-c2',
        changeType: 'revised',
        topicKo: '생물학적 제제 선정 지표',
        summaryKo: '호산구·FeNO 선정 지표 수치 범위 항목이 조정됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.kaaci.or.kr',
      },
      {
        id: 'kaaci-asthma-c3',
        changeType: 'reorganized',
        topicKo: '흡입 요법 표',
        summaryKo: '흡입 요법 단계 표가 단원별로 재구성됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.kaaci.or.kr',
      },
      {
        id: 'kaaci-asthma-c4',
        changeType: 'added',
        topicKo: '악화 위험 인자 항목',
        summaryKo: '악화 위험 인자를 다루는 신규 항목이 추가됨.',
        sectionKo: '위험 평가',
        sourceUrl: 'https://www.kaaci.or.kr',
      },
    ],
  },

  // ── 5. 대한뇌졸중학회 — 뇌졸중 진료지침 ──────────────────────────────────
  {
    id: 'diff-kss-stroke',
    guidelineTitleKo: '뇌졸중 진료지침',
    societyKo: '대한뇌졸중학회',
    societyAbbr: 'KSS',
    specialty: 'neuro',
    oldVersion: { label: '뇌졸중 진료지침 2019', year: 2019, url: 'https://www.stroke.or.kr' },
    newVersion: { label: '뇌졸중 진료지침 2022', year: 2022, url: 'https://www.stroke.or.kr' },
    overviewKo:
      '재관류 시간 창 기준 항목과 영상 선별 기준이 개정되었고, 혈전제거술 적응 단원이 확장되었습니다.',
    updatedAt: '2022-07-01',
    changes: [
      {
        id: 'kss-stroke-c1',
        changeType: 'revised',
        topicKo: '재관류 시간 창 기준',
        summaryKo: '정맥내 재관류 시간 창 기준 항목이 개정됨.',
        sectionKo: '급성기 관리',
        sourceUrl: 'https://www.stroke.or.kr',
      },
      {
        id: 'kss-stroke-c2',
        changeType: 'revised',
        topicKo: '영상 선별 기준',
        summaryKo: '관류·확산 영상 선별 기준 항목이 조정됨.',
        sectionKo: '영상 평가',
        sourceUrl: 'https://www.stroke.or.kr',
      },
      {
        id: 'kss-stroke-c3',
        changeType: 'added',
        topicKo: '신규 혈전용해제 항목',
        summaryKo: '신규 혈전용해제 계열을 다루는 항목이 추가됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.stroke.or.kr',
      },
      {
        id: 'kss-stroke-c4',
        changeType: 'reorganized',
        topicKo: '혈전제거술 적응 단원',
        summaryKo: '혈전제거술 적응 기준 단원이 재구성됨.',
        sectionKo: '중재 치료',
        sourceUrl: 'https://www.stroke.or.kr',
      },
      {
        id: 'kss-stroke-c5',
        changeType: 'removed',
        topicKo: '구형 선별 흐름도',
        summaryKo: '이전 선별 흐름도 항목이 삭제됨.',
        sectionKo: '영상 평가',
        sourceUrl: 'https://www.stroke.or.kr',
      },
    ],
  },

  // ── 6. 대한감염학회 — 항생제 사용지침 ────────────────────────────────────
  {
    id: 'diff-ksid-abx',
    guidelineTitleKo: '항생제 사용지침',
    societyKo: '대한감염학회',
    societyAbbr: 'KSID',
    specialty: 'im',
    oldVersion: { label: '항생제 사용지침 2020', year: 2020, url: 'https://www.ksid.or.kr' },
    newVersion: { label: '항생제 사용지침 2023', year: 2023, url: 'https://www.ksid.or.kr' },
    overviewKo:
      '내성균 대응 분류 항목과 적정 사용 지표가 개정되었고, 외래 영역 단원이 신설되었습니다.',
    updatedAt: '2023-03-01',
    changes: [
      {
        id: 'ksid-abx-c1',
        changeType: 'revised',
        topicKo: '내성균 분류 기준',
        summaryKo: '다제내성균 분류 기준 항목이 개정됨.',
        sectionKo: '내성 관리',
        sourceUrl: 'https://www.ksid.or.kr',
      },
      {
        id: 'ksid-abx-c2',
        changeType: 'added',
        topicKo: '외래 적정 사용 단원',
        summaryKo: '외래 영역 적정 사용을 다루는 신규 단원이 추가됨.',
        sectionKo: '적정 사용',
        sourceUrl: 'https://www.ksid.or.kr',
      },
      {
        id: 'ksid-abx-c3',
        changeType: 'revised',
        topicKo: '단계 축소 판단 지표',
        summaryKo: '단계 축소 판단 지표 항목이 조정됨.',
        sectionKo: '적정 사용',
        sourceUrl: 'https://www.ksid.or.kr',
      },
      {
        id: 'ksid-abx-c4',
        changeType: 'reorganized',
        topicKo: '격리 기준 부록',
        summaryKo: '격리 단계 기준 부록이 재구성됨.',
        sectionKo: '부록',
        sourceUrl: 'https://www.ksid.or.kr',
      },
      {
        id: 'ksid-abx-c5',
        changeType: 'added',
        topicKo: '모니터링 지표 항목',
        summaryKo: '사용량 모니터링 지표를 다루는 항목이 추가됨.',
        sectionKo: '모니터링',
        sourceUrl: 'https://www.ksid.or.kr',
      },
    ],
  },

  // ── 7. 대한결핵및호흡기학회 — COPD 진료지침 ─────────────────────────────
  {
    id: 'diff-krtb-copd',
    guidelineTitleKo: 'COPD 진료지침',
    societyKo: '대한결핵및호흡기학회',
    societyAbbr: 'KATRD',
    specialty: 'im',
    oldVersion: { label: 'COPD 진료지침 2018', year: 2018, url: 'https://www.lungkorea.org' },
    newVersion: { label: 'COPD 진료지침 2023', year: 2023, url: 'https://www.lungkorea.org' },
    overviewKo:
      '중증도 분류 항목과 흡입 요법 단계 구조가 개정되었고, 악화 예방 단원이 확장되었습니다.',
    updatedAt: '2023-06-01',
    changes: [
      {
        id: 'krtb-copd-c1',
        changeType: 'revised',
        topicKo: '중증도 분류 기준',
        summaryKo: '폐기능·증상 기반 중증도 분류 기준 항목이 개정됨.',
        sectionKo: '평가',
        sourceUrl: 'https://www.lungkorea.org',
      },
      {
        id: 'krtb-copd-c2',
        changeType: 'reorganized',
        topicKo: '흡입 요법 단계 구조',
        summaryKo: '흡입 요법 단계 구조가 단원별로 재구성됨.',
        sectionKo: '약물 요법',
        sourceUrl: 'https://www.lungkorea.org',
      },
      {
        id: 'krtb-copd-c3',
        changeType: 'added',
        topicKo: '악화 예방 단원',
        summaryKo: '악화 예방 항목을 다루는 신규 단원이 추가됨.',
        sectionKo: '악화 관리',
        sourceUrl: 'https://www.lungkorea.org',
      },
      {
        id: 'krtb-copd-c4',
        changeType: 'revised',
        topicKo: '동반질환 평가 항목',
        summaryKo: '동반질환 평가 기준 항목이 조정됨.',
        sectionKo: '동반질환',
        sourceUrl: 'https://www.lungkorea.org',
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** 특정 분과(specialty)의 diff 목록 반환. */
export function getDiffsBySpecialty(specialty: string): GuidelineVersionDiff[] {
  return GUIDELINE_DIFFS.filter((d) => d.specialty === specialty);
}

/**
 * 특정 changeType 을 포함하는 diff 목록 반환.
 * 'all' 이면 전체 diff 반환.
 */
export function getDiffsByChangeType(type: ChangeType | 'all'): GuidelineVersionDiff[] {
  if (type === 'all') return GUIDELINE_DIFFS;
  return GUIDELINE_DIFFS.filter((d) => d.changes.some((c) => c.changeType === type));
}

/** guidelineTitleKo + societyKo 대상 부분 문자열 검색 (대소문자 무시). */
export function searchDiffs(query: string): GuidelineVersionDiff[] {
  const q = query.trim().toLowerCase();
  if (!q) return GUIDELINE_DIFFS;
  return GUIDELINE_DIFFS.filter((d) => {
    const haystack = `${d.guidelineTitleKo} ${d.societyKo} ${d.societyAbbr}`.toLowerCase();
    return haystack.includes(q);
  });
}
