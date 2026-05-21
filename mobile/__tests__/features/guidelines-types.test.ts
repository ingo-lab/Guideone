/**
 * @jest-environment jsdom
 *
 * Round 134 — Guidelines type-filter integration tests.
 *
 * Verifies that each of the 4 non-guideline type views draws from the correct
 * data source and that query-based filtering works for all of them.
 *
 * These are unit tests on the data helpers rather than full React render
 * tests, keeping the suite fast while covering the critical data-wiring paths.
 */

// ---------------------------------------------------------------------------
// Mocks required by transitive imports
// ---------------------------------------------------------------------------

jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: string }) => string) =>
    selector({ lang: 'ko' }),
}));

// ---------------------------------------------------------------------------
// Subjects under test
// ---------------------------------------------------------------------------

import { ALL_SCORE_DEFS } from '../../src/features/score/registry';
import { DOSING_REGISTRY, searchDrugs } from '../../src/features/dosing/registry';
import {
  BUNDLED_INSURANCE,
  BUNDLED_INSURANCE_COUNT,
  filterInsurance,
  groupInsuranceByCategory,
} from '../../src/data/bundledInsurance';
import { ALL_MOCK_CASES } from '../../src/data/mockCases';
import { ALL_TEXTBOOK_CHAPTERS } from '../../src/data/textbookIndex';

// ---------------------------------------------------------------------------
// 1. 점수 type — ALL_SCORE_DEFS rendered
// ---------------------------------------------------------------------------

