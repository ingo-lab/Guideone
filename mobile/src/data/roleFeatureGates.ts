/**
 * Role-Based Feature Gating — controls feature visibility per Segment.
 *
 * Each Segment (from stores/auth.ts) gets a RoleFeatureGate that defines
 * which features are enabled, which tab is the default landing,
 * and how the home layout is ordered.
 *
 * Usage:
 *   import { getRoleFeatureGate } from '@/data/roleFeatureGates';
 *   const gate = getRoleFeatureGate(user.segment);
 *   if (gate.features.caseSimulation) { ... }
 */

import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface FeatureFlags {
  // Education
  caseSimulation: boolean;
  mcqPractice: boolean;
  tutorQA: boolean;
  textbookNavigator: boolean;
  srCards: boolean;
  // Clinical tools
  clinicalSearch: boolean;
  differentialHelper: boolean;
  dosingReference: boolean;
  calculators: boolean;
  // Workflow
  rounds: boolean;
  handoff: boolean;
  oncall: boolean;
  followupTracker: boolean;
  // Research
  pubmedSearch: boolean;
  guidelineEvidence: boolean;
  // Community
  communityPosts: boolean;
  /** Can CREATE teaching cases for others */
  teachingCases: boolean;
}

export type HomeWidgetType =
  | 'followup'
  | 'daily_learning'
  | 'oncall'
  | 'rounds'
  | 'trending'
  | 'recent_calc'
  | 'research'
  | 'teaching_cases'
  // R215 — AUTO role-curated tool rail (distinct from user-pinned tools).
  | 'my_tools';

/** R171 — Rounds 탭 dashboard widget discriminated union */
export type RoundsWidgetType =
  | 'active-session'
  | 'start-cta'
  | 'study-cards'
  | 'recent-history';

/** R171 — Notes 탭 default filter */
export type NotesDefaultFilter = 'all' | 'general' | 'rounds' | 'study';

/** R171 — Segment-specific dashboard banner copy */
export interface DashboardBanner {
  readonly titleKo: string;
  readonly subtitleKo: string;
}

/**
 * R173 — Per-segment tab manifest.
 * Lists the bottom-bar tabs visible for this segment, in JSX-fixed display
 * order. Tabs not in the array are href:null (hidden in tab bar; route still
 * reachable via in-app navigation if registered).
 *
 * `titleKey` overrides the default i18n label for that tab (e.g. student's
 * 'notes' tab shows '학습' instead of '메모').
 */
export type TabName =
  | 'home'
  | 'guidelines'
  | 'notes'
  | 'community'
  | 'explore'
  | 'rounds'
  | 'profile'
  | 'research'
  | 'teach'
  | 'opd'
  | 'cards';

export interface TabSpec {
  readonly name: TabName;
  /** Optional i18n key override; default = `tab.<name>`. */
  readonly titleKey?: string;
}

/**
 * 홈 슬롯 예산 — "홈은 서가다" (idea-collider 2026-08-02: 앱 홈 × 유한한 서가).
 *
 * 도서관은 "새 책이 들어오면 뭔가는 나간다"가 물리적으로 강제된다. 홈이 그냥
 * 배열이면 무한히 늘어나고, 기능 최대주의가 홈에 그대로 쌓인다. 그래서 길이를
 * **타입으로** 묶는다 — 7번째 위젯을 넣으면 tsc 가 거부하고, 그 자리에서
 * "무엇을 뺄까"를 강제로 묻게 된다.
 *
 * 린트가 아니라 타입인 이유: 린트는 끄면 그만이지만 타입은 빌드를 세운다.
 * F250(권고 문구를 컴파일 단계에서 거부)과 같은 계열의 장치다.
 *
 * 예산을 바꾸려면 이 타입을 고쳐야 하고, 그 diff 는 리뷰에서 반드시 눈에 띈다.
 * 현재 프리셋 실측 길이: 4~6 (student 4 · private 4 · researcher 5 · 나머지 6).
 */
