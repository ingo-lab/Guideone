/**
 * PP01 — specialtyMeshTerms.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 9개 분과 모두 커버 (im, sx, peds, obgy, er, psych, neuro, ortho, anes)
 *   2. 각 항목에 non-empty meshTerms 배열
 *   3. 각 항목에 non-empty journalFilters 배열
 *   4. code 중복 없음
 *   5. nameKo non-empty
 *   6. getMeshMapping lookup helper 동작 확인
 *   7. 구조적 유효성 — 필수 필드 4개 존재
 */

import {
  SPECIALTY_MESH_MAPPINGS,
  getMeshMapping,
  type SpecialtyMeshMapping,
} from '../specialtyMeshTerms';

// ---------------------------------------------------------------------------
// Required specialty codes (PP01 spec: 9 departments)
// ---------------------------------------------------------------------------

const REQUIRED_CODES = [
  'im',
  'sx',
  'peds',
  'obgy',
  'er',
  'psych',
  'neuro',
  'ortho',
  'anes',
] as const;

// ---------------------------------------------------------------------------
// 1. Array exported and has entries
// ---------------------------------------------------------------------------

describe('SPECIALTY_MESH_MAPPINGS — export shape', () => {
  test('is a non-empty array', () => {
    expect(Array.isArray(SPECIALTY_MESH_MAPPINGS)).toBe(true);
    expect(SPECIALTY_MESH_MAPPINGS.length).toBeGreaterThan(0);
  });

  test('has at least 9 entries', () => {
    expect(SPECIALTY_MESH_MAPPINGS.length).toBeGreaterThanOrEqual(9);
  });
});

// ---------------------------------------------------------------------------
// 2. All 9 required specialties covered
// ---------------------------------------------------------------------------

describe('9개 분과 커버리지', () => {
  const codes = SPECIALTY_MESH_MAPPINGS.map((m) => m.code);

  test.each(REQUIRED_CODES)('"%s" 분과 포함', (code) => {
    expect(codes).toContain(code);
  });

  test('9개 필수 분과가 모두 존재', () => {
    const codeSet = new Set(codes);
    const missing = REQUIRED_CODES.filter((c) => !codeSet.has(c));
    expect(missing).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 3. meshTerms — non-empty per entry
// ---------------------------------------------------------------------------

describe('meshTerms — non-empty 배열', () => {
  SPECIALTY_MESH_MAPPINGS.forEach((mapping) => {
    test(`"${mapping.code}" — meshTerms 배열이 비어있지 않음`, () => {
      expect(Array.isArray(mapping.meshTerms)).toBe(true);
      expect(mapping.meshTerms.length).toBeGreaterThan(0);
    });

    test(`"${mapping.code}" — 각 meshTerm 이 non-empty string`, () => {
      mapping.meshTerms.forEach((term) => {
        expect(typeof term).toBe('string');
        expect(term.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 4. journalFilters — non-empty per entry
// ---------------------------------------------------------------------------

describe('journalFilters — non-empty 배열', () => {
  SPECIALTY_MESH_MAPPINGS.forEach((mapping) => {
    test(`"${mapping.code}" — journalFilters 배열이 비어있지 않음`, () => {
      expect(Array.isArray(mapping.journalFilters)).toBe(true);
      expect(mapping.journalFilters.length).toBeGreaterThan(0);
    });

    test(`"${mapping.code}" — 각 journalFilter 가 non-empty string`, () => {
      mapping.journalFilters.forEach((journal) => {
        expect(typeof journal).toBe('string');
        expect(journal.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 5. Code uniqueness — no duplicate specialty codes
// ---------------------------------------------------------------------------

describe('code — 중복 없음', () => {
  test('모든 code 가 고유함', () => {
    const codes = SPECIALTY_MESH_MAPPINGS.map((m) => m.code);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });
});

// ---------------------------------------------------------------------------
// 6. nameKo — present and non-empty for all
// ---------------------------------------------------------------------------

describe('nameKo — 존재하고 non-empty', () => {
  SPECIALTY_MESH_MAPPINGS.forEach((mapping) => {
    test(`"${mapping.code}" — nameKo 가 non-empty string`, () => {
      expect(typeof mapping.nameKo).toBe('string');
      expect(mapping.nameKo.trim().length).toBeGreaterThan(0);
    });
  });

  test('전체 sweep — 빈 nameKo 없음', () => {
    const violations = SPECIALTY_MESH_MAPPINGS.filter(
      (m) => typeof m.nameKo !== 'string' || m.nameKo.trim().length === 0,
    );
    expect(violations.map((m) => m.code)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 7. getMeshMapping — lookup helper
// ---------------------------------------------------------------------------

describe('getMeshMapping — lookup helper', () => {
  test.each(REQUIRED_CODES)('"%s" 코드로 조회 성공', (code) => {
    const result = getMeshMapping(code);
    expect(result).toBeDefined();
    expect(result!.code).toBe(code);
  });

  test('존재하지 않는 코드 → undefined', () => {
    const result = getMeshMapping('nonexistent-specialty');
    expect(result).toBeUndefined();
  });

  test('빈 문자열 → undefined', () => {
    const result = getMeshMapping('');
    expect(result).toBeUndefined();
  });

  test('내과(im) 조회 시 meshTerms 에 "internal medicine" 포함', () => {
    const mapping = getMeshMapping('im');
    expect(mapping).toBeDefined();
    expect(mapping!.meshTerms.some((t) => t.toLowerCase().includes('internal medicine'))).toBe(
      true,
    );
  });

  test('응급의학과(er) 조회 시 meshTerms 에 "emergency medicine" 포함', () => {
    const mapping = getMeshMapping('er');
    expect(mapping).toBeDefined();
    expect(mapping!.meshTerms.some((t) => t.toLowerCase().includes('emergency medicine'))).toBe(
      true,
    );
  });

  test('응급의학과(er) 조회 시 nameKo 가 "응급의학과"', () => {
    const mapping = getMeshMapping('er');
    expect(mapping).toBeDefined();
    expect(mapping!.nameKo).toBe('응급의학과');
  });
});

// ---------------------------------------------------------------------------
// 8. Schema structural validation — SpecialtyMeshMapping shape
// ---------------------------------------------------------------------------

describe('SpecialtyMeshMapping — 구조 유효성', () => {
  SPECIALTY_MESH_MAPPINGS.forEach((mapping) => {
    test(`"${mapping.code}" — 필수 필드 4개 존재 (code, nameKo, meshTerms, journalFilters)`, () => {
      expect(Object.prototype.hasOwnProperty.call(mapping, 'code')).toBe(true);
      expect(Object.prototype.hasOwnProperty.call(mapping, 'nameKo')).toBe(true);
      expect(Object.prototype.hasOwnProperty.call(mapping, 'meshTerms')).toBe(true);
      expect(Object.prototype.hasOwnProperty.call(mapping, 'journalFilters')).toBe(true);
    });
  });
});
