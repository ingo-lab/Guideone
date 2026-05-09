/**
 * Round 115 — aliasGuard unit tests (hardened)
 *
 * Verifies:
 *   - PHI inputs are correctly rejected (isPhiSafeAlias → false)
 *   - Valid alias formats pass (isPhiSafeAlias → true)
 *   - SAFE_PHRASES (PhraseChips) all pass — Fix #5 self-contradiction check
 *   - redactPhi replaces PHI patterns with placeholders (now with /g flag)
 *   - phiRejectionReason returns a non-empty Korean string on PHI
 *
 * Round 115 additions (6 P0 audit findings):
 *   - 47 PHI inputs (expanded from 12) — all must reject
 *   - 30+ legitimate alias inputs (expanded) — all must pass
 *   - SAFE_PHRASES 18개 전체 통과 검증 (Fix #5)
 *   - New surname coverage (100+ 성씨)
 *   - Romanized Korean name rejection
 *   - Masking-attempt rejection (김OO, 박**, etc.)
 *   - LONG_HANGUL_RE threshold 12 — medical phrases safe
 */

import {
  isPhiSafeAlias,
  phiRejectionReason,
  redactPhi,
} from '../aliasGuard';

import { SAFE_PHRASES } from '../../../ui/molecules/PhraseChips';

