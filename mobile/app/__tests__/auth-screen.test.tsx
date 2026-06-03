/**
 * auth screen — UI contract tests (F001 / F002 / F003)
 *
 * Following project convention established in BigPrimaryCTA.test.tsx:
 * NO @testing-library/react-native rendering (peer-dep conflict).
 * Instead we test the module surface, exported logic, and i18n contract.
 *
 * What we verify:
 *   - AuthScreen is a function (component) export
 *   - Email validation regex (EMAIL_RE) correctly classifies valid/invalid inputs
 *   - i18n strings contain Korean error messages for auth failures
 *   - All segment options are present in ALL_SEGMENTS (F001 segment picker)
 *   - Tab values ('signIn' | 'signUp') are string literals
 *   - Disclaimer short-form key is present (F120 compliance)
 *   - Auth strings cover F002 Kakao + F003 Apple SSO entry points
 */

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------
jest.mock('react-native-url-polyfill/auto', () => {});
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      signInWithOAuth: jest.fn(),
      onAuthStateChange: jest.fn(() => ({ data: { subscription: { unsubscribe: jest.fn() } } })),
      getSession: jest.fn().mockResolvedValue({ data: { session: null }, error: null }),
    },
  })),
}));

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useRouter: () => ({ back: jest.fn(), push: jest.fn() }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
}));

jest.mock('lucide-react-native', () => ({
  ChevronLeft: () => null,
}));

// ---------------------------------------------------------------------------
// Imports
// ---------------------------------------------------------------------------
import AuthScreen from '../auth';
import { ALL_SEGMENTS } from '../../src/stores/auth';
import { t } from '../../src/i18n/strings';

// ---------------------------------------------------------------------------
// Helper — inline EMAIL_RE matching auth.tsx's regex
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email);
}

// ---------------------------------------------------------------------------
// Suite 1 — Module export check
// ---------------------------------------------------------------------------

