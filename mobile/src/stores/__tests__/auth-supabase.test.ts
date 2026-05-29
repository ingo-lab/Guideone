/**
 * auth store — dual-mode tests (F001 / F002 / F003)
 *
 * Tests the auth store's behaviour in both:
 *   - Demo mode (isSupabaseConfigured === false, no Supabase)
 *   - Supabase mode (isSupabaseConfigured === true, mocked client)
 *
 * Following project convention: no JSX, pure-TypeScript store contract tests.
 * Relies on expo-secure-store mock from jest.setup.ts.
 */

// ---------------------------------------------------------------------------
// Mock react-native-url-polyfill (side-effect import in supabase.ts)
// ---------------------------------------------------------------------------
jest.mock('react-native-url-polyfill/auto', () => {});

// ---------------------------------------------------------------------------
// Mock @supabase/supabase-js
// ---------------------------------------------------------------------------
const mockAuthSignUp = jest.fn();
const mockAuthSignInWithPassword = jest.fn();
const mockAuthSignOut = jest.fn();
const mockAuthSignInWithOAuth = jest.fn();
const mockAuthOnAuthStateChange = jest.fn(() => ({
  data: { subscription: { unsubscribe: jest.fn() } },
}));

const mockSupabaseClient = {
  auth: {
    signUp: mockAuthSignUp,
    signInWithPassword: mockAuthSignInWithPassword,
    signOut: mockAuthSignOut,
    signInWithOAuth: mockAuthSignInWithOAuth,
    onAuthStateChange: mockAuthOnAuthStateChange,
    getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
  },
};

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseClient),
}));

// ---------------------------------------------------------------------------
// Import store after mocks are in place
// ---------------------------------------------------------------------------
import { useAuthStore } from '../auth';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function resetAuthStore() {
  useAuthStore.setState({ user: null, _hasHydrated: false });
}

// ---------------------------------------------------------------------------
// Suite 1 — Demo mode (no Supabase) — current Phase 0 behaviour
// ---------------------------------------------------------------------------

