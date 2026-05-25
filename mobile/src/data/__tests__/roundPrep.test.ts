/**
 * DR08 — roundPrep.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 12개 템플릿 존재
 *   2. 모든 템플릿에 필수 필드 존재
 *   3. prepItems 8-15개 범위
 *   4. commonQuestions 3-5개 범위
 *   5. F250 금지 단어 전수 검사 (처방/투여/권고/시행/진단/확인하세요/해야 합니다)
 *   6. specialty 유효한 문자열
 *   7. category 유효한 enum 값
 *   8. getTemplatesBySpecialty 동작 검증
 *   9. getTemplatesByCategory 동작 검증
 *  10. timeEstimateMin 5-15 범위
 *  11. 템플릿 ID 고유성
 *  12. prepItem ID 전체 고유성
 *  13. question ID 전체 고유성
 *  14. prepItem priority 유효성
 *  15. commonQuestion expectedTopics 비어있지 않음
 */

import {
  ROUND_PREP_TEMPLATES,
  getTemplatesBySpecialty,
  getTemplatesByCategory,
  type PrepCategory,
} from '../roundPrep';

// ---------------------------------------------------------------------------
// F250 banned-word helpers
// ---------------------------------------------------------------------------

const F250_BANNED = [
  '처방',
  '투여',
  '권고',
  '시행',
  '진단',
  '확인하세요',
  '해야 합니다',
] as const;

function hasF250Violation(text: string): string | null {
  for (const word of F250_BANNED) {
    if (text.includes(word)) return word;
  }
  return null;
}

// Valid enum values
const VALID_CATEGORIES: PrepCategory[] = ['general', 'condition-specific', 'post-op', 'icu'];
const VALID_PRIORITIES = ['essential', 'recommended', 'nice-to-have'];
const KNOWN_SPECIALTIES = ['im', 'sx', 'er', 'peds', 'obgy', 'psych', 'neuro', 'ortho'];

// ---------------------------------------------------------------------------
// 1. 12개 템플릿 존재
// ---------------------------------------------------------------------------

describe('ROUND_PREP_TEMPLATES — 12개 템플릿 존재', () => {
  test('배열이 존재하며 12개 항목을 포함한다', () => {
    expect(Array.isArray(ROUND_PREP_TEMPLATES)).toBe(true);
    expect(ROUND_PREP_TEMPLATES).toHaveLength(12);
  });

  for (let i = 1; i <= 12; i++) {
    const id = `rp-${String(i).padStart(3, '0')}`;
    test(`id="${id}" 템플릿이 존재한다`, () => {
      const found = ROUND_PREP_TEMPLATES.find((t) => t.id === id);
      expect(found).toBeDefined();
    });
  }
});

// ---------------------------------------------------------------------------
// 2. 모든 템플릿에 필수 필드 존재
// ---------------------------------------------------------------------------

describe('템플릿 필수 필드', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: titleKo 필드 비어있지 않음`, () => {
      expect(typeof template.titleKo).toBe('string');
      expect(template.titleKo.trim().length).toBeGreaterThan(0);
    });

    test(`${template.id}: specialty 필드 비어있지 않음`, () => {
      expect(typeof template.specialty).toBe('string');
      expect(template.specialty.trim().length).toBeGreaterThan(0);
    });

    test(`${template.id}: descriptionKo 필드 비어있지 않음`, () => {
      expect(typeof template.descriptionKo).toBe('string');
      expect(template.descriptionKo.trim().length).toBeGreaterThan(0);
    });

    test(`${template.id}: prepItems 배열이 존재한다`, () => {
      expect(Array.isArray(template.prepItems)).toBe(true);
    });

    test(`${template.id}: commonQuestions 배열이 존재한다`, () => {
      expect(Array.isArray(template.commonQuestions)).toBe(true);
    });

    test(`${template.id}: timeEstimateMin 이 숫자이다`, () => {
      expect(typeof template.timeEstimateMin).toBe('number');
    });
  });
});

// ---------------------------------------------------------------------------
// 3. prepItems 8-15개 범위
// ---------------------------------------------------------------------------

describe('prepItems 수량 검증 (8-15개)', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: prepItems ≥ 8 (실제: ${template.prepItems.length})`, () => {
      expect(template.prepItems.length).toBeGreaterThanOrEqual(8);
    });

    test(`${template.id}: prepItems ≤ 15 (실제: ${template.prepItems.length})`, () => {
      expect(template.prepItems.length).toBeLessThanOrEqual(15);
    });
  });
});

