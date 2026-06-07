/**
 * communityDepartments — Issue #8 (Unit 2).
 *
 * Shared 과(department) + 직업(role) reference data for the community + tips
 * surfaces. Previously the department list was inlined in compose.tsx and the
 * role labels only covered 6 of the 10 Segment roles. Centralised here so the
 * feed filters, compose screen, and tips screen all use one source of truth.
 *
 * - DEPARTMENTS: 과 filter chips (전체 option handled by callers).
 * - ROLE_LABELS: full Korean label map across ALL 10 auth Segment roles.
 *
 * Phase 0: static data, no backend. Pure module — safe for filter helpers/tests.
 */

import type { Segment } from '@/stores/auth';

/**
 * Department (과/분과) presets used by the community feed + tips filters.
 * Extracted verbatim from the original compose.tsx inline list so existing
 * seed posts (which tag department: '순환기' / '응급의학' etc) keep matching.
 */
export const DEPARTMENTS = [
  '내과',
  '순환기',
  '호흡기',
  '소화기',
  '신장',
  '내분비',
  '감염',
  '혈액종양',
  '신경과',
  '응급의학',
  '중환자',
  '소아',
  '외과',
  '정형외과',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

/**
 * Korean labels for every auth Segment role (직업). Covers all 10 segments,
 * including the four (student / intern / researcher / private) that the legacy
 * SEGMENT_LABELS in communityNotes.ts did not define.
 */
export const ROLE_LABELS: Record<Segment, string> = {
  student: '학생',
  intern: '인턴',
  r1: 'R1',
  r2: 'R2',
  r3: 'R3',
  r4: 'R4',
  fellow: 'Fellow',
  attending: '전문의',
  researcher: '연구자',
  private: '개원의',
};

/**
 * Role chip order for the feed/tips 직업 filter rows. Mirrors the auth
 * ALL_SEGMENTS ordering so the chips read in a natural seniority progression.
 */
export const ROLE_ORDER: Segment[] = [
  'student',
  'intern',
  'r1',
  'r2',
  'r3',
  'r4',
  'fellow',
  'attending',
  'researcher',
  'private',
];

/**
 * Pure helper — does a content row whose Korean specialty is `rowDepartment`
 * match the selected 과 filter `selected`? `selected === 'all'` always matches.
 *
 * Comparison is substring-aware so a row tagged '소아과' matches a '소아' filter
 * (and vice-versa), since the tips dataset uses '소아과'/'응급' while the shared
 * DEPARTMENTS list uses '소아'/'응급의학'. Trimmed, case-insensitive.
 *
 * Used by the tips surface (Issue #8, Unit 4) to filter curated tips by 과.
 */
export function matchesDepartment(
  selected: 'all' | string,
  rowDepartment: string | undefined,
): boolean {
  if (selected === 'all') return true;
  if (!rowDepartment) return false;
  const a = selected.trim().toLowerCase();
  const b = rowDepartment.trim().toLowerCase();
  if (a === b) return true;
  return a.includes(b) || b.includes(a);
}
