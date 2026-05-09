/**
 * Round 114 — aliasGuard unit tests
 *
 * Verifies:
 *   - PHI inputs are correctly rejected (isPhiSafeAlias → false)
 *   - Valid alias formats pass (isPhiSafeAlias → true)
 *   - redactPhi replaces PHI patterns with placeholders
 *   - phiRejectionReason returns a non-empty Korean string on PHI
 */

import {
  isPhiSafeAlias,
  phiRejectionReason,
  redactPhi,
} from '../aliasGuard';

// ---------------------------------------------------------------------------
// PHI inputs — must be REJECTED
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — PHI rejection', () => {
  const PHI_INPUTS = [
    // Korean names
    '홍길동',
    '김민준',
    '이수지',
    '박철수 폐렴',
    '강지은 #심부전',

    // Resident registration numbers
    '900101-1234567',
    '831205-2345678',

    // Phone numbers
    '010-1234-5678',
    '031-456-7890',
    '02-1234-5678',

    // Long Korean text (likely name/address)
    '안녕하세요저는홍길동입니다',
    '서울특별시강남구',
  ];

  test.each(PHI_INPUTS)('rejects PHI: %s', (input) => {
    expect(isPhiSafeAlias(input)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Safe alias inputs — must PASS
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — safe alias acceptance', () => {
  const SAFE_INPUTS = [
    '침대7 ㅎ #pneumonia',
    '23 ㄱ #심부전',
    'A12 ㅂ #CKD',
    '침대7',
    '#폐렴',
    'Bed 12',
    '301호 #당뇨',
    'B7',
    '',           // empty is safe (no input)
    '   ',        // whitespace-only is safe
    'ㅎ #CAP',
    '12ㄱ',
    'bed23 #stroke',
  ];

  test.each(SAFE_INPUTS)('accepts safe alias: %s', (input) => {
    expect(isPhiSafeAlias(input)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// phiRejectionReason
// ---------------------------------------------------------------------------

describe('phiRejectionReason', () => {
  it('returns a non-empty Korean string for Korean name', () => {
    const reason = phiRejectionReason('홍길동');
    expect(typeof reason).toBe('string');
    expect(reason.length).toBeGreaterThan(0);
  });

  it('returns a reason for RRN', () => {
    const reason = phiRejectionReason('900101-1234567');
    expect(reason).toMatch(/주민/);
  });

  it('returns a reason for phone number', () => {
    const reason = phiRejectionReason('010-1234-5678');
    expect(reason).toMatch(/전화/);
  });
});

// ---------------------------------------------------------------------------
// redactPhi
// ---------------------------------------------------------------------------

describe('redactPhi', () => {
  it('redacts RRN', () => {
    const result = redactPhi('900101-1234567 님 입원');
    expect(result).not.toContain('900101-1234567');
    expect(result).toContain('[');
  });

  it('redacts phone number', () => {
    const result = redactPhi('연락처 010-1234-5678');
    expect(result).not.toContain('010-1234-5678');
  });

  it('leaves safe alias unchanged', () => {
    const safe = '침대7 ㅎ #pneumonia';
    expect(redactPhi(safe)).toBe(safe);
  });

  it('handles empty string', () => {
    expect(redactPhi('')).toBe('');
  });
});
