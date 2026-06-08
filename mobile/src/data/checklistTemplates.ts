/**
 * CC01 — 체크리스트 시작 템플릿 (Checklist Starter Templates)
 *
 * "내 체크리스트"(Custom Checklist Builder, R235) cold-start 보완.
 * 빌더가 빈 화면으로 시작해 바쁜 R1/R4 가 손으로 다 채워야 했던 문제(R236 페르소나
 * 검증 #1 약점)를 해결한다. 사용자는 빈 페이지가 아니라 복제 가능한 스캐폴드에서 시작.
 *
 * ── 컴플라이언스 경계 (반드시 준수) ──────────────────────────────────────────
 * 본 템플릿은 전적으로 LOGISTICAL / ADMINISTRATIVE / WORKFLOW 스캐폴드다.
 * 임상 진료 단계(약물/용량/진단 결정/임상 처치 권고)는 포함하지 않는다.
 *   - SaMD 비접촉: 앱은 임상 행위·진단·약물·용량을 권고하지 않는다.
 *   - 안전한 도메인: 당직 인수인계 항목·퇴원 행정·의국 발표 준비·술기 전 물품·서류
 *     준비·회진 전 준비(목록·대기 결과·할 일).
 *   - F250: 모든 step 라벨은 명사형. 액션 동사(처방/권고/시행/투여/처치) 0.
 *   - PHI 0: 환자 식별정보 없음. 일반 항목명만.
 *
 * ── 저작권 ──────────────────────────────────────────────────────────────────
 * 모든 step 은 자체 작성한 일반 행정·물류 항목이다. 저작권 보호 대상 체크리스트
 * (예: WHO Surgical Safety Checklist) 의 문구를 복제하지 않는다.
 *
 * ── 사용 흐름 ────────────────────────────────────────────────────────────────
 * 템플릿은 읽기 전용 시드다. 사용자가 탭하면 PHI 가드를 거치는 store.create /
 * store.addStep 으로 복제되어 새 편집 가능한 "내 체크리스트" 가 생성된다.
 * 화면에서 "예시 · 직접 검토·수정 필요" 로 명시한다.
 *
 * 데이터 파일 컨벤션은 clinicalTips.ts / casePresentationTemplates.ts 미러.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * 시작 템플릿 한 개 — 복제 가능한 행정/물류 스캐폴드.
 *
 * 임상 데이터 아님. step 은 명사형 일반 항목명(예: "동의서 준비").
 */
export interface ChecklistTemplate {
  /** 안정 id (복제 추적·테스트용). */
  id: string;
  /** 복제 시 새 체크리스트 제목으로 쓰일 한글 제목. */
  titleKo: string;
  /** 영어 제목 (lang==='en' 표시용). KO 와 동일 의미·도메인. */
  titleEn: string;
  /** 분류 라벨(목록 표시용, 한글). 행정/물류 도메인만. */
  category: string;
  /** 영어 분류 라벨 (lang==='en' 표시용). */
  categoryEn: string;
  /** 명사형 일반 단계 라벨 배열(4–8개). PHI 0, 액션 동사 0. */
  steps: readonly string[];
  /**
   * 영어 단계 라벨 배열. `steps` 와 1:1 평행(같은 길이·순서). 복제 시
   * lang==='en' 이면 이쪽을 시드로 사용한다. 복제 후 사용자가 편집하므로
   * 어디까지나 편집 가능한 예시다. PHI 0, 액션 동사 0.
   */
  stepsEn: readonly string[];
}

// ---------------------------------------------------------------------------
// Templates — 행정 / 물류 / 워크플로우 스캐폴드만
// ---------------------------------------------------------------------------

/**
 * 시작 템플릿 시드. 읽기 전용. 복제는 store(create/addStep)를 통해서만.
 *
 * 각 템플릿은 4–8개의 중립 명사형 step.
 */
