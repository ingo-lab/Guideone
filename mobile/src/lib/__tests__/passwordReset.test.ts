/**
 * passwordReset.test.ts — pure-logic tests for the R211 password helpers.
 *
 * Covers:
 *   - validateNewPassword: empty / weak / mismatch / valid
 *   - getResetRedirectUrl: web (window.origin) vs native (deep link)
 *
 * No rendering; deterministic. Platform + expo-linking are mocked locally so
 * both branches of the cross-platform redirect helper are exercised.
 */

// ---------------------------------------------------------------------------
// Mock expo-linking (jest-expo provides a real one, but we want a deterministic
// scheme for the native-branch assertion).
// ---------------------------------------------------------------------------
jest.mock('expo-linking', () => ({
  createURL: (path: string) => `guideone://${path.replace(/^\//, '')}`,
}));

// Controllable Platform.OS for the two branches.
let mockPlatformOS = 'ios';
jest.mock('react-native', () => ({
  get Platform() {
    return { get OS() { return mockPlatformOS; } };
  },
}));

import {
  MIN_RESET_PASSWORD_LENGTH,
  RESET_PASSWORD_PATH,
  getResetRedirectUrl,
  validateNewPassword,
} from '../passwordReset';

// ---------------------------------------------------------------------------
// validateNewPassword
// ---------------------------------------------------------------------------
describe('validateNewPassword', () => {
  test('returns "empty" when either field is blank', () => {
    expect(validateNewPassword('', '')).toBe('empty');
    expect(validateNewPassword('abcdefgh', '')).toBe('empty');
    expect(validateNewPassword('', 'abcdefgh')).toBe('empty');
  });

  test('returns "weak" when password is shorter than the minimum', () => {
    const short = 'a'.repeat(MIN_RESET_PASSWORD_LENGTH - 1);
    expect(validateNewPassword(short, short)).toBe('weak');
  });

  test('returns "mismatch" when the two fields differ', () => {
    expect(validateNewPassword('abcdefgh', 'abcdefgX')).toBe('mismatch');
  });

  test('returns null for a valid matching password at the minimum length', () => {
    const ok = 'a'.repeat(MIN_RESET_PASSWORD_LENGTH);
    expect(validateNewPassword(ok, ok)).toBeNull();
  });

  test('weak takes precedence over mismatch (length checked first)', () => {
    // Both too short AND mismatched → reports weak (the safer message).
    expect(validateNewPassword('abc', 'xyz')).toBe('weak');
  });

  test('minimum length is 8 (matches Supabase password policy in this app)', () => {
    expect(MIN_RESET_PASSWORD_LENGTH).toBe(8);
  });
});

// ---------------------------------------------------------------------------
// getResetRedirectUrl
// ---------------------------------------------------------------------------
describe('getResetRedirectUrl', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;

  afterEach(() => {
    mockPlatformOS = 'ios';
    if (originalWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = originalWindow;
    }
  });

  test('web: uses window.location.origin + /reset-password', () => {
    mockPlatformOS = 'web';
    (globalThis as { window?: unknown }).window = {
      location: { origin: 'https://guideone.app' },
    };
    expect(getResetRedirectUrl()).toBe('https://guideone.app/reset-password');
  });

  test('native (ios): uses the expo-linking deep link', () => {
    mockPlatformOS = 'ios';
    expect(getResetRedirectUrl()).toBe('guideone://reset-password');
  });

  test('native (android): uses the expo-linking deep link', () => {
    mockPlatformOS = 'android';
    expect(getResetRedirectUrl()).toBe('guideone://reset-password');
  });

  test('web without a window falls back to the deep link (SSR/test safety)', () => {
    mockPlatformOS = 'web';
    delete (globalThis as { window?: unknown }).window;
    expect(getResetRedirectUrl()).toBe('guideone://reset-password');
  });

  test('RESET_PASSWORD_PATH is the /reset-password route', () => {
    expect(RESET_PASSWORD_PATH).toBe('/reset-password');
  });
});
