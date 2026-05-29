/**
 * GA01 — guidelineAlerts store unit tests.
 *
 * Covers:
 *   - Initial state: empty readAlertIds
 *   - markRead: adds id to readAlertIds
 *   - markRead: is idempotent (no duplicate ids)
 *   - isRead: returns correct boolean
 *   - getUnreadCount: total (no filter)
 *   - getUnreadCount: with DepartmentCode specialty filter
 *   - setSpecialtyFilter: updates filter value
 */

import { useGuidelineAlertsStore } from '../guidelineAlerts';

// ---------------------------------------------------------------------------
// Reset store state before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useGuidelineAlertsStore.setState({
    specialtyFilter: 'all',
    readAlertIds: [],
  });
});

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

describe('initial state', () => {
  it('has empty readAlertIds', () => {
    const { readAlertIds } = useGuidelineAlertsStore.getState();
    expect(readAlertIds).toEqual([]);
  });

  it('has specialtyFilter set to "all"', () => {
    const { specialtyFilter } = useGuidelineAlertsStore.getState();
    expect(specialtyFilter).toBe('all');
  });
});

// ---------------------------------------------------------------------------
// markRead
// ---------------------------------------------------------------------------

describe('markRead', () => {
  it('adds a new alertId to readAlertIds', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const { readAlertIds } = useGuidelineAlertsStore.getState();
    expect(readAlertIds).toContain('kdigo-2024-aki');
  });

  it('does not affect other ids', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const { readAlertIds } = useGuidelineAlertsStore.getState();
    expect(readAlertIds).not.toContain('gina-2025-asthma');
  });

  it('adds multiple distinct ids correctly', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    useGuidelineAlertsStore.getState().markRead('gina-2025-asthma');
    const { readAlertIds } = useGuidelineAlertsStore.getState();
    expect(readAlertIds).toContain('kdigo-2024-aki');
    expect(readAlertIds).toContain('gina-2025-asthma');
    expect(readAlertIds).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// markRead — idempotency
// ---------------------------------------------------------------------------

describe('markRead — idempotency', () => {
  it('does not add duplicate ids on repeated calls', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const { readAlertIds } = useGuidelineAlertsStore.getState();
    const occurrences = readAlertIds.filter((id) => id === 'kdigo-2024-aki').length;
    expect(occurrences).toBe(1);
  });

  it('returns same state reference when id already in list', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const stateBefore = useGuidelineAlertsStore.getState().readAlertIds;
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const stateAfter = useGuidelineAlertsStore.getState().readAlertIds;
    // Array reference should be unchanged (same object) for no-op call
    expect(stateAfter).toBe(stateBefore);
  });
});

// ---------------------------------------------------------------------------
// isRead
// ---------------------------------------------------------------------------

