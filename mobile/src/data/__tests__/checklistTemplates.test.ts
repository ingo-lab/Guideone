/**
 * CC01 — checklistTemplates.ts 단위 테스트 (Checklist Starter Templates)
 *
 * 검증 항목:
 *   1. 스키마 — 모든 템플릿 필수 필드(id, titleKo, category, steps) 존재 + 타입
 *   2. 개수 — ≥5개 템플릿, 각 ≥3개 단계 (cold-start 스캐폴드로 충분)
 *   3. id 중복 없음
 *   4. F250 banned-verb sweep — title + step 전수 (처방/투여/권고/시행/진단/처치)
 *   5. PHI sweep — looksLikePhi 와 동일 패턴으로 title + step 전수 (저장 가드 통과 보장)
 *   6. 빈 문자열 / 공백-only 필드 없음 + 단계 중복 없음(템플릿 내)
 *   7. cloneTemplateToSteps — 순수·불변·내용 동일 복사본
 *
 * PHI 0. 모든 텍스트는 합성 행정/물류 항목(환자 정보 아님).
 */

import {
  CHECKLIST_TEMPLATES,
  cloneTemplateToSteps,
  type ChecklistTemplate,
} from '../checklistTemplates';

// ---------------------------------------------------------------------------
// F250 banned-verb helper (casePresentationTemplates.test.ts 미러)
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '진단', '처치'] as const;

function assertNoF250(text: string, context: string): void {
  F250_BANNED.forEach((word) => {
    if (text.includes(word)) {
      throw new Error(`F250 위반 in ${context}: 금지 단어 "${word}" 포함\n  값: "${text}"`);
    }
  });
}

// EN side mirror of __tests__/compliance/i18n-coverage.test.ts banned verbs.
// The new EN template fields (titleEn / categoryEn / stepsEn) must stay
// noun-form scaffolds — no clinician action verbs.
const F250_BANNED_EN = [
  'prescribe',
  'administer',
  'we recommend',
  'we suggest',
  'please take',
  'you should',
  'diagnose',
] as const;

function assertNoF250En(text: string, context: string): void {
  const lowered = text.toLowerCase();
  F250_BANNED_EN.forEach((word) => {
    if (lowered.includes(word)) {
      throw new Error(`F250(EN) 위반 in ${context}: 금지 단어 "${word}" 포함\n  값: "${text}"`);
    }
  });
}

// ---------------------------------------------------------------------------
// PHI sweep — store 의 looksLikePhi(caseNotes.ts:141) 와 동일 패턴.
// 템플릿이 실제 store.create / store.addStep 가드를 통과해야 복제가 성립하므로
// 여기서 동일 규칙으로 사전 검증한다.
// ---------------------------------------------------------------------------

function looksLikePhi(text: string): boolean {
  if (/\d{6}-?\d{7}/.test(text)) return true; // 주민번호
  if (/(M|H|N)\d{6,9}/i.test(text)) return true; // 병록번호 추정
  if (/[가-힣]{3}\s*\d/.test(text)) return true; // 한글 이름 + 번호
  return false;
}

// ---------------------------------------------------------------------------
// 1. Array shape
// ---------------------------------------------------------------------------

describe('CHECKLIST_TEMPLATES — 배열 형태', () => {
  it('비어 있지 않은 배열로 export 된다', () => {
    expect(Array.isArray(CHECKLIST_TEMPLATES)).toBe(true);
    expect(CHECKLIST_TEMPLATES.length).toBeGreaterThan(0);
  });

  it('cold-start 보완에 충분한 ≥5개 템플릿을 보유한다', () => {
    expect(CHECKLIST_TEMPLATES.length).toBeGreaterThanOrEqual(5);
  });
});

// ---------------------------------------------------------------------------
// 2. Schema + field types
// ---------------------------------------------------------------------------

