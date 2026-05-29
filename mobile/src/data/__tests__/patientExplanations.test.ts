/**
 * DR05 — patientExplanations.ts 시드 데이터 단위 테스트
 *
 * 검증 항목:
 *   1. 배열 내보내기 확인 — 25개 이상
 *   2. 스키마 유효성 — titleKo, titleMedical, bodyKo non-empty
 *   3. disclaimerKo 고정 문구 일치
 *   4. F250 위반 없음 — bodyKo + keyPoints (처방/투여/권고/시행/진단)
 *   5. category 유효한 enum 값
 *   6. specialty 유효한 코드
 *   7. commonQuestions 최소 1개 이상
 *   8. keyPoints 3-5개
 *   9. ID 고유성
 *  10. bodyKo 200자 이내
 *  11. category 커버리지
 */

import {
  PATIENT_EXPLANATIONS,
  PATIENT_EXPLANATION_DISCLAIMER,
  type ExplanationCategory,
  type ExplanationSpecialty,
} from '../patientExplanations';

// ---------------------------------------------------------------------------
// F250 banned words
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '진단'] as const;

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

const VALID_CATEGORIES = new Set<ExplanationCategory>([
  'condition',
  'procedure',
  'medication',
  'lifestyle',
]);

const VALID_SPECIALTIES = new Set<ExplanationSpecialty>([
  'im', 'sx', 'er', 'peds', 'obgy', 'neuro', 'psych', 'ortho', 'anes',
]);

// ---------------------------------------------------------------------------
// 1. Array size
// ---------------------------------------------------------------------------

