/**
 * FAQ 콘텐츠 — Round 160/160A.
 *
 * 사용자 보고: "자주 묻는 질문등은 알아서 준비해줘"
 *
 * 대표 카테고리 5개 × ~3 질문 = 15 항목:
 *   - intro     앱 소개 / 회원
 *   - clinical  임상 사용 (가이드라인 / 카드 / 계산기)
 *   - rounds    회진 모드 사용법
 *   - notes     메모 / Follow-up
 *   - privacy   PHI / 데이터 보호
 *
 * 새 항목 추가 시 id 는 unique kebab-case 권장.
 * F250: 액션 동사 없음 (의료 결정 권유 X).
 *
 * R160A: personas 필드 추가 — 페르소나 그룹 필터 지원.
 */

export type FaqCategory = 'intro' | 'clinical' | 'rounds' | 'notes' | 'privacy';

export type PersonaGroup = 'student' | 'intern' | 'resident' | 'attending' | 'researcher';

export const PERSONA_GROUP_META: Record<PersonaGroup, { label: string }> = {
  student:    { label: '본과생' },
  intern:     { label: '인턴' },
  resident:   { label: '전공의' },
  attending:  { label: '교수/펠로우' },
  researcher: { label: '연구자' },
};

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  /** 짧은 답변 (3-6 문장). 길면 사용자가 스크롤 피로. */
  answer: string;
  /**
   * 이 항목이 특히 관련 있는 페르소나 그룹.
   * undefined = 모든 그룹에 해당 (전체 필터에서만 표시).
   * 빈 배열 X — undefined 또는 1+ 항목.
   */
  personas?: PersonaGroup[];
}

export const FAQ_CATEGORY_META: Record<FaqCategory, { label: string; order: number }> = {
  intro:    { label: '앱 소개',     order: 0 },
  clinical: { label: '임상 사용',   order: 1 },
  rounds:   { label: '회진 모드',   order: 2 },
  notes:    { label: '메모',        order: 3 },
  privacy:  { label: '개인정보',    order: 4 },
};

