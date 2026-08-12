/**
 * shares store — unit tests (Round 334 HP06)
 *
 * Covers:
 *  1. grant — returns share with shr_ prefix and correct fields
 *  2. grant — multiple grants for the same adaptationId
 *  3. revoke — sets revokedAt; listActiveFor excludes it
 *  4. revoke — no-op for unknown shareId
 *  5. listActiveFor — excludes expired shares
 *  6. listActiveFor — excludes shares for other adaptationIds
 *  7. listActiveFor — nowIso parameter respected
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import { useSharesStore } from '../shares';

function resetStore() {
  useSharesStore.setState({ shares: [] });
}

beforeEach(resetStore);

const BASE_GRANT = {
  adaptationId: 'adapt_001',
  granteeType: 'user' as const,
  granteeId: 'user_002',
  role: 'viewer' as const,
  grantedBy: 'user_001',
};

describe('shares store — grant', () => {
  it('creates a share with shr_ prefix', () => {
    const sh = useSharesStore.getState().grant(BASE_GRANT);
    expect(sh.id).toMatch(/^shr_/);
    expect(sh.adaptationId).toBe('adapt_001');
    expect(sh.role).toBe('viewer');
    expect(sh.revokedAt).toBeNull();
    expect(sh.expiresAt).toBeNull();
  });

  it('stores the share in the list', () => {
    useSharesStore.getState().grant(BASE_GRANT);
    expect(useSharesStore.getState().shares).toHaveLength(1);
  });

  it('allows multiple grants for the same adaptationId', () => {
    useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().grant({ ...BASE_GRANT, granteeId: 'user_003' });
    expect(useSharesStore.getState().shares).toHaveLength(2);
  });

  it('persists expiresAt when provided', () => {
    const future = '2099-01-01T00:00:00.000Z';
    const sh = useSharesStore.getState().grant({ ...BASE_GRANT, expiresAt: future });
    expect(sh.expiresAt).toBe(future);
  });
});

describe('shares store — revoke', () => {
  it('sets revokedAt on the target share', () => {
    const sh = useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().revoke(sh.id);
    const stored = useSharesStore.getState().shares.find((s) => s.id === sh.id)!;
    expect(stored.revokedAt).not.toBeNull();
  });

  it('revoked shares are excluded from listActiveFor', () => {
    const sh = useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().revoke(sh.id);
    expect(
      useSharesStore.getState().listActiveFor('adapt_001'),
    ).toHaveLength(0);
  });

  it('no-ops for unknown shareId without throwing', () => {
    expect(() => useSharesStore.getState().revoke('shr_nope')).not.toThrow();
  });

  it('does not double-set revokedAt on a second revoke call', () => {
    const sh = useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().revoke(sh.id);
    const first = useSharesStore.getState().shares.find((s) => s.id === sh.id)!
      .revokedAt;
    useSharesStore.getState().revoke(sh.id);
    const second = useSharesStore.getState().shares.find((s) => s.id === sh.id)!
      .revokedAt;
    expect(first).toBe(second);
  });
});

describe('shares store — listActiveFor', () => {
  it('returns active shares for the adaptationId', () => {
    useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().grant({ ...BASE_GRANT, granteeId: 'user_003' });
    expect(useSharesStore.getState().listActiveFor('adapt_001')).toHaveLength(2);
  });

  it('excludes shares for a different adaptationId', () => {
    useSharesStore.getState().grant(BASE_GRANT);
    useSharesStore.getState().grant({ ...BASE_GRANT, adaptationId: 'adapt_002' });
    expect(useSharesStore.getState().listActiveFor('adapt_001')).toHaveLength(1);
    expect(useSharesStore.getState().listActiveFor('adapt_002')).toHaveLength(1);
  });

  it('excludes expired shares based on nowIso parameter', () => {
    const past = '2000-01-01T00:00:00.000Z';
    useSharesStore.getState().grant({ ...BASE_GRANT, expiresAt: past });
    const active = useSharesStore
      .getState()
      .listActiveFor('adapt_001', '2026-01-01T00:00:00.000Z');
    expect(active).toHaveLength(0);
  });

  it('includes shares with future expiresAt', () => {
    const future = '2099-01-01T00:00:00.000Z';
    useSharesStore.getState().grant({ ...BASE_GRANT, expiresAt: future });
    const active = useSharesStore.getState().listActiveFor('adapt_001');
    expect(active).toHaveLength(1);
  });

  it('includes shares with no expiresAt (null)', () => {
    useSharesStore.getState().grant({ ...BASE_GRANT, expiresAt: null });
    const active = useSharesStore.getState().listActiveFor('adapt_001');
    expect(active).toHaveLength(1);
  });

  it('returns empty for adaptationId with no shares', () => {
    expect(useSharesStore.getState().listActiveFor('adapt_missing')).toHaveLength(0);
  });

  it('supports circle granteeType', () => {
    const sh = useSharesStore.getState().grant({
      adaptationId: 'adapt_001',
      granteeType: 'circle',
      granteeId: 'circ_abc123',
      role: 'editor',
      grantedBy: 'user_001',
    });
    expect(sh.granteeType).toBe('circle');
    expect(useSharesStore.getState().listActiveFor('adapt_001')).toHaveLength(1);
  });
});
