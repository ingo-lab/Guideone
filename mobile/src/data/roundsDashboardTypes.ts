/**
 * R169d — 회진 대시보드 customization contract types.
 *
 * 3-layer resolve model:
 *   Layer 1 — Block catalog (this file + roundsDashboardBlocks.ts)
 *     Source of truth for which blocks exist + their per-segment / per-dept
 *     defaults.
 *
 *   Layer 2 — Dept-aware default overlay (roundsDashboardResolver.ts)
 *     Pure function. Given (segment, dept), returns the seed prefs map.
 *
 *   Layer 3 — User override (roundsDashboardPrefs.ts Zustand store)
 *     User toggles on top of Layer 2 seeds. Persisted to AsyncStorage.
 *     Decision 1c — soft merge: dept change ADDS newly-relevant blocks at
 *     default ON; never overrides user's explicit OFF entries.
 *
 *   Final = resolveDashboard(segment, dept, userPrefs) → ordered BlockId[].
 *
 * F250: block titles/descriptions must be 명사형 (no action verbs).
 * Phase 1 = toggle only. Reorder is phase 2 (deferred).
 */

import type { DepartmentCode } from '@/data/departmentPresets';
import type { Segment } from '@/stores/auth';

/** Categories group blocks in the settings UI (sectioned list). */
export type BlockCategory =
  | 'session'      // active-session, start-cta
  | 'today'        // today-now strip: missed-items, todo-aggregate, new-admits, consult-queue, consult-oversight
  | 'signal'       // guideline-changes, dose-alerts, score-quick
  | 'learning'     // study-cards-due, study-cards-recent, teaching-prep
  | 'history';     // recent-history

/**
 * Phase 1 block universe — 10 blocks total.
 *
 * Existing (already implemented in rounds.tsx R169c):
 *   active-session, start-cta, study-cards (alias: study-cards-due),
 *   recent-history
 *
 * New (R169d):
 *   missed-items (uses R170 symptomMatcher),
 *   todo-aggregate (uses RoundsPatient.checklist),
 *   new-admits (derived from session createdAt),
 *   guideline-changes (uses R166 guidelineChangesRead store unread count),
 *   score-quick (uses R165 scoreHistory store + clinicalScores catalog),
 *   study-cards-recent (uses R168 studyCards store, cards created < 24h)
 *
 * Phase 2 backlog (NOT in this round):
 *   today-discharge, pending-callbacks, severity-count, severity-flags,
 *   or-schedule, dialysis-schedule, room-grid, dose-alerts
 */
export type BlockId =
  | 'active-session'
  | 'start-cta'
  | 'missed-items'
  | 'todo-aggregate'
  | 'new-admits'
  | 'guideline-changes'
  | 'score-quick'
  | 'study-cards-due'
  | 'study-cards-recent'
  | 'recent-history'
  // R215 — senior-role differentiation blocks
  | 'consult-queue'      // r3/r4/fellow: pending consult count (followup store)
  | 'teaching-prep'      // fellow/attending: teaching/conference prep quick access
  | 'consult-oversight'; // attending: consult oversight summary (followup store)

/**
 * Optional data dependency — if the dep isn't available (e.g. R170 disabled),
 * resolver hides the block instead of showing it broken. null = always available.
 */
export type BlockDataDep =
  | 'rounds-active-session'   // active-session: requires active rounds session
  | 'r170-symptoms'           // missed-items: requires R170 symptom map
  | 'r166-guideline-changes'  // guideline-changes: requires R166 store
  | 'r165-score-history'      // score-quick: requires R165 score history
  | 'r168-study-cards'        // study-cards-* : requires R168 store
  | null;

export interface DashboardBlock {
  id: BlockId;
  category: BlockCategory;
  /** Korean label shown in settings screen. F250: 명사형 only. */
  titleKo: string;
  /** Korean 1-line description shown below toggle. F250: 명사형 only. */
  descriptionKo: string;
  /** lucide-react-native icon name as string. */
  iconName: string;
  /** Default ON for these segments. Empty array = never default ON. */
  defaultOnFor: readonly Segment[];
  /** Block is shown for these depts. 'all' = no dept filter. */
  relevantDepts: readonly DepartmentCode[] | 'all';
  /** Block is shown dim in settings ("이 분과에서는 거의 사용 X") for these depts. */
  irrelevantDepts?: readonly DepartmentCode[];
  /** Data dependency — if unavailable, block hidden entirely. */
  dependsOn: BlockDataDep;
}

// ---------------------------------------------------------------------------
// Layer 3 — User prefs (Zustand store shape)
// ---------------------------------------------------------------------------

/**
 * Per-block on/off override.
 * - Missing key → use default for current (segment, dept).
 * - Present `true` → user explicitly enabled.
 * - Present `false` → user explicitly disabled (soft merge respects this).
 */
export type EnabledMap = Partial<Record<BlockId, boolean>>;

export interface RoundsDashboardPrefs {
  enabled: EnabledMap;
  /**
   * Last seeded (segment, dept). Used for soft-merge detection:
   * When auth segment/dept changes, resolver knows to expose newly-relevant
   * blocks at default ON without touching existing enabled entries.
   */
  lastSeededSegment: Segment | null;
  lastSeededDept: DepartmentCode | null;
}

// ---------------------------------------------------------------------------
// Resolver output
// ---------------------------------------------------------------------------

export interface ResolvedDashboard {
  /** Block IDs to render, in display order. */
  visibleBlocks: readonly BlockId[];
  /**
   * Block IDs available to the user (relevant + dep available) but currently
   * disabled by user or default. Settings screen shows these as togglable.
   */
  togglableBlocks: readonly BlockId[];
  /**
   * Block IDs that are dim in settings — relevant to other depts but unlikely
   * for current dept. User can still enable; just visually de-emphasized.
   */
  dimmedBlocks: readonly BlockId[];
}

// ---------------------------------------------------------------------------
// Display order — categories render in this order; within a category, the
// order of `DASHBOARD_BLOCKS` array entry is preserved.
// ---------------------------------------------------------------------------

export const CATEGORY_ORDER: readonly BlockCategory[] = [
  'session',
  'today',
  'signal',
  'history',
  'learning',
] as const;

export const CATEGORY_LABELS_KO: Record<BlockCategory, string> = {
  session: '세션 컨트롤',
  today: '오늘의 회진',
  signal: '신호 feed',
  history: '기록',
  learning: '학습',
};
