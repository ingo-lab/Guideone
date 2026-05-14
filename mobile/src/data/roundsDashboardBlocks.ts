/**
 * R169d — 회진 대시보드 Block catalog (Layer 1).
 *
 * DASHBOARD_BLOCKS is the single source of truth for all 10 Phase-1 blocks.
 *
 * F250 audit: all titleKo / descriptionKo are 명사형.
 *   Forbidden verbs: 처방·투여·권고·시행·진단
 */

import type {
  BlockId,
  BlockCategory,
  DashboardBlock,
} from '@/data/roundsDashboardTypes';

// ---------------------------------------------------------------------------
// Catalog — exactly 10 entries, one per BlockId
// ---------------------------------------------------------------------------

export const DASHBOARD_BLOCKS: readonly DashboardBlock[] = [
  // ── session ────────────────────────────────────────────────────────────────
  {
    id: 'active-session',
    category: 'session',
    titleKo: '진행 중 세션',
    descriptionKo: '진행 중인 회진의 환자 수와 체크리스트 현황',
    iconName: 'Activity',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'rounds-active-session',
  },
  {
    id: 'start-cta',
    category: 'session',
    titleKo: '회진 시작',
    descriptionKo: '오늘 회진 시작 버튼',
    iconName: 'ClipboardList',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: null,
  },

  // ── today ──────────────────────────────────────────────────────────────────
  {
    id: 'missed-items',
    category: 'today',
    titleKo: '놓친 항목',
    descriptionKo: '증상 입력 환자별 가이드라인 누락 항목 합계',
    iconName: 'AlertTriangle',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'r170-symptoms',
  },
  {
    id: 'todo-aggregate',
    category: 'today',
    titleKo: 'TODO 잔량',
    descriptionKo: '활성 환자 체크리스트 미완료 항목 합계',
    iconName: 'ListChecks',
    defaultOnFor: ['intern', 'r1', 'r2'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'rounds-active-session',
  },
  {
    id: 'new-admits',
    category: 'today',
    titleKo: '새 입원',
    descriptionKo: '최근 24시간 추가된 환자 수',
    iconName: 'UserPlus',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: ['er', 'im', 'sx', 'peds', 'anesth'],
    irrelevantDepts: ['fm', 'psych'],
    dependsOn: 'rounds-active-session',
  },

  // ── signal ─────────────────────────────────────────────────────────────────
  {
    id: 'guideline-changes',
    category: 'signal',
    titleKo: '가이드 변경',
    descriptionKo: '분과 학회 최근 변경 사항 미확인 건수',
    iconName: 'BookOpen',
    defaultOnFor: ['student', 'intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'r166-guideline-changes',
  },
  {
    id: 'score-quick',
    category: 'signal',
    titleKo: '최근 점수',
    descriptionKo: '최근 사용한 임상 점수 빠른 진입',
    iconName: 'Calculator',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'r165-score-history',
  },

  // ── learning ───────────────────────────────────────────────────────────────
  {
    id: 'study-cards-due',
    category: 'learning',
    titleKo: '복습 due',
    descriptionKo: '오늘 복습할 학습 카드 수',
    iconName: 'GraduationCap',
    defaultOnFor: ['student', 'intern', 'r1', 'r2'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'r168-study-cards',
  },
  {
    id: 'study-cards-recent',
    category: 'learning',
    titleKo: '어제 회진 카드',
    descriptionKo: '어제 회진에서 자동 생성된 학습 카드',
    iconName: 'Sparkles',
    defaultOnFor: ['student', 'intern'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: 'r168-study-cards',
  },

  // ── history ────────────────────────────────────────────────────────────────
  {
    id: 'recent-history',
    category: 'history',
    titleKo: '최근 회진',
    descriptionKo: '완료된 회진 기록 5건',
    iconName: 'Clock',
    defaultOnFor: ['intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'],
    relevantDepts: 'all',
    irrelevantDepts: undefined,
    dependsOn: null,
  },
] as const satisfies DashboardBlock[];

// ---------------------------------------------------------------------------
// Helper exports
// ---------------------------------------------------------------------------

/** All block IDs in catalog order. */
export const ALL_BLOCK_IDS: readonly BlockId[] = DASHBOARD_BLOCKS.map(
  (b) => b.id,
);

/** O(1) lookup by BlockId. */
const _blockMap = new Map<BlockId, DashboardBlock>(
  DASHBOARD_BLOCKS.map((b) => [b.id, b]),
);

export function getBlock(id: BlockId): DashboardBlock | undefined {
  return _blockMap.get(id);
}

export function getBlocksByCategory(
  c: BlockCategory,
): readonly DashboardBlock[] {
  return DASHBOARD_BLOCKS.filter((b) => b.category === c);
}
