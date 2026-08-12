/**
 * circles store — unit tests (Round 334 HP06)
 *
 * Covers:
 *  1. create — circ_ prefix, joinPolicy, creator auto-enrolled as owner
 *  2. create — PHI guard on name
 *  3. invite — adds member row; idempotent
 *  4. invite — returns null for archived circle
 *  5. invite — returns null for unknown circle
 *  6. listMine — returns only non-archived circles the user belongs to
 *  7. archive — sets archivedAt; listMine excludes it
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useCirclesStore } from '../circles';

function resetStore() {
  useCirclesStore.setState({ circles: {}, members: [] });
}

beforeEach(resetStore);

describe('circles store — create', () => {
  it('creates a circle with circ_ prefix and invite_only joinPolicy', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: '순환기 R2 스터디', createdBy: 'user_001' });
    expect(c).not.toBeNull();
    expect(c!.id).toMatch(/^circ_/);
    expect(c!.joinPolicy).toBe('invite_only');
    expect(c!.hospitalCode).toBe('H001');
    expect(c!.archivedAt).toBeNull();
  });

  it('auto-enrolls creator as owner', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: '내과 세미나', createdBy: 'user_001' });
    const members = useCirclesStore.getState().members;
    expect(members).toHaveLength(1);
    expect(members[0].circleId).toBe(c!.id);
    expect(members[0].userId).toBe('user_001');
    expect(members[0].role).toBe('owner');
  });

  it('stores the circle in the map', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: '병동 QI', createdBy: 'user_001' });
    expect(useCirclesStore.getState().circles[c!.id]).toBeDefined();
  });

  it('returns null when name contains PHI (주민번호-like)', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: '900101-1234567', createdBy: 'user_001' });
    expect(c).toBeNull();
  });

  it('allows normal Korean circle names', () => {
    const c = useCirclesStore.getState().create({
      hospitalCode: 'H001',
      name: '흉부외과 R3 콘퍼런스',
      createdBy: 'user_001',
    });
    expect(c).not.toBeNull();
  });
});

describe('circles store — invite', () => {
  function setupCircle() {
    return useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: '스터디', createdBy: 'user_001' })!;
  }

  it('adds a member with role=member', () => {
    const c = setupCircle();
    const m = useCirclesStore
      .getState()
      .invite({ circleId: c.id, userId: 'user_002', invitedBy: 'user_001' });
    expect(m).not.toBeNull();
    expect(m!.role).toBe('member');
    expect(m!.userId).toBe('user_002');
  });

  it('is idempotent — returns same row on duplicate invite', () => {
    const c = setupCircle();
    const m1 = useCirclesStore
      .getState()
      .invite({ circleId: c.id, userId: 'user_002', invitedBy: 'user_001' });
    const m2 = useCirclesStore
      .getState()
      .invite({ circleId: c.id, userId: 'user_002', invitedBy: 'user_001' });
    expect(m1!.joinedAt).toBe(m2!.joinedAt);
    // No duplicate rows
    const count = useCirclesStore
      .getState()
      .members.filter((m) => m.circleId === c.id && m.userId === 'user_002').length;
    expect(count).toBe(1);
  });

  it('returns null for unknown circleId', () => {
    const m = useCirclesStore
      .getState()
      .invite({ circleId: 'circ_nope', userId: 'user_002', invitedBy: 'user_001' });
    expect(m).toBeNull();
  });

  it('returns null for archived circle', () => {
    const c = setupCircle();
    useCirclesStore.getState().archive(c.id);
    const m = useCirclesStore
      .getState()
      .invite({ circleId: c.id, userId: 'user_002', invitedBy: 'user_001' });
    expect(m).toBeNull();
  });
});

describe('circles store — listMine', () => {
  it('returns circles the user belongs to', () => {
    const c1 = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: 'A', createdBy: 'user_001' })!;
    useCirclesStore
      .getState()
      .invite({ circleId: c1.id, userId: 'user_002', invitedBy: 'user_001' });

    const list = useCirclesStore.getState().listMine('user_002');
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(c1.id);
  });

  it('does not return circles the user is not a member of', () => {
    useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: 'A', createdBy: 'user_001' });
    expect(useCirclesStore.getState().listMine('user_999')).toHaveLength(0);
  });

  it('excludes archived circles from listMine', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: 'A', createdBy: 'user_001' })!;
    useCirclesStore.getState().archive(c.id);
    expect(useCirclesStore.getState().listMine('user_001')).toHaveLength(0);
  });

  it('creator belongs to their own circle', () => {
    useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: 'B', createdBy: 'user_001' });
    expect(useCirclesStore.getState().listMine('user_001')).toHaveLength(1);
  });
});

describe('circles store — archive', () => {
  it('sets archivedAt timestamp', () => {
    const c = useCirclesStore
      .getState()
      .create({ hospitalCode: 'H001', name: 'To archive', createdBy: 'user_001' })!;
    useCirclesStore.getState().archive(c.id);
    expect(useCirclesStore.getState().circles[c.id].archivedAt).not.toBeNull();
  });

  it('no-ops for unknown circleId', () => {
    expect(() => useCirclesStore.getState().archive('circ_nope')).not.toThrow();
  });
});
