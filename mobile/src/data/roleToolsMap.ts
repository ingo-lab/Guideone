/**
 * roleToolsMap — per-segment AUTO-CURATED tool recommendations.
 *
 * Distinct from R208 `pinnedTools` (tools the USER manually pinned) and from
 * MyTubesSection (saved threads): this map is the APP's suggestion of which
 * idea-collider utility tools are most relevant to each role. It powers the
 * "역할 추천 도구" home rail (MyToolsWidget). No user state is read — the
 * curation is a static, role-driven recommendation.
 *
 * Every href here MUST match an existing route. The set is cross-checked
 * against the R239/R241 idea-collider shortcuts registered in
 * features/search/universalSearch.ts (STATIC_SHORTCUTS):
 *   /logbook · /call-log · /review-queue · /abbreviations · /mnemonics ·
 *   /calc/unit-convert · /calc/ebm-stats · /checklist/builder ·
 *   /scores/index · /calc/index
 *
 * SaMD-safe (F250): labels are 명사형 — no action verbs (권고/시행/처방/투여).
 * 0-byte rule: navigation pointers only, no guideline body.
 * Pure, typed, immutable.
 */

import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface RoleTool {
  /** Route to push on tap. Must be an existing route. */
  readonly href: string;
  /** 명사형 Korean label (F250-safe). */
  readonly labelKo: string;
  /** Optional emoji icon (mirrors STATIC_SHORTCUTS icons). */
  readonly icon?: string;
}

// ---------------------------------------------------------------------------
// Tool catalogue — single source of truth for label/icon per href.
// Keeping one definition per href avoids label drift across segments (DRY).
// ---------------------------------------------------------------------------

const TOOL_LOGBOOK: RoleTool = {
  href: '/logbook',
  labelKo: '수련 로그북',
  icon: '📈',
} as const;

const TOOL_CALL_LOG: RoleTool = {
  href: '/call-log',
  labelKo: '당직 콜 기록',
  icon: '☎️',
} as const;

const TOOL_REVIEW_QUEUE: RoleTool = {
  href: '/review-queue',
  labelKo: '복습 큐',
  icon: '🔁',
} as const;

const TOOL_ABBREVIATIONS: RoleTool = {
  href: '/abbreviations',
  labelKo: '약어 사전',
  icon: '🔤',
} as const;

const TOOL_MNEMONICS: RoleTool = {
  href: '/mnemonics',
  labelKo: '니모닉',
  icon: '🧠',
} as const;

const TOOL_UNIT_CONVERT: RoleTool = {
  href: '/calc/unit-convert',
  labelKo: '단위 변환기',
  icon: '🔀',
} as const;

const TOOL_EBM_STATS: RoleTool = {
  href: '/calc/ebm-stats',
  labelKo: 'EBM 통계',
  icon: '📐',
} as const;

const TOOL_CHECKLIST_BUILDER: RoleTool = {
  href: '/checklist/builder',
  labelKo: '내 체크리스트',
  icon: '✅',
} as const;

// ---------------------------------------------------------------------------
// Per-segment curation (3–4 role-relevant tools each)
// ---------------------------------------------------------------------------

export const ROLE_TOOLS: Record<Segment, readonly RoleTool[]> = {
  // 실습생 — 암기·약어·복습·근거통계 (시험·병동 입문 중심)
  student: [TOOL_MNEMONICS, TOOL_ABBREVIATIONS, TOOL_REVIEW_QUEUE, TOOL_EBM_STATS],
  // 인턴 — 차트 약어·당직 콜·로그북·체크리스트 (병동 실무 입문)
  intern: [
    TOOL_ABBREVIATIONS,
    TOOL_CALL_LOG,
    TOOL_LOGBOOK,
    TOOL_CHECKLIST_BUILDER,
  ],
  // R1 — 로그북·당직 콜·체크리스트 (병동 루틴 정착)
  r1: [TOOL_LOGBOOK, TOOL_CALL_LOG, TOOL_CHECKLIST_BUILDER],
  // R2 — 동일 워크플로 (루틴 안정화)
  r2: [TOOL_LOGBOOK, TOOL_CALL_LOG, TOOL_CHECKLIST_BUILDER],
  // R3 — 시니어 진입: 근거통계 추가
  r3: [
    TOOL_LOGBOOK,
    TOOL_CALL_LOG,
    TOOL_CHECKLIST_BUILDER,
    TOOL_EBM_STATS,
  ],
  // R4 — 전임의 준비: 근거통계 비중 ↑
  r4: [
    TOOL_LOGBOOK,
    TOOL_CALL_LOG,
    TOOL_CHECKLIST_BUILDER,
    TOOL_EBM_STATS,
  ],
  // 펠로우 — 근거통계·복습 큐·체크리스트 (분과 심화·교육)
  fellow: [TOOL_EBM_STATS, TOOL_REVIEW_QUEUE, TOOL_CHECKLIST_BUILDER],
  // 교수 — 동일 (근거·복습·체크리스트)
  attending: [TOOL_EBM_STATS, TOOL_REVIEW_QUEUE, TOOL_CHECKLIST_BUILDER],
  // 연구자 — 근거통계·단위 변환·복습 큐 (저널클럽·논문 작업)
  researcher: [TOOL_EBM_STATS, TOOL_UNIT_CONVERT, TOOL_REVIEW_QUEUE],
  // 개원의 — 단위 변환·약어·체크리스트 (외래 5분 참고)
  private: [TOOL_UNIT_CONVERT, TOOL_ABBREVIATIONS, TOOL_CHECKLIST_BUILDER],
} as const;

// ---------------------------------------------------------------------------
// Accessor
// ---------------------------------------------------------------------------

/**
 * Role-relevant tools for a segment. Defensive: an unknown segment yields an
 * empty array so callers can render nothing rather than crash.
 */
export function toolsForSegment(segment: Segment): readonly RoleTool[] {
  return ROLE_TOOLS[segment] ?? [];
}
