/**
 * PG01 — Paging store tests
 *
 * Verifies:
 *   - sendPage creates message with correct urgency
 *   - acknowledge transitions ackState
 *   - inboxFor filters by recipient and unack'd state
 *   - escalate sets escalatedAt
 *   - auditLog is immutable (push doesn't modify)
 *   - STAT/urgent appear in inbox sorted before callback/FYI
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { usePagingStore } from '../../src/stores/paging';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  // Reset store state by replacing messages and audit log
  usePagingStore.setState({ messages: [], _auditLog: [] });
});

// ---------------------------------------------------------------------------
// sendPage
// ---------------------------------------------------------------------------

describe('sendPage()', () => {
  it('creates a message with the correct urgency', () => {
    const { sendPage } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'user-b', urgency: 'stat', body: 'Patient down' });

    expect(msg.urgency).toBe('stat');
    expect(msg.toUserId).toBe('user-b');
    expect(msg.fromUserId).toBe('current-user');
    expect(typeof msg.id).toBe('string');
    expect(msg.id.length).toBeGreaterThan(0);
  });

  it('stores the message in state', () => {
    const { sendPage } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'user-b', urgency: 'urgent', body: 'Check labs' });

    const stored = usePagingStore.getState().messages.find((m) => m.id === msg.id);
    expect(stored).toBeDefined();
    expect(stored?.urgency).toBe('urgent');
  });

  it('sets createdAt to current time (within 1s)', () => {
    const before = Date.now();
    const { sendPage } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'user-b', urgency: 'fyi', body: 'FYI update' });
    const after = Date.now();

    expect(msg.createdAt).toBeGreaterThanOrEqual(before);
    expect(msg.createdAt).toBeLessThanOrEqual(after);
  });

  it('applies PHI redaction — RRN is masked', () => {
    const { sendPage } = usePagingStore.getState();
    const msg = sendPage({
      toUserId: 'user-b',
      urgency: 'callback',
      body: '환자 주민번호 900101-1234567 확인 요청',
    });

    expect(msg.body).not.toContain('900101-1234567');
    expect(msg.body).toContain('[RRN 삭제]');
  });

  it('adds an audit entry with action=sent', () => {
    const { sendPage, auditLog } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'user-b', urgency: 'stat', body: 'Urgent check' });

    const log = auditLog();
    const entry = log.find((e) => e.messageId === msg.id && e.action === 'sent');
    expect(entry).toBeDefined();
    expect(entry?.detail).toContain('urgency=stat');
  });

  it('allows custom fromUserId and channelId', () => {
    const { sendPage } = usePagingStore.getState();
    const msg = sendPage({
      toUserId: 'user-b',
      urgency: 'callback',
      body: 'Hello',
      fromUserId: 'user-a',
      channelId: 'channel-x',
    });

    expect(msg.fromUserId).toBe('user-a');
    expect(msg.channelId).toBe('channel-x');
  });
});

// ---------------------------------------------------------------------------
// acknowledge()
// ---------------------------------------------------------------------------

describe('acknowledge()', () => {
  function createMsg() {
    return usePagingStore.getState().sendPage({
      toUserId: 'current-user',
      urgency: 'urgent',
      body: 'Check BP',
    });
  }

  it('transitions ackState to "working" and sets etaMin', () => {
    const msg = createMsg();
    usePagingStore.getState().acknowledge(msg.id, 'working', 5);

    const updated = usePagingStore.getState().messages.find((m) => m.id === msg.id);
    expect(updated?.ackState).toBe('working');
    expect(updated?.workingEtaMin).toBe(5);
    expect(updated?.acknowledgedAt).toBeDefined();
  });

  it('transitions ackState to "pending"', () => {
    const msg = createMsg();
    usePagingStore.getState().acknowledge(msg.id, 'pending');

    const updated = usePagingStore.getState().messages.find((m) => m.id === msg.id);
    expect(updated?.ackState).toBe('pending');
  });

  it('transitions ackState to "declined" and records reason', () => {
    const msg = createMsg();
    usePagingStore.getState().acknowledge(msg.id, 'declined', undefined, '당직 중 다른 환자');

    const updated = usePagingStore.getState().messages.find((m) => m.id === msg.id);
    expect(updated?.ackState).toBe('declined');
    expect(updated?.declineReason).toBe('당직 중 다른 환자');
  });

  it('adds an audit entry with action=acked', () => {
    const msg = createMsg();
    usePagingStore.getState().acknowledge(msg.id, 'working', 15);

    const log = usePagingStore.getState().auditLog();
    const entry = log.find((e) => e.messageId === msg.id && e.action === 'acked');
    expect(entry).toBeDefined();
    expect(entry?.detail).toContain('state=working');
    expect(entry?.detail).toContain('eta=15min');
  });

  it('does nothing for an unknown message id', () => {
    const before = usePagingStore.getState().messages.length;
    usePagingStore.getState().acknowledge('nonexistent-id', 'pending');
    const after = usePagingStore.getState().messages.length;
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// inboxFor()
// ---------------------------------------------------------------------------

describe('inboxFor()', () => {
  it('returns only unacknowledged pages for the given userId', () => {
    const { sendPage, acknowledge, inboxFor } = usePagingStore.getState();

    const msg1 = sendPage({ toUserId: 'user-a', urgency: 'stat', body: 'STAT' });
    const msg2 = sendPage({ toUserId: 'user-a', urgency: 'fyi', body: 'FYI' });
    sendPage({ toUserId: 'user-b', urgency: 'urgent', body: 'Other' });

    // Acknowledge msg2
    acknowledge(msg2.id, 'pending');

    const inbox = inboxFor('user-a');
    expect(inbox).toHaveLength(1);
    expect(inbox[0].id).toBe(msg1.id);
  });

  it('excludes pages for other users', () => {
    const { sendPage, inboxFor } = usePagingStore.getState();
    sendPage({ toUserId: 'user-b', urgency: 'stat', body: 'For user-b' });

    const inbox = inboxFor('user-a');
    expect(inbox).toHaveLength(0);
  });

  it('returns empty array when all pages are acknowledged', () => {
    const { sendPage, acknowledge, inboxFor } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'user-a', urgency: 'urgent', body: 'Check' });
    acknowledge(msg.id, 'working', 5);

    expect(inboxFor('user-a')).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// STAT/urgent sort order in inbox
// ---------------------------------------------------------------------------

describe('inboxFor() — urgency sort order', () => {
  it('STAT appears before urgent, callback, FYI', () => {
    const { sendPage, inboxFor } = usePagingStore.getState();

    // Send in reverse priority order
    sendPage({ toUserId: 'current-user', urgency: 'fyi', body: 'FYI' });
    sendPage({ toUserId: 'current-user', urgency: 'callback', body: 'Callback' });
    sendPage({ toUserId: 'current-user', urgency: 'urgent', body: 'Urgent' });
    sendPage({ toUserId: 'current-user', urgency: 'stat', body: 'STAT' });

    const inbox = inboxFor('current-user');
    expect(inbox[0].urgency).toBe('stat');
    expect(inbox[1].urgency).toBe('urgent');
    expect(inbox[2].urgency).toBe('callback');
    expect(inbox[3].urgency).toBe('fyi');
  });

  it('within same urgency tier, most recent (highest createdAt) appears first', () => {
    // Directly inject two urgent messages with known, distinct createdAt values
    const msg1Id = 'test-urgent-older';
    const msg2Id = 'test-urgent-newer';
    const olderTs = 1_000_000;
    const newerTs = 2_000_000;

    usePagingStore.setState({
      messages: [
        {
          id: msg1Id,
          channelId: 'ch',
          fromUserId: 'sender',
          toUserId: 'current-user',
          urgency: 'urgent',
          body: 'Older',
          createdAt: olderTs,
          audit: { channelKind: 'direct' },
        },
        {
          id: msg2Id,
          channelId: 'ch',
          fromUserId: 'sender',
          toUserId: 'current-user',
          urgency: 'urgent',
          body: 'Newer',
          createdAt: newerTs,
          audit: { channelKind: 'direct' },
        },
      ],
      _auditLog: [],
    });

    const inbox = usePagingStore.getState().inboxFor('current-user');
    const urgentItems = inbox.filter((m) => m.urgency === 'urgent');
    expect(urgentItems[0].id).toBe(msg2Id);
    expect(urgentItems[1].id).toBe(msg1Id);
  });
});

// ---------------------------------------------------------------------------
// escalate()
// ---------------------------------------------------------------------------

describe('escalate()', () => {
  it('sets escalatedAt on the message', () => {
    const { sendPage, escalate } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'current-user', urgency: 'stat', body: 'STAT' });

    const before = Date.now();
    escalate(msg.id);
    const after = Date.now();

    const updated = usePagingStore.getState().messages.find((m) => m.id === msg.id);
    expect(updated?.escalatedAt).toBeDefined();
    expect(updated?.escalatedAt).toBeGreaterThanOrEqual(before);
    expect(updated?.escalatedAt).toBeLessThanOrEqual(after);
  });

  it('adds an audit entry with action=escalated', () => {
    const { sendPage, escalate, auditLog } = usePagingStore.getState();
    const msg = sendPage({ toUserId: 'current-user', urgency: 'stat', body: 'STAT' });
    escalate(msg.id);

    const log = auditLog();
    const entry = log.find((e) => e.messageId === msg.id && e.action === 'escalated');
    expect(entry).toBeDefined();
  });

  it('does nothing for an unknown message id', () => {
    const before = usePagingStore.getState().messages.length;
    usePagingStore.getState().escalate('nonexistent-id');
    const after = usePagingStore.getState().messages.length;
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// auditLog() — immutability
// ---------------------------------------------------------------------------

describe('auditLog() — immutability', () => {
  it('returns a frozen array that callers cannot push to', () => {
    const { sendPage, auditLog } = usePagingStore.getState();
    sendPage({ toUserId: 'user-b', urgency: 'fyi', body: 'test' });

    const log = auditLog();
    expect(() => {
      // @ts-expect-error — intentionally testing that mutation is blocked
      (log as Array<unknown>).push({ fake: true });
    }).toThrow();
  });

  it('each call to auditLog() returns a fresh copy — mutations to copy do not affect store', () => {
    const { sendPage, auditLog } = usePagingStore.getState();
    sendPage({ toUserId: 'user-b', urgency: 'fyi', body: 'test' });

    const log1 = auditLog();
    const len1 = log1.length;

    // Send another to grow the internal log
    sendPage({ toUserId: 'user-b', urgency: 'fyi', body: 'test 2' });

    const log2 = auditLog();
    // log1 snapshot did not grow
    expect(log1.length).toBe(len1);
    // log2 has the new entry
    expect(log2.length).toBe(len1 + 1);
  });
});
