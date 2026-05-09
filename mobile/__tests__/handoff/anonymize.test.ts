/**
 * HO01 — anonymize.ts unit tests
 *
 * Covers:
 *   - anonymizeName: Korean name consonant replacement
 *   - extractChosung: per-character consonant extraction
 *   - countPhiChars: PHI character audit count
 *   - anonymizeFormValues: full form field anonymization
 */

import {
  anonymizeName,
  anonymizeFormValues,
  countPhiChars,
  extractChosung,
} from '../../src/features/handoff/anonymize';

// ---------------------------------------------------------------------------
// extractChosung
// ---------------------------------------------------------------------------

describe('extractChosung', () => {
  it('extracts ㄱ from 가', () => {
    expect(extractChosung('가')).toBe('ㄱ');
  });

  it('extracts ㄱ from 길', () => {
    expect(extractChosung('길')).toBe('ㄱ');
  });

  it('extracts ㄷ from 동', () => {
    expect(extractChosung('동')).toBe('ㄷ');
  });

  it('extracts ㅁ from 민', () => {
    expect(extractChosung('민')).toBe('ㅁ');
  });

  it('extracts ㅅ from 수', () => {
    expect(extractChosung('수')).toBe('ㅅ');
  });

  it('returns non-Korean char as-is', () => {
    expect(extractChosung('A')).toBe('A');
    expect(extractChosung('1')).toBe('1');
    expect(extractChosung(' ')).toBe(' ');
  });
});

// ---------------------------------------------------------------------------
// anonymizeName
// ---------------------------------------------------------------------------

describe('anonymizeName', () => {
  it('홍길동 → 홍ㄱㄷ', () => {
    expect(anonymizeName('홍길동')).toBe('홍ㄱㄷ');
  });

  it('김민수 → 김ㅁㅅ', () => {
    expect(anonymizeName('김민수')).toBe('김ㅁㅅ');
  });

  it('이순신 → 이ㅅㅅ', () => {
    expect(anonymizeName('이순신')).toBe('이ㅅㅅ');
  });

  it('박지성 → 박ㅈㅅ', () => {
    expect(anonymizeName('박지성')).toBe('박ㅈㅅ');
  });

  it('empty input → empty string', () => {
    expect(anonymizeName('')).toBe('');
  });

  it('single char → returned as-is', () => {
    expect(anonymizeName('홍')).toBe('홍');
  });

  it('two-char name → first char + one consonant', () => {
    expect(anonymizeName('홍길')).toBe('홍ㄱ');
  });

  it('four-char name → first + three consonants', () => {
    expect(anonymizeName('홍길동이')).toBe('홍ㄱㄷㅇ');
  });

  it('already-anonymized consonant string → treated as non-Korean (consonants have no further decomposition)', () => {
    // ㄱ is NOT a composed syllable (0xAC00-0xD7A3), so extractChosung returns it as-is
    const already = '홍ㄱㄷ';
    const result = anonymizeName(already);
    // first char '홍' kept, 'ㄱ' → 'ㄱ' (unchanged), 'ㄷ' → 'ㄷ' (unchanged)
    expect(result).toBe('홍ㄱㄷ');
  });

  it('non-Korean name passes through first char correctly', () => {
    // "John" — no Korean syllables after first
    expect(anonymizeName('John')).toBe('John');
  });
});

// ---------------------------------------------------------------------------
// countPhiChars
// ---------------------------------------------------------------------------

describe('countPhiChars', () => {
  const PHI_IDS = new Set(['name', 'birth_date', 'rrn_partial', 'address', 'contact']);

  it('counts chars only in PHI fields', () => {
    const values = {
      name: '홍길동',       // 3
      birth_date: '1980-01-01', // 10
      dr_name: '김의사',    // not PHI — not counted
      rrn_partial: '',      // 0
      address: '',
      contact: '',
    };
    expect(countPhiChars(values, PHI_IDS)).toBe(13); // 3 + 10
  });

  it('returns 0 when all PHI fields are empty', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '', contact: '' };
    expect(countPhiChars(values, PHI_IDS)).toBe(0);
  });

  it('returns 0 when values map is empty', () => {
    expect(countPhiChars({}, PHI_IDS)).toBe(0);
  });

  it('ignores non-PHI fields entirely', () => {
    const values = { dr_name: '홍길동홍길동', primary_diagnosis: '심근경색' };
    expect(countPhiChars(values, PHI_IDS)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// anonymizeFormValues
// ---------------------------------------------------------------------------

describe('anonymizeFormValues', () => {
  const PHI_IDS = new Set(['name', 'birth_date', 'rrn_partial', 'address', 'contact']);

  it('anonymizes name to consonants', () => {
    const values = { name: '홍길동', birth_date: '1980-01-01', rrn_partial: '800101', address: '서울', contact: '010-0000-0000', dr_name: '김의사' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.name).toBe('홍ㄱㄷ');
  });

  it('anonymizes birth_date to year only', () => {
    const values = { name: '', birth_date: '1980-01-01', rrn_partial: '', address: '', contact: '' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.birth_date).toBe('1980-**-**');
  });

  it('replaces rrn_partial with ******', () => {
    const values = { name: '', birth_date: '', rrn_partial: '800101', address: '', contact: '' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.rrn_partial).toBe('******');
  });

  it('clears address', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '서울특별시 종로구', contact: '' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.address).toBe('');
  });

  it('clears contact', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '', contact: '010-1234-5678' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.contact).toBe('');
  });

  it('leaves non-PHI fields unchanged', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '', contact: '', dr_name: '김의사', primary_diagnosis: '심근경색 의증' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.dr_name).toBe('김의사');
    expect(result.primary_diagnosis).toBe('심근경색 의증');
  });

  it('empty name stays empty after anonymization', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '', contact: '' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.name).toBe('');
  });

  it('empty rrn_partial stays empty (not replaced)', () => {
    const values = { name: '', birth_date: '', rrn_partial: '', address: '', contact: '' };
    const result = anonymizeFormValues(values, PHI_IDS);
    expect(result.rrn_partial).toBe('');
  });
});