export const FAQ_ITEMS: FaqItem[] = [
  // ─── intro ─────────────────────────────────────────────────────────────
  {
    id: 'what-is-guideone',
    category: 'intro',
    question: 'GuideOne 은 어떤 앱인가요?',
    answer:
      '한국 임상진료지침을 링크 기반으로 모아두고, 점수 계산기·약물 계산기·진단 기준 같은 저작권 안전한 임상 도구를 제공하는 의대생·전공의·임상의용 참고 앱이에요. 진단·처방 권고는 하지 않으며, 모든 임상 판단은 의료진의 책임입니다.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'who-uses',
    category: 'intro',
    question: '누가 사용하면 좋나요?',
    answer:
      '본과생부터 인턴·전공의(R1-R4)·펠로우·교수님, 그리고 임상 연구자까지. 가이드라인을 빠르게 찾고, 회진 시 환자별 체크리스트를 관리하고, 케이스 메모를 정리하는 일에 도움이 돼요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'free-or-paid',
    category: 'intro',
    question: '유료인가요?',
    answer:
      '베타 기간 동안 무료입니다. 모든 가이드라인 인덱스, 점수 계산기, 메모, 회진 모드를 제한 없이 사용할 수 있어요. 추후 일부 고급 기능 (AI 요약 등) 은 옵션 결제로 분리될 수 있어요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },

  // ─── clinical ──────────────────────────────────────────────────────────
  {
    id: 'guideline-not-found',
    category: 'clinical',
    question: '찾고 싶은 가이드라인이 없어요.',
    answer:
      '현재 24개 분과 가이드라인 인덱스가 등록되어 있어요. 누락된 가이드라인이 있다면 메모 탭 → 새 메모로 학회/연도/제목을 적어주시면 다음 콘텐츠 업데이트 때 추가합니다.',
    personas: ['student', 'resident', 'attending'],
  },
  {
    id: 'why-link-only',
    category: 'clinical',
    question: '왜 본문 대신 학회 사이트 링크만 있나요?',
    answer:
      '한국 임상진료지침의 저작권을 존중하기 위해서예요. GuideOne 은 메타데이터 (제목·분과·연도·권고 등급) 만 보관하고, 본문은 학회 공식 페이지로 deep-link 합니다. 가장 신뢰 가능한 원문을 직접 보는 게 임상에 안전해요.',
    personas: ['student', 'resident', 'attending'],
  },
  {
    id: 'calculator-safety',
    category: 'clinical',
    question: '점수 계산기 결과를 그대로 적용해도 되나요?',
    answer:
      '결과는 참고용 숫자 + 해당 점수의 의미만 표시해요. 처방·시행 같은 액션 권유는 표시하지 않습니다. 임상 판단은 항상 의료진의 책임이고, 환자별 맥락을 함께 고려해야 합니다.',
    personas: ['student', 'resident', 'attending'],
  },

  // ─── rounds ────────────────────────────────────────────────────────────
  {
    id: 'rounds-start',
    category: 'rounds',
    question: '회진 모드는 어떻게 시작하나요?',
    answer:
      '홈 화면의 "회진 시작" 또는 회진 탭 → 시작 호실 입력 → 환자 추가 (익명 라벨 + 진단 + 호실) → "바로 시작". 환자별로 호실을 다르게 입력하거나 비워두면 시작 호실부터 자동 순차 할당됩니다.',
    personas: ['intern', 'resident', 'attending'],
  },
  {
    id: 'rounds-classify',
    category: 'rounds',
    question: '환자를 신환 / 중환자 / 퇴원으로 분류하려면?',
    answer:
      '회진 list 의 환자 카드를 길게 누르면 빠른 분류 sheet (신환 / TODO / 중환자 / 퇴원) 가 떠요. 또는 환자 디테일 → ✏️ Pencil 아이콘 → 분류 chip 선택. 중환자가 자동으로 list 최상단으로 정렬됩니다.',
    personas: ['intern', 'resident', 'attending'],
  },
  {
    id: 'rounds-end',
    category: 'rounds',
    question: '회진을 실수로 종료했어요.',
    answer:
      '종료 직후 3초 동안 "취소" 토스트가 나옵니다. 그 안에 누르면 세션이 복구되어 회진을 계속할 수 있어요. 3초 지나면 종료가 확정되지만, 종료된 세션도 메모 탭의 "회진 기록" 필터에서 영구 보관됩니다.',
    personas: ['intern', 'resident', 'attending'],
  },
  {
    id: 'rounds-edit-patient',
    category: 'rounds',
    question: '환자 정보를 잘못 입력했어요.',
    answer:
      '환자 카드 클릭 → 디테일 화면 → 상단의 ✏️ Pencil 아이콘 → 익명 라벨 / 진단 / 호실 / 분류 모두 수정 가능. PHI (이름·주민번호) 는 자동 거부되므로 익명 라벨만 사용하세요.',
    personas: ['intern', 'resident', 'attending'],
  },

  // ─── notes ─────────────────────────────────────────────────────────────
  {
    id: 'notes-vs-rounds',
    category: 'notes',
    question: '메모 탭의 "회진 기록" 과 일반 메모 차이는?',
    answer:
      '회진 종료 시 자동으로 만들어지는 메모는 caseType이 "회진" 이라 메모 탭 상단의 "회진 기록" 필터로 분리해서 볼 수 있어요. 직접 만든 메모는 "일반 메모", 모두 보려면 "전체" 를 선택하세요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'followup',
    category: 'notes',
    question: 'Follow-up 기능은 어떻게 쓰나요?',
    answer:
      '메모 디테일 → "Follow-up 추가" 버튼 → 종류 (검사 / 영상 / 협진 등) + 날짜 선택. 메모 탭 상단의 "Follow-up" 버튼에 대기 건수 배지가 표시되고, 큐 화면에서 완료 / 무시 처리할 수 있어요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'pdf-export',
    category: 'notes',
    question: '메모를 PDF 로 내보낼 수 있나요?',
    answer:
      '현재 Phase 0 에서는 디바이스 로컬 저장만 지원합니다. Phase 1 진입 시 PDF export + 클라우드 sync 가 옵션으로 추가될 예정입니다.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },

  // ─── privacy ───────────────────────────────────────────────────────────
  {
    id: 'phi-input',
    category: 'privacy',
    question: '환자 이름이나 주민번호를 입력해도 되나요?',
    answer:
      '절대 안 됩니다. 앱은 익명 라벨 (예: "M/61, 흉통") 만 허용하고, PHI 패턴 (한글 이름, 주민번호, 차트번호) 이 감지되면 입력이 자동 거부됩니다. PIPA 와 의료법 준수 의무가 사용자에게 있어요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'data-storage',
    category: 'privacy',
    question: '내 메모는 어디에 저장되나요?',
    answer:
      'Phase 0 (현재 베타) 에서는 모두 사용자 디바이스 로컬 저장 (expo-secure-store) 에만 보관됩니다. Phase 1 진입 시 옵션으로 Supabase 클라우드 sync (TLS 1.3 + AES-256 + 의사 면허 인증) 를 활성화할 수 있어요.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
  {
    id: 'delete-account',
    category: 'privacy',
    question: '계정을 삭제하면 데이터가 어떻게 되나요?',
    answer:
      '내 정보 탭 → 계정 → 탈퇴 → 메모 · 회진 기록 · Follow-up · 북마크 · 검색 이력 등 모든 디바이스 로컬 데이터가 즉시 삭제됩니다. PIPA §39 권리에 따라 복구 불가능한 영구 삭제이며, Phase 1 의 클라우드 데이터도 동시 erasure 처리됩니다.',
    personas: ['student', 'intern', 'resident', 'attending', 'researcher'],
  },
];