// ---------------------------------------------------------------------------
// 4. commonQuestions 3-5개 범위
// ---------------------------------------------------------------------------

describe('commonQuestions 수량 검증 (3-5개)', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: commonQuestions ≥ 3 (실제: ${template.commonQuestions.length})`, () => {
      expect(template.commonQuestions.length).toBeGreaterThanOrEqual(3);
    });

    test(`${template.id}: commonQuestions ≤ 5 (실제: ${template.commonQuestions.length})`, () => {
      expect(template.commonQuestions.length).toBeLessThanOrEqual(5);
    });
  });
});

// ---------------------------------------------------------------------------
// 5. F250 금지 단어 전수 검사
// ---------------------------------------------------------------------------

describe('F250 금지 단어 — prepItems', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    template.prepItems.forEach((item) => {
      test(`${template.id}/${item.id} — text F250 준수`, () => {
        expect(hasF250Violation(item.text)).toBeNull();
      });
    });
  });
});

describe('F250 금지 단어 — commonQuestions', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    template.commonQuestions.forEach((q) => {
      test(`${template.id}/${q.id} — questionKo F250 준수`, () => {
        expect(hasF250Violation(q.questionKo)).toBeNull();
      });

      test(`${template.id}/${q.id} — tipKo F250 준수`, () => {
        expect(hasF250Violation(q.tipKo)).toBeNull();
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. specialty 유효한 문자열
// ---------------------------------------------------------------------------

describe('specialty 값 검증', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: specialty "${template.specialty}" 가 알려진 분과 값이다`, () => {
      expect(KNOWN_SPECIALTIES).toContain(template.specialty);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. category 유효한 enum 값
// ---------------------------------------------------------------------------

describe('category 유효성 검사', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: category "${template.category}" 가 유효한 PrepCategory 값이다`, () => {
      expect(VALID_CATEGORIES).toContain(template.category);
    });
  });
});

// ---------------------------------------------------------------------------
// 8. getTemplatesBySpecialty 동작
// ---------------------------------------------------------------------------

describe('getTemplatesBySpecialty', () => {
  test('"all" 전달 시 전체 템플릿 반환', () => {
    const result = getTemplatesBySpecialty('all');
    expect(result).toHaveLength(ROUND_PREP_TEMPLATES.length);
  });

  test('"im" 전달 시 내과 템플릿만 반환', () => {
    const result = getTemplatesBySpecialty('im');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.specialty).toBe('im'));
  });

  test('"sx" 전달 시 외과 템플릿만 반환', () => {
    const result = getTemplatesBySpecialty('sx');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.specialty).toBe('sx'));
  });

  test('"er" 전달 시 응급 템플릿만 반환', () => {
    const result = getTemplatesBySpecialty('er');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.specialty).toBe('er'));
  });

  test('"peds" 전달 시 소아과 템플릿만 반환', () => {
    const result = getTemplatesBySpecialty('peds');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.specialty).toBe('peds'));
  });

  test('존재하지 않는 specialty 전달 시 빈 배열 반환', () => {
    const result = getTemplatesBySpecialty('nonexistent');
    expect(result).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 9. getTemplatesByCategory 동작
// ---------------------------------------------------------------------------

describe('getTemplatesByCategory', () => {
  test('"all" 전달 시 전체 템플릿 반환', () => {
    const result = getTemplatesByCategory('all');
    expect(result).toHaveLength(ROUND_PREP_TEMPLATES.length);
  });

  test('"general" 전달 시 일반 카테고리 템플릿만 반환', () => {
    const result = getTemplatesByCategory('general');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.category).toBe('general'));
  });

  test('"post-op" 전달 시 수술 후 카테고리 템플릿만 반환', () => {
    const result = getTemplatesByCategory('post-op');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.category).toBe('post-op'));
  });

  test('"icu" 전달 시 ICU 카테고리 템플릿만 반환', () => {
    const result = getTemplatesByCategory('icu');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.category).toBe('icu'));
  });

  test('"condition-specific" 전달 시 질환별 카테고리 템플릿만 반환', () => {
    const result = getTemplatesByCategory('condition-specific');
    expect(result.length).toBeGreaterThan(0);
    result.forEach((t) => expect(t.category).toBe('condition-specific'));
  });
});

// ---------------------------------------------------------------------------
// 10. timeEstimateMin 5-15 범위
// ---------------------------------------------------------------------------

describe('timeEstimateMin 범위 (5-15분)', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: timeEstimateMin ≥ 5 (실제: ${template.timeEstimateMin})`, () => {
      expect(template.timeEstimateMin).toBeGreaterThanOrEqual(5);
    });

    test(`${template.id}: timeEstimateMin ≤ 15 (실제: ${template.timeEstimateMin})`, () => {
      expect(template.timeEstimateMin).toBeLessThanOrEqual(15);
    });
  });
});

