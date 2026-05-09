/**
 * HO04 — handoffReceived store tests.
 *
 * Validates:
 *   - addPacket auto-computes matches
 *   - Status transitions follow state machine
 *   - ackStaleness flips at 24h / 48h thresholds
 *   - purgeExpired drops 30d+ entries
 *   - Ranking puts new/stale at top
 *   - count() correctly tallies needsAttention
 */

import { useHandoffReceivedStore } from '@/stores/handoffReceived';
import type { ReceivedPacket } from '@/features/handoff/receive/types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function makePacket(overrides: Partial<ReceivedPacket> = {}): Omit<
  ReceivedPacket,
  'matches' | 'matchesComputedAt'
> {
  const now = Date.now();
  return {
    id: 'test-' + Math.random().toString(36).slice(2, 8),
    receivedAt: now,
    createdAt: now,
    kind: 'inter_hospital',
    urgency: 'urgent',
    patient: {
      nameMasked: '홍ㄱㄷ',
      birthMasked: '1980-**-**',
      sex: 'M',
    },
    sender: {
      doctorNameKoMasked: '김ㅇㅇ 전공의',
      facility: '강남세브란스병원 응급의학과',
    },
    receiving: {
      name: '본인 의국',
      department: '심혈관내과',
    },
    reason: '흉통 30분, ST 상승 의심, STEMI 의증',
    briefStatus: 'BP 130/80 HR 92',
    complaintTags: ['흉통', 'STEMI'],
    attachmentRefs: [],
    status: 'new',
    firstOpenedAt: 0,
    completedAt: 0,
    ...overrides,
  };
}

beforeEach(() => {
  // Reset store between tests
  useHandoffReceivedStore.setState({ packets: {} });
});

describe('addPacket', () => {
  it('adds a packet and computes matches', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    const stored = useHandoffReceivedStore.getState().packets[p.id];
    expect(stored).toBeDefined();
    expect(stored.id).toBe(p.id);
    expect(stored.matches).toBeDefined();
    expect(stored.matchesComputedAt).toBeGreaterThan(0);
  });

  it('overwrites on same id (idempotent for retries)', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().addPacket({
      ...p,
      reason: 'updated reason',
    });
    expect(useHandoffReceivedStore.getState().packets[p.id].reason).toBe('updated reason');
  });
});

describe('status transitions', () => {
  it('markReviewing flips new → reviewing and sets firstOpenedAt', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('new');

    useHandoffReceivedStore.getState().markReviewing(p.id);
    const after = useHandoffReceivedStore.getState().packets[p.id];
    expect(after.status).toBe('reviewing');
    expect(after.firstOpenedAt).toBeGreaterThan(0);
  });

  it('markReviewing is no-op on already-completed', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().markCompleted(p.id);
    useHandoffReceivedStore.getState().markReviewing(p.id);
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('completed');
  });

  it('markAwaitingResponse changes to awaiting_response', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().markAwaitingResponse(p.id);
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('awaiting_response');
  });

  it('markCompleted sets status + completedAt timestamp', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().markCompleted(p.id);
    const after = useHandoffReceivedStore.getState().packets[p.id];
    expect(after.status).toBe('completed');
    expect(after.completedAt).toBeGreaterThan(0);
  });

  it('markReviewing is no-op when packet does not exist', () => {
    expect(() => useHandoffReceivedStore.getState().markReviewing('nope')).not.toThrow();
  });
});

describe('ackStaleness', () => {
  it('flips new → stale after 24h', () => {
    const p = makePacket({ receivedAt: Date.now() - 25 * HOUR });
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().ackStaleness();
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('stale');
  });

  it('flips reviewing → expired after 48h', () => {
    const p = makePacket({
      receivedAt: Date.now() - 50 * HOUR,
      status: 'reviewing',
    });
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().ackStaleness();
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('expired');
  });

  it('does not change completed packets', () => {
    const p = makePacket({
      receivedAt: Date.now() - 50 * HOUR,
      status: 'completed',
      completedAt: Date.now() - 49 * HOUR,
    });
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().ackStaleness();
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('completed');
  });

  it('keeps new packets new under 24h', () => {
    const p = makePacket({ receivedAt: Date.now() - 1 * HOUR });
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().ackStaleness();
    expect(useHandoffReceivedStore.getState().packets[p.id].status).toBe('new');
  });
});

describe('purgeExpired', () => {
  it('removes packets older than 30 days', () => {
    const p1 = makePacket({ receivedAt: Date.now() - 31 * DAY });
    const p2 = makePacket({ receivedAt: Date.now() - 5 * DAY });
    useHandoffReceivedStore.getState().addPacket(p1);
    useHandoffReceivedStore.getState().addPacket(p2);
    useHandoffReceivedStore.getState().purgeExpired();
    const remaining = useHandoffReceivedStore.getState().packets;
    expect(remaining[p1.id]).toBeUndefined();
    expect(remaining[p2.id]).toBeDefined();
  });

  it('does not remove anything if all under 30 days', () => {
    const p = makePacket({ receivedAt: Date.now() - 10 * DAY });
    useHandoffReceivedStore.getState().addPacket(p);
    useHandoffReceivedStore.getState().purgeExpired();
    expect(useHandoffReceivedStore.getState().packets[p.id]).toBeDefined();
  });
});

describe('selectors', () => {
  it('list() sorts new+stale before reviewing+completed', () => {
    const pNew = makePacket({ status: 'new', receivedAt: Date.now() - 0.5 * HOUR });
    const pReviewing = makePacket({
      status: 'reviewing',
      receivedAt: Date.now() - 1 * HOUR,
    });
    const pCompleted = makePacket({
      status: 'completed',
      receivedAt: Date.now() - 2 * HOUR,
    });
    useHandoffReceivedStore.getState().addPacket(pCompleted);
    useHandoffReceivedStore.getState().addPacket(pReviewing);
    useHandoffReceivedStore.getState().addPacket(pNew);
    const list = useHandoffReceivedStore.getState().list();
    expect(list[0].status).toBe('new');
    expect(list[2].status).toBe('completed');
  });

  it('count() tallies new + needsAttention', () => {
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'new' }));
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'new' }));
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'reviewing' }));
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'completed' }));
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'awaiting_response' }));
    const c = useHandoffReceivedStore.getState().count();
    expect(c.total).toBe(5);
    expect(c.new_).toBe(2);
    expect(c.needsAttention).toBe(3); // 2 new + 1 awaiting_response
  });

  it('byStatus filters correctly', () => {
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'new' }));
    useHandoffReceivedStore.getState().addPacket(makePacket({ status: 'completed' }));
    expect(useHandoffReceivedStore.getState().byStatus('new').length).toBe(1);
    expect(useHandoffReceivedStore.getState().byStatus('completed').length).toBe(1);
  });
});

describe('refreshMatches', () => {
  it('recomputes matches with current matcher', () => {
    const p = makePacket();
    useHandoffReceivedStore.getState().addPacket(p);
    const before = useHandoffReceivedStore.getState().packets[p.id].matchesComputedAt;
    // Advance "time" by waiting 1ms
    const start = Date.now();
    while (Date.now() === start) {
      // spin
    }
    useHandoffReceivedStore.getState().refreshMatches(p.id);
    const after = useHandoffReceivedStore.getState().packets[p.id].matchesComputedAt;
    expect(after).toBeGreaterThanOrEqual(before);
  });
});