export type HomeLayoutSlots<T = HomeWidgetType> =
  | readonly [T]
  | readonly [T, T]
  | readonly [T, T, T]
  | readonly [T, T, T, T]
  | readonly [T, T, T, T, T]
  | readonly [T, T, T, T, T, T];

/** 홈 자유 슬롯 상한. 위 튜플 유니온의 최대 항수와 반드시 일치시킬 것. */
export const HOME_SLOT_BUDGET = 6;

export interface RoleFeatureGate {
  segment: Segment;
  features: FeatureFlags;
  /** Default landing tab on app open */
  defaultTab: string;
  /**
   * Home screen layout priority — widget types in order.
   * 최대 6칸(HOME_SLOT_BUDGET). 초과하면 컴파일 실패한다 — 의도된 마찰이다.
   */
  homeLayout: HomeLayoutSlots;
  /**
   * R171 — Rounds 탭 dashboard 의 widget 순서.
   * undefined = 이 segment 는 회진 탭 hidden (개원의·연구자·학생).
   * 인턴/R1-R4: ['active-session', 'start-cta', 'study-cards', 'recent-history']
   * 펠로우/attending: ['active-session', 'recent-history', 'study-cards', 'start-cta']
   */
  roundsLayout?: readonly RoundsWidgetType[];
  /**
   * R171 — Notes 탭의 default 필터 (첫 진입 시 chip 초기값).
   * 실습생: 'study' | 연구자: 'general' | 기타: 'all'
   */
  notesDefaultFilter: NotesDefaultFilter;
  /**
   * R171 — Home/Rounds 화면 상단 segment 강조 banner.
   * 개원의: 외래 5분 카드 / 연구자: RCT 가이드 / 실습생: KMLE 카드
   */
  dashboardBanner: DashboardBanner;
  /**
   * R173 — Bottom-bar tab manifest. Lists tabs visible for this segment.
   * undefined = use default (home, guidelines, notes, community, explore,
   * rounds, profile — intern-equivalent layout).
   */
  tabManifest?: readonly TabSpec[];
}

// ---------------------------------------------------------------------------
// R173 — Tab manifest presets (per-segment)
// ---------------------------------------------------------------------------

/** Default manifest used when a gate's tabManifest is undefined. */
export const DEFAULT_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'rounds', titleKey: 'tab.ward' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

/** Student manifest — notes 탭 label '학습' 로 override, 회진 hidden. */
const STUDENT_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'notes', titleKey: 'tab.notes.student' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

/**
 * Fellow manifest — research-forward within the fixed 5-tab IA.
 * Swaps the generic cards (도구) tab for the research tab so the fellow's
 * research-heavy intent surfaces in the bottom bar:
 * [home, rounds(병동), guidelines(참고), research, profile(내정보)].
 */
const FELLOW_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'rounds', titleKey: 'tab.ward' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'research' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

/** Attending manifest — notes → teach, community → research. */
const ATTENDING_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'teach' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

/** Researcher manifest — notes → research, no rounds. */
const RESEARCHER_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'research' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'notes' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

/** Private (개원의) manifest — rounds → opd. */
const PRIVATE_TAB_MANIFEST: readonly TabSpec[] = [
  { name: 'home' },
  { name: 'opd' },
  { name: 'guidelines', titleKey: 'tab.reference' },
  { name: 'cards', titleKey: 'tab.tools' },
  { name: 'profile', titleKey: 'tab.myinfo' },
] as const;

// ---------------------------------------------------------------------------
// Gate Definitions
// ---------------------------------------------------------------------------

