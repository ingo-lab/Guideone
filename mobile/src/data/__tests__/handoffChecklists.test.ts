/**
 * Round 196 — handoffChecklists.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 3개 템플릿 모두 존재
 *   2. 각 템플릿에 ≥3개 섹션
 *   3. 각 섹션에 ≥2개 항목
 *   4. F250 금지 단어 스캔
 *   5. 모든 항목에 labelKo/descriptionKo 비어있지 않음
 *   6. 각 템플릿에 required 항목 존재
 *   7. Lookup helpers 동작 확인
 *   8. countTotalItems / countRequiredItems 정확성
 *   9. ID 중복 없음 (전체 항목)
 *  10. departmentCodes 비어있지 않음
 */

import {
  HANDOFF_TEMPLATES,
  getTemplateById,
  getTemplatesForDepartment,
  countTotalItems,
  countRequiredItems,
} from '../handoffChecklists';

// ---------------------------------------------------------------------------
// F250 금지 단어
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '처치'];

function checkF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(
        `F250 violation in ${context}: contains banned word "${word}"\n  Value: "${text}"`,
      );
    }
  });
}

// ---------------------------------------------------------------------------
// 1. 3개 템플릿 모두 존재
// ---------------------------------------------------------------------------

describe('HANDOFF_TEMPLATES — 수량', () => {
  test('총 3개 템플릿 존재', () => {
    expect(HANDOFF_TEMPLATES.length).toBe(3);
  });

  test('필수 템플릿 ID 존재: sbar_general', () => {
    expect(HANDOFF_TEMPLATES.find((t) => t.id === 'sbar_general')).toBeDefined();
  });

  test('필수 템플릿 ID 존재: ipass_night', () => {
    expect(HANDOFF_TEMPLATES.find((t) => t.id === 'ipass_night')).toBeDefined();
  });

  test('필수 템플릿 ID 존재: postop_surgery', () => {
    expect(HANDOFF_TEMPLATES.find((t) => t.id === 'postop_surgery')).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// 2. 각 템플릿에 ≥3개 섹션
// ---------------------------------------------------------------------------

describe('각 템플릿 섹션 수 ≥3', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    test(`"${template.id}" — 섹션 ≥3개`, () => {
      expect(template.sections.length).toBeGreaterThanOrEqual(3);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. 각 섹션에 ≥2개 항목
// ---------------------------------------------------------------------------

describe('각 섹션 항목 수 ≥2', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    template.sections.forEach((section) => {
      test(`"${template.id}" > "${section.id}" — 항목 ≥2개`, () => {
        expect(section.items.length).toBeGreaterThanOrEqual(2);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 4. F250 금지 단어 스캔
// ---------------------------------------------------------------------------

describe('F250 — 금지 단어 검증 (처방/투여/권고/시행/처치)', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    test(`"${template.id}" — F250 금지 단어 없음`, () => {
      expect(() => {
        checkF250(template.nameKo, `${template.id}.nameKo`);
        checkF250(template.description, `${template.id}.description`);
        template.sections.forEach((section) => {
          checkF250(section.titleKo, `${template.id}.${section.id}.titleKo`);
          section.items.forEach((item) => {
            checkF250(item.labelKo, `${template.id}.${section.id}.${item.id}.labelKo`);
            checkF250(item.descriptionKo, `${template.id}.${section.id}.${item.id}.descriptionKo`);
          });
        });
      }).not.toThrow();
    });
  });
});

// ---------------------------------------------------------------------------
// 5. labelKo / descriptionKo 비어있지 않음
// ---------------------------------------------------------------------------

describe('항목 텍스트 비어있지 않음', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    template.sections.forEach((section) => {
      section.items.forEach((item) => {
        test(`"${template.id}" > "${item.id}" — labelKo/descriptionKo 비어있지 않음`, () => {
          expect(item.labelKo.trim().length).toBeGreaterThan(0);
          expect(item.descriptionKo.trim().length).toBeGreaterThan(0);
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. 각 템플릿에 required 항목 존재
// ---------------------------------------------------------------------------

describe('각 템플릿에 required 항목 존재', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    test(`"${template.id}" — required 항목 ≥1개 존재`, () => {
      const requiredItems = template.sections
        .flatMap((s) => s.items)
        .filter((item) => item.required);
      expect(requiredItems.length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. Lookup helpers 동작 확인
// ---------------------------------------------------------------------------

describe('Lookup helpers', () => {
  test('getTemplateById — sbar_general 반환', () => {
    const result = getTemplateById('sbar_general');
    expect(result).toBeDefined();
    expect(result?.id).toBe('sbar_general');
  });

  test('getTemplateById — 존재하지 않는 ID는 undefined 반환', () => {
    const result = getTemplateById('non_existent_template');
    expect(result).toBeUndefined();
  });

  test('getTemplatesForDepartment — im 분과는 all 포함 템플릿 반환', () => {
    const results = getTemplatesForDepartment('im');
    expect(results.length).toBeGreaterThan(0);
    results.forEach((t) => {
      expect(
        t.departmentCodes.includes('all') || t.departmentCodes.includes('im'),
      ).toBe(true);
    });
  });

  test('getTemplatesForDepartment — sx 분과 조회 시 postop_surgery 포함', () => {
    const results = getTemplatesForDepartment('sx');
    const hasPostop = results.some((t) => t.id === 'postop_surgery');
    expect(hasPostop).toBe(true);
  });

  test('getTemplatesForDepartment — all 포함 템플릿은 모든 분과에서 반환', () => {
    const allTemplates = HANDOFF_TEMPLATES.filter((t) => t.departmentCodes.includes('all'));
    const resultsForIM = getTemplatesForDepartment('im');
    allTemplates.forEach((t) => {
      expect(resultsForIM.some((r) => r.id === t.id)).toBe(true);
    });
  });
});

// ---------------------------------------------------------------------------
// 8. countTotalItems / countRequiredItems 정확성
// ---------------------------------------------------------------------------

describe('countTotalItems / countRequiredItems', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    test(`"${template.id}" — countTotalItems 정확`, () => {
      const manual = template.sections.reduce((sum, s) => sum + s.items.length, 0);
      expect(countTotalItems(template)).toBe(manual);
    });

    test(`"${template.id}" — countRequiredItems 정확`, () => {
      const manual = template.sections.reduce(
        (sum, s) => sum + s.items.filter((i) => i.required).length,
        0,
      );
      expect(countRequiredItems(template)).toBe(manual);
    });
  });
});

// ---------------------------------------------------------------------------
// 9. ID 중복 없음 (전체 항목)
// ---------------------------------------------------------------------------

describe('항목 ID 중복 없음', () => {
  test('모든 템플릿 전체 항목 ID 중복 없음', () => {
    const allItemIds: string[] = [];
    HANDOFF_TEMPLATES.forEach((template) => {
      template.sections.forEach((section) => {
        section.items.forEach((item) => allItemIds.push(item.id));
      });
    });
    const unique = new Set(allItemIds);
    expect(unique.size).toBe(allItemIds.length);
  });

  test('섹션 ID 중복 없음 (전체)', () => {
    const allSectionIds: string[] = [];
    HANDOFF_TEMPLATES.forEach((template) => {
      template.sections.forEach((section) => allSectionIds.push(section.id));
    });
    const unique = new Set(allSectionIds);
    expect(unique.size).toBe(allSectionIds.length);
  });
});

// ---------------------------------------------------------------------------
// 10. departmentCodes 비어있지 않음
// ---------------------------------------------------------------------------

describe('departmentCodes 비어있지 않음', () => {
  HANDOFF_TEMPLATES.forEach((template) => {
    test(`"${template.id}" — departmentCodes 비어있지 않음`, () => {
      expect(template.departmentCodes.length).toBeGreaterThan(0);
    });
  });
});
