/**
 * auth-supabase.test.ts — Round 198 resilience helpers.
 *
 * Covers:
 *  1. startGuestSession — creates visitor user when none exists
 *  2. startGuestSession — idempotent when a user is already present
 *  3. startGuestSession — visitor tier set correctly (license gate downstream)
 *  4. setLastSeenAuthedAt — persists timestamp
 *  5. requiresReauth — false when no user
 *  6. requiresReauth — false when fresh
 *  7. requiresReauth — true when stale beyond REAUTH_GRACE_MS
 *  8. requiresReauth — false when lastSeenAuthedAt undefined
 *  9. initSupabaseListener — never throws + returns disposer
 * 10. initSupabaseListener — does not unset user
 * 11. signOut clears lastSeenAuthedAt
 *
 * F250: no action-verb assertions or copy.
 * PIPA: tests use synthetic non-PII emails (`demo@local`, fixtures only).
 */

import { REAUTH_GRACE_MS, useAuthStore } from '../auth';

beforeEach(() => {
  useAuthStore.setState({ user: null, _hasHydrated: false, lastSeenAuthedAt: undefined });
});

// ---------------------------------------------------------------------------
// 1-3. startGuestSession
// ---------------------------------------------------------------------------

describe('startGuestSession', () => {
  it('lazy-creates a visitor demo user when none exists', () => {
    const guest = useAuthStore.getState().startGuestSession();
    expect(guest.kind).toBe('demo');
    expect(guest.licenseTier).toBe('visitor');
    expect(useAuthStore.getState().user).not.toBeNull();
  });

  it('is idempotent — keeps existing signed-in user', async () => {
    await useAuthStore.getState().signUp({
      email: 'doc@snu.ac.kr',
      displayName: 'Doc',
      segment: 'r2',
    });
    const before = useAuthStore.getState().user;
    const after = useAuthStore.getState().startGuestSession();
    expect(after.email).toBe(before?.email);
    expect(after.segment).toBe('r2');
  });

  it('seeds a stable, non-PII email for guest sessions', () => {
    const guest = useAuthStore.getState().startGuestSession();
    // Email is the synthetic 'demo@local' literal — never a real user value.
    expect(guest.email).toBe('demo@local');
  });
});

// ---------------------------------------------------------------------------
// 4. setLastSeenAuthedAt
// ---------------------------------------------------------------------------

describe('setLastSeenAuthedAt', () => {
  it('persists the supplied unix-ms timestamp', () => {
    const ts = 1_700_000_000_000;
    useAuthStore.getState().setLastSeenAuthedAt(ts);
    expect(useAuthStore.getState().lastSeenAuthedAt).toBe(ts);
  });
});

// ---------------------------------------------------------------------------
// 5-8. requiresReauth
// ---------------------------------------------------------------------------

describe('requiresReauth', () => {
  it('returns false when no user is signed in', () => {
    expect(useAuthStore.getState().requiresReauth()).toBe(false);
  });

  it('returns false when lastSeenAuthedAt is fresh (within grace window)', () => {
    useAuthStore.getState().startGuestSession();
    useAuthStore.getState().setLastSeenAuthedAt(Date.now() - 1000);
    expect(useAuthStore.getState().requiresReauth()).toBe(false);
  });

  it('returns true when lastSeenAuthedAt is older than REAUTH_GRACE_MS', () => {
    useAuthStore.getState().startGuestSession();
    useAuthStore.getState().setLastSeenAuthedAt(Date.now() - REAUTH_GRACE_MS - 60_000);
    expect(useAuthStore.getState().requiresReauth()).toBe(true);
  });

  it('returns false when lastSeenAuthedAt is undefined (never connected)', () => {
    useAuthStore.getState().startGuestSession();
    expect(useAuthStore.getState().lastSeenAuthedAt).toBeUndefined();
    // No timestamp yet means "we don't know" — do NOT force re-auth.
    expect(useAuthStore.getState().requiresReauth()).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 9-10. initSupabaseListener — fault tolerance
// ---------------------------------------------------------------------------

describe('initSupabaseListener', () => {
  it('returns a disposer function without throwing', () => {
    const dispose = useAuthStore.getState().initSupabaseListener();
    expect(typeof dispose).toBe('function');
    // Disposing must also be safe.
    expect(() => dispose()).not.toThrow();
  });

  it('does NOT unset the user when called', async () => {
    await useAuthStore.getState().signUp({
      email: 'persist@snu.ac.kr',
      displayName: 'Persist',
      segment: 'intern',
    });
    useAuthStore.getState().initSupabaseListener();
    expect(useAuthStore.getState().user).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 11. signOut clears lastSeenAuthedAt
// ---------------------------------------------------------------------------

describe('signOut + lastSeenAuthedAt', () => {
  it('clears the lastSeenAuthedAt marker on signOut', async () => {
    await useAuthStore.getState().signUp({
      email: 'so@snu.ac.kr',
      displayName: 'SO',
      segment: 'student',
    });
    useAuthStore.getState().setLastSeenAuthedAt(Date.now());
    expect(useAuthStore.getState().lastSeenAuthedAt).toBeGreaterThan(0);
    useAuthStore.getState().signOut();
    expect(useAuthStore.getState().lastSeenAuthedAt).toBeUndefined();
  });
});