describe('CHECKLIST_TEMPLATES — 스키마', () => {
  it.each(CHECKLIST_TEMPLATES.map((t) => [t.id, t] as const))(
    '%s 는 모든 필수 필드를 올바른 타입으로 보유한다',
    (_id, tpl) => {
      expect(typeof tpl.id).toBe('string');
      expect(tpl.id.length).toBeGreaterThan(0);
      expect(typeof tpl.titleKo).toBe('string');
      expect(tpl.titleKo.trim().length).toBeGreaterThan(0);
      expect(typeof tpl.titleEn).toBe('string');
      expect(tpl.titleEn.trim().length).toBeGreaterThan(0);
      expect(typeof tpl.category).toBe('string');
      expect(tpl.category.trim().length).toBeGreaterThan(0);
      expect(typeof tpl.categoryEn).toBe('string');
      expect(tpl.categoryEn.trim().length).toBeGreaterThan(0);
      expect(Array.isArray(tpl.steps)).toBe(true);
      expect(Array.isArray(tpl.stepsEn)).toBe(true);
    },
  );

  it('각 템플릿은 ≥3개 단계를 보유한다 (스캐폴드로 의미 있는 최소량)', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(tpl.steps.length).toBeGreaterThanOrEqual(3);
    });
  });

  it('stepsEn 은 steps 와 1:1 평행이다 (같은 길이)', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(tpl.stepsEn.length).toBe(tpl.steps.length);
    });
  });

  it('각 KO 단계 라벨은 공백이 아닌 문자열이다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      tpl.steps.forEach((step) => {
        expect(typeof step).toBe('string');
        expect(step.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('각 EN 단계 라벨은 공백이 아닌 문자열이다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      tpl.stepsEn.forEach((step) => {
        expect(typeof step).toBe('string');
        expect(step.trim().length).toBeGreaterThan(0);
      });
    });
  });

  it('템플릿 내 KO 단계는 중복되지 않는다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      const unique = new Set(tpl.steps);
      expect(unique.size).toBe(tpl.steps.length);
    });
  });

  it('템플릿 내 EN 단계는 중복되지 않는다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      const unique = new Set(tpl.stepsEn);
      expect(unique.size).toBe(tpl.stepsEn.length);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. ID uniqueness
// ---------------------------------------------------------------------------

describe('CHECKLIST_TEMPLATES — id 유일성', () => {
  it('템플릿 id 중복이 없다', () => {
    const ids = CHECKLIST_TEMPLATES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 4. F250 banned-verb sweep (titles + steps)
// ---------------------------------------------------------------------------

describe('CHECKLIST_TEMPLATES — F250 액션 동사 부재', () => {
  it('KO 제목·분류·단계 어디에도 금지 동사가 없다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      assertNoF250(tpl.titleKo, `${tpl.id}.titleKo`);
      assertNoF250(tpl.category, `${tpl.id}.category`);
      tpl.steps.forEach((step, i) => {
        assertNoF250(step, `${tpl.id}.steps[${i}]`);
      });
    });
  });

  it('EN 제목·분류·단계 어디에도 금지 동사가 없다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      assertNoF250En(tpl.titleEn, `${tpl.id}.titleEn`);
      assertNoF250En(tpl.categoryEn, `${tpl.id}.categoryEn`);
      tpl.stepsEn.forEach((step, i) => {
        assertNoF250En(step, `${tpl.id}.stepsEn[${i}]`);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 5. PHI sweep (titles + steps) — store 가드 통과 보장
// ---------------------------------------------------------------------------

describe('CHECKLIST_TEMPLATES — PHI 패턴 부재', () => {
  it('KO 제목·단계가 looksLikePhi 를 트리거하지 않는다 (저장 가드 통과)', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(looksLikePhi(tpl.titleKo)).toBe(false);
      tpl.steps.forEach((step) => {
        expect(looksLikePhi(step)).toBe(false);
      });
    });
  });

  it('EN 제목·단계가 looksLikePhi 를 트리거하지 않는다 (저장 가드 통과)', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(looksLikePhi(tpl.titleEn)).toBe(false);
      tpl.stepsEn.forEach((step) => {
        expect(looksLikePhi(step)).toBe(false);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. cloneTemplateToSteps — pure / immutable
// ---------------------------------------------------------------------------

describe('cloneTemplateToSteps', () => {
  it('lang 미지정(기본 ko)이면 KO step 과 동일한 배열을 반환한다', () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(cloneTemplateToSteps(tpl)).toEqual([...tpl.steps]);
    });
  });

  it("lang==='ko' 이면 KO step 과 동일한 배열을 반환한다", () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(cloneTemplateToSteps(tpl, 'ko')).toEqual([...tpl.steps]);
    });
  });

  it("lang==='en' 이면 EN step 과 동일한 배열을 반환한다", () => {
    CHECKLIST_TEMPLATES.forEach((tpl) => {
      expect(cloneTemplateToSteps(tpl, 'en')).toEqual([...tpl.stepsEn]);
    });
  });

  it('새 배열을 반환한다 (원본 steps 참조 아님)', () => {
    const tpl = CHECKLIST_TEMPLATES[0];
    const cloned = cloneTemplateToSteps(tpl);
    expect(cloned).not.toBe(tpl.steps as unknown as string[]);
    const clonedEn = cloneTemplateToSteps(tpl, 'en');
    expect(clonedEn).not.toBe(tpl.stepsEn as unknown as string[]);
  });

  it('반환 배열 변경이 원본 템플릿에 영향을 주지 않는다 (불변)', () => {
    const tpl = CHECKLIST_TEMPLATES[0];
    const before = tpl.steps.length;
    const cloned = cloneTemplateToSteps(tpl);
    cloned.push('mutated entry');
    expect(tpl.steps.length).toBe(before);
  });

  it('stepsEn 이 비면 KO 로 안전 폴백한다', () => {
    const synthetic: ChecklistTemplate = {
      id: 'tpl-synthetic-empty-en',
      titleKo: '합성 템플릿',
      titleEn: 'Synthetic template',
      category: '테스트',
      categoryEn: 'Test',
      steps: ['항목 하나', '항목 둘'],
      stepsEn: [],
    };
    expect(cloneTemplateToSteps(synthetic, 'en')).toEqual(['항목 하나', '항목 둘']);
  });

  it('합성 템플릿에서도 길이를 보존한다', () => {
    const synthetic: ChecklistTemplate = {
      id: 'tpl-synthetic',
      titleKo: '합성 템플릿',
      titleEn: 'Synthetic template',
      category: '테스트',
      categoryEn: 'Test',
      steps: ['항목 하나', '항목 둘'],
      stepsEn: ['Item one', 'Item two'],
    };
    expect(cloneTemplateToSteps(synthetic)).toEqual(['항목 하나', '항목 둘']);
    expect(cloneTemplateToSteps(synthetic, 'en')).toEqual(['Item one', 'Item two']);
  });
});
