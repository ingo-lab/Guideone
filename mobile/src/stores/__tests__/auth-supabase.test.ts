/**
 * auth-supabase.test.ts — R190 (F001) Supabase email auth unit tests.
 *
 * Tests signUpEmail, signInEmail, sendPasswordReset, signOut with a fully
 * mocked @/lib/supabase module. No network calls are made.
 *
 * Strategy: mock `@/lib/supabase` (the singleton module) rather than
 * `@supabase/supabase-js` directly, so `auth.ts` sees a non-null `supabase`
 * client at all times during tests.
 */

// ---------------------------------------------------------------------------
// Mock @/lib/supabase before any imports — jest.mock is hoisted
// ---------------------------------------------------------------------------

const mockSignUp = jest.fn();
const mockSignInWithPassword = jest.fn();
const mockSignOut = jest.fn();
const mockResetPasswordForEmail = jest.fn();
const mockOnAuthStateChange = jest.fn(() => ({
  data: { subscription: { unsubscribe: jest.fn() } },
}));

// Mock the supabase module via relative path.
// auth.ts uses getSupabase() (a function call) rather than the module-level
// `supabase` constant, so the mock is intercepted correctly at call time.
jest.mock('../../lib/supabase', () => ({
  supabase: null, // constant — not used by store actions
  getSupabase: jest.fn(() => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
      resetPasswordForEmail: mockResetPasswordForEmail,
      onAuthStateChange: mockOnAuthStateChange,
    },
  })),
  requireSupabase: jest.fn(() => ({
    auth: {
      signUp: mockSignUp,
      signInWithPassword: mockSignInWithPassword,
      signOut: mockSignOut,
      resetPasswordForEmail: mockResetPasswordForEmail,
      onAuthStateChange: mockOnAuthStateChange,
    },
  })),
  isSupabaseConfigured: true,
}));

import { useAuthStore, validatePassword, validateMinAge } from '../auth';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const VALID_SIGNUP_PARAMS = {
  email: 'doctor@example.com',
  password: 'SecurePass123',
  segment: 'r1' as const,
  displayName: '테스트닥터',
  birthdateIso: '1990-05-15',
  consentsAllChecked: true,
};

