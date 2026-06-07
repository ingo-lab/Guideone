/**
 * R169d Track A tests — Resolver (Layer 2) behaviour.
 */

import {
  computeSeedEnabled,
  isBlockVisible,
  resolveDashboard,
  type DepAvailability,
} from '@/lib/roundsDashboardResolver';
import { DASHBOARD_BLOCKS, getBlock } from '@/data/roundsDashboardBlocks';
import { CATEGORY_ORDER, type RoundsDashboardPrefs } from '@/data/roundsDashboardTypes';

function emptyPrefs(): RoundsDashboardPrefs {
  return { enabled: {}, lastSeededSegment: null, lastSeededDept: null };
}

describe('resolveDashboard — visitor / unauthenticated', () => {
  it('returns empty arrays when segment is null', () => {
    const r = resolveDashboard({
      segment: null,
      department: null,
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).toEqual([]);
    expect(r.togglableBlocks).toEqual([]);
    expect(r.dimmedBlocks).toEqual([]);
  });
});

describe('resolveDashboard — segment defaults', () => {
  it('student default → study-cards + guideline-changes visible, active-session toggleable', () => {
    const r = resolveDashboard({
      segment: 'student',
      department: null,
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).toContain('study-cards-due');
    expect(r.visibleBlocks).toContain('guideline-changes');
    expect(r.visibleBlocks).not.toContain('active-session');
    expect(r.togglableBlocks).toContain('active-session');
  });

  it('intern default → core clinical blocks visible', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).toContain('active-session');
    expect(r.visibleBlocks).toContain('start-cta');
    expect(r.visibleBlocks).toContain('todo-aggregate');
    expect(r.visibleBlocks).toContain('missed-items');
    expect(r.visibleBlocks).toContain('new-admits');
    expect(r.visibleBlocks).toContain('recent-history');
  });

  it('attending default → no todo-aggregate, no study-cards-recent', () => {
    const r = resolveDashboard({
      segment: 'attending',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).not.toContain('todo-aggregate');
    expect(r.visibleBlocks).not.toContain('study-cards-recent');
    expect(r.visibleBlocks).toContain('active-session');
  });

  it('researcher → all clinical blocks toggleable, none visible by default', () => {
    const r = resolveDashboard({
      segment: 'researcher',
      department: 'researcher',
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).toEqual([]);
    expect(r.togglableBlocks.length).toBeGreaterThan(0);
  });
});

describe('resolveDashboard — user prefs override (Decision 1c soft merge)', () => {
  it('explicit user OFF removes block from visible', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: { enabled: { 'todo-aggregate': false }, lastSeededSegment: null, lastSeededDept: null },
    });
    expect(r.visibleBlocks).not.toContain('todo-aggregate');
    expect(r.togglableBlocks).toContain('todo-aggregate');
  });

  it('explicit user ON shows non-default block', () => {
    const r = resolveDashboard({
      segment: 'attending',
      department: 'im',
      prefs: { enabled: { 'todo-aggregate': true }, lastSeededSegment: null, lastSeededDept: null },
    });
    expect(r.visibleBlocks).toContain('todo-aggregate');
  });

  it('soft merge: missing user entry falls through to current seed', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: { enabled: { 'study-cards-recent': false }, lastSeededSegment: null, lastSeededDept: null },
    });
    expect(r.visibleBlocks).toContain('todo-aggregate');
    expect(r.visibleBlocks).not.toContain('study-cards-recent');
  });

  it('dept change soft merge — new dept default ON blocks become visible without rewriting prefs', () => {
    const psychResult = resolveDashboard({
      segment: 'intern',
      department: 'psych',
      prefs: emptyPrefs(),
    });
    expect(psychResult.visibleBlocks).not.toContain('new-admits');
    expect(psychResult.dimmedBlocks).toContain('new-admits');

    const imResult = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(imResult.visibleBlocks).toContain('new-admits');
  });
});

