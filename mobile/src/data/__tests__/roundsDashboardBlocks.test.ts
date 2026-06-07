/**
 * R169d Track A tests — Block catalog integrity + F250 audit.
 */

import {
  ALL_BLOCK_IDS,
  DASHBOARD_BLOCKS,
  getBlock,
  getBlocksByCategory,
} from '@/data/roundsDashboardBlocks';
import { ALL_DEPARTMENT_CODES } from '@/data/departmentPresets';
import { ALL_SEGMENTS } from '@/stores/auth';
import {
  CATEGORY_ORDER,
  type BlockId,
  type BlockCategory,
} from '@/data/roundsDashboardTypes';

const F250_BAN_WORDS = ['처방', '투여', '권고', '시행', '진단'];
const EXPECTED_IDS: readonly BlockId[] = [
  'active-session',
  'start-cta',
  'missed-items',
  'todo-aggregate',
  'new-admits',
  'guideline-changes',
  'score-quick',
  'study-cards-due',
  'study-cards-recent',
  'recent-history',
  // R215 — senior-role differentiation blocks
  'consult-queue',
  'consult-oversight',
  'teaching-prep',
];

describe('roundsDashboardBlocks — catalog integrity', () => {
  it('exposes exactly 13 entries', () => {
    expect(DASHBOARD_BLOCKS).toHaveLength(13);
  });

  it('exposes one entry per BlockId', () => {
    const ids = DASHBOARD_BLOCKS.map((b) => b.id).sort();
    expect(ids).toEqual([...EXPECTED_IDS].sort());
  });

  it('ALL_BLOCK_IDS preserves catalog order', () => {
    expect(ALL_BLOCK_IDS).toEqual(DASHBOARD_BLOCKS.map((b) => b.id));
  });

  it('each block has required fields', () => {
    for (const b of DASHBOARD_BLOCKS) {
      expect(b.id).toBeTruthy();
      expect(b.category).toBeTruthy();
      expect(b.titleKo.length).toBeGreaterThan(0);
      expect(b.descriptionKo.length).toBeGreaterThan(0);
      expect(b.iconName.length).toBeGreaterThan(0);
      expect(Array.isArray(b.defaultOnFor)).toBe(true);
    }
  });

  it('each block has a valid category', () => {
    const validCats: readonly BlockCategory[] = CATEGORY_ORDER;
    for (const b of DASHBOARD_BLOCKS) {
      expect(validCats).toContain(b.category);
    }
  });

  it('all defaultOnFor segments are valid', () => {
    const segSet = new Set<string>(ALL_SEGMENTS);
    for (const b of DASHBOARD_BLOCKS) {
      for (const seg of b.defaultOnFor) {
        expect(segSet.has(seg)).toBe(true);
      }
    }
  });

  it('relevantDepts entries are valid DepartmentCodes (when not "all")', () => {
    const deptSet = new Set<string>(ALL_DEPARTMENT_CODES);
    for (const b of DASHBOARD_BLOCKS) {
      if (b.relevantDepts === 'all') continue;
      for (const d of b.relevantDepts) {
        expect(deptSet.has(d)).toBe(true);
      }
    }
  });

  it('irrelevantDepts entries are valid DepartmentCodes', () => {
    const deptSet = new Set<string>(ALL_DEPARTMENT_CODES);
    for (const b of DASHBOARD_BLOCKS) {
      if (!b.irrelevantDepts) continue;
      for (const d of b.irrelevantDepts) {
        expect(deptSet.has(d)).toBe(true);
      }
    }
  });
});

describe('roundsDashboardBlocks — F250 audit', () => {
  it('no titleKo contains banned action verbs', () => {
    const violations: string[] = [];
    for (const b of DASHBOARD_BLOCKS) {
      for (const word of F250_BAN_WORDS) {
        if (b.titleKo.includes(word)) {
          violations.push(`${b.id}.titleKo contains "${word}": ${b.titleKo}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('no descriptionKo contains banned action verbs', () => {
    const violations: string[] = [];
    for (const b of DASHBOARD_BLOCKS) {
      for (const word of F250_BAN_WORDS) {
        if (b.descriptionKo.includes(word)) {
          violations.push(`${b.id}.descriptionKo contains "${word}": ${b.descriptionKo}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

describe('roundsDashboardBlocks — helpers', () => {
  it('getBlock returns entry for known ID', () => {
    const b = getBlock('active-session');
    expect(b?.titleKo).toBe('진행 중 세션');
  });

  it('getBlock returns undefined for unknown ID', () => {
    expect(getBlock('not-a-block' as BlockId)).toBeUndefined();
  });

  it('getBlocksByCategory returns only matching category', () => {
    const sessionBlocks = getBlocksByCategory('session');
    expect(sessionBlocks).toHaveLength(2);
    expect(sessionBlocks.map((b) => b.id).sort()).toEqual(['active-session', 'start-cta']);
  });

  it('getBlocksByCategory("learning") returns study blocks + R215 teaching-prep', () => {
    const learning = getBlocksByCategory('learning');
    expect(learning).toHaveLength(3);
    expect(learning.map((b) => b.id).sort()).toEqual([
      'study-cards-due',
      'study-cards-recent',
      'teaching-prep',
    ]);
  });
});
