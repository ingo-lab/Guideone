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
  | 'teaching_cases';

export interface RoleFeatureGate {
  segment: Segment;
  features: FeatureFlags;
  /** Default landing tab on app open */
  defaultTab: string;
  /** Home screen layout priority — widget types in order */
  homeLayout: HomeWidgetType[];
}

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
  homeLayout: ['daily_learning', 'trending', 'recent_calc'],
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
  homeLayout: ['followup', 'oncall', 'daily_learning', 'recent_calc', 'trending'],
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
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'recent_calc'],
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
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'recent_calc'],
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
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'recent_calc'],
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
  homeLayout: ['followup', 'rounds', 'oncall', 'daily_learning', 'research'],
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
  homeLayout: ['rounds', 'followup', 'research', 'oncall', 'teaching_cases'],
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
  homeLayout: ['rounds', 'teaching_cases', 'research', 'followup', 'trending'],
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
  homeLayout: ['research', 'daily_learning', 'trending', 'recent_calc'],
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
  homeLayout: ['recent_calc', 'daily_learning', 'trending'],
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