describe('PATIENT_EXPLANATIONS — 배열 크기', () => {
  test('25개 이상의 설명 카드가 존재한다', () => {
    expect(PATIENT_EXPLANATIONS.length).toBeGreaterThanOrEqual(25);
  });

  test('PATIENT_EXPLANATIONS는 배열이다', () => {
    expect(Array.isArray(PATIENT_EXPLANATIONS)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 2. Schema — titleKo, titleMedical, bodyKo non-empty
// ---------------------------------------------------------------------------

describe('스키마 유효성 — 필수 필드 non-empty', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — titleKo non-empty`, () => {
      expect(typeof item.titleKo).toBe('string');
      expect(item.titleKo.trim().length).toBeGreaterThan(0);
    });

    test(`"${item.id}" — titleMedical non-empty`, () => {
      expect(typeof item.titleMedical).toBe('string');
      expect(item.titleMedical.trim().length).toBeGreaterThan(0);
    });

    test(`"${item.id}" — bodyKo non-empty`, () => {
      expect(typeof item.bodyKo).toBe('string');
      expect(item.bodyKo.trim().length).toBeGreaterThan(0);
    });

    test(`"${item.id}" — id non-empty`, () => {
      expect(typeof item.id).toBe('string');
      expect(item.id.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. disclaimerKo 고정 문구
// ---------------------------------------------------------------------------

describe('disclaimerKo — 고정 면책 문구 일치', () => {
  const EXPECTED =
    '이 자료는 참고용 안내이며, 담당 의사의 설명을 대체하지 않습니다.';

  test('PATIENT_EXPLANATION_DISCLAIMER 상수가 올바른 문구이다', () => {
    expect(PATIENT_EXPLANATION_DISCLAIMER).toBe(EXPECTED);
  });

  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — disclaimerKo 고정 문구와 일치`, () => {
      expect(item.disclaimerKo).toBe(EXPECTED);
    });
  });

  test('전체 sweep — 모든 항목이 동일한 disclaimerKo를 가짐', () => {
    const violations = PATIENT_EXPLANATIONS.filter(
      (i) => i.disclaimerKo !== EXPECTED,
    );
    expect(violations.map((i) => i.id)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 4. F250 — bodyKo + keyPoints
// ---------------------------------------------------------------------------

describe('F250 — bodyKo 금지 단어 없음 (처방/투여/권고/시행/진단)', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — bodyKo F250 클리어`, () => {
      assertNoF250(item.bodyKo, `"${item.id}" bodyKo`);
    });
  });

  test('전체 sweep — bodyKo 위반 없음', () => {
    const violations: string[] = [];
    PATIENT_EXPLANATIONS.forEach((item) => {
      F250_BANNED.forEach((word) => {
        if (item.bodyKo.includes(word)) {
          violations.push(`${item.id} bodyKo: "${word}"`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

describe('F250 — keyPoints 금지 단어 없음', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — keyPoints F250 클리어`, () => {
      item.keyPoints.forEach((pt, i) => {
        assertNoF250(pt, `"${item.id}" keyPoints[${i}]`);
      });
    });
  });

  test('전체 sweep — keyPoints 위반 없음', () => {
    const violations: string[] = [];
    PATIENT_EXPLANATIONS.forEach((item) => {
      item.keyPoints.forEach((pt, i) => {
        F250_BANNED.forEach((word) => {
          if (pt.includes(word)) {
            violations.push(`${item.id} keyPoints[${i}]: "${word}"`);
          }
        });
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 5. category enum
// ---------------------------------------------------------------------------

describe('category — 유효한 enum 값만', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — category "${item.category}" 허용된 값`, () => {
      expect(VALID_CATEGORIES.has(item.category)).toBe(true);
    });
  });

  test('전체 sweep — 허용되지 않은 category 없음', () => {
    const violations = PATIENT_EXPLANATIONS.filter(
      (i) => !VALID_CATEGORIES.has(i.category),
    );
    expect(violations.map((i) => `${i.id}: "${i.category}"`)).toHaveLength(0);
  });

  test('4개 category 모두 존재', () => {
    const cats = new Set(PATIENT_EXPLANATIONS.map((i) => i.category));
    expect(cats.has('condition')).toBe(true);
    expect(cats.has('procedure')).toBe(true);
    expect(cats.has('medication')).toBe(true);
    expect(cats.has('lifestyle')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 6. specialty enum
// ---------------------------------------------------------------------------

describe('specialty — 유효한 코드만 (im/sx/er/peds/obgy/neuro/psych/ortho/anes)', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — specialty "${item.specialty}" 허용된 값`, () => {
      expect(VALID_SPECIALTIES.has(item.specialty)).toBe(true);
    });
  });

  test('전체 sweep — 허용되지 않은 specialty 없음', () => {
    const violations = PATIENT_EXPLANATIONS.filter(
      (i) => !VALID_SPECIALTIES.has(i.specialty),
    );
    expect(violations.map((i) => `${i.id}: "${i.specialty}"`)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 7. commonQuestions 최소 1개
// ---------------------------------------------------------------------------

describe('commonQuestions — 최소 1개 이상', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — commonQuestions.length >= 1`, () => {
      expect(item.commonQuestions.length).toBeGreaterThanOrEqual(1);
    });

    test(`"${item.id}" — commonQuestions Q&A strings non-empty`, () => {
      item.commonQuestions.forEach((qa, i) => {
        expect(typeof qa.q).toBe('string');
        expect(qa.q.trim().length).toBeGreaterThan(0);
        expect(typeof qa.a).toBe('string');
        expect(qa.a.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 8. keyPoints 3-5개
// ---------------------------------------------------------------------------

describe('keyPoints — 3-5개', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — keyPoints.length 3-5 (현재: ${item.keyPoints.length})`, () => {
      expect(item.keyPoints.length).toBeGreaterThanOrEqual(3);
      expect(item.keyPoints.length).toBeLessThanOrEqual(5);
    });

    test(`"${item.id}" — 모든 keyPoints non-empty string`, () => {
      item.keyPoints.forEach((pt) => {
        expect(typeof pt).toBe('string');
        expect(pt.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 9. ID 고유성
// ---------------------------------------------------------------------------

describe('ID 고유성', () => {
  test('모든 항목 ID가 고유하다', () => {
    const ids = PATIENT_EXPLANATIONS.map((i) => i.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  test('ID 형식이 pe-NNN 패턴이다', () => {
    const idPattern = /^pe-\d{3,}$/;
    const violations = PATIENT_EXPLANATIONS.filter((i) => !idPattern.test(i.id));
    expect(violations.map((i) => i.id)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 10. bodyKo 200자 이내
// ---------------------------------------------------------------------------

describe('bodyKo — 200자 이내', () => {
  PATIENT_EXPLANATIONS.forEach((item) => {
    test(`"${item.id}" — bodyKo 200자 이내 (현재: ${item.bodyKo.trim().length}자)`, () => {
      expect(item.bodyKo.trim().length).toBeLessThanOrEqual(200);
    });
  });

  test('전체 sweep — 200자 초과 bodyKo 없음', () => {
    const violations = PATIENT_EXPLANATIONS.filter(
      (i) => i.bodyKo.trim().length > 200,
    );
    expect(
      violations.map((i) => `${i.id}: ${i.bodyKo.trim().length}자`),
    ).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 11. Category coverage
// ---------------------------------------------------------------------------

describe('category 커버리지', () => {
  test('condition 카드 8개 이상', () => {
    const count = PATIENT_EXPLANATIONS.filter(
      (i) => i.category === 'condition',
    ).length;
    expect(count).toBeGreaterThanOrEqual(8);
  });

  test('procedure 카드 6개 이상', () => {
    const count = PATIENT_EXPLANATIONS.filter(
      (i) => i.category === 'procedure',
    ).length;
    expect(count).toBeGreaterThanOrEqual(6);
  });

  test('medication 카드 6개 이상', () => {
    const count = PATIENT_EXPLANATIONS.filter(
      (i) => i.category === 'medication',
    ).length;
    expect(count).toBeGreaterThanOrEqual(6);
  });

  test('lifestyle 카드 5개 이상', () => {
    const count = PATIENT_EXPLANATIONS.filter(
      (i) => i.category === 'lifestyle',
    ).length;
    expect(count).toBeGreaterThanOrEqual(5);
  });
});