describe('resolveDashboard — dept relevance + dimmed', () => {
  it('intern + psych → new-admits dimmed, not visible/togglable', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'psych',
      prefs: emptyPrefs(),
    });
    expect(r.dimmedBlocks).toContain('new-admits');
    expect(r.visibleBlocks).not.toContain('new-admits');
    expect(r.togglableBlocks).not.toContain('new-admits');
  });

  it('intern + fm → new-admits dimmed (fm in irrelevantDepts)', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'fm',
      prefs: emptyPrefs(),
    });
    expect(r.dimmedBlocks).toContain('new-admits');
  });

  it('intern + im → no blocks dimmed', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(r.dimmedBlocks).toEqual([]);
  });
});

describe('resolveDashboard — dep availability', () => {
  it('r170 unavailable → missed-items removed from all three arrays', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
      depAvailability: { 'r170-symptoms': false },
    });
    expect(r.visibleBlocks).not.toContain('missed-items');
    expect(r.togglableBlocks).not.toContain('missed-items');
    expect(r.dimmedBlocks).not.toContain('missed-items');
  });

  it('multiple deps unavailable → multiple blocks hidden', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
      depAvailability: {
        'r170-symptoms': false,
        'r165-score-history': false,
      },
    });
    expect(r.visibleBlocks).not.toContain('missed-items');
    expect(r.togglableBlocks).not.toContain('score-quick');
  });

  it('dep availability map missing key → treated as available', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
      depAvailability: {} as DepAvailability,
    });
    expect(r.visibleBlocks).toContain('missed-items');
  });
});

describe('resolveDashboard — display ordering', () => {
  it('visibleBlocks ordered by CATEGORY_ORDER then catalog index', () => {
    const r = resolveDashboard({
      segment: 'intern',
      department: 'im',
      prefs: emptyPrefs(),
    });

    const categoryRank = new Map<string, number>(
      CATEGORY_ORDER.map((c, i) => [c, i]),
    );
    const indexed = r.visibleBlocks.map((id) => {
      const cat = getBlock(id)!.category;
      const catIdx = categoryRank.get(cat) ?? 99;
      const catalogIdx = DASHBOARD_BLOCKS.findIndex((b) => b.id === id);
      return { id, rank: catIdx * 100 + catalogIdx };
    });
    for (let i = 1; i < indexed.length; i++) {
      expect(indexed[i].rank).toBeGreaterThan(indexed[i - 1].rank);
    }
  });
});