describe('점수 type — ScoresTypeView data source', () => {
  it('ALL_SCORE_DEFS contains 30 scores (R176: F030 acceptance — 30 across 6 categories)', () => {
    expect(ALL_SCORE_DEFS.length).toBe(30);
  });

  it('every ScoreDef has code, nameKo, categoryKo fields', () => {
    for (const s of ALL_SCORE_DEFS) {
      expect(typeof s.code).toBe('string');
      expect(s.code.length).toBeGreaterThan(0);
      expect(typeof s.nameKo).toBe('string');
      expect(s.nameKo.length).toBeGreaterThan(0);
      expect(typeof s.categoryKo).toBe('string');
    }
  });

  it('query filter: "심혈관" matches at least 2 scores', () => {
    const q = '심혈관';
    const filtered = ALL_SCORE_DEFS.filter(
      (s) =>
        s.nameKo.includes(q) ||
        s.nameEn.toLowerCase().includes(q.toLowerCase()) ||
        s.categoryKo.includes(q) ||
        s.category.includes(q.toLowerCase()),
    );
    expect(filtered.length).toBeGreaterThanOrEqual(2);
  });

  it('query filter: gibberish returns empty', () => {
    const q = '무관련쿼리xyz123';
    const filtered = ALL_SCORE_DEFS.filter(
      (s) =>
        s.nameKo.includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.categoryKo.includes(q),
    );
    expect(filtered.length).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 2. 보험 type — BUNDLED_INSURANCE rendered
// ---------------------------------------------------------------------------

describe('보험 type — InsuranceTypeView data source', () => {
  it('BUNDLED_INSURANCE_COUNT is 138', () => {
    expect(BUNDLED_INSURANCE_COUNT).toBe(138);
    expect(BUNDLED_INSURANCE.length).toBe(138);
  });

  it('every BundledInsuranceCard has id, name_ko, category_ko, coverage_class', () => {
    for (const c of BUNDLED_INSURANCE) {
      expect(typeof c.id).toBe('string');
      expect(c.id.length).toBeGreaterThan(0);
      expect(typeof c.name_ko).toBe('string');
      expect(c.name_ko.length).toBeGreaterThan(0);
      expect(typeof c.category_ko).toBe('string');
      expect(typeof c.coverage_class).toBe('string');
    }
  });

  it('filterInsurance("") returns all 138 items', () => {
    expect(filterInsurance('').length).toBe(138);
  });

  it('filterInsurance("아목시실린") returns at least 1 card', () => {
    expect(filterInsurance('아목시실린').length).toBeGreaterThanOrEqual(1);
  });

  it('filterInsurance("항생제") matches cards in 항생제 category', () => {
    const results = filterInsurance('항생제');
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((c) => c.category_ko === '항생제')).toBe(true);
  });

  it('filterInsurance("gibberish999xyz") returns empty', () => {
    expect(filterInsurance('gibberish999xyz').length).toBe(0);
  });

  it('groupInsuranceByCategory groups all cards without losing any', () => {
    const groups = groupInsuranceByCategory(BUNDLED_INSURANCE);
    const total = groups.reduce((sum, g) => sum + g.items.length, 0);
    expect(total).toBe(138);
  });

  it('groupInsuranceByCategory produces sorted categories', () => {
    const groups = groupInsuranceByCategory(BUNDLED_INSURANCE);
    const cats = groups.map((g) => g.category);
    const sorted = [...cats].sort((a, b) => a.localeCompare(b, 'ko'));
    expect(cats).toEqual(sorted);
  });
});

// ---------------------------------------------------------------------------
// 3. 약물 type — DOSING_REGISTRY rendered
// ---------------------------------------------------------------------------

describe('약물 type — DrugsTypeView data source', () => {
  it('DOSING_REGISTRY contains at least 10 drugs', () => {
    expect(DOSING_REGISTRY.length).toBeGreaterThanOrEqual(10);
  });

  it('every DrugEntry has id, nameKo, nameEn, drugClass, indications', () => {
    for (const d of DOSING_REGISTRY) {
      expect(typeof d.id).toBe('string');
      expect(d.id.length).toBeGreaterThan(0);
      expect(typeof d.nameKo).toBe('string');
      expect(typeof d.nameEn).toBe('string');
      expect(typeof d.drugClass).toBe('string');
      expect(Array.isArray(d.indications)).toBe(true);
      expect(d.indications.length).toBeGreaterThan(0);
    }
  });

  it('searchDrugs("") returns all drugs (at least 10)', () => {
    expect(searchDrugs('').length).toBeGreaterThanOrEqual(10);
  });

  it('searchDrugs("메트포르민") returns metformin', () => {
    const results = searchDrugs('메트포르민');
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].id).toBe('metformin');
  });

  it('searchDrugs("antibiotic_gibberish_xyz") returns empty', () => {
    expect(searchDrugs('antibiotic_gibberish_xyz').length).toBe(0);
  });

  it('all 10 drugs have at least one dose entry', () => {
    for (const d of DOSING_REGISTRY) {
      expect(d.doses.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// 4. 학습 type — mock cases + textbook chapters rendered
// ---------------------------------------------------------------------------

describe('학습 type — LearningTypeView data source', () => {
  it('ALL_MOCK_CASES has 27 cases (3 per specialty × 9 specialties)', () => {
    expect(ALL_MOCK_CASES.length).toBe(27);
  });

  it('every MockCase has id, titleKo, specialty, presentation.chiefComplaint', () => {
    for (const c of ALL_MOCK_CASES) {
      expect(typeof c.id).toBe('string');
      expect(c.id.length).toBeGreaterThan(0);
      expect(typeof c.titleKo).toBe('string');
      expect(typeof c.specialty).toBe('string');
      expect(typeof c.presentation.chiefComplaint).toBe('string');
    }
  });

  it('ALL_TEXTBOOK_CHAPTERS is non-empty', () => {
    expect(ALL_TEXTBOOK_CHAPTERS.length).toBeGreaterThan(0);
  });

  it('every TextbookChapter has textbookId, chapterNumber, titleKo', () => {
    for (const ch of ALL_TEXTBOOK_CHAPTERS) {
      expect(typeof ch.textbookId).toBe('string');
      expect(ch.textbookId.length).toBeGreaterThan(0);
      expect(typeof ch.titleKo).toBe('string');
      expect(ch.titleKo.length).toBeGreaterThan(0);
    }
  });

  it('case query filter: "흉통" matches at least 1 case', () => {
    const q = '흉통';
    const results = ALL_MOCK_CASES.filter(
      (c) =>
        c.titleKo.toLowerCase().includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.presentation.chiefComplaint.toLowerCase().includes(q),
    );
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  it('chapter query filter: "심근경색" matches at least 1 chapter', () => {
    const q = '심근경색';
    const results = ALL_TEXTBOOK_CHAPTERS.filter(
      (ch) =>
        ch.titleKo.toLowerCase().includes(q) ||
        ch.titleEn.toLowerCase().includes(q.toLowerCase()) ||
        ch.topics.some((t) => t.toLowerCase().includes(q)),
    );
    expect(results.length).toBeGreaterThanOrEqual(1);
  });

  it('gibberish query returns no cases and no chapters', () => {
    const q = 'xyz무관련쿼리9999';
    const cases = ALL_MOCK_CASES.filter(
      (c) =>
        c.titleKo.includes(q) ||
        c.titleEn.toLowerCase().includes(q) ||
        c.presentation.chiefComplaint.includes(q),
    );
    const chapters = ALL_TEXTBOOK_CHAPTERS.filter(
      (ch) =>
        ch.titleKo.includes(q) ||
        ch.titleEn.toLowerCase().includes(q) ||
        ch.topics.some((t) => t.includes(q)),
    );
    expect(cases.length).toBe(0);
    expect(chapters.length).toBe(0);
  });
});
