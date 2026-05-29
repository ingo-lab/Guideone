/**
 * CT01 — clinicalTips.ts seed data 단위 테스트
 *
 * 검증 항목:
 *   1. 스키마 유효성 — 모든 필수 필드 존재
 *   2. ID 중복 없음
 *   3. F250 금지 단어 (처방/투여/권고/시행/진단/처치) — title + body 전수 검사
 *   4. category 값 — 'pearl' | 'pitfall' | 'protocol' | 'efficiency' 만 허용
 *   5. evidenceLevel 값 — 'expert' | 'literature' | 'guideline' 만 허용
 *   6. 분과별 최소 2개 팁
 *   7. body 길이: 50–300 자
 *   8. title 길이: 5–50 자
 *   9. createdAt — 유효한 ISO 날짜 형식
 *  10. 환자 PII 부재 (주민번호/실명 패턴)
 */

import { CLINICAL_TIPS, type ClinicalTip } from '../clinicalTips';

// ---------------------------------------------------------------------------
// F250 banned-word helpers
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '진단', '처치'] as const;

function assertNoF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 위반 in ${context}: 금지 단어 "${word}" 포함\n  값: "${text}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// Valid enum sets
// ---------------------------------------------------------------------------

const VALID_CATEGORIES = new Set<ClinicalTip['category']>([
  'pearl',
  'pitfall',
  'protocol',
  'efficiency',
]);

const VALID_EVIDENCE_LEVELS = new Set<ClinicalTip['evidenceLevel']>([
  'expert',
  'literature',
  'guideline',
]);

// ISO date pattern — accepts YYYY-MM-DD or full ISO-8601 datetime
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T[\d:.Z+-]+)?$/;

// PII detection patterns
const RESIDENT_ID_RE = /\d{6}-[1-4]\d{6}/; // 주민번호 패턴
const REAL_NAME_RE = /환자\s*[가-힣]{2,4}\s*(씨|님|의)/; // "환자 홍길동 씨" style

// ---------------------------------------------------------------------------
// 1. Array exported
// ---------------------------------------------------------------------------

