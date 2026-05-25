/**
 * auth-account.test.ts — Phase 0 auth actions: signUp / signIn / signOut / deleteAccount
 *
 * Tests:
 *  1. signUp creates user + auto-signs-in
 *  2. signUp sets segment correctly
 *  3. signUp normalises email to lowercase
 *  4. signIn finds existing user (by simulating registry via signUp)
 *  5. signIn returns null for unknown email
 *  6. signOut clears user (returns null)
 *  7. signOut does NOT clear bookmarks (PIPA §39 separation)
 *  8. deleteAccount clears user
 *  9. deleteAccount clears bookmarks store
 * 10. deleteAccount clears scoreHistory store
 * 11. deleteAccount clears recentSearches store
 * 12. deleteAccount clears readLater store
 * 13. setDisplayName updates displayName when user exists
 * 14. setDisplayName is no-op when user is null
 */

import { useAuthStore } from '../../src/stores/auth';
import { useBookmarksStore } from '../../src/stores/bookmarks';
import { useRecentSearchesStore } from '../../src/stores/recentSearches';
import { useReadLaterStore } from '../../src/stores/readLater';
import { useScoreHistoryStore } from '../../src/stores/scoreHistory';

// ---------------------------------------------------------------------------
// Reset stores before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useAuthStore.setState({ user: null, _hasHydrated: false });
  useBookmarksStore.setState({ entriesById: {} });
  useScoreHistoryStore.setState({ records: [] });
  useRecentSearchesStore.setState({ queries: [] });
  useReadLaterStore.setState({ byId: {} });
});

// ---------------------------------------------------------------------------
// 1. signUp creates user
// ---------------------------------------------------------------------------

describe('signUp', () => {
  it('creates user and sets it in store', async () => {
    await useAuthStore.getState().signUp({
      email: 'test@snu.ac.kr',
      password: '',
      displayName: 'TestUser',
      segment: 'r1',
    });
    const user = useAuthStore.getState().user;
    expect(user).not.toBeNull();
    expect(user?.kind).toBe('demo');
  });

  it('sets segment correctly', async () => {
    await useAuthStore.getState().signUp({
      email: 'test@snu.ac.kr',
      password: '',
      displayName: 'TestUser',
      segment: 'r3',
    });
    expect(useAuthStore.getState().user?.segment).toBe('r3');
  });

  it('normalises email to lowercase', async () => {
    await useAuthStore.getState().signUp({
      email: 'TEST@SNU.AC.KR',
      password: '',
      displayName: 'Tester',
      segment: 'student',
    });
    expect(useAuthStore.getState().user?.email).toBe('test@snu.ac.kr');
  });

  it('sets displayName correctly', async () => {
    await useAuthStore.getState().signUp({
      email: 'doc@hospital.com',
      password: '',
      displayName: '  김철수  ',
      segment: 'attending',
    });
    // Note: signUp trims the displayName
    expect(useAuthStore.getState().user?.displayName).toBe('김철수');
  });

  it('returns the created user object', async () => {
    const user = await useAuthStore.getState().signUp({
      email: 'user@med.snu.ac.kr',
      password: '',
      displayName: 'DrPark',
      segment: 'fellow',
    });
    expect(user.email).toBe('user@med.snu.ac.kr');
    expect(user.displayName).toBe('DrPark');
    expect(user.segment).toBe('fellow');
  });
});

// ---------------------------------------------------------------------------
// 2. signIn
// ---------------------------------------------------------------------------

