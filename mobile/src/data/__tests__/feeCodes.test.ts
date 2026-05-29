/**
 * DR07 — feeCodes.ts 단위 테스트
 *
 * 검증 항목:
 *   1. FEE_CODES ≥50개
 *   2. 모든 항목에 필수 필드 존재
 *   3. 모든 ID가 고유함 (중복 없음)
 *   4. 코드 형식 유효 (영숫자 2자 이상)
 *   5. searchFeeCodes — 한국어 검색 동작
 *   6. searchFeeCodes — 영어 검색 동작
 *   7. searchFeeCodes — 별칭 검색 동작
 *   8. searchFeeCodes — 코드 검색 동작
 *   9. searchFeeCodes — 빈 쿼리 시 전체 반환
 *  10. searchFeeCodes — 대소문자 비구분
 *  11. getFeeCodesByCategory — 특정 카테고리 필터
 *  12. getFeeCodesByCategory — 'all' 시 전체 반환
 *  13. getFeeCodesBySpecialty — 분과 필터
 *  14. F250 금지 단어 스캔 (nameKo, nameEn, notes, commonAliases)
 *  15. 모든 category 값 유효
 *  16. points가 양수
 *  17. specialty가 비어있지 않음
 *  18. commonAliases가 배열
 */

import {
  FEE_CODES,
  searchFeeCodes,
  getFeeCodesByCategory,
  getFeeCodesBySpecialty,
  type FeeCategory,
} from '../feeCodes';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = [
  '처방',
  '투여',
  '권고',
  '시행',
  '진단',
  '중단',
  '복용하세요',
  '해야 합니다',
];