const STUDENT_GATE: RoleFeatureGate = {
  segment: 'student',
  features: {
    // Education — full access
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    // Clinical tools — basic access
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    // Workflow — not applicable
    rounds: false,
    handoff: false,
    oncall: false,
    followupTracker: false,
    // Research — basic
    pubmedSearch: true,
    guidelineEvidence: true,
    // Community — read/write posts, cannot create teaching cases
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'learn',
  homeLayout: ['daily_learning', 'my_tools', 'trending', 'recent_calc'],
  // R171 — 회진 탭 hidden (학생은 병동 근무 X)
  roundsLayout: undefined,
  notesDefaultFilter: 'study',
  dashboardBanner: {
    titleKo: 'KMLE 준비 중',
    subtitleKo: '오늘 학습 카드와 가이드 변경을 확인하세요',
  },
  tabManifest: STUDENT_TAB_MANIFEST,
};

const INTERN_GATE: RoleFeatureGate = {
  segment: 'intern',
  features: {
    // Education
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    // Clinical tools — full access
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    // Workflow — full access
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    // Research — basic
    pubmedSearch: true,
    guidelineEvidence: true,
    // Community
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['followup', 'oncall', 'daily_learning', 'my_tools', 'recent_calc', 'trending'],
  // R171 — 인턴: 시작 CTA 강조, 학습 카드도 보여줌
  roundsLayout: ['active-session', 'start-cta', 'study-cards', 'recent-history'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '인턴 회진 가이드',
    subtitleKo: '오늘 회진과 학습 카드를 한눈에 확인하세요',
  },
};

const R1_GATE: RoleFeatureGate = {
  segment: 'r1',
  features: {
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'my_tools', 'recent_calc'],
  // R171 — R1: 회진 시작 CTA 우선 (아직 루틴 미정착)
  roundsLayout: ['active-session', 'start-cta', 'study-cards', 'recent-history'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '레지던트 1년차',
    subtitleKo: '회진 루틴과 학습 카드를 함께 관리하세요',
  },
};

const R2_GATE: RoleFeatureGate = {
  segment: 'r2',
  features: {
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'my_tools', 'recent_calc'],
  // R171 — R2: 회진 시작 CTA 우선, 학습 카드도 강조
  roundsLayout: ['active-session', 'start-cta', 'study-cards', 'recent-history'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '레지던트 2년차',
    subtitleKo: '분과 가이드라인 변경과 회진 기록을 확인하세요',
  },
};

const R3_GATE: RoleFeatureGate = {
  segment: 'r3',
  features: {
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'my_tools', 'recent_calc'],
  // R171 — R3: 회진 시작 CTA 우선
  roundsLayout: ['active-session', 'start-cta', 'study-cards', 'recent-history'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '레지던트 3년차',
    subtitleKo: '전공 가이드라인과 회진 기록을 한눈에',
  },
};

const R4_GATE: RoleFeatureGate = {
  segment: 'r4',
  features: {
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'my_tools', 'research'],
  // R171 — R4: 회진 시작 CTA 우선 (시니어이나 여전히 직접 회진)
  roundsLayout: ['active-session', 'start-cta', 'study-cards', 'recent-history'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '레지던트 4년차',
    subtitleKo: '전임의 준비와 최신 가이드라인을 확인하세요',
  },
};

const FELLOW_GATE: RoleFeatureGate = {
  segment: 'fellow',
  features: {
    // Everything enabled including teachingCases
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: true,
  },
  defaultTab: 'home',
  homeLayout: ['rounds', 'followup', 'research', 'my_tools', 'oncall', 'teaching_cases'],
  // R171 — 펠로우: 기록·히스토리 우선, 시작 CTA 후순위
  roundsLayout: ['active-session', 'recent-history', 'study-cards', 'start-cta'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '전임의 대시보드',
    subtitleKo: '회진 기록과 최신 분과 가이드라인을 확인하세요',
  },
  tabManifest: FELLOW_TAB_MANIFEST,
};

const ATTENDING_GATE: RoleFeatureGate = {
  segment: 'attending',
  features: {
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    rounds: true,
    handoff: true,
    oncall: true,
    followupTracker: true,
    pubmedSearch: true,
    guidelineEvidence: true,
    communityPosts: true,
    teachingCases: true,
  },
  defaultTab: 'home',
  homeLayout: ['rounds', 'teaching_cases', 'research', 'followup', 'my_tools', 'trending'],
  // R171 — 교수/attending: 히스토리 우선, 시작 CTA 맨 뒤
  roundsLayout: ['active-session', 'recent-history', 'study-cards', 'start-cta'],
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '교수 대시보드',
    subtitleKo: '분과 회진 기록과 최신 근거 가이드라인',
  },
  tabManifest: ATTENDING_TAB_MANIFEST,
};

const RESEARCHER_GATE: RoleFeatureGate = {
  segment: 'researcher',
  features: {
    // Education — full access
    caseSimulation: true,
    mcqPractice: true,
    tutorQA: true,
    textbookNavigator: true,
    srCards: true,
    // Clinical tools — full (for reference)
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    // Workflow — not applicable for pure research role
    rounds: false,
    handoff: false,
    oncall: false,
    followupTracker: false,
    // Research — primary focus
    pubmedSearch: true,
    guidelineEvidence: true,
    // Community
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  homeLayout: ['research', 'daily_learning', 'my_tools', 'trending', 'recent_calc'],
  // R171 — 회진 탭 hidden (연구자는 병동 회진 X)
  roundsLayout: undefined,
  notesDefaultFilter: 'general',
  dashboardBanner: {
    titleKo: '연구자 대시보드',
    subtitleKo: 'RCT 기반 가이드라인 변경과 PubMed 최신 근거',
  },
  tabManifest: RESEARCHER_TAB_MANIFEST,
};

// Private practitioner (개원의) — outpatient-focused, no rounds/handoff/oncall.
// Primary use: 5-min consultation cards, insurance reimbursement, chronic disease
// management checklists, dosing reference. No residency-style training features.
const PRIVATE_GATE: RoleFeatureGate = {
  segment: 'private',
  features: {
    // Education — no exam prep needed
    caseSimulation: false,
    mcqPractice: false,
    tutorQA: false,
    textbookNavigator: true,
    srCards: false,
    // Clinical tools — primary daily use (outpatient reference)
    clinicalSearch: true,
    differentialHelper: true,
    dosingReference: true,
    calculators: true,
    // Workflow — outpatient only; no ward rounds, handoff, or on-call
    rounds: false,
    handoff: false,
    oncall: false,
    followupTracker: true,
    // Research — not a primary workflow
    pubmedSearch: false,
    guidelineEvidence: true,
    // Community — can read and post; no teaching-case authoring
    communityPosts: true,
    teachingCases: false,
  },
  defaultTab: 'home',
  // Outpatient-centric layout: quick calc, daily learning, trending.
  // followup/oncall/rounds widgets intentionally absent.
  homeLayout: ['recent_calc', 'daily_learning', 'my_tools', 'trending'],
  // R171 — 회진 탭 hidden (개원의는 외래 전문, 병동 회진 X)
  roundsLayout: undefined,
  notesDefaultFilter: 'all',
  dashboardBanner: {
    titleKo: '외래 5분 참고 카드',
    subtitleKo: '만성질환 관리 체크리스트와 최신 용량 기준',
  },
  tabManifest: PRIVATE_TAB_MANIFEST,
};

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const ROLE_FEATURE_GATES: Record<Segment, RoleFeatureGate> = {
  student: STUDENT_GATE,
  intern: INTERN_GATE,
  r1: R1_GATE,
  r2: R2_GATE,
  r3: R3_GATE,
  r4: R4_GATE,
  fellow: FELLOW_GATE,
  attending: ATTENDING_GATE,
  researcher: RESEARCHER_GATE,
  private: PRIVATE_GATE,
};

/** Get feature gate for a segment. Falls back to student if segment is unknown. */
export function getRoleFeatureGate(segment: Segment): RoleFeatureGate {
  return ROLE_FEATURE_GATES[segment] ?? STUDENT_GATE;
}

/** Check if a specific feature is enabled for a segment. */
export function isFeatureEnabled(
  segment: Segment,
  feature: keyof FeatureFlags,
): boolean {
  return getRoleFeatureGate(segment).features[feature];
}

/** Get the default tab for a segment. */
export function getDefaultTab(segment: Segment): string {
  return getRoleFeatureGate(segment).defaultTab;
}