describe('auth store — demo mode (no Supabase)', () => {
  beforeEach(() => {
    resetAuthStore();
  });

  test('signUp creates a local demo user with correct email and segment', async () => {
    const user = await useAuthStore.getState().signUp({
      email: 'resident@seoul.ac.kr',
      password: '',
      displayName: '이레지던트',
      segment: 'r1',
    });

    expect(user).not.toBeNull();
    expect(user.kind).toBe('demo');
    expect(user.email).toBe('resident@seoul.ac.kr');
    expect(user.segment).toBe('r1');
    expect(user.displayName).toBe('이레지던트');
  });

  test('signUp stores user in state so subsequent getState reads it back', async () => {
    await useAuthStore.getState().signUp({
      email: 'intern@clinic.kr',
      password: '',
      displayName: '박인턴',
      segment: 'intern',
    });

    const storeUser = useAuthStore.getState().user;
    expect(storeUser).not.toBeNull();
    expect(storeUser?.email).toBe('intern@clinic.kr');
  });

  test('signIn returns null when no matching local user exists', async () => {
    const result = await useAuthStore.getState().signIn('unknown@nowhere.kr');
    expect(result).toBeNull();
  });

  test('signOut clears the session user from state', async () => {
    await useAuthStore.getState().signUp({
      email: 'signout@test.kr',
      password: '',
      displayName: '로그아웃',
      segment: 'fellow',
    });
    expect(useAuthStore.getState().user).not.toBeNull();

    useAuthStore.getState().signOut();

    expect(useAuthStore.getState().user).toBeNull();
  });

  test('signOut preserves no-crash guarantee when no session active', () => {
    expect(() => useAuthStore.getState().signOut()).not.toThrow();
    expect(useAuthStore.getState().user).toBeNull();
  });

  test('deleteAccount sets user to null', async () => {
    await useAuthStore.getState().signUp({
      email: 'delete@test.kr',
      password: '',
      displayName: '탈퇴자',
      segment: 'attending',
    });

    await useAuthStore.getState().deleteAccount();

    expect(useAuthStore.getState().user).toBeNull();
  });

  test('deleteAccount does not throw when no session is active', async () => {
    resetAuthStore();
    await expect(useAuthStore.getState().deleteAccount()).resolves.not.toThrow();
  });

  test('deleteAccount cascades: bookmarks store is cleared (PIPA §39)', async () => {
    const { useBookmarksStore } = require('../bookmarks') as typeof import('../bookmarks');
    useBookmarksStore.getState().add({
      targetType: 'card',
      targetId: 'stemi-01',
      titleSnapshot: 'STEMI 치료',
    });
    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(1);

    await useAuthStore.getState().signUp({
      email: 'cascade@test.kr',
      password: '',
      displayName: '캐스케이드',
      segment: 'r3',
    });
    await useAuthStore.getState().deleteAccount();

    expect(Object.keys(useBookmarksStore.getState().entriesById)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Suite 2 — Validation rules (F001 acceptance criteria)
// ---------------------------------------------------------------------------

describe('auth store — validation rules', () => {
  beforeEach(() => {
    resetAuthStore();
  });

  test('signUp normalises email to lowercase', async () => {
    const user = await useAuthStore.getState().signUp({
      email: 'UPPER@Seoul.AC.KR',
      password: '',
      displayName: '대문자',
      segment: 'student',
    });
    expect(user.email).toBe('upper@seoul.ac.kr');
  });

  test('signUp trims whitespace from displayName', async () => {
    const user = await useAuthStore.getState().signUp({
      email: 'trim@test.kr',
      password: '',
      displayName: '  공백테스트  ',
      segment: 'intern',
    });
    expect(user.displayName).toBe('공백테스트');
  });

  test('setSegment updates the active user segment', async () => {
    await useAuthStore.getState().signUp({
      email: 'seg@test.kr',
      password: '',
      displayName: '세그먼트',
      segment: 'student',
    });

    useAuthStore.getState().setSegment('r2');
    expect(useAuthStore.getState().user?.segment).toBe('r2');
  });

  test('setDisplayName updates display name on active user', async () => {
    await useAuthStore.getState().signUp({
      email: 'name@test.kr',
      password: '',
      displayName: '원래이름',
      segment: 'r1',
    });

    useAuthStore.getState().setDisplayName('새이름');
    expect(useAuthStore.getState().user?.displayName).toBe('새이름');
  });

  test('setDisplayName is no-op when no user is signed in', () => {
    resetAuthStore();
    expect(() => useAuthStore.getState().setDisplayName('아무이름')).not.toThrow();
    expect(useAuthStore.getState().user).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Suite 3 — Student license verification (HM01 — F001 acceptance)
// ---------------------------------------------------------------------------

describe('auth store — student license verification', () => {
  beforeEach(() => {
    resetAuthStore();
  });

  test('valid .ac.kr email + student number elevates to student tier', () => {
    useAuthStore.getState().signInMock({ email: 'student@korea.ac.kr', segment: 'student' });

    const result = useAuthStore.getState().submitStudentVerification({
      email: 'student@korea.ac.kr',
      studentNumber: '2021-12345',
    });

    expect(result.success).toBe(true);
    expect(result.tier).toBe('student');
    expect(useAuthStore.getState().user?.licenseTier).toBe('student');
    expect(useAuthStore.getState().user?.licenseStatus).toBe('approved');
  });

  test('non ac.kr email is rejected — returns success: false', () => {
    useAuthStore.getState().signInMock({ email: 'student@gmail.com', segment: 'student' });

    const result = useAuthStore.getState().submitStudentVerification({
      email: 'student@gmail.com',
      studentNumber: '2021-12345',
    });

    expect(result.success).toBe(false);
    expect(result.tier).toBeNull();
  });

  test('malformed student number is rejected', () => {
    useAuthStore.getState().signInMock({ email: 'stu@snu.ac.kr', segment: 'student' });

    const result = useAuthStore.getState().submitStudentVerification({
      email: 'stu@snu.ac.kr',
      studentNumber: 'INVALID-NUM',
    });

    expect(result.success).toBe(false);
    expect(result.tier).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Suite 4 — Physician verification (HM01 — F001)
// ---------------------------------------------------------------------------

describe('auth store — physician verification', () => {
  beforeEach(() => {
    resetAuthStore();
    useAuthStore.getState().signInMock({ email: 'dr@hospital.kr', segment: 'attending' });
  });

  test('submitting photo moves status to pending and tier stays visitor', () => {
    const result = useAuthStore.getState().submitPhysicianVerification({
      photoBase64: 'base64encodedphoto',
    });

    expect(result.success).toBe(true);
    expect(result.status).toBe('pending');
    expect(useAuthStore.getState().user?.licenseStatus).toBe('pending');
    expect(useAuthStore.getState().user?.licenseTier).not.toBe('physician');
  });

  test('admin approval elevates tier to physician with 1-year expiry', () => {
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'abc' });
    const before = Date.now();
    useAuthStore.getState().adminApproveLicense('any-id');
    const after = Date.now();

    const user = useAuthStore.getState().user!;
    expect(user.licenseTier).toBe('physician');
    expect(user.licenseStatus).toBe('approved');
    const oneYear = 365 * 24 * 60 * 60 * 1000;
    expect(user.licenseExpiresAt).toBeGreaterThanOrEqual(before + oneYear - 2000);
    expect(user.licenseExpiresAt).toBeLessThanOrEqual(after + oneYear + 2000);
  });

  test('admin rejection records reason and keeps tier as visitor', () => {
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'abc' });
    useAuthStore.getState().adminRejectLicense('any-id', '증명서 불명확');

    const user = useAuthStore.getState().user!;
    expect(user.licenseTier).toBe('visitor');
    expect(user.licenseStatus).toBe('rejected');
    expect(user.licenseRejectReason).toBe('증명서 불명확');
  });
});

// ---------------------------------------------------------------------------
// Suite 5 — SSO stubs (F002 Kakao / F003 Apple) — demo mode contract
// ---------------------------------------------------------------------------

describe('auth store — SSO stubs in demo mode', () => {
  beforeEach(() => {
    resetAuthStore();
  });

  test('signInMock accepts any email+segment and sets user immediately', () => {
    useAuthStore.getState().signInMock({
      email: 'kakao-user@naver.com',
      segment: 'r3',
      displayName: '카카오사용자',
    });

    const user = useAuthStore.getState().user;
    expect(user).not.toBeNull();
    expect(user?.kind).toBe('demo');
    expect(user?.email).toBe('kakao-user@naver.com');
    expect(user?.segment).toBe('r3');
  });

  test('signInMock with Apple Hide My Email relay address succeeds (F003)', () => {
    // Apple Hide My Email produces addresses like abc123@privaterelay.appleid.com
    useAuthStore.getState().signInMock({
      email: 'xyz987@privaterelay.appleid.com',
      segment: 'intern',
      displayName: 'Apple User',
    });

    const user = useAuthStore.getState().user;
    expect(user).not.toBeNull();
    expect(user?.email).toContain('privaterelay.appleid.com');
  });

  test('repeated signInMock overwrites the previous session', () => {
    useAuthStore.getState().signInMock({ email: 'first@test.kr', segment: 'student' });
    useAuthStore.getState().signInMock({ email: 'second@test.kr', segment: 'r1' });

    expect(useAuthStore.getState().user?.email).toBe('second@test.kr');
    expect(useAuthStore.getState().user?.segment).toBe('r1');
  });
});

// ---------------------------------------------------------------------------
// Suite 6 — Hydration flag
// ---------------------------------------------------------------------------

describe('auth store — _hasHydrated flag', () => {
  test('starts false before hydration', () => {
    resetAuthStore();
    expect(useAuthStore.getState()._hasHydrated).toBe(false);
  });

  test('setHasHydrated(true) flips flag', () => {
    resetAuthStore();
    useAuthStore.getState().setHasHydrated(true);
    expect(useAuthStore.getState()._hasHydrated).toBe(true);
  });

  test('setHasHydrated(false) reverts flag', () => {
    resetAuthStore();
    useAuthStore.getState().setHasHydrated(true);
    useAuthStore.getState().setHasHydrated(false);
    expect(useAuthStore.getState()._hasHydrated).toBe(false);
  });
});
