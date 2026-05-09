/**
 * HM03 — Department Mode Presets (extended Round 108: role modes)
 *
 * 11개 분과/역할 프리셋. 각 항목은:
 *   - quickActions: 홈 화면 '빠른 진입' 6개 타일
 *   - priorityCategories: 가이드라인/카드 검색 결과 부스팅 카테고리 키
 *   - notifProfile: 알림 긴급도 프로필 (ER=urgent, IM/Attending=priority, FM/Student/Researcher=standard)
 *   - defaultTab: 앱 실행 시 기본 랜딩 탭
 *
 * quickActions href 는 expo-router 실제 라우트만 사용.
 * 유효한 라우트 목록:
 *   /search, /calc, /calc/[code], /scores, /scores/[code],
 *   /match/symptom, /prepare, /bookmarks, /updates,
 *   /(tabs)/guidelines, /(tabs)/cards, /(tabs)/insurance,
 *   /(tabs)/notes, /(tabs)/learn, /(tabs)/community, /(tabs)/profile,
 *   /research, /checklist, /algorithm/[id]
 *
 * Round 108 additions:
 *   - 'researcher' (연구자): PubMed·evidence·IRB-consent focus
 *   - 'attending'  (교수님 / 펠로우): teaching·rounds·consult focus
 */

export type DepartmentCode =
  | 'er'
  | 'im'
  | 'sx'
  | 'peds'
  | 'anesth'
  | 'psych'
  | 'fm'
  | 'intern'
  | 'student'
  | 'researcher'
  | 'attending';

export type NotifProfile = 'urgent' | 'priority' | 'standard';

export interface QuickAction {
  icon: string;    // emoji
  title: string;   // ko
  subtitle: string; // ko
  href: string;    // expo-router path
}

export interface DepartmentPreset {
  code: DepartmentCode;
  name_ko: string;
  name_en: string;
  emoji: string;
  /** Quick-entry tiles on home (exactly 6) */
  quickActions: QuickAction[];
  /** Category keys that boost card ranking in search results */
  priorityCategories: string[];
  /** Notification urgency profile */
  notifProfile: NotifProfile;
  /** Default landing tab on app open */
  defaultTab: 'home' | 'guidelines' | 'learn' | 'community';
}

// ---------------------------------------------------------------------------
// 11 Department / Role Presets
// ---------------------------------------------------------------------------

const ER_PRESET: DepartmentPreset = {
  code: 'er',
  name_ko: '응급의학과',
  name_en: 'Emergency Medicine',
  emoji: '🚑',
  quickActions: [
    {
      icon: '🔍',
      title: '빠른 검색',
      subtitle: '증상·진단명',
      href: '/search',
    },
    {
      icon: '❤️',
      title: 'STEMI 카드',
      subtitle: '재관류·D2B 타겟',
      href: '/(tabs)/cards',
    },
    {
      icon: '🩺',
      title: 'qSOFA',
      subtitle: '패혈증 선별',
      href: '/scores/qsofa',
    },
    {
      icon: '💉',
      title: 'TIMI 스코어',
      subtitle: 'STEMI 위험도',
      href: '/scores/timi_stemi',
    },
    {
      icon: '🦵',
      title: 'Wells DVT',
      subtitle: '혈전 임상 예측',
      href: '/scores/wells_dvt',
    },
    {
      icon: '📋',
      title: '응급 1-pager',
      subtitle: '증상별 가이드',
      href: '/match/symptom',
    },
  ],
  priorityCategories: ['emergency', 'cardiology', 'critical_care', 'infectious_disease'],
  notifProfile: 'urgent',
  defaultTab: 'home',
};