describe('CLINICAL_TIPS — export shape', () => {
  test('CLINICAL_TIPS is a non-empty array', () => {
    expect(Array.isArray(CLINICAL_TIPS)).toBe(true);
    expect(CLINICAL_TIPS.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 2. Schema validation — every tip has required fields
// ---------------------------------------------------------------------------

describe('ClinicalTip schema — 필수 필드 존재', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — 모든 필수 필드가 non-empty 값`, () => {
      // id
      expect(typeof tip.id).toBe('string');
      expect(tip.id.trim().length).toBeGreaterThan(0);

      // specialty (code)
      expect(typeof tip.specialty).toBe('string');
      expect(tip.specialty.trim().length).toBeGreaterThan(0);

      // specialtyKo
      expect(typeof tip.specialtyKo).toBe('string');
      expect(tip.specialtyKo.trim().length).toBeGreaterThan(0);

      // category
      expect(tip.category).toBeDefined();

      // title
      expect(typeof tip.title).toBe('string');
      expect(tip.title.trim().length).toBeGreaterThan(0);

      // body
      expect(typeof tip.body).toBe('string');
      expect(tip.body.trim().length).toBeGreaterThan(0);

      // evidenceLevel
      expect(tip.evidenceLevel).toBeDefined();

      // authorAlias
      expect(typeof tip.authorAlias).toBe('string');
      expect(tip.authorAlias.trim().length).toBeGreaterThan(0);

      // helpfulCount
      expect(typeof tip.helpfulCount).toBe('number');
      expect(tip.helpfulCount).toBeGreaterThanOrEqual(0);

      // createdAt
      expect(typeof tip.createdAt).toBe('string');
      expect(tip.createdAt.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. ID uniqueness
// ---------------------------------------------------------------------------

describe('CLINICAL_TIPS — ID 중복 없음', () => {
  test('모든 tip ID 가 고유함', () => {
    const ids = CLINICAL_TIPS.map((t) => t.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 4. F250 — title + body 전수 검사
// ---------------------------------------------------------------------------

describe('F250 — title + body 에 금지 단어 없음 (처방/투여/권고/시행/진단/처치)', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — title F250 클리어`, () => {
      assertNoF250(tip.title, `tip "${tip.id}" title`);
    });

    test(`"${tip.id}" — body F250 클리어`, () => {
      assertNoF250(tip.body, `tip "${tip.id}" body`);
    });
  });

  test('전체 sweep — title 위반 없음', () => {
    const violations: string[] = [];
    CLINICAL_TIPS.forEach((tip) => {
      F250_BANNED.forEach((word) => {
        if (tip.title.includes(word)) {
          violations.push(`${tip.id} title: "${word}"`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });

  test('전체 sweep — body 위반 없음', () => {
    const violations: string[] = [];
    CLINICAL_TIPS.forEach((tip) => {
      F250_BANNED.forEach((word) => {
        if (tip.body.includes(word)) {
          violations.push(`${tip.id} body: "${word}"`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 5. Category enum
// ---------------------------------------------------------------------------

describe('category — 유효한 enum 값만', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — category "${tip.category}" 는 허용된 값`, () => {
      expect(VALID_CATEGORIES.has(tip.category)).toBe(true);
    });
  });

  test('전체 sweep — 허용되지 않은 category 없음', () => {
    const violations = CLINICAL_TIPS.filter((t) => !VALID_CATEGORIES.has(t.category));
    expect(violations.map((t) => `${t.id}: "${t.category}"`)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 6. Evidence level enum
// ---------------------------------------------------------------------------

describe('evidenceLevel — 유효한 enum 값만', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — evidenceLevel "${tip.evidenceLevel}" 는 허용된 값`, () => {
      expect(VALID_EVIDENCE_LEVELS.has(tip.evidenceLevel)).toBe(true);
    });
  });

  test('전체 sweep — 허용되지 않은 evidenceLevel 없음', () => {
    const violations = CLINICAL_TIPS.filter((t) => !VALID_EVIDENCE_LEVELS.has(t.evidenceLevel));
    expect(violations.map((t) => `${t.id}: "${t.evidenceLevel}"`)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 7. Specialty coverage — 분과별 최소 2개
// ---------------------------------------------------------------------------

describe('specialty 커버리지 — 각 분과 최소 2개 팁', () => {
  test('모든 등장 분과 코드에 대해 팁이 최소 2개', () => {
    const countsBySpecialty = new Map<string, number>();
    CLINICAL_TIPS.forEach((tip) => {
      countsBySpecialty.set(tip.specialty, (countsBySpecialty.get(tip.specialty) ?? 0) + 1);
    });

    const insufficient: string[] = [];
    countsBySpecialty.forEach((count, specialty) => {
      if (count < 2) insufficient.push(`${specialty}: ${count}개`);
    });

    expect(insufficient).toHaveLength(0);
  });

  test('최소 2개 이상의 분과가 포함됨', () => {
    const specialties = new Set(CLINICAL_TIPS.map((t) => t.specialty));
    expect(specialties.size).toBeGreaterThanOrEqual(2);
  });
});

// ---------------------------------------------------------------------------
// 8. Body length: 50–300 chars
// ---------------------------------------------------------------------------

describe('body 길이 — 50-300 자', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — body 길이 50-300 자 (현재: ${tip.body.trim().length}자)`, () => {
      const len = tip.body.trim().length;
      expect(len).toBeGreaterThanOrEqual(50);
      expect(len).toBeLessThanOrEqual(300);
    });
  });
});

// ---------------------------------------------------------------------------
// 9. Title length: 5–50 chars
// ---------------------------------------------------------------------------

describe('title 길이 — 5-50 자', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — title 길이 5-50 자 (현재: ${tip.title.trim().length}자)`, () => {
      const len = tip.title.trim().length;
      expect(len).toBeGreaterThanOrEqual(5);
      expect(len).toBeLessThanOrEqual(50);
    });
  });
});

// ---------------------------------------------------------------------------
// 10. createdAt — valid ISO date format
// ---------------------------------------------------------------------------

describe('createdAt — 유효한 ISO 날짜 형식', () => {
  CLINICAL_TIPS.forEach((tip) => {
    test(`"${tip.id}" — createdAt ISO 형식 (${tip.createdAt})`, () => {
      expect(ISO_DATE_RE.test(tip.createdAt)).toBe(true);
    });

    test(`"${tip.id}" — createdAt 이 파싱 가능한 날짜`, () => {
      const d = new Date(tip.createdAt);
      expect(isNaN(d.getTime())).toBe(false);
    });
  });
});

// ---------------------------------------------------------------------------
// 11. 환자 PII 부재
// ---------------------------------------------------------------------------

describe('PII — 주민번호 / 실명 패턴 없음', () => {
  test('title + body 에 주민번호 패턴 없음', () => {
    const violations: string[] = [];
    CLINICAL_TIPS.forEach((tip) => {
      if (RESIDENT_ID_RE.test(tip.title) || RESIDENT_ID_RE.test(tip.body)) {
        violations.push(tip.id);
      }
    });
    expect(violations).toHaveLength(0);
  });

  test('title + body 에 실명 패턴 없음 ("환자 홍길동 씨" 등)', () => {
    const violations: string[] = [];
    CLINICAL_TIPS.forEach((tip) => {
      if (REAL_NAME_RE.test(tip.title) || REAL_NAME_RE.test(tip.body)) {
        violations.push(tip.id);
      }
    });
    expect(violations).toHaveLength(0);
  });
});
