/**
 * roleToolsMap.test.ts
 *
 * Verifies the AUTO role-curated tool map (R215):
 *   - every Segment has a non-empty 3–4 tool curation
 *   - every href points to a known idea-collider route (R239/R241 shortcuts)
 *   - labels are 명사형 (F250: no action verbs)
 *   - toolsForSegment defends against unknown segments (empty array)
 *
 * Round 215 — 역할 추천 도구 home widget.
 */

import { ALL_SEGMENTS, type Segment } from '@/stores/auth';
import { ROLE_TOOLS, toolsForSegment } from '../roleToolsMap';

// ---------------------------------------------------------------------------
// Allowed hrefs — the idea-collider utility routes that actually exist.
// Cross-checked against features/search/universalSearch.ts STATIC_SHORTCUTS.
// ---------------------------------------------------------------------------

const VALID_HREFS = new Set<string>([
  '/logbook',
  '/call-log',
  '/review-queue',
  '/abbreviations',
  '/mnemonics',
  '/calc/unit-convert',
  '/calc/ebm-stats',
  '/checklist/builder',
  '/scores/index',
  '/calc/index',
]);

/** F250 banned action verbs — labels must stay 명사형. */
const BANNED_VERBS = ['처방', '투여', '권고', '시행', '복용'];

describe('roleToolsMap — ROLE_TOOLS', () => {
  it('defines a curation for every segment', () => {
    for (const segment of ALL_SEGMENTS) {
      expect(ROLE_TOOLS[segment]).toBeDefined();
    }
    // No extra keys beyond the 10 segments.
    expect(Object.keys(ROLE_TOOLS).sort()).toEqual([...ALL_SEGMENTS].sort());
  });

  it('every segment has 3–4 tools', () => {
    for (const segment of ALL_SEGMENTS) {
      const count = ROLE_TOOLS[segment].length;
      expect(count).toBeGreaterThanOrEqual(3);
      expect(count).toBeLessThanOrEqual(4);
    }
  });

  it('every href is a valid existing idea-collider route', () => {
    for (const segment of ALL_SEGMENTS) {
      for (const tool of ROLE_TOOLS[segment]) {
        expect(VALID_HREFS.has(tool.href)).toBe(true);
      }
    }
  });

  it('no duplicate hrefs within a segment', () => {
    for (const segment of ALL_SEGMENTS) {
      const hrefs = ROLE_TOOLS[segment].map((t) => t.href);
      expect(new Set(hrefs).size).toBe(hrefs.length);
    }
  });

  it('every tool has a non-empty 명사형 label (F250-safe)', () => {
    for (const segment of ALL_SEGMENTS) {
      for (const tool of ROLE_TOOLS[segment]) {
        expect(tool.labelKo.length).toBeGreaterThan(0);
        for (const verb of BANNED_VERBS) {
          expect(tool.labelKo).not.toContain(verb);
        }
      }
    }
  });

  it('curates the documented per-role tools for representative segments', () => {
    expect(ROLE_TOOLS.student.map((t) => t.href)).toEqual([
      '/mnemonics',
      '/abbreviations',
      '/review-queue',
      '/calc/ebm-stats',
    ]);
    expect(ROLE_TOOLS.intern.map((t) => t.href)).toEqual([
      '/abbreviations',
      '/call-log',
      '/logbook',
      '/checklist/builder',
    ]);
    expect(ROLE_TOOLS.researcher.map((t) => t.href)).toEqual([
      '/calc/ebm-stats',
      '/calc/unit-convert',
      '/review-queue',
    ]);
  });
});

describe('roleToolsMap — toolsForSegment', () => {
  it('returns the segment curation', () => {
    for (const segment of ALL_SEGMENTS) {
      expect(toolsForSegment(segment)).toBe(ROLE_TOOLS[segment]);
    }
  });

  it('defends against an unknown segment with an empty array', () => {
    // Force an out-of-union value to exercise the defensive default.
    const unknown = 'not-a-segment' as unknown as Segment;
    expect(toolsForSegment(unknown)).toEqual([]);
  });
});