const IM_PRESET: DepartmentPreset = {
  code: 'im',
  name_ko: '내과',
  name_en: 'Internal Medicine',
  emoji: '🏥',
  quickActions: [
    {
      icon: '🔍',
      title: '가이드라인 검색',
      subtitle: '진단·치료 기준',
      href: '/search',
    },
    {
      icon: '📖',
      title: '관련 가이드',
      subtitle: '내과 계열 전체',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🧮',
      title: '임상 계산기',
      subtitle: 'CrCl·MELD·BSA',
      href: '/calc',
    },
    {
      icon: '💊',
      title: '보험 코드',
      subtitle: 'EDI·KDC 조회',
      href: '/(tabs)/insurance',
    },
    {
      icon: '📝',
      title: '외래 메모',
      subtitle: '진료 기록',
      href: '/(tabs)/notes',
    },
    {
      icon: '🎓',
      title: '보드 시험 준비',
      subtitle: '내과 전공의 시험',
      href: '/prepare',
    },
  ],
  priorityCategories: [
    'cardiology',
    'nephrology',
    'endocrinology',
    'gastroenterology',
    'pulmonology',
    'infectious_disease',
  ],
  notifProfile: 'priority',
  defaultTab: 'home',
};

const SX_PRESET: DepartmentPreset = {
  code: 'sx',
  name_ko: '외과',
  name_en: 'Surgery',
  emoji: '🔪',
  quickActions: [
    {
      icon: '🔍',
      title: '술기 검색',
      subtitle: '수술·시술 기준',
      href: '/search',
    },
    {
      icon: '📋',
      title: '수술 indication',
      subtitle: '가이드라인 기반',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🧮',
      title: '위험도 계산',
      subtitle: 'APACHE II·BSA',
      href: '/calc',
    },
    {
      icon: '📝',
      title: '술전·술후 기록',
      subtitle: '수술 메모',
      href: '/(tabs)/notes',
    },
    {
      icon: '🩺',
      title: '증상 매칭',
      subtitle: '가이드라인 섹션',
      href: '/match/symptom',
    },
    {
      icon: '💊',
      title: '보험 코드',
      subtitle: '수술 EDI 코드',
      href: '/(tabs)/insurance',
    },
  ],
  priorityCategories: [
    'general_surgery',
    'cardiac_surgery',
    'neurosurgery',
    'orthopedics',
    'critical_care',
  ],
  notifProfile: 'priority',
  defaultTab: 'home',
};

const PEDS_PRESET: DepartmentPreset = {
  code: 'peds',
  name_ko: '소아과',
  name_en: 'Pediatrics',
  emoji: '👶',
  quickActions: [
    {
      icon: '🔍',
      title: '소아 검색',
      subtitle: '소아 특화 가이드',
      href: '/search',
    },
    {
      icon: '🧮',
      title: '소아 용량 계산',
      subtitle: '체중·BSA 기반',
      href: '/calc',
    },
    {
      icon: '📖',
      title: '소아 가이드라인',
      subtitle: '대한소아과학회',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '📋',
      title: '성장 체크리스트',
      subtitle: '발달 마일스톤',
      href: '/checklist',
    },
    {
      icon: '🩺',
      title: '증상 매칭',
      subtitle: '소아 섹션 검색',
      href: '/match/symptom',
    },
    {
      icon: '📝',
      title: '진료 메모',
      subtitle: '소아 기록',
      href: '/(tabs)/notes',
    },
  ],
  priorityCategories: ['pediatrics', 'infectious_disease', 'emergency'],
  notifProfile: 'priority',
  defaultTab: 'home',
};

const ANESTH_PRESET: DepartmentPreset = {
  code: 'anesth',
  name_ko: '마취과',
  name_en: 'Anesthesiology',
  emoji: '😴',
  quickActions: [
    {
      icon: '🔍',
      title: '마취 검색',
      subtitle: '약물·프로토콜',
      href: '/search',
    },
    {
      icon: '🧮',
      title: '마취 약물 용량',
      subtitle: '체중 기반 계산',
      href: '/calc',
    },
    {
      icon: '📋',
      title: '술전 평가',
      subtitle: 'ASA class·체크',
      href: '/checklist',
    },
    {
      icon: '🩺',
      title: 'APACHE II',
      subtitle: '중증도 점수',
      href: '/scores/apache_ii',
    },
    {
      icon: '📖',
      title: '마취 가이드라인',
      subtitle: '대한마취통증의학회',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '📝',
      title: '마취 기록',
      subtitle: '술기·이벤트 메모',
      href: '/(tabs)/notes',
    },
  ],
  priorityCategories: ['critical_care', 'cardiology', 'emergency'],
  notifProfile: 'priority',
  defaultTab: 'home',
};