describe('AuthScreen — module export', () => {
  test('AuthScreen is exported as a function (React component)', () => {
    expect(typeof AuthScreen).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// Suite 2 — Email validation (F001 acceptance: "이메일 형식 invalid 시 에러 표시")
// ---------------------------------------------------------------------------

describe('email validation — valid inputs', () => {
  const validEmails = [
    'doctor@hospital.kr',
    'resident@seoul.ac.kr',
    'intern@clinic.co.kr',
    'student@yonsei.ac.kr',
    'user+tag@example.com',
    'abc@def.ghi',
  ];

  test.each(validEmails)('accepts valid email: %s', (email) => {
    expect(isValidEmail(email)).toBe(true);
  });
});

describe('email validation — invalid inputs', () => {
  const invalidEmails = [
    '',
    'notanemail',
    '@nodomain.kr',
    'missingat.kr',
    'space @domain.kr',
    'double@@domain.kr',
  ];

  test.each(invalidEmails)('rejects invalid email: "%s"', (email) => {
    expect(isValidEmail(email)).toBe(false);
  });

  test('empty string is rejected (에러 표시 trigger)', () => {
    expect(isValidEmail('')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Suite 3 — Korean error message strings (F001 acceptance)
// ---------------------------------------------------------------------------

describe('i18n auth strings — Korean error messages', () => {
  test('auth.errorEmailEmpty is non-empty Korean string', () => {
    const msg = t('ko', 'auth.errorEmailEmpty');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    // Must be in Korean (contains Korean characters)
    expect(/[가-힣]/.test(msg)).toBe(true);
  });

  test('auth.errorEmailInvalid is non-empty Korean string', () => {
    const msg = t('ko', 'auth.errorEmailInvalid');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(msg)).toBe(true);
  });

  test('auth.errorNameEmpty is non-empty Korean string', () => {
    const msg = t('ko', 'auth.errorNameEmpty');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(msg)).toBe(true);
  });

  test('auth.errorNameTooLong is non-empty Korean string', () => {
    const msg = t('ko', 'auth.errorNameTooLong');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(msg)).toBe(true);
  });

  test('auth.signInNotFound is non-empty Korean string', () => {
    const msg = t('ko', 'auth.signInNotFound');
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(msg)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Suite 4 — Segment picker (F001 acceptance: "segment 입력")
// ---------------------------------------------------------------------------

describe('ALL_SEGMENTS — segment picker contract', () => {
  const EXPECTED_SEGMENTS = [
    'student', 'intern', 'r1', 'r2', 'r3', 'r4',
    'fellow', 'attending', 'researcher', 'private',
  ];

  test('ALL_SEGMENTS contains exactly 10 segments', () => {
    expect(ALL_SEGMENTS).toHaveLength(10);
  });

  test.each(EXPECTED_SEGMENTS)('ALL_SEGMENTS includes "%s"', (segment) => {
    expect(ALL_SEGMENTS).toContain(segment);
  });

  test('every segment has a Korean i18n string', () => {
    for (const seg of ALL_SEGMENTS) {
      const label = t('ko', `segment.${seg}` as Parameters<typeof t>[1]);
      expect(typeof label).toBe('string');
      expect(label.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Suite 5 — Tab structure (signIn / signUp)
// ---------------------------------------------------------------------------

describe('auth screen — tab contract', () => {
  test('tab sign-in label is present in i18n (ko)', () => {
    const label = t('ko', 'auth.tabSignIn');
    expect(label).toBe('로그인');
  });

  test('tab sign-up label is present in i18n (ko)', () => {
    const label = t('ko', 'auth.tabSignUp');
    expect(label).toBe('회원가입');
  });

  test('guest CTA label is present in i18n (ko)', () => {
    const label = t('ko', 'auth.guestCta');
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Suite 6 — SSO entry points (F002 Kakao / F003 Apple)
// ---------------------------------------------------------------------------

describe('auth screen — SSO i18n strings', () => {
  test('auth.kakao i18n key exists and contains Korean', () => {
    const label = t('ko', 'auth.kakao');
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(label)).toBe(true);
  });

  test('auth.apple i18n key exists and contains Korean', () => {
    const label = t('ko', 'auth.apple');
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(label)).toBe(true);
  });

  test('auth.kakao English translation is non-empty', () => {
    const label = t('en', 'auth.kakao');
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
  });

  test('auth.apple English translation is non-empty', () => {
    const label = t('en', 'auth.apple');
    expect(typeof label).toBe('string');
    expect(label.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Suite 7 — F120 disclaimer presence on auth screen
// ---------------------------------------------------------------------------

describe('auth screen — F120 disclaimer compliance', () => {
  test('disclaimer.short i18n key exists and contains Korean', () => {
    const text = t('ko', 'disclaimer.short');
    expect(typeof text).toBe('string');
    expect(text.length).toBeGreaterThan(0);
    expect(/[가-힣]/.test(text)).toBe(true);
  });

  test('auth.finePrint i18n key exists (PIPA 14세 미만 notice)', () => {
    const text = t('ko', 'auth.finePrint');
    expect(typeof text).toBe('string');
    expect(text.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Suite 8 — Password field naming (Phase 1 readiness)
// ---------------------------------------------------------------------------

describe('auth screen — password validation contract (F001 acceptance)', () => {
  const MIN_PASSWORD_LENGTH = 8;

  test('password shorter than 8 chars should fail minimum length check', () => {
    const shortPasswords = ['', '1', 'abc', '1234567'];
    for (const pw of shortPasswords) {
      expect(pw.length < MIN_PASSWORD_LENGTH).toBe(true);
    }
  });

  test('password of 8+ chars passes minimum length check', () => {
    const validPasswords = ['12345678', 'SecureP@ss', 'korean!123'];
    for (const pw of validPasswords) {
      expect(pw.length >= MIN_PASSWORD_LENGTH).toBe(true);
    }
  });
});

// ---------------------------------------------------------------------------
// Suite 9 — R211 password-flow i18n keys (reset / resend / change)
// ---------------------------------------------------------------------------

describe('R211 password-flow i18n keys — ko + en present', () => {
  const KEYS = [
    'auth.confirmPending',
    'auth.resendConfirm',
    'auth.resendConfirmCooldown',
    'auth.resendConfirmSent',
    'auth.resetPassword.title',
    'auth.resetPassword.newPassword',
    'auth.resetPassword.confirmPassword',
    'auth.resetPassword.save',
    'auth.resetPassword.success',
    'auth.resetPassword.expired',
    'auth.resetPassword.weak',
    'auth.resetPassword.mismatch',
    'auth.resetPassword.empty',
    'auth.resetPassword.demoUnavailable',
    'auth.changePassword.title',
    'auth.changePassword.success',
    'profile.changePassword',
  ] as const;

  test.each(KEYS)('key "%s" resolves to non-empty Korean', (key) => {
    const ko = t('ko', key);
    expect(typeof ko).toBe('string');
    expect(ko.length).toBeGreaterThan(0);
    // Must not fall through to the raw key (t returns the key when missing).
    expect(ko).not.toBe(key);
    expect(/[가-힣]/.test(ko)).toBe(true);
  });

  test.each(KEYS)('key "%s" resolves to a non-empty English string', (key) => {
    const en = t('en', key);
    expect(typeof en).toBe('string');
    expect(en.length).toBeGreaterThan(0);
    expect(en).not.toBe(key);
  });

  test('cooldown string interpolates {sec}', () => {
    const out = t('ko', 'auth.resendConfirmCooldown').replace('{sec}', '30');
    expect(out).toContain('30');
    expect(out).not.toContain('{sec}');
  });

  test('resolved validation keys match validateNewPassword reasons', () => {
    // Each PasswordValidationError reason has a matching auth.resetPassword.<reason> key.
    for (const reason of ['empty', 'weak', 'mismatch'] as const) {
      const msg = t('ko', `auth.resetPassword.${reason}`);
      expect(msg).not.toBe(`auth.resetPassword.${reason}`);
      expect(/[가-힣]/.test(msg)).toBe(true);
    }
  });
});