describe('signIn', () => {
  it('returns null for unknown email', async () => {
    const result = await useAuthStore.getState().signIn('nobody@example.com');
    expect(result).toBeNull();
  });

  it('returns null and leaves user null when not found', async () => {
    await useAuthStore.getState().signIn('unknown@example.com');
    expect(useAuthStore.getState().user).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. signOut
// ---------------------------------------------------------------------------

describe('signOut', () => {
  beforeEach(async () => {
    await useAuthStore.getState().signUp({
      email: 'signed@snu.ac.kr',
      password: '',
      displayName: 'Kim',
      segment: 'intern',
    });
  });

  it('sets user to null', () => {
    useAuthStore.getState().signOut();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('does NOT clear bookmarks store (PIPA §39 data separation)', () => {
    useBookmarksStore.getState().add({
      targetType: 'card',
      targetId: 'stemi-01',
      titleSnapshot: 'STEMI criteria',
    });
    const countBefore = Object.keys(useBookmarksStore.getState().entriesById).length;
    expect(countBefore).toBeGreaterThan(0);

    useAuthStore.getState().signOut();

    const countAfter = Object.keys(useBookmarksStore.getState().entriesById).length;
    expect(countAfter).toBe(countBefore);
  });

  it('does NOT clear recentSearches on signOut', () => {
    useRecentSearchesStore.getState().add('STEMI');
    useAuthStore.getState().signOut();
    expect(useRecentSearchesStore.getState().queries.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 4. deleteAccount — PIPA §39 erasure
// ---------------------------------------------------------------------------

describe('deleteAccount', () => {
  beforeEach(async () => {
    await useAuthStore.getState().signUp({
      email: 'delete@test.com',
      password: '',
      displayName: 'ToDelete',
      segment: 'student',
    });
    // Seed some data
    useBookmarksStore.getState().add({
      targetType: 'guideline',
      targetId: 'g-001',
      titleSnapshot: 'Guideline A',
    });
    useScoreHistoryStore.getState().addRecord({
      scoreCode: 'CHADSVASC',
      scoreNameKo: 'CHA₂DS₂-VASc',
      categoryKo: '심장',
      totalScore: 3,
      tierLabelKo: '고위험',
      tierColorHex: '#EF4444',
      severity: 'high',
      selectedItems: ['HTN', 'DM'],
    });
    useRecentSearchesStore.getState().add('패혈증');
    useRecentSearchesStore.getState().add('STEMI');
    useReadLaterStore.getState().toggle({
      cardId: 'c-001',
      titleKo: 'STEMI 카드',
      guidelineTitleKo: '심근경색 가이드라인',
      societyCode: 'KCS',
    });
  });

  it('clears user after deleteAccount', async () => {
    await useAuthStore.getState().deleteAccount();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('clears bookmarks store', async () => {
    expect(Object.keys(useBookmarksStore.getState().entriesById).length).toBeGreaterThan(0);
    await useAuthStore.getState().deleteAccount();
    expect(Object.keys(useBookmarksStore.getState().entriesById).length).toBe(0);
  });

  it('clears score history', async () => {
    expect(useScoreHistoryStore.getState().records.length).toBeGreaterThan(0);
    await useAuthStore.getState().deleteAccount();
    expect(useScoreHistoryStore.getState().records.length).toBe(0);
  });

  it('clears recent searches', async () => {
    expect(useRecentSearchesStore.getState().queries.length).toBeGreaterThan(0);
    await useAuthStore.getState().deleteAccount();
    expect(useRecentSearchesStore.getState().queries.length).toBe(0);
  });

  it('clears readLater store', async () => {
    expect(Object.keys(useReadLaterStore.getState().byId).length).toBeGreaterThan(0);
    await useAuthStore.getState().deleteAccount();
    expect(Object.keys(useReadLaterStore.getState().byId).length).toBe(0);
  });

  it('is safe to call when user is already null', async () => {
    useAuthStore.setState({ user: null });
    await expect(useAuthStore.getState().deleteAccount()).resolves.toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 5. setDisplayName
// ---------------------------------------------------------------------------

describe('setDisplayName', () => {
  it('updates displayName when user exists', async () => {
    await useAuthStore.getState().signUp({
      email: 'u@test.com',
      password: '',
      displayName: 'OldName',
      segment: 'r2',
    });
    useAuthStore.getState().setDisplayName('NewName');
    expect(useAuthStore.getState().user?.displayName).toBe('NewName');
  });

  it('is no-op when user is null', () => {
    useAuthStore.setState({ user: null });
    expect(() => useAuthStore.getState().setDisplayName('Name')).not.toThrow();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('preserves other user fields when updating name', async () => {
    await useAuthStore.getState().signUp({
      email: 'u2@test.com',
      password: '',
      displayName: 'Old',
      segment: 'r4',
    });
    useAuthStore.getState().setDisplayName('NewName');
    const u = useAuthStore.getState().user;
    expect(u?.segment).toBe('r4');
    expect(u?.email).toBe('u2@test.com');
    expect(u?.displayName).toBe('NewName');
  });
});
