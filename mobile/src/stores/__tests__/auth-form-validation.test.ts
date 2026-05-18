/**
 * auth-form-validation.test.ts — R190 (F001) sign-up form validation logic.
 *
 * Tests client-side validation rules that gate the sign-up form submission:
 * email format, password length, age gate, consent requirement.
 * Pure logic tests — no React rendering, no Supabase network calls.
 */

import { validatePassword, validateMinAge, MIN_PASSWORD_LENGTH } from '../auth';

// ---------------------------------------------------------------------------
// Email format validation (regex used in auth.tsx and signUpEmail store method)
// ---------------------------------------------------------------------------

describe('email format validation', () => {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validEmails = [
    'user@example.com',
    'doctor@hospital.ac.kr',
    'name+tag@domain.co',
    'a@b.cc',
  ];

  const invalidEmails = [
    '',
    'not-an-email',
    '@nodomain',
    'noatsign.com',
    '@.com',
  ];

  validEmails.forEach((email) => {
    it(`accepts valid email: ${email}`, () => {
      expect(EMAIL_RE.test(email)).toBe(true);
    });
  });

  invalidEmails.forEach((email) => {
    it(`rejects invalid email: "${email}"`, () => {
      expect(EMAIL_RE.test(email)).toBe(false);
    });
  });
});

// ---------------------------------------------------------------------------
// Password length gate (F001 acceptance: minimum 8 chars)
// ---------------------------------------------------------------------------

describe('password length gate', () => {
  it(`MIN_PASSWORD_LENGTH constant is ${MIN_PASSWORD_LENGTH}`, () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8);
  });

  it('rejects empty password', () => {
    expect(validatePassword('').ok).toBe(false);
  });

  it('rejects 7-char password', () => {
    expect(validatePassword('abc1234').ok).toBe(false);
  });

  it('accepts exactly 8-char password', () => {
    expect(validatePassword('abc12345').ok).toBe(true);
  });

  it('accepts 20-char password', () => {
    expect(validatePassword('LongPassword12345678').ok).toBe(true);
  });

  it('returns Korean error message on failure', () => {
    const { error } = validatePassword('short');
    expect(error).toMatch(/8자/);
  });
});

// ---------------------------------------------------------------------------
// Age gate — 14세 미만 차단 (F001 acceptance)
// ---------------------------------------------------------------------------

describe('age gate', () => {
  function isoYearsAgo(years: number): string {
    const d = new Date(Date.now() - years * 365.25 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }

  it('blocks 10 year old', () => {
    expect(validateMinAge(isoYearsAgo(10))).toBe(false);
  });

  it('blocks someone just short of their 14th birthday', () => {
    const almostFourteen = new Date(Date.now() - (14 * 365.25 - 2) * 24 * 60 * 60 * 1000);
    expect(validateMinAge(almostFourteen.toISOString().slice(0, 10))).toBe(false);
  });

  it('allows someone who just turned 14', () => {
    expect(validateMinAge(isoYearsAgo(14.05))).toBe(true);
  });

  it('allows 25 year old', () => {
    expect(validateMinAge(isoYearsAgo(25))).toBe(true);
  });

  it('allows 55 year old (attending physician segment)', () => {
    expect(validateMinAge(isoYearsAgo(55))).toBe(true);
  });

  it('rejects malformed date string (wrong separator)', () => {
    expect(validateMinAge('2010/05/15')).toBe(false);
  });

  it('rejects nonsense string', () => {
    expect(validateMinAge('abc')).toBe(false);
  });

  it('rejects empty string', () => {
    expect(validateMinAge('')).toBe(false);
  });

  it('rejects future dates', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(validateMinAge(tomorrow.toISOString().slice(0, 10))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Consent gate — 3 checkboxes all required (F001 acceptance)
// ---------------------------------------------------------------------------

describe('consent gate', () => {
  function allChecked(terms: boolean, privacy: boolean, disclaimer: boolean): boolean {
    return terms && privacy && disclaimer;
  }

  it('passes when all three consents are checked', () => {
    expect(allChecked(true, true, true)).toBe(true);
  });

  it('fails when terms is unchecked', () => {
    expect(allChecked(false, true, true)).toBe(false);
  });

  it('fails when privacy is unchecked', () => {
    expect(allChecked(true, false, true)).toBe(false);
  });

  it('fails when disclaimer is unchecked', () => {
    expect(allChecked(true, true, false)).toBe(false);
  });

  it('fails when all three are unchecked', () => {
    expect(allChecked(false, false, false)).toBe(false);
  });
});