// ---------------------------------------------------------------------------
// 11. 템플릿 ID 고유성
// ---------------------------------------------------------------------------

describe('템플릿 ID 고유성', () => {
  test('모든 template.id 가 고유하다', () => {
    const ids = ROUND_PREP_TEMPLATES.map((t) => t.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 12. prepItem ID 전체 고유성
// ---------------------------------------------------------------------------

describe('prepItem ID 고유성', () => {
  test('모든 prepItem.id 가 전체 템플릿에서 고유하다', () => {
    const allIds = ROUND_PREP_TEMPLATES.flatMap((t) => t.prepItems.map((item) => item.id));
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });

  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: 내부 prepItem.id 가 고유하다`, () => {
      const ids = template.prepItems.map((item) => item.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });
  });
});

// ---------------------------------------------------------------------------
// 13. question ID 전체 고유성
// ---------------------------------------------------------------------------

describe('commonQuestion ID 고유성', () => {
  test('모든 question.id 가 전체 템플릿에서 고유하다', () => {
    const allIds = ROUND_PREP_TEMPLATES.flatMap((t) =>
      t.commonQuestions.map((q) => q.id),
    );
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });

  ROUND_PREP_TEMPLATES.forEach((template) => {
    test(`${template.id}: 내부 question.id 가 고유하다`, () => {
      const ids = template.commonQuestions.map((q) => q.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });
  });
});

// ---------------------------------------------------------------------------
// 14. prepItem priority 유효성
// ---------------------------------------------------------------------------

describe('prepItem priority 유효성', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    template.prepItems.forEach((item) => {
      test(`${template.id}/${item.id}: priority "${item.priority}" 가 유효한 값이다`, () => {
        expect(VALID_PRIORITIES).toContain(item.priority);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 15. commonQuestion expectedTopics 비어있지 않음
// ---------------------------------------------------------------------------

describe('commonQuestion expectedTopics 검증', () => {
  ROUND_PREP_TEMPLATES.forEach((template) => {
    template.commonQuestions.forEach((q) => {
      test(`${template.id}/${q.id}: expectedTopics 가 최소 1개 이상이다`, () => {
        expect(Array.isArray(q.expectedTopics)).toBe(true);
        expect(q.expectedTopics.length).toBeGreaterThan(0);
      });

      test(`${template.id}/${q.id}: tipKo 가 비어있지 않다`, () => {
        expect(q.tipKo.trim().length).toBeGreaterThan(0);
      });
    });
  });
});
