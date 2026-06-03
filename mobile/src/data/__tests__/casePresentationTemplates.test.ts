/**
 * CP01 — casePresentationTemplates.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 스키마 유효성 — 모든 필수 필드 존재 (id, nameKo, nameEn, specialty, sections)
 *   2. 10개 발표 유형 템플릿 존재 (im, surgery, er, peds + 5종 컨퍼런스 포맷)
 *   3. 섹션 수: 템플릿당 7-10개
 *   4. 항목 수: 섹션당 2-6개
 *   5. F250 금지 단어 (처방/투여/권고/시행/진단/처치) — labelKo + hint 전수 검사
 *   6. ID 중복 없음 (template / section / item 각각)
 *   7. required 필드 boolean 타입
 *   8. PII 패턴 부재 (주민번호/실명)
 *   9. 빈 문자열 필드 없음
 *  10. getTemplateById / getTotalItemCount 헬퍼 정상 동작
 */

import {
  CASE_PRESENTATION_TEMPLATES,
  getTemplateById,
  getTotalItemCount,
  type CasePresentationTemplate,
} from '../casePresentationTemplates';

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

// PII detection
const RESIDENT_ID_RE = /\d{6}-[1-4]\d{6}/;
const REAL_NAME_RE = /환자\s*[가-힣]{2,4}\s*(씨|님|의)/;

// ---------------------------------------------------------------------------
// 1. Array exported and non-empty
// ---------------------------------------------------------------------------

describe('CASE_PRESENTATION_TEMPLATES array', () => {
  it('is exported as a non-empty array', () => {
    expect(Array.isArray(CASE_PRESENTATION_TEMPLATES)).toBe(true);
    expect(CASE_PRESENTATION_TEMPLATES.length).toBeGreaterThan(0);
  });

  it('has at least the original 4 specialty templates plus added conference formats', () => {
    expect(CASE_PRESENTATION_TEMPLATES.length).toBeGreaterThanOrEqual(10);
  });

  it('still includes the original 4 specialty templates (additive change)', () => {
    const ids = CASE_PRESENTATION_TEMPLATES.map((t) => t.id);
    ['im-general', 'surgery-general', 'er-general', 'peds-general'].forEach((id) => {
      expect(ids).toContain(id);
    });
  });

  it('includes the added conference/presentation formats', () => {
    const ids = CASE_PRESENTATION_TEMPLATES.map((t) => t.id);
    [
      'morning-report',
      'mm-conference',
      'cpc-conference',
      'grand-rounds',
      'case-report',
      'academic-presentation',
    ].forEach((id) => {
      expect(ids).toContain(id);
    });
  });
});

// ---------------------------------------------------------------------------
// 2. All 4 specialties covered
// ---------------------------------------------------------------------------

describe('Specialty coverage', () => {
  const EXPECTED_SPECIALTIES = [
    'im',
    'surgery',
    'er',
    'peds',
    'morning-report',
    'mm-conference',
    'cpc',
    'grand-rounds',
    'case-report',
    'academic',
  ];

  it('covers all required specialties', () => {
    const actualSpecialties = CASE_PRESENTATION_TEMPLATES.map((t) => t.specialty);
    EXPECTED_SPECIALTIES.forEach((sp) => {
      expect(actualSpecialties).toContain(sp);
    });
  });

  it('has unique specialty values', () => {
    const specialties = CASE_PRESENTATION_TEMPLATES.map((t) => t.specialty);
    const unique = new Set(specialties);
    expect(unique.size).toBe(specialties.length);
  });
});

// ---------------------------------------------------------------------------
// 3. Schema validation — each template
// ---------------------------------------------------------------------------