function assertNoF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 violation in ${context}: contains banned word "${word}"\n  Value: "${text}"`,
      );
    }
  });
}

const VALID_CATEGORIES: FeeCategory[] = [
  'procedure',
  'lab',
  'imaging',
  'consultation',
  'medication',
  'rehab',
  'nursing',
];

// ---------------------------------------------------------------------------
// 1. FEE_CODES ≥50개
// ---------------------------------------------------------------------------

describe('FEE_CODES — 전체 수량', () => {
  test('수가 코드가 50개 이상', () => {
    expect(FEE_CODES.length).toBeGreaterThanOrEqual(50);
  });
});

// ---------------------------------------------------------------------------
// 2. 필수 필드 존재
// ---------------------------------------------------------------------------

describe('FEE_CODES — 필수 필드', () => {
  test.each(FEE_CODES)('[$id] 필수 필드 존재', (fc) => {
    expect(typeof fc.id).toBe('string');
    expect(fc.id.length).toBeGreaterThan(0);
    expect(typeof fc.code).toBe('string');
    expect(fc.code.length).toBeGreaterThanOrEqual(2);
    expect(typeof fc.nameKo).toBe('string');
    expect(fc.nameKo.length).toBeGreaterThan(0);
    expect(typeof fc.nameEn).toBe('string');
    expect(fc.nameEn.length).toBeGreaterThan(0);
    expect(typeof fc.category).toBe('string');
    expect(typeof fc.points).toBe('number');
    expect(Array.isArray(fc.specialty)).toBe(true);
    expect(Array.isArray(fc.commonAliases)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. ID 고유성
// ---------------------------------------------------------------------------

describe('FEE_CODES — ID 고유성', () => {
  test('모든 ID가 고유함 (중복 없음)', () => {
    const ids = FEE_CODES.map((fc) => fc.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 4. 코드 형식
// ---------------------------------------------------------------------------

describe('FEE_CODES — 코드 형식', () => {
  test.each(FEE_CODES)('[$id] 코드 형식 유효 (영숫자 2자 이상)', (fc) => {
    expect(/^[A-Z0-9]{2,}$/.test(fc.code)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5-8. searchFeeCodes
// ---------------------------------------------------------------------------

describe('searchFeeCodes — 한국어 검색', () => {
  test('한국어 이름으로 검색 가능', () => {
    const results = searchFeeCodes('요추천자');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.nameKo.includes('요추천자'))).toBe(true);
  });

  test('부분 한국어 검색 동작', () => {
    const results = searchFeeCodes('중심정맥');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});

describe('searchFeeCodes — 영어 검색', () => {
  test('영문 이름으로 검색 가능', () => {
    const results = searchFeeCodes('Lumbar Puncture');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.nameEn.includes('Lumbar Puncture'))).toBe(true);
  });

  test('부분 영어 검색 동작', () => {
    const results = searchFeeCodes('CT');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});

describe('searchFeeCodes — 별칭 검색', () => {
  test('CBC 별칭 검색', () => {
    const results = searchFeeCodes('CBC');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.commonAliases.includes('CBC'))).toBe(true);
  });

  test('LP 별칭 검색', () => {
    const results = searchFeeCodes('LP');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  test('CVC 별칭 검색', () => {
    const results = searchFeeCodes('CVC');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});

describe('searchFeeCodes — 코드 검색', () => {
  test('코드 직접 검색 (C8600)', () => {
    const results = searchFeeCodes('C8600');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].code).toBe('C8600');
  });

  test('코드 부분 검색 (HA4)', () => {
    const results = searchFeeCodes('HA4');
    expect(results.length).toBeGreaterThanOrEqual(1);
  });
});

describe('searchFeeCodes — 빈 쿼리 및 대소문자', () => {
  test('빈 쿼리 시 전체 목록 반환', () => {
    const results = searchFeeCodes('');
    expect(results.length).toBe(FEE_CODES.length);
  });

  test('공백만 있는 쿼리 시 전체 반환', () => {
    const results = searchFeeCodes('   ');
    expect(results.length).toBe(FEE_CODES.length);
  });

  test('대소문자 비구분 검색', () => {
    const upper = searchFeeCodes('CBC');
    const lower = searchFeeCodes('cbc');
    expect(upper.length).toBe(lower.length);
    expect(upper.length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// 11-12. getFeeCodesByCategory
// ---------------------------------------------------------------------------

describe('getFeeCodesByCategory', () => {
  test('all — 전체 반환', () => {
    const results = getFeeCodesByCategory('all');
    expect(results.length).toBe(FEE_CODES.length);
  });

  test('procedure — 시술만 반환', () => {
    const results = getFeeCodesByCategory('procedure');
    expect(results.length).toBeGreaterThanOrEqual(15);
    results.forEach((r) => expect(r.category).toBe('procedure'));
  });

  test('lab — 검사만 반환', () => {
    const results = getFeeCodesByCategory('lab');
    expect(results.length).toBeGreaterThanOrEqual(12);
    results.forEach((r) => expect(r.category).toBe('lab'));
  });

  test('imaging — 영상만 반환', () => {
    const results = getFeeCodesByCategory('imaging');
    expect(results.length).toBeGreaterThanOrEqual(10);
    results.forEach((r) => expect(r.category).toBe('imaging'));
  });

  test('consultation — 협진만 반환', () => {
    const results = getFeeCodesByCategory('consultation');
    expect(results.length).toBeGreaterThanOrEqual(5);
    results.forEach((r) => expect(r.category).toBe('consultation'));
  });

  test('medication — 약·처치만 반환', () => {
    const results = getFeeCodesByCategory('medication');
    expect(results.length).toBeGreaterThanOrEqual(5);
    results.forEach((r) => expect(r.category).toBe('medication'));
  });
});

// ---------------------------------------------------------------------------
// 13. getFeeCodesBySpecialty
// ---------------------------------------------------------------------------

describe('getFeeCodesBySpecialty', () => {
  test('er 분과 코드 반환', () => {
    const results = getFeeCodesBySpecialty('er');
    expect(results.length).toBeGreaterThanOrEqual(5);
    results.forEach((r) =>
      expect(r.specialty.map((s) => s.toLowerCase())).toContain('er'),
    );
  });

  test('im 분과 코드 반환', () => {
    const results = getFeeCodesBySpecialty('im');
    expect(results.length).toBeGreaterThanOrEqual(5);
  });

  test('존재하지 않는 분과 — 빈 배열 반환', () => {
    const results = getFeeCodesBySpecialty('zzz');
    expect(results).toEqual([]);
  });

  test('대소문자 비구분', () => {
    const lower = getFeeCodesBySpecialty('er');
    const upper = getFeeCodesBySpecialty('ER');
    expect(lower.length).toBe(upper.length);
  });
});

// ---------------------------------------------------------------------------
// 14. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 금지 단어 스캔', () => {
  test('nameKo 필드에 금지 단어 없음', () => {
    FEE_CODES.forEach((fc) => {
      assertNoF250(fc.nameKo, `FeeCode[${fc.id}].nameKo`);
    });
  });

  test('nameEn 필드에 금지 단어 없음', () => {
    FEE_CODES.forEach((fc) => {
      assertNoF250(fc.nameEn, `FeeCode[${fc.id}].nameEn`);
    });
  });

  test('notes 필드에 금지 단어 없음', () => {
    FEE_CODES.forEach((fc) => {
      if (fc.notes) {
        assertNoF250(fc.notes, `FeeCode[${fc.id}].notes`);
      }
    });
  });

  test('commonAliases 필드에 금지 단어 없음', () => {
    FEE_CODES.forEach((fc) => {
      fc.commonAliases.forEach((alias, idx) => {
        assertNoF250(alias, `FeeCode[${fc.id}].commonAliases[${idx}]`);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 15. category 유효성
// ---------------------------------------------------------------------------

describe('FEE_CODES — category 유효성', () => {
  test.each(FEE_CODES)('[$id] category 값 유효', (fc) => {
    expect(VALID_CATEGORIES).toContain(fc.category);
  });
});

// ---------------------------------------------------------------------------
// 16. points 양수
// ---------------------------------------------------------------------------

describe('FEE_CODES — points 양수', () => {
  test.each(FEE_CODES)('[$id] points 양수', (fc) => {
    expect(fc.points).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 17. specialty 비어있지 않음
// ---------------------------------------------------------------------------

describe('FEE_CODES — specialty 비어있지 않음', () => {
  test.each(FEE_CODES)('[$id] specialty 배열 최소 1개', (fc) => {
    expect(fc.specialty.length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// 18. commonAliases 배열
// ---------------------------------------------------------------------------

describe('FEE_CODES — commonAliases 배열', () => {
  test.each(FEE_CODES)('[$id] commonAliases 가 배열', (fc) => {
    expect(Array.isArray(fc.commonAliases)).toBe(true);
  });
});