beforeEach(() => {
  useAuthStore.setState({ user: null });
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// validatePassword — exported utility
// ---------------------------------------------------------------------------

describe('validatePassword', () => {
  it('rejects passwords shorter than 8 characters', () => {
    expect(validatePassword('short').ok).toBe(false);
    expect(validatePassword('1234567').ok).toBe(false);
  });

  it('accepts passwords with exactly 8 characters', () => {
    expect(validatePassword('12345678').ok).toBe(true);
  });

  it('accepts longer passwords', () => {
    expect(validatePassword('SuperSecure!99').ok).toBe(true);
  });

  it('returns a Korean error message on failure', () => {
    const result = validatePassword('abc');
    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/8자/);
  });
});

// ---------------------------------------------------------------------------
// validateMinAge — exported utility
// ---------------------------------------------------------------------------

describe('validateMinAge', () => {
  it('blocks users under 14', () => {
    const thirteenAgo = new Date(Date.now() - 13 * 365.25 * 24 * 60 * 60 * 1000);
    expect(validateMinAge(thirteenAgo.toISOString().slice(0, 10))).toBe(false);
  });

  it('allows users who are 14 or older', () => {
    const fourteenAgo = new Date(Date.now() - 14.1 * 365.25 * 24 * 60 * 60 * 1000);
    expect(validateMinAge(fourteenAgo.toISOString().slice(0, 10))).toBe(true);
  });

  it('allows adults', () => {
    expect(validateMinAge('1995-01-01')).toBe(true);
  });

  it('returns false for invalid date strings', () => {
    expect(validateMinAge('not-a-date')).toBe(false);
    expect(validateMinAge('')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// signUpEmail
// ---------------------------------------------------------------------------

describe('signUpEmail', () => {
  it('returns email_invalid for bad email format', async () => {
    const result = await useAuthStore.getState().signUpEmail({
      ...VALID_SIGNUP_PARAMS,
      email: 'not-an-email',
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('email_invalid');
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('returns password_too_short for passwords under 8 chars', async () => {
    const result = await useAuthStore.getState().signUpEmail({
      ...VALID_SIGNUP_PARAMS,
      password: 'abc',
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('password_too_short');
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('returns age_too_young for under-14 birthdate', async () => {
    const tenYearsAgo = new Date(Date.now() - 10 * 365.25 * 24 * 60 * 60 * 1000);
    const result = await useAuthStore.getState().signUpEmail({
      ...VALID_SIGNUP_PARAMS,
      birthdateIso: tenYearsAgo.toISOString().slice(0, 10),
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('age_too_young');
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('returns consents_incomplete when consentsAllChecked is false', async () => {
    const result = await useAuthStore.getState().signUpEmail({
      ...VALID_SIGNUP_PARAMS,
      consentsAllChecked: false,
    });
    expect(result.success).toBe(false);
    expect(result.error).toBe('consents_incomplete');
    expect(mockSignUp).not.toHaveBeenCalled();
  });

  it('calls supabase.auth.signUp with correct params on valid input', async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });

    const result = await useAuthStore.getState().signUpEmail(VALID_SIGNUP_PARAMS);

    expect(result.success).toBe(true);
    expect(mockSignUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'doctor@example.com',
        password: 'SecurePass123',
      }),
    );
  });

  it('does NOT sign the user in after sign-up (awaiting email verification)', async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });
    await useAuthStore.getState().signUpEmail(VALID_SIGNUP_PARAMS);
    // store user stays null — user must verify email first
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('returns email_taken when Supabase returns already-registered error', async () => {
    mockSignUp.mockResolvedValueOnce({
      error: { message: 'User already registered' },
    });
    const result = await useAuthStore.getState().signUpEmail(VALID_SIGNUP_PARAMS);
    expect(result.success).toBe(false);
    expect(result.error).toBe('email_taken');
  });

  it('returns unknown for unexpected Supabase errors', async () => {
    mockSignUp.mockResolvedValueOnce({
      error: { message: 'network timeout' },
    });
    const result = await useAuthStore.getState().signUpEmail(VALID_SIGNUP_PARAMS);
    expect(result.success).toBe(false);
    expect(result.error).toBe('unknown');
  });

  it('trims whitespace from email before sign-up', async () => {
    mockSignUp.mockResolvedValueOnce({ error: null });
    await useAuthStore.getState().signUpEmail({
      ...VALID_SIGNUP_PARAMS,
      email: '  doctor@example.com  ',
    });
    expect(mockSignUp).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'doctor@example.com' }),
    );
  });
});

// ---------------------------------------------------------------------------
// signInEmail
// ---------------------------------------------------------------------------

describe('signInEmail', () => {
  it('returns email_invalid for bad email format', async () => {
    const result = await useAuthStore.getState().signInEmail('bad-email', 'somepassword');
    expect(result.success).toBe(false);
    expect(result.error).toBe('email_invalid');
    expect(mockSignInWithPassword).not.toHaveBeenCalled();
  });

  it('sets user to AuthedUser on successful sign-in', async () => {
    const mockUser = {
      id: 'uuid-doctor-123',
      email: 'doctor@example.com',
      confirmed_at: '2026-05-18T10:00:00Z',
      user_metadata: { segment: 'r1', display_name: '테스트닥터' },
    };
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { session: { user: mockUser }, user: mockUser },
      error: null,
    });

    const result = await useAuthStore.getState().signInEmail('doctor@example.com', 'password123');

    expect(result.success).toBe(true);
    const user = useAuthStore.getState().user;
    expect(user?.kind).toBe('authed');
    if (user?.kind === 'authed') {
      expect(user.supabaseId).toBe('uuid-doctor-123');
      expect(user.emailVerified).toBe(true);
      expect(user.segment).toBe('r1');
      expect(user.displayName).toBe('테스트닥터');
    }
  });

  it('returns invalid_credentials for wrong password', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: { message: 'Invalid login credentials' },
    });
    const result = await useAuthStore.getState().signInEmail('doctor@example.com', 'wrongpass');
    expect(result.success).toBe(false);
    expect(result.error).toBe('invalid_credentials');
  });

  it('returns email_not_confirmed when email not yet verified', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: { message: 'Email not confirmed' },
    });
    const result = await useAuthStore.getState().signInEmail('doctor@example.com', 'somepass123');
    expect(result.success).toBe(false);
    expect(result.error).toBe('email_not_confirmed');
    expect(result.message).toMatch(/인증/);
  });

  it('returns unknown for unrecognised Supabase errors', async () => {
    mockSignInWithPassword.mockResolvedValueOnce({
      data: { session: null, user: null },
      error: { message: 'server error 500' },
    });
    const result = await useAuthStore.getState().signInEmail('doctor@example.com', 'pass12345');
    expect(result.success).toBe(false);
    expect(result.error).toBe('unknown');
  });
});

// ---------------------------------------------------------------------------
// signOut
// ---------------------------------------------------------------------------

describe('signOut', () => {
  it('clears user from store for demo users', () => {
    useAuthStore.setState({ user: { kind: 'demo', email: 'demo@test.com', segment: 'student' } });
    useAuthStore.getState().signOut();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('calls supabase.auth.signOut when user is authed', () => {
    mockSignOut.mockResolvedValueOnce({ error: null });
    useAuthStore.setState({
      user: {
        kind: 'authed',
        supabaseId: 'uuid-abc',
        email: 'doctor@example.com',
        emailVerified: true,
        segment: 'r1',
      },
    });
    useAuthStore.getState().signOut();
    expect(mockSignOut).toHaveBeenCalled();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('does NOT call supabase.auth.signOut for demo user', () => {
    useAuthStore.setState({ user: { kind: 'demo', email: 'demo@local', segment: 'student' } });
    useAuthStore.getState().signOut();
    expect(mockSignOut).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// sendPasswordReset
// ---------------------------------------------------------------------------

describe('sendPasswordReset', () => {
  it('calls supabase.auth.resetPasswordForEmail with trimmed email', async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({ error: null });
    const result = await useAuthStore.getState().sendPasswordReset('  doctor@example.com  ');
    expect(result.success).toBe(true);
    expect(mockResetPasswordForEmail).toHaveBeenCalledWith(
      'doctor@example.com',
      expect.objectContaining({ redirectTo: expect.stringContaining('guideone://') }),
    );
  });

  it('returns error object on Supabase failure', async () => {
    mockResetPasswordForEmail.mockResolvedValueOnce({
      error: { message: 'rate limit exceeded' },
    });
    const result = await useAuthStore.getState().sendPasswordReset('doctor@example.com');
    expect(result.success).toBe(false);
    expect(result.error).toBe('unknown');
  });
});