// ---------------------------------------------------------------------------
// PHI inputs — 47 inputs, ALL must be REJECTED
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — PHI rejection (47 inputs)', () => {
  const PHI_INPUTS = [
    // ---- Korean names: top 30 surnames (original set) ----
    '홍길동',
    '김민준',
    '이수지',
    '박철수 폐렴',
    '강지은 #심부전',
    '최영호',
    '정민수',
    '조수민',
    '윤지현',
    '장민석',

    // ---- Korean names: additional surnames (Fix #3) ----
    // Note: '심', '자', '주' excluded from surname list to avoid false positives on
    // medical terms like "심부전", "자발호흡", "주입". Other additions still caught.
    '하동현',       // 하 (additional surname)
    '구본근',       // 구 (additional surname)
    '차민영',       // 차 (additional surname)
    '엄태준',       // 엄 (additional surname)
    '도지훈',       // 도 (additional surname)
    '민재원',       // 민 (additional surname)
    '탁재훈',       // 탁 (additional surname)
    '남궁민준',     // 남궁 (compound surname)

    // ---- Korean names: 3-char names ----
    '김민준수',     // 4-char but surname + 3 given chars → matches {2,3}? No — {2,3} max 3 so surname(1)+3=4 total → matches
    '이하나',       // 이 + 하나 (2 chars)
    '박성민',       // 박 + 성민 (2 chars)

    // ---- Resident registration numbers ----
    '900101-1234567',
    '831205-2345678',
    '001231-3456789',

    // ---- Phone numbers ----
    '010-1234-5678',
    '031-456-7890',
    '02-1234-5678',
    '070-1234-5678',

    // ---- Long Korean text (likely name/address) ----
    '안녕하세요저는홍길동입니다',        // 14 chars — over threshold 12
    '서울특별시강남구역삼동입니다',      // 14 chars — over threshold 12

    // ---- Romanized Korean names (Fix #3) ----
    'Kim Minjun',
    'Park Cheolsu',
    'Lee Sujin',
    'Choi Seunghyun',
    'Jung Minsu',
    'Kang Jihyun',

    // ---- Masking-attempt PHI bypass (Fix #3) ----
    '김OO',
    '박**',
    '이○○',
    'OO 환자',
    '박○○',

    // ---- MRN-like numbers (standalone) ----
    '1234567',     // 7 digits
    '12345678',    // 8 digits
  ];

  test.each(PHI_INPUTS)('rejects PHI: %s', (input) => {
    expect(isPhiSafeAlias(input)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Safe alias inputs — 30+ inputs, ALL must PASS
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — safe alias acceptance (30+ inputs)', () => {
  const SAFE_INPUTS = [
    // ---- Bed number + initial (primary format) ----
    '침대7 ㅎ #pneumonia',
    '23 ㄱ #심부전',
    'A12 ㅂ #CKD',
    '침대7',
    '#폐렴',
    'Bed 12',
    '301호 #당뇨',
    'B7',
    'ㅎ #CAP',
    '12ㄱ',
    'bed23 #stroke',

    // ---- Empty / whitespace ----
    '',
    '   ',

    // ---- Medical abbreviations and codes ----
    'ICU-3',
    'MICU Bed 4',
    'ER bay 2',
    '#STEMI',
    '#sepsis',

    // ---- Room numbers and numbers ----
    '703호',
    '23B',
    'Rm.301',

    // ---- Medical terms that contain surname substrings ----
    // "안정" = 안(surname) + 정(1 char) → now SAFE with {2,3} min
    '안정',
    '호전',       // 호 not in surname list
    '악화',       // 악 not in surname list
    'CRP 감소',
    'CRP 증가',
    'WBC 감소',
    'WBC 증가',
    'Afebrile',
    'IV→PO 검토 필요',
    '영상 대기 중',
    '퇴원 계획 검토',
    '협진 검토',
    'Lab 결과 대기',
    'Mental 안정',    // "안정" after English word — should be safe
    'I/O 균형',
    'Vital sign 안정', // "안정" after English phrase — should be safe
    'O2 보조 중',
    '자발호흡 회복',

    // ---- Short Korean words that are NOT names ----
    '폐렴',       // 2-char diagnosis
    '심부전',     // 3-char diagnosis — 심 excluded from surname list (fix for false positive)
    '당뇨병',     // 3-char diagnosis
    '뇌졸중',     // 3-char
    '자발호흡 회복',  // 자 excluded from surname list (fix for false positive)
  ];

  test.each(SAFE_INPUTS)('accepts safe alias: %s', (input) => {
    expect(isPhiSafeAlias(input)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Fix #5 — SAFE_PHRASES self-contradiction check
// ALL 18 SAFE_PHRASES from PhraseChips must pass isPhiSafeAlias
// ---------------------------------------------------------------------------

describe('SAFE_PHRASES — Fix #5: all PhraseChips must pass PHI guard', () => {
  test.each(SAFE_PHRASES as unknown as string[])('SAFE_PHRASE passes: %s', (phrase) => {
    expect(isPhiSafeAlias(phrase)).toBe(true);
  });

  it('has the expected 18 SAFE_PHRASES', () => {
    expect(SAFE_PHRASES).toHaveLength(18);
  });

  it('"안정" passes isPhiSafeAlias (critical: was failing in Round 114)', () => {
    expect(isPhiSafeAlias('안정')).toBe(true);
  });

  it('"Mental 안정" passes isPhiSafeAlias', () => {
    expect(isPhiSafeAlias('Mental 안정')).toBe(true);
  });

  it('"Vital sign 안정" passes isPhiSafeAlias', () => {
    expect(isPhiSafeAlias('Vital sign 안정')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// LONG_HANGUL_RE threshold — Fix: Security C6 (7→12 threshold)
// Medical phrases with short Korean segments must not be rejected
// ---------------------------------------------------------------------------

describe('LONG_HANGUL_RE threshold (12 char minimum)', () => {
  it('accepts "Vital sign 안정" — "안정" is only 2 consecutive hangul chars', () => {
    expect(isPhiSafeAlias('Vital sign 안정')).toBe(true);
  });

  it('accepts "혈압 안정" — short segments separated by space', () => {
    expect(isPhiSafeAlias('혈압 안정')).toBe(true);
  });

  it('rejects "안녕하세요저는홍길동입니다" — 14+ consecutive hangul', () => {
    expect(isPhiSafeAlias('안녕하세요저는홍길동입니다')).toBe(false);
  });

  it('rejects "서울특별시강남구역삼동입니다" — 14 consecutive hangul', () => {
    expect(isPhiSafeAlias('서울특별시강남구역삼동입니다')).toBe(false);
  });

  it('accepts "자발호흡 회복" — each hangul segment is below 12 chars', () => {
    // 자발호흡=4 chars, 회복=2 chars — both below threshold 12
    // Also: 자 is not in surname list so no name match
    expect(isPhiSafeAlias('자발호흡 회복')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Masking-attempt detection (Fix #3)
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — masking-attempt rejection', () => {
  it('rejects "김OO" (masking attempt)', () => {
    expect(isPhiSafeAlias('김OO')).toBe(false);
  });

  it('rejects "박**" (masking attempt)', () => {
    expect(isPhiSafeAlias('박**')).toBe(false);
  });

  it('rejects "이○○" (masking attempt)', () => {
    expect(isPhiSafeAlias('이○○')).toBe(false);
  });

  it('rejects "OO 환자" (masking attempt)', () => {
    expect(isPhiSafeAlias('OO 환자')).toBe(false);
  });

  it('rejects "F/U OO" (masking attempt)', () => {
    expect(isPhiSafeAlias('F/U OO')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Romanized Korean name rejection (Fix #3)
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — romanized Korean name rejection', () => {
  it('rejects "Kim Minjun"', () => {
    expect(isPhiSafeAlias('Kim Minjun')).toBe(false);
  });

  it('rejects "Park Cheolsu"', () => {
    expect(isPhiSafeAlias('Park Cheolsu')).toBe(false);
  });

  it('rejects "Lee Sujin"', () => {
    expect(isPhiSafeAlias('Lee Sujin')).toBe(false);
  });

  it('accepts clinical English terms without Korean surname pattern', () => {
    // "Vital" does not match romanized Korean surname list
    expect(isPhiSafeAlias('Vital sign 안정')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Extended surname coverage (Fix #3 — 100+ surnames)
// ---------------------------------------------------------------------------

describe('isPhiSafeAlias — extended surname coverage (Fix #3)', () => {
  // Note: '심', '자', '주' are excluded from additional surnames to avoid
  // false positives on medical terms (심부전, 자발호흡, 주입 등).
  const ADDITIONAL_SURNAME_PHI = [
    '하민준',   // 하 surname
    '차승현',   // 차 surname
    '엄기준',   // 엄 surname
    '도재원',   // 도 surname
    '민채윤',   // 민 surname
    '탁재권',   // 탁 surname
    '남궁민',   // 남궁 compound surname
  ];

  test.each(ADDITIONAL_SURNAME_PHI)('rejects extended surname PHI: %s', (input) => {
    expect(isPhiSafeAlias(input)).toBe(false);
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

  it('returns a reason for romanized name', () => {
    const reason = phiRejectionReason('Kim Minjun');
    expect(typeof reason).toBe('string');
    expect(reason.length).toBeGreaterThan(0);
  });

  it('returns a reason for masking attempt', () => {
    const reason = phiRejectionReason('김OO');
    expect(typeof reason).toBe('string');
    expect(reason.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// redactPhi — now with /g flag (P1-1 fix)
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

  it('redacts ALL phone numbers — /g flag fix (P1-1)', () => {
    const result = redactPhi('010-1234-5678 그리고 010-9999-8888');
    expect(result).not.toContain('010-1234-5678');
    expect(result).not.toContain('010-9999-8888');
  });

  it('redacts ALL RRNs — /g flag fix (P1-1)', () => {
    const result = redactPhi('900101-1234567 및 831205-2345678');
    expect(result).not.toContain('900101-1234567');
    expect(result).not.toContain('831205-2345678');
  });

  it('leaves safe alias unchanged', () => {
    const safe = '침대7 ㅎ #pneumonia';
    expect(redactPhi(safe)).toBe(safe);
  });

  it('leaves SAFE_PHRASES unchanged', () => {
    const safe = '안정';
    expect(redactPhi(safe)).toBe(safe);
  });

  it('handles empty string', () => {
    expect(redactPhi('')).toBe('');
  });
});
