/**
 * R174 — Insurance code catalog tests.
 */

import {
  getCategoryCounts,
  getCodeById,
  getCodesByCategory,
  INSURANCE_CATEGORIES,
  INSURANCE_CODES,
  searchCodes,
} from '../insuranceCodesKr';

const F250_VERBS = ['처방', '투여', '권고', '시행', '진단'];

describe('insuranceCodesKr — catalog integrity', () => {
  it('has at least 20 codes', () => {
    expect(INSURANCE_CODES.length).toBeGreaterThanOrEqual(20);
  });

  it('all codes have non-empty required fields', () => {
    for (const c of INSURANCE_CODES) {
      expect(c.code.length).toBeGreaterThan(0);
      expect(c.nameKo.length).toBeGreaterThan(0);
      expect(c.pointsLabelKo.length).toBeGreaterThan(0);
      expect(c.sourceUrl).toMatch(/^https?:\/\//);
    }
  });

  it('all code IDs are unique', () => {
    const set = new Set(INSURANCE_CODES.map((c) => c.code));
    expect(set.size).toBe(INSURANCE_CODES.length);
  });

  it('all categories are valid enum values', () => {
    for (const c of INSURANCE_CODES) {
      expect(INSURANCE_CATEGORIES).toContain(c.category);
    }
  });

  it('F250 audit — no action verbs in nameKo/notesKo/pointsLabelKo', () => {
    for (const c of INSURANCE_CODES) {
      const corpus = `${c.nameKo} ${c.notesKo ?? ''} ${c.pointsLabelKo}`;
      for (const verb of F250_VERBS) {
        expect(corpus).not.toContain(verb);
      }
    }
  });

  it('no fee numbers hardcoded in pointsLabelKo', () => {
    for (const c of INSURANCE_CODES) {
      expect(c.pointsLabelKo).not.toMatch(/\d{2,}[,.]?\d*\s*원/);
    }
  });

  it('all sourceUrls point to HIRA', () => {
    for (const c of INSURANCE_CODES) {
      expect(c.sourceUrl).toContain('hira.or.kr');
    }
  });
});

describe('getCodesByCategory', () => {
  it('returns codes only of that category', () => {
    const consults = getCodesByCategory('진찰료');
    expect(consults.length).toBeGreaterThan(0);
    for (const c of consults) {
      expect(c.category).toBe('진찰료');
    }
  });

  it('every category has at least 1 entry', () => {
    for (const cat of INSURANCE_CATEGORIES) {
      const list = getCodesByCategory(cat);
      expect(list.length).toBeGreaterThan(0);
    }
  });
});

describe('searchCodes', () => {
  it('empty query returns full catalog', () => {
    expect(searchCodes('').length).toBe(INSURANCE_CODES.length);
    expect(searchCodes('   ').length).toBe(INSURANCE_CODES.length);
  });

  it('matches code prefix case-insensitively', () => {
    const r = searchCodes('aa');
    expect(r.length).toBeGreaterThan(0);
    for (const c of r) {
      expect(c.code.toLowerCase().startsWith('aa')).toBe(true);
    }
  });

  it('matches nameKo substring', () => {
    const r = searchCodes('진찰료');
    expect(r.length).toBeGreaterThanOrEqual(7);
    for (const c of r) {
      expect(c.nameKo).toContain('진찰료');
    }
  });

  it('matches notesKo substring', () => {
    const r = searchCodes('당뇨');
    expect(r.length).toBeGreaterThan(0);
  });

  it('returns empty for no match', () => {
    expect(searchCodes('xyzunknown')).toHaveLength(0);
  });
});

describe('getCodeById', () => {
  it('returns matching code', () => {
    const c = getCodeById('AA100');
    expect(c).toBeDefined();
    expect(c?.nameKo).toContain('초진');
  });

  it('returns undefined for unknown code', () => {
    expect(getCodeById('ZZ999')).toBeUndefined();
  });
});

describe('getCategoryCounts', () => {
  it('returns counts matching catalog', () => {
    const counts = getCategoryCounts();
    let total = 0;
    for (const cat of INSURANCE_CATEGORIES) {
      total += counts[cat];
    }
    expect(total).toBe(INSURANCE_CODES.length);
  });

  it('counts match per-category filter', () => {
    const counts = getCategoryCounts();
    for (const cat of INSURANCE_CATEGORIES) {
      expect(counts[cat]).toBe(getCodesByCategory(cat).length);
    }
  });
});
