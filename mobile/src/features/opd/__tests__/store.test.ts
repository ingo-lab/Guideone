/**
 * R174 — OPD store tests.
 *
 * Coverage: CRUD + selectors + PHI guard + length validation.
 */

import { useOpdStore } from '../store';
import type { OpdVisitInput, VisitType } from '../types';

const ALIAS_OK = 'VS-2026-001';
const ONE_HOUR = 60 * 60 * 1000;
const ONE_DAY = 24 * ONE_HOUR;

function mkInput(overrides: Partial<OpdVisitInput> = {}): OpdVisitInput {
  return {
    patientAlias: ALIAS_OK,
    visitType: '재진',
    scheduledAt: Date.now() + ONE_HOUR,
    chronicConditions: [],
    ...overrides,
  };
}

beforeEach(() => {
  useOpdStore.getState().clearAll();
});

describe('useOpdStore — createVisit', () => {
  it('creates a valid visit and returns id', () => {
    const result = useOpdStore.getState().createVisit(mkInput());
    expect(result.ok).toBe(true);
    expect(result.id).toMatch(/^v_/);
    expect(useOpdStore.getState().visits).toHaveLength(1);
  });

  it('rejects empty patientAlias', () => {
    const result = useOpdStore.getState().createVisit(mkInput({ patientAlias: '' }));
    expect(result.ok).toBe(false);
    expect(useOpdStore.getState().visits).toHaveLength(0);
  });

  it('rejects oversized chiefComplaint (>200)', () => {
    const result = useOpdStore
      .getState()
      .createVisit(mkInput({ chiefComplaint: 'x'.repeat(201) }));
    expect(result.ok).toBe(false);
  });

  it('rejects PHI-like alias (Korean name pattern)', () => {
    const result = useOpdStore.getState().createVisit(mkInput({ patientAlias: '김철수' }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toContain('실명');
    }
  });

  it('rejects oversized chronicConditions list (>10)', () => {
    const conds = Array.from({ length: 11 }, (_, i) => `질환${i}`);
    const result = useOpdStore.getState().createVisit(mkInput({ chronicConditions: conds }));
    expect(result.ok).toBe(false);
  });

  it('trims empty chronicCondition entries', () => {
    const result = useOpdStore.getState().createVisit(
      mkInput({ chronicConditions: ['고혈압', '', '  ', '당뇨'] }),
    );
    expect(result.ok).toBe(true);
    const v = useOpdStore.getState().visits[0];
    expect(v.chronicConditions).toEqual(['고혈압', '당뇨']);
  });
});

describe('useOpdStore — updateVisit / markArrived / markCompleted', () => {
  it('updates chiefComplaint', () => {
    const c = useOpdStore.getState().createVisit(mkInput());
    const updated = useOpdStore
      .getState()
      .updateVisit(c.id!, { chiefComplaint: '두통 3일' });
    expect(updated).toBe(true);
    expect(useOpdStore.getState().getById(c.id!)?.chiefComplaint).toBe('두통 3일');
  });

  it('updateVisit returns false for unknown id', () => {
    expect(useOpdStore.getState().updateVisit('nonexistent', { notes: 'x' })).toBe(false);
  });

  it('preserves id and createdAt on update', () => {
    const c = useOpdStore.getState().createVisit(mkInput());
    const original = useOpdStore.getState().getById(c.id!)!;
    useOpdStore.getState().updateVisit(c.id!, { notes: '메모' });
    const after = useOpdStore.getState().getById(c.id!)!;
    expect(after.id).toBe(original.id);
    expect(after.createdAt).toBe(original.createdAt);
    expect(after.updatedAt).toBeGreaterThanOrEqual(original.updatedAt);
  });

  it('markArrived sets arrivedAt and is idempotent', () => {
    const c = useOpdStore.getState().createVisit(mkInput());
    useOpdStore.getState().markArrived(c.id!);
    const first = useOpdStore.getState().getById(c.id!)?.arrivedAt;
    expect(first).toBeDefined();
    useOpdStore.getState().markArrived(c.id!);
    expect(useOpdStore.getState().getById(c.id!)?.arrivedAt).toBe(first);
  });

  it('markCompleted sets completedAt and optional nextScheduledAt', () => {
    const c = useOpdStore.getState().createVisit(mkInput({ visitType: '만성관리' }));
    const nextWeek = Date.now() + 7 * ONE_DAY;
    useOpdStore.getState().markCompleted(c.id!, nextWeek);
    const v = useOpdStore.getState().getById(c.id!)!;
    expect(v.completedAt).toBeDefined();
    expect(v.nextScheduledAt).toBe(nextWeek);
  });
});

describe('useOpdStore — deleteVisit + clearAll', () => {
  it('deletes by id', () => {
    const c = useOpdStore.getState().createVisit(mkInput());
    expect(useOpdStore.getState().deleteVisit(c.id!)).toBe(true);
    expect(useOpdStore.getState().visits).toHaveLength(0);
  });

  it('deleteVisit returns false for unknown id', () => {
    expect(useOpdStore.getState().deleteVisit('nonexistent')).toBe(false);
  });

  it('clearAll empties store', () => {
    useOpdStore.getState().createVisit(mkInput());
    useOpdStore.getState().createVisit(mkInput({ patientAlias: 'VS-002' }));
    useOpdStore.getState().clearAll();
    expect(useOpdStore.getState().visits).toHaveLength(0);
  });
});

describe('useOpdStore — selectors', () => {
  it('getVisitsByDate returns only visits on that day', () => {
    const today = Date.now();
    const yesterday = today - ONE_DAY;
    useOpdStore.getState().createVisit(mkInput({ scheduledAt: today }));
    useOpdStore.getState().createVisit(
      mkInput({ patientAlias: 'VS-002', scheduledAt: yesterday }),
    );
    const todays = useOpdStore.getState().getVisitsByDate(today);
    expect(todays).toHaveLength(1);
    expect(todays[0].patientAlias).toBe('VS-2026-001');
  });

  it('getUpcomingVisits filters by completion + sorts ascending', () => {
    const t0 = Date.now();
    useOpdStore.getState().createVisit(mkInput({ scheduledAt: t0 + 3 * ONE_HOUR }));
    const c2 = useOpdStore
      .getState()
      .createVisit(mkInput({ patientAlias: 'VS-002', scheduledAt: t0 + ONE_HOUR }));
    useOpdStore.getState().createVisit(
      mkInput({ patientAlias: 'VS-003', scheduledAt: t0 + 2 * ONE_HOUR }),
    );
    useOpdStore.getState().markCompleted(c2.id!);
    const up = useOpdStore.getState().getUpcomingVisits();
    expect(up).toHaveLength(2);
    expect(up[0].patientAlias).toBe('VS-003');
    expect(up[1].patientAlias).toBe('VS-2026-001');
  });

  it('getVisitCountByType aggregates correctly', () => {
    const today = Date.now();
    const types: VisitType[] = ['초진', '재진', '재진', '만성관리'];
    types.forEach((t, i) => {
      useOpdStore.getState().createVisit(
        mkInput({
          patientAlias: `VS-${i.toString().padStart(3, '0')}`,
          visitType: t,
          scheduledAt: today,
        }),
      );
    });
    const counts = useOpdStore.getState().getVisitCountByType(today);
    expect(counts['초진']).toBe(1);
    expect(counts['재진']).toBe(2);
    expect(counts['만성관리']).toBe(1);
    expect(counts['검사결과']).toBe(0);
  });

  it('getNextScheduled finds visits with nextScheduledAt in horizon', () => {
    const t0 = Date.now();
    const c1 = useOpdStore.getState().createVisit(mkInput({ scheduledAt: t0 - ONE_DAY }));
    useOpdStore.getState().markCompleted(c1.id!, t0 + 3 * ONE_DAY);
    const c2 = useOpdStore
      .getState()
      .createVisit(mkInput({ patientAlias: 'VS-002', scheduledAt: t0 - ONE_DAY }));
    useOpdStore.getState().markCompleted(c2.id!, t0 + 30 * ONE_DAY);
    const within7 = useOpdStore.getState().getNextScheduled(7);
    expect(within7).toHaveLength(1);
  });
});