describe('Template schema validation', () => {
  CASE_PRESENTATION_TEMPLATES.forEach((template) => {
    describe(`Template: ${template.id}`, () => {
      it('has required top-level string fields', () => {
        expect(typeof template.id).toBe('string');
        expect(template.id.length).toBeGreaterThan(0);
        expect(typeof template.nameKo).toBe('string');
        expect(template.nameKo.length).toBeGreaterThan(0);
        expect(typeof template.nameEn).toBe('string');
        expect(template.nameEn.length).toBeGreaterThan(0);
        expect(typeof template.specialty).toBe('string');
        expect(template.specialty.length).toBeGreaterThan(0);
      });

      it('has sections array with 7-10 sections', () => {
        expect(Array.isArray(template.sections)).toBe(true);
        expect(template.sections.length).toBeGreaterThanOrEqual(7);
        expect(template.sections.length).toBeLessThanOrEqual(10);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 4. Section schema validation
// ---------------------------------------------------------------------------

describe('Section schema validation', () => {
  CASE_PRESENTATION_TEMPLATES.forEach((template) => {
    template.sections.forEach((section) => {
      describe(`Section: ${template.id} / ${section.id}`, () => {
        it('has required string fields', () => {
          expect(typeof section.id).toBe('string');
          expect(section.id.length).toBeGreaterThan(0);
          expect(typeof section.sectionKo).toBe('string');
          expect(section.sectionKo.length).toBeGreaterThan(0);
          expect(typeof section.sectionEn).toBe('string');
          expect(section.sectionEn.length).toBeGreaterThan(0);
        });

        it('has items array with 2-6 items', () => {
          expect(Array.isArray(section.items)).toBe(true);
          expect(section.items.length).toBeGreaterThanOrEqual(2);
          expect(section.items.length).toBeLessThanOrEqual(6);
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 5. Item schema validation
// ---------------------------------------------------------------------------

describe('Item schema validation', () => {
  CASE_PRESENTATION_TEMPLATES.forEach((template) => {
    template.sections.forEach((section) => {
      section.items.forEach((item) => {
        describe(`Item: ${template.id} / ${section.id} / ${item.id}`, () => {
          it('has required string fields', () => {
            expect(typeof item.id).toBe('string');
            expect(item.id.length).toBeGreaterThan(0);
            expect(typeof item.labelKo).toBe('string');
            expect(item.labelKo.length).toBeGreaterThan(0);
            expect(typeof item.hint).toBe('string');
          });

          it('has boolean required field', () => {
            expect(typeof item.required).toBe('boolean');
          });
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. ID uniqueness
// ---------------------------------------------------------------------------

describe('ID uniqueness', () => {
  it('has unique template IDs', () => {
    const ids = CASE_PRESENTATION_TEMPLATES.map((t) => t.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });

  it('has unique section IDs across all templates', () => {
    const sectionIds: string[] = [];
    CASE_PRESENTATION_TEMPLATES.forEach((t) => {
      t.sections.forEach((s) => sectionIds.push(s.id));
    });
    const unique = new Set(sectionIds);
    expect(unique.size).toBe(sectionIds.length);
  });

  it('has unique item IDs across all templates', () => {
    const itemIds: string[] = [];
    CASE_PRESENTATION_TEMPLATES.forEach((t) => {
      t.sections.forEach((s) => {
        s.items.forEach((i) => itemIds.push(i.id));
      });
    });
    const unique = new Set(itemIds);
    expect(unique.size).toBe(itemIds.length);
  });
});

// ---------------------------------------------------------------------------
// 7. F250 banned word scan
// ---------------------------------------------------------------------------

describe('F250 banned word compliance', () => {
  CASE_PRESENTATION_TEMPLATES.forEach((template) => {
    it(`Template ${template.id}: no banned verbs in section labels`, () => {
      template.sections.forEach((section) => {
        expect(() =>
          assertNoF250(section.sectionKo, `${template.id}/${section.id}.sectionKo`),
        ).not.toThrow();
      });
    });

    it(`Template ${template.id}: no banned verbs in item labelKo`, () => {
      template.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(() =>
            assertNoF250(item.labelKo, `${template.id}/${section.id}/${item.id}.labelKo`),
          ).not.toThrow();
        });
      });
    });

    it(`Template ${template.id}: no banned verbs in item hints`, () => {
      template.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(() =>
            assertNoF250(item.hint, `${template.id}/${section.id}/${item.id}.hint`),
          ).not.toThrow();
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 8. PII absence
// ---------------------------------------------------------------------------

describe('PII absence', () => {
  it('no resident ID patterns in any text', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((template) => {
      template.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(RESIDENT_ID_RE.test(item.labelKo)).toBe(false);
          expect(RESIDENT_ID_RE.test(item.hint)).toBe(false);
        });
      });
    });
  });

  it('no real patient name patterns in any text', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((template) => {
      template.sections.forEach((section) => {
        section.items.forEach((item) => {
          expect(REAL_NAME_RE.test(item.labelKo)).toBe(false);
          expect(REAL_NAME_RE.test(item.hint)).toBe(false);
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 9. No empty required string fields
// ---------------------------------------------------------------------------

describe('No empty string fields', () => {
  it('no empty template nameKo or nameEn', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((t) => {
      expect(t.nameKo.trim()).not.toBe('');
      expect(t.nameEn.trim()).not.toBe('');
    });
  });

  it('no empty section sectionKo or sectionEn', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((t) => {
      t.sections.forEach((s) => {
        expect(s.sectionKo.trim()).not.toBe('');
        expect(s.sectionEn.trim()).not.toBe('');
      });
    });
  });

  it('no empty item labelKo', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((t) => {
      t.sections.forEach((s) => {
        s.items.forEach((i) => {
          expect(i.labelKo.trim()).not.toBe('');
        });
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 10. Helper functions
// ---------------------------------------------------------------------------

describe('getTemplateById', () => {
  it('returns the correct template for a valid ID', () => {
    const t = getTemplateById('im-general');
    expect(t).toBeDefined();
    expect(t?.specialty).toBe('im');
  });

  it('returns undefined for an unknown ID', () => {
    expect(getTemplateById('nonexistent-id')).toBeUndefined();
  });

  it('returns all 4 templates when called with each ID', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((template) => {
      expect(getTemplateById(template.id)).toEqual(template);
    });
  });
});

describe('getTotalItemCount', () => {
  it('returns correct item count for im-general template', () => {
    const t = getTemplateById('im-general');
    if (!t) throw new Error('im-general template not found');

    const manualCount = t.sections.reduce((sum, s) => sum + s.items.length, 0);
    expect(getTotalItemCount(t)).toBe(manualCount);
  });

  it('returns a positive number for every template', () => {
    CASE_PRESENTATION_TEMPLATES.forEach((template) => {
      expect(getTotalItemCount(template)).toBeGreaterThan(0);
    });
  });

  it('returns consistent count across multiple calls', () => {
    const t = CASE_PRESENTATION_TEMPLATES[0] as CasePresentationTemplate;
    expect(getTotalItemCount(t)).toBe(getTotalItemCount(t));
  });
});
