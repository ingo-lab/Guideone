/**
 * passwordReset.ts — pure helpers for the Supabase password flows (R211).
 *
 * Keeping the cross-platform redirect URL + password-form validation out of
 * the screen components makes them unit-testable without rendering. Every
 * consumer is gated behind `isSupabaseConfigured`; these helpers are pure and
 * have no Supabase dependency of their own.
 */

import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

/** Route the recovery / deep link lands on. */
export const RESET_PASSWORD_PATH = '/reset-password';

/** Minimum password length enforced client-side (Supabase default is 6). */
export const MIN_RESET_PASSWORD_LENGTH = 8;

/**
 * Compute the `redirectTo` URL passed to
 * `supabase.auth.resetPasswordForEmail(email, { redirectTo })`.
 *
 * - Web: `${window.location.origin}/reset-password` so the recovery link
 *   re-opens the running SPA, where the Supabase web client (detectSessionInUrl)
 *   parses the hash and emits a PASSWORD_RECOVERY event.
 * - Native: an `expo-linking` deep link (scheme://reset-password) so the email
 *   link re-opens the app on the reset screen.
 *
 * The user must allowlist the returned URL(s) in Supabase Auth → URL
 * Configuration → Redirect URLs.
 */
export function getResetRedirectUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${RESET_PASSWORD_PATH}`;
  }
  // Native (or web without a window, e.g. SSR/tests) → app deep link.
  return Linking.createURL(RESET_PASSWORD_PATH);
}

export type PasswordValidationError = 'empty' | 'weak' | 'mismatch';

/**
 * Validate a new-password / confirm pair for the reset & change screens.
 * Returns `null` when valid, otherwise the first failing reason so the screen
 * can map it to an i18n key.
 */
export function validateNewPassword(
  password: string,
  confirm: string,
): PasswordValidationError | null {
  if (!password || !confirm) return 'empty';
  if (password.length < MIN_RESET_PASSWORD_LENGTH) return 'weak';
  if (password !== confirm) return 'mismatch';
  return null;
}