export const CHECKLIST_TEMPLATES: readonly ChecklistTemplate[] = [
  {
    id: 'tpl-night-handoff',
    titleKo: '당직 인수인계 항목',
    titleEn: 'Night handoff items',
    category: '인수인계',
    categoryEn: 'Handoff',
    steps: [
      '담당 병동·구역 범위',
      '주의 관찰 대상 목록',
      '대기 중 검사 결과 목록',
      '미완료 행정 업무',
      '연락 가능한 담당자 연락망',
      '다음 근무 전달 사항 메모',
    ],
    stepsEn: [
      'Assigned wards and zones',
      'Watch list of patients',
      'Pending lab results list',
      'Unfinished administrative tasks',
      'Contact list for on-call staff',
      'Notes to pass to the next shift',
    ],
  },
  {
    id: 'tpl-discharge-admin',
    titleKo: '퇴원 행정 준비',
    titleEn: 'Discharge paperwork prep',
    category: '퇴원 행정',
    categoryEn: 'Discharge admin',
    steps: [
      '퇴원 서류 목록',
      '발급 필요 증명서 목록',
      '외래 예약 일정',
      '보험 청구 서류 확인',
      '귀가 안내문 전달 준비',
      '추후 연락처 안내',
    ],
    stepsEn: [
      'Discharge document list',
      'Certificates to be issued',
      'Outpatient appointment schedule',
      'Insurance claim document check',
      'Home care instruction sheet ready',
      'Follow-up contact information',
    ],
  },
  {
    id: 'tpl-conference-prep',
    titleKo: '의국 발표 준비',
    titleEn: 'Conference presentation prep',
    category: '발표 준비',
    categoryEn: 'Presentation prep',
    steps: [
      '발표 주제 확정',
      '슬라이드 초안 작성',
      '참고 문헌 정리',
      '발표 시간 배분 계획',
      '예상 질문 정리',
      '발표 자료 사전 점검',
    ],
    stepsEn: [
      'Presentation topic finalized',
      'Slide draft outline',
      'Reference list organized',
      'Time allocation plan',
      'Anticipated questions list',
      'Final review of materials',
    ],
  },
  {
    id: 'tpl-procedure-logistics',
    titleKo: '술기 전 물품·서류 준비',
    titleEn: 'Pre-procedure supplies and forms',
    category: '술기 준비',
    categoryEn: 'Procedure prep',
    steps: [
      '동의서 준비',
      '필요 물품 목록 점검',
      '멸균 세트 준비 상태',
      '기록지·라벨 준비',
      '담당 인력 배정 확인',
      '준비 완료 최종 점검',
    ],
    stepsEn: [
      'Consent form ready',
      'Required supplies checklist',
      'Sterile set readiness status',
      'Record sheets and labels ready',
      'Staff assignment confirmation',
      'Final readiness check',
    ],
  },
  {
    id: 'tpl-rounds-prep',
    titleKo: '회진 전 준비',
    titleEn: 'Pre-rounds prep',
    category: '회진 준비',
    categoryEn: 'Rounds prep',
    steps: [
      '담당 환자 목록 정리',
      '대기 중 검사 결과 목록',
      '전날 변동 사항 메모',
      '오늘 할 일 목록',
      '확인 필요 항목 표시',
    ],
    stepsEn: [
      'Patient list organized',
      'Pending lab results list',
      'Notes on overnight changes',
      'Today’s task list',
      'Items flagged for review',
    ],
  },
  {
    id: 'tpl-admission-paperwork',
    titleKo: '입원 행정 준비',
    titleEn: 'Admission paperwork prep',
    category: '입원 행정',
    categoryEn: 'Admission admin',
    steps: [
      '입원 동의서 준비',
      '기본 정보 서식 목록',
      '병동 안내 자료 준비',
      '보호자 연락망 확인',
      '필요 서류 누락 점검',
    ],
    stepsEn: [
      'Admission consent form ready',
      'Basic information form list',
      'Ward orientation materials ready',
      'Guardian contact list check',
      'Missing-document check',
    ],
  },
] as const;

// ---------------------------------------------------------------------------
// Clone helper (pure)
// ---------------------------------------------------------------------------

/**
 * 템플릿을 복제 가능한 step 라벨 배열로 변환하는 순수 헬퍼.
 *
 * 불변: 입력 템플릿을 변경하지 않고 새 배열을 반환한다. store.addStep 에
 * 한 줄씩 넘기기 위한 trivial 변환(읽기 전용 → 가변 복사본).
 *
 * lang==='en' 이면 `stepsEn` 을, 그 외에는 `steps`(KO) 를 시드로 사용한다.
 * 복제 후 사용자가 직접 편집하므로 어느 쪽이든 편집 가능한 예시일 뿐이다.
 * 영어 배열이 비어 있는(누락) 경우 KO 로 안전 폴백한다.
 *
 * 실제 영속화는 호출부에서 PHI 가드가 적용된 store.create / store.addStep 을
 * 통해 이뤄진다(본 헬퍼는 가드를 우회하지 않는다).
 */
export function cloneTemplateToSteps(
  template: ChecklistTemplate,
  lang: 'ko' | 'en' = 'ko',
): string[] {
  const source =
    lang === 'en' && template.stepsEn.length > 0 ? template.stepsEn : template.steps;
  return source.map((label) => label);
}