const PSYCH_PRESET: DepartmentPreset = {
  code: 'psych',
  name_ko: '정신과',
  name_en: 'Psychiatry',
  emoji: '💭',
  quickActions: [
    {
      icon: '🔍',
      title: '정신과 검색',
      subtitle: '약물·진단 기준',
      href: '/search',
    },
    {
      icon: '📖',
      title: '정신과 가이드',
      subtitle: '대한정신건강의학회',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🧮',
      title: '약물 용량',
      subtitle: '정신과 약물 계산',
      href: '/calc',
    },
    {
      icon: '🩺',
      title: '증상 매칭',
      subtitle: 'DSM-5 기준 섹션',
      href: '/match/symptom',
    },
    {
      icon: '📝',
      title: '임상 메모',
      subtitle: '정신과 면담 기록',
      href: '/(tabs)/notes',
    },
    {
      icon: '👥',
      title: '커뮤니티',
      subtitle: '정신과 팁·사례',
      href: '/(tabs)/community',
    },
  ],
  priorityCategories: ['psychiatry'],
  notifProfile: 'standard',
  defaultTab: 'home',
};

const FM_PRESET: DepartmentPreset = {
  code: 'fm',
  name_ko: '가정의학과',
  name_en: 'Family Medicine',
  emoji: '🏠',
  quickActions: [
    {
      icon: '🔍',
      title: '재진 검색',
      subtitle: '만성질환 가이드',
      href: '/search',
    },
    {
      icon: '📋',
      title: '외래 체크리스트',
      subtitle: '5분 진료 체크',
      href: '/checklist',
    },
    {
      icon: '📖',
      title: '만성질환 가이드',
      subtitle: '고혈압·당뇨·이상지질',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🧮',
      title: '약물 용량',
      subtitle: '1차 의료 계산기',
      href: '/calc',
    },
    {
      icon: '💊',
      title: '보험 코드',
      subtitle: '외래 EDI 코드',
      href: '/(tabs)/insurance',
    },
    {
      icon: '📝',
      title: '외래 메모',
      subtitle: '환자별 진료 기록',
      href: '/(tabs)/notes',
    },
  ],
  priorityCategories: [
    'cardiology',
    'endocrinology',
    'preventive_medicine',
    'family_medicine',
  ],
  notifProfile: 'standard',
  defaultTab: 'home',
};

const INTERN_PRESET: DepartmentPreset = {
  code: 'intern',
  name_ko: '인턴 (PGY-1)',
  name_en: 'Intern (PGY-1)',
  emoji: '🩺',
  quickActions: [
    {
      icon: '🔍',
      title: '빠른 검색',
      subtitle: '술기·응급 기준',
      href: '/search',
    },
    {
      icon: '🩺',
      title: '증상 매칭',
      subtitle: '가이드라인 섹션',
      href: '/match/symptom',
    },
    {
      icon: '🧮',
      title: '임상 계산기',
      subtitle: '점수·용량 계산',
      href: '/calc',
    },
    {
      icon: '📝',
      title: '환자 메모',
      subtitle: '당직 기록',
      href: '/(tabs)/notes',
    },
    {
      icon: '👥',
      title: '커뮤니티',
      subtitle: '병원별 인턴 팁',
      href: '/(tabs)/community',
    },
    {
      icon: '💊',
      title: '보험 코드',
      subtitle: 'EDI·KDC',
      href: '/(tabs)/insurance',
    },
  ],
  priorityCategories: ['emergency', 'critical_care', 'cardiology', 'infectious_disease'],
  notifProfile: 'priority',
  defaultTab: 'home',
};

const STUDENT_PRESET: DepartmentPreset = {
  code: 'student',
  name_ko: '의대생 (본과)',
  name_en: 'Medical Student (PK)',
  emoji: '🎓',
  quickActions: [
    {
      icon: '🔍',
      title: 'KMLE 검색',
      subtitle: '국시 키워드',
      href: '/search',
    },
    {
      icon: '📚',
      title: 'SR 학습',
      subtitle: 'Spaced repetition',
      href: '/(tabs)/learn',
    },
    {
      icon: '📖',
      title: '가이드라인',
      subtitle: '임상 학습 콘텐츠',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🧮',
      title: '임상 계산기',
      subtitle: '점수 계산 실습',
      href: '/calc',
    },
    {
      icon: '📋',
      title: '술기 cheatsheet',
      subtitle: '술기 체크리스트',
      href: '/checklist',
    },
    {
      icon: '🎓',
      title: '보드 시험 준비',
      subtitle: '전공의 시험 prep',
      href: '/prepare',
    },
  ],
  priorityCategories: ['cardiology', 'infectious_disease', 'emergency', 'nephrology'],
  notifProfile: 'standard',
  defaultTab: 'learn',
};