describe('isRead', () => {
  it('returns false for an id not yet read', () => {
    expect(useGuidelineAlertsStore.getState().isRead('kdigo-2024-aki')).toBe(false);
  });

  it('returns true after markRead is called', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    expect(useGuidelineAlertsStore.getState().isRead('kdigo-2024-aki')).toBe(true);
  });

  it('returns false for an id not included in a batch of reads', () => {
    useGuidelineAlertsStore.getState().markRead('gina-2025-asthma');
    expect(useGuidelineAlertsStore.getState().isRead('kdigo-2024-aki')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getUnreadCount — no specialty filter (returns total unread)
// ---------------------------------------------------------------------------

describe('getUnreadCount — no filter', () => {
  it('returns total GUIDELINE_CHANGES count when nothing is read', () => {
    // GUIDELINE_CHANGES has 10 entries in seed data
    const count = useGuidelineAlertsStore.getState().getUnreadCount();
    expect(count).toBe(10);
  });

  it('decrements by 1 after one markRead', () => {
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const count = useGuidelineAlertsStore.getState().getUnreadCount();
    expect(count).toBe(9);
  });

  it('returns 0 when all changes are read', () => {
    const ids = [
      'kdigo-2024-aki',
      'gina-2025-asthma',
      'kda-2025-diabetes',
      'ksc-2024-stemi',
      'ksge-2024-gerd',
      'kra-2024-biologics',
      'ksid-2024-abx-stewardship',
      'ksa-2024-preop',
      'kss-2024-ivtpa',
      'ksog-2024-ivf',
    ];
    for (const id of ids) {
      useGuidelineAlertsStore.getState().markRead(id);
    }
    expect(useGuidelineAlertsStore.getState().getUnreadCount()).toBe(0);
  });

  it('returns same count when called with "all" explicitly', () => {
    const noArg = useGuidelineAlertsStore.getState().getUnreadCount();
    const allArg = useGuidelineAlertsStore.getState().getUnreadCount('all');
    expect(noArg).toBe(allArg);
  });
});

// ---------------------------------------------------------------------------
// getUnreadCount — with specialty (DepartmentCode) filter
// ---------------------------------------------------------------------------

describe('getUnreadCount — specialty filter', () => {
  it('returns only unread im-department changes', () => {
    // im department: kdigo, gina, kda, ksc, ksge, kra, ksid = 7 entries
    const count = useGuidelineAlertsStore.getState().getUnreadCount('im');
    expect(count).toBe(7);
  });

  it('returns correct count for anesth department', () => {
    // anesth department: ksa-2024-preop = 1 entry
    const count = useGuidelineAlertsStore.getState().getUnreadCount('anesth');
    expect(count).toBe(1);
  });

  it('returns correct count for er department', () => {
    // er department: kss-2024-ivtpa = 1 entry
    const count = useGuidelineAlertsStore.getState().getUnreadCount('er');
    expect(count).toBe(1);
  });

  it('returns correct count for fm department', () => {
    // fm department: ksog-2024-ivf = 1 entry
    const count = useGuidelineAlertsStore.getState().getUnreadCount('fm');
    expect(count).toBe(1);
  });

  it('returns 0 for departments with no changes', () => {
    // sx, peds, psych have no entries in seed data
    const count = useGuidelineAlertsStore.getState().getUnreadCount('sx');
    expect(count).toBe(0);
  });

  it('decrements specialty count after marking a relevant entry read', () => {
    const before = useGuidelineAlertsStore.getState().getUnreadCount('anesth');
    useGuidelineAlertsStore.getState().markRead('ksa-2024-preop');
    const after = useGuidelineAlertsStore.getState().getUnreadCount('anesth');
    expect(after).toBe(before - 1);
    expect(after).toBe(0);
  });

  it('does not change specialty count when marking unrelated entry read', () => {
    const before = useGuidelineAlertsStore.getState().getUnreadCount('anesth');
    // kdigo-2024-aki is im, not anesth
    useGuidelineAlertsStore.getState().markRead('kdigo-2024-aki');
    const after = useGuidelineAlertsStore.getState().getUnreadCount('anesth');
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// setSpecialtyFilter
// ---------------------------------------------------------------------------

describe('setSpecialtyFilter', () => {
  it('updates specialtyFilter to a DepartmentCode', () => {
    useGuidelineAlertsStore.getState().setSpecialtyFilter('im');
    expect(useGuidelineAlertsStore.getState().specialtyFilter).toBe('im');
  });

  it('resets specialtyFilter back to "all"', () => {
    useGuidelineAlertsStore.getState().setSpecialtyFilter('er');
    useGuidelineAlertsStore.getState().setSpecialtyFilter('all');
    expect(useGuidelineAlertsStore.getState().specialtyFilter).toBe('all');
  });

  it('accepts all valid DepartmentCode values without error', () => {
    const codes = ['er', 'im', 'sx', 'peds', 'anesth', 'psych', 'fm'] as const;
    for (const code of codes) {
      expect(() => {
        useGuidelineAlertsStore.getState().setSpecialtyFilter(code);
      }).not.toThrow();
    }
  });
});

// ---------------------------------------------------------------------------
// persist key
// ---------------------------------------------------------------------------

describe('persist key', () => {
  it('uses storage key "go.guidelineAlerts.v1"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name = (useGuidelineAlertsStore as any).persist?.getOptions?.()?.name
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? (useGuidelineAlertsStore as any)._name;
    expect(String(name ?? '')).toBe('go.guidelineAlerts.v1');
  });
});
