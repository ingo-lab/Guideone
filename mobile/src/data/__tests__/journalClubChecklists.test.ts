/**
 * CP02 — journalClubChecklists.ts 단위 테스트
 *
 * 검증 항목:
 *   1. 4개 연구 유형 존재 (rct / observational / meta-analysis / case-report)
 *   2. 각 체크리스트에 ≥8개 질문
 *   3. F250 금지 단어 전수 검사 (questionKo + tip)
 *   4. 모든 질문에 categoryKo 와 tip 존재
 *   5. PII 패턴 부재 (주민번호 / 실명)
 *   6. 체크리스트 내 question ID 고유성
 *   7. 전체 question ID 고유성 (cross-checklist)
 *   8. studyTypeKo / studyTypeEn / icon 필드 존재
 *   9. getCategoriesForChecklist 유틸 동작 검증
 *  10. 연구 유형별 구체적 질문 수 검증
 */

import {
  JOURNAL_CLUB_CHECKLISTS,
  getCategoriesForChecklist,
} from '../journalClubChecklists';

// ---------------------------------------------------------------------------
// F250 banned-word helpers
// ---------------------------------------------------------------------------

const F250_BANNED = ['처방', '투여', '권고', '시행', '진단', '처치'] as const;

function hasF250Violation(text: string): string | null {
  for (const word of F250_BANNED) {
    if (text.includes(word)) return word;
  }
  return null;
}

// PII detection patterns
const RESIDENT_ID_RE = /\d{6}-[1-4]\d{6}/;
const REAL_NAME_RE = /환자\s*[가-힣]{2,4}\s*(씨|님|의)/;

// ---------------------------------------------------------------------------
// 1. All 4 study types present
// ---------------------------------------------------------------------------

describe('JOURNAL_CLUB_CHECKLISTS — 4개 연구 유형 존재', () => {
  const EXPECTED_IDS = ['rct', 'observational', 'meta-analysis', 'case-report'];

  test('배열이 존재하며 4개 항목을 포함한다', () => {
    expect(Array.isArray(JOURNAL_CLUB_CHECKLISTS)).toBe(true);
    expect(JOURNAL_CLUB_CHECKLISTS).toHaveLength(4);
  });

  EXPECTED_IDS.forEach((id) => {
    test(`id="${id}" 체크리스트가 존재한다`, () => {
      const found = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === id);
      expect(found).toBeDefined();
    });
  });
});

// ---------------------------------------------------------------------------
// 2. Each checklist has ≥8 questions
// ---------------------------------------------------------------------------