// ---------------------------------------------------------------------------
// Round 108 — Role Mode Presets (researcher + attending)
// ---------------------------------------------------------------------------

const RESEARCHER_PRESET: DepartmentPreset = {
  code: 'researcher',
  name_ko: '연구자',
  name_en: 'Researcher',
  emoji: '🔬',
  quickActions: [
    {
      icon: '🔬',
      title: 'PubMed 검색',
      subtitle: '논문·evidence 탐색',
      href: '/research',
    },
    {
      icon: '📊',
      title: '가이드라인 evidence',
      subtitle: '근거 수준·권고도',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '📋',
      title: 'IRB 동의서',
      subtitle: '연구 동의·consent',
      href: '/(tabs)/notes',
    },
    {
      icon: '📝',
      title: '연구 노트',
      subtitle: '프로토콜·관찰 기록',
      href: '/(tabs)/notes',
    },
    {
      icon: '📚',
      title: 'SR 카드 (학습)',
      subtitle: 'Spaced repetition',
      href: '/(tabs)/learn',
    },
    {
      icon: '⚙️',
      title: '내 정보',
      subtitle: '프로필·설정',
      href: '/(tabs)/profile',
    },
  ],
  priorityCategories: ['research', 'pubmed', 'guideline', 'evidence'],
  notifProfile: 'standard',
  defaultTab: 'home',
};

const ATTENDING_PRESET: DepartmentPreset = {
  code: 'attending',
  name_ko: '교수님 / 펠로우',
  name_en: 'Attending / Faculty',
  emoji: '👨‍⚕️',
  quickActions: [
    {
      icon: '🎓',
      title: '교육 케이스',
      subtitle: '교육 자료·rounds',
      href: '/(tabs)/notes',
    },
    {
      icon: '📚',
      title: '분과 가이드',
      subtitle: '최신 가이드라인',
      href: '/(tabs)/guidelines',
    },
    {
      icon: '🩺',
      title: '외래 quick-card',
      subtitle: '진료 카드 빠른 진입',
      href: '/(tabs)/cards',
    },
    {
      icon: '📋',
      title: '회진 templates',
      subtitle: '회진·진료 메모',
      href: '/(tabs)/notes',
    },
    {
      icon: '🔬',
      title: 'PubMed alert',
      subtitle: '최신 논문 모니터',
      href: '/research',
    },
    {
      icon: '⚙️',
      title: '내 정보',
      subtitle: '프로필·설정',
      href: '/(tabs)/profile',
    },
  ],
  priorityCategories: ['teaching', 'guideline', 'consult', 'research'],
  notifProfile: 'priority',
  defaultTab: 'home',
};

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const DEPARTMENT_PRESETS: Record<DepartmentCode, DepartmentPreset> = {
  er: ER_PRESET,
  im: IM_PRESET,
  sx: SX_PRESET,
  peds: PEDS_PRESET,
  anesth: ANESTH_PRESET,
  psych: PSYCH_PRESET,
  fm: FM_PRESET,
  intern: INTERN_PRESET,
  student: STUDENT_PRESET,
  researcher: RESEARCHER_PRESET,
  attending: ATTENDING_PRESET,
};

export const ALL_DEPARTMENT_CODES: DepartmentCode[] = Object.keys(
  DEPARTMENT_PRESETS,
) as DepartmentCode[];

/** Default preset when no department is selected (visitor / null). */
export const DEFAULT_DEPARTMENT_PRESET: DepartmentPreset = STUDENT_PRESET;

/** Type guard — checks if a string is a valid DepartmentCode. */
export function isDepartmentCode(val: unknown): val is DepartmentCode {
  return typeof val === 'string' && val in DEPARTMENT_PRESETS;
}