describe('resolveDashboard — R215 senior-role differentiation blocks', () => {
  it('consult-queue visible by default for r3 / r4 / fellow', () => {
    for (const segment of ['r3', 'r4', 'fellow'] as const) {
      const r = resolveDashboard({
        segment,
        department: 'im',
        prefs: emptyPrefs(),
      });
      expect(r.visibleBlocks).toContain('consult-queue');
    }
  });

  it('consult-queue NOT default-on for intern / r2 / attending (togglable instead)', () => {
    for (const segment of ['intern', 'r2', 'attending'] as const) {
      const r = resolveDashboard({
        segment,
        department: 'im',
        prefs: emptyPrefs(),
      });
      expect(r.visibleBlocks).not.toContain('consult-queue');
      expect(r.togglableBlocks).toContain('consult-queue');
    }
  });

  it('consult-oversight visible by default only for attending', () => {
    const attending = resolveDashboard({
      segment: 'attending',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(attending.visibleBlocks).toContain('consult-oversight');

    const fellow = resolveDashboard({
      segment: 'fellow',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(fellow.visibleBlocks).not.toContain('consult-oversight');
    expect(fellow.togglableBlocks).toContain('consult-oversight');
  });

  it('teaching-prep visible by default for fellow / attending', () => {
    for (const segment of ['fellow', 'attending'] as const) {
      const r = resolveDashboard({
        segment,
        department: 'im',
        prefs: emptyPrefs(),
      });
      expect(r.visibleBlocks).toContain('teaching-prep');
    }
  });

  it('teaching-prep NOT default-on for r3 (togglable instead)', () => {
    const r = resolveDashboard({
      segment: 'r3',
      department: 'im',
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).not.toContain('teaching-prep');
    expect(r.togglableBlocks).toContain('teaching-prep');
  });

  it('senior blocks have no data dependency — present even when all deps unavailable', () => {
    const r = resolveDashboard({
      segment: 'fellow',
      department: 'im',
      prefs: emptyPrefs(),
      depAvailability: {
        'rounds-active-session': false,
        'r170-symptoms': false,
        'r166-guideline-changes': false,
        'r165-score-history': false,
        'r168-study-cards': false,
      },
    });
    expect(r.visibleBlocks).toContain('consult-queue');
    expect(r.visibleBlocks).toContain('teaching-prep');
  });

  it('senior blocks are dept-agnostic (relevantDepts "all") — visible in psych too', () => {
    const r = resolveDashboard({
      segment: 'attending',
      department: 'psych',
      prefs: emptyPrefs(),
    });
    expect(r.visibleBlocks).toContain('consult-oversight');
    expect(r.visibleBlocks).toContain('teaching-prep');
    expect(r.dimmedBlocks).not.toContain('consult-oversight');
  });

  it('student / researcher never see senior blocks by default', () => {
    for (const segment of ['student', 'researcher'] as const) {
      const r = resolveDashboard({
        segment,
        department: 'im',
        prefs: emptyPrefs(),
      });
      expect(r.visibleBlocks).not.toContain('consult-queue');
      expect(r.visibleBlocks).not.toContain('consult-oversight');
      expect(r.visibleBlocks).not.toContain('teaching-prep');
    }
  });
});

describe('computeSeedEnabled', () => {
  it('returns empty map for null segment', () => {
    expect(computeSeedEnabled(null, null)).toEqual({});
  });

  it('intern + im → todo-aggregate seed true', () => {
    const seed = computeSeedEnabled('intern', 'im');
    expect(seed['todo-aggregate']).toBe(true);
  });

  it('attending + im → todo-aggregate seed false', () => {
    const seed = computeSeedEnabled('attending', 'im');
    expect(seed['todo-aggregate']).toBe(false);
  });

  it('intern + psych → new-admits seed false (dimmed)', () => {
    const seed = computeSeedEnabled('intern', 'psych');
    expect(seed['new-admits']).toBe(false);
  });

  it('depAvailability false → block omitted from seed', () => {
    const seed = computeSeedEnabled('intern', 'im', { 'r170-symptoms': false });
    expect('missed-items' in seed).toBe(false);
  });
});

describe('isBlockVisible — single block helper', () => {
  it('returns false for null segment', () => {
    const block = getBlock('active-session')!;
    expect(isBlockVisible(block, null, null, emptyPrefs())).toBe(false);
  });

  it('returns true for default-ON segment', () => {
    const block = getBlock('todo-aggregate')!;
    expect(isBlockVisible(block, 'intern', 'im', emptyPrefs())).toBe(true);
  });

  it('user explicit OFF wins over default ON', () => {
    const block = getBlock('todo-aggregate')!;
    const prefs: RoundsDashboardPrefs = {
      enabled: { 'todo-aggregate': false },
      lastSeededSegment: null,
      lastSeededDept: null,
    };
    expect(isBlockVisible(block, 'intern', 'im', prefs)).toBe(false);
  });

  it('user explicit ON wins over default OFF', () => {
    const block = getBlock('todo-aggregate')!;
    const prefs: RoundsDashboardPrefs = {
      enabled: { 'todo-aggregate': true },
      lastSeededSegment: null,
      lastSeededDept: null,
    };
    expect(isBlockVisible(block, 'attending', 'im', prefs)).toBe(true);
  });

  it('dimmed dept returns false regardless of prefs', () => {
    const block = getBlock('new-admits')!;
    const prefs: RoundsDashboardPrefs = {
      enabled: { 'new-admits': true },
      lastSeededSegment: null,
      lastSeededDept: null,
    };
    expect(isBlockVisible(block, 'intern', 'psych', prefs)).toBe(false);
  });

  it('dep unavailable returns false', () => {
    const block = getBlock('missed-items')!;
    expect(
      isBlockVisible(block, 'intern', 'im', emptyPrefs(), { 'r170-symptoms': false }),
    ).toBe(false);
  });
});