describe('각 체크리스트 — 질문 최소 8개', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    test(`${checklist.id}: 질문 수 ≥ 8 (실제: ${checklist.questions.length})`, () => {
      expect(checklist.questions.length).toBeGreaterThanOrEqual(8);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. F250 compliance scan
// ---------------------------------------------------------------------------

describe('F250 금지 단어 전수 검사', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    checklist.questions.forEach((q) => {
      test(`${checklist.id}/${q.id} — questionKo F250 준수`, () => {
        const violation = hasF250Violation(q.questionKo);
        expect(violation).toBeNull();
      });

      test(`${checklist.id}/${q.id} — tip F250 준수`, () => {
        const violation = hasF250Violation(q.tip);
        expect(violation).toBeNull();
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 4. All questions have categoryKo and tip
// ---------------------------------------------------------------------------

describe('모든 질문 — categoryKo 및 tip 필드 존재', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    checklist.questions.forEach((q) => {
      test(`${checklist.id}/${q.id} — categoryKo 비어있지 않음`, () => {
        expect(typeof q.categoryKo).toBe('string');
        expect(q.categoryKo.trim().length).toBeGreaterThan(0);
      });

      test(`${checklist.id}/${q.id} — tip 비어있지 않음`, () => {
        expect(typeof q.tip).toBe('string');
        expect(q.tip.trim().length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 5. No PII patterns
// ---------------------------------------------------------------------------

describe('PII 패턴 부재', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    checklist.questions.forEach((q) => {
      test(`${checklist.id}/${q.id} — 주민번호 패턴 없음`, () => {
        expect(q.questionKo).not.toMatch(RESIDENT_ID_RE);
        expect(q.tip).not.toMatch(RESIDENT_ID_RE);
      });

      test(`${checklist.id}/${q.id} — 실명 패턴 없음`, () => {
        expect(q.questionKo).not.toMatch(REAL_NAME_RE);
        expect(q.tip).not.toMatch(REAL_NAME_RE);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// 6. Question ID uniqueness within each checklist
// ---------------------------------------------------------------------------

describe('체크리스트 내 question ID 고유성', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    test(`${checklist.id}: 모든 question.id 가 고유하다`, () => {
      const ids = checklist.questions.map((q) => q.id);
      const unique = new Set(ids);
      expect(unique.size).toBe(ids.length);
    });
  });
});

// ---------------------------------------------------------------------------
// 7. Global question ID uniqueness (cross-checklist)
// ---------------------------------------------------------------------------

describe('전체 question ID 고유성 (cross-checklist)', () => {
  test('모든 체크리스트를 합쳐도 question.id 가 중복되지 않는다', () => {
    const allIds = JOURNAL_CLUB_CHECKLISTS.flatMap((c) => c.questions.map((q) => q.id));
    const unique = new Set(allIds);
    expect(unique.size).toBe(allIds.length);
  });
});

// ---------------------------------------------------------------------------
// 8. Checklist-level required metadata fields
// ---------------------------------------------------------------------------

describe('체크리스트 메타데이터 필드 존재', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    test(`${checklist.id} — studyTypeKo 비어있지 않음`, () => {
      expect(typeof checklist.studyTypeKo).toBe('string');
      expect(checklist.studyTypeKo.trim().length).toBeGreaterThan(0);
    });

    test(`${checklist.id} — studyTypeEn 비어있지 않음`, () => {
      expect(typeof checklist.studyTypeEn).toBe('string');
      expect(checklist.studyTypeEn.trim().length).toBeGreaterThan(0);
    });

    test(`${checklist.id} — icon 비어있지 않음`, () => {
      expect(typeof checklist.icon).toBe('string');
      expect(checklist.icon.trim().length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 9. getCategoriesForChecklist utility
// ---------------------------------------------------------------------------

describe('getCategoriesForChecklist 유틸', () => {
  JOURNAL_CLUB_CHECKLISTS.forEach((checklist) => {
    test(`${checklist.id}: 카테고리 배열이 비어있지 않고 중복이 없다`, () => {
      const categories = getCategoriesForChecklist(checklist);
      expect(categories.length).toBeGreaterThan(0);
      const unique = new Set(categories);
      expect(unique.size).toBe(categories.length);
    });

    test(`${checklist.id}: 반환된 카테고리가 실제 질문에 모두 존재하는 카테고리이다`, () => {
      const categories = getCategoriesForChecklist(checklist);
      const allCategoriesInQuestions = new Set(checklist.questions.map((q) => q.categoryKo));
      for (const cat of categories) {
        expect(allCategoriesInQuestions.has(cat)).toBe(true);
      }
    });

    test(`${checklist.id}: 모든 질문의 categoryKo 가 getCategoriesForChecklist 결과에 포함된다`, () => {
      const categories = new Set(getCategoriesForChecklist(checklist));
      for (const q of checklist.questions) {
        expect(categories.has(q.categoryKo)).toBe(true);
      }
    });
  });
});

// ---------------------------------------------------------------------------
// 10. Specific question count per study type
// ---------------------------------------------------------------------------

describe('연구 유형별 질문 수 검증', () => {
  test('RCT: 12개 질문', () => {
    const rct = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === 'rct');
    expect(rct?.questions).toHaveLength(12);
  });

  test('관찰 연구: 10개 질문', () => {
    const obs = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === 'observational');
    expect(obs?.questions).toHaveLength(10);
  });

  test('메타분석: 10개 질문', () => {
    const meta = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === 'meta-analysis');
    expect(meta?.questions).toHaveLength(10);
  });

  test('증례 보고: 8개 질문', () => {
    const cr = JOURNAL_CLUB_CHECKLISTS.find((c) => c.id === 'case-report');
    expect(cr?.questions).toHaveLength(8);
  });
});
