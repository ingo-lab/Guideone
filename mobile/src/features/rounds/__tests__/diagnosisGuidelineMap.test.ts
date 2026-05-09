/**
 * Round 114 — diagnosisGuidelineMap unit tests
 *
 * Tests:
 *   getGuidelinesForDiagnosis returns correct guideline IDs per diagnosis keyword
 *   maxResults is respected
 *   Empty diagnosis returns []
 *   Unknown diagnosis returns []
 *   All returned GuidelineMeta objects have required fields
 */

import {
  getGuidelinesForDiagnosis,
  matchedDiagnosisLabel,
  GUIDELINE_REGISTRY,
} from '../diagnosisGuidelineMap';

// ---------------------------------------------------------------------------
// Fixture matching
// ---------------------------------------------------------------------------

describe('getGuidelinesForDiagnosis', () => {
  describe('폐렴 / pneumonia', () => {
    test.each(['폐렴', 'pneumonia', 'CAP', 'PNA', 'cap'])(
      'matches keyword "%s"',
      (kw) => {
        const results = getGuidelinesForDiagnosis(kw);
        expect(results.length).toBeGreaterThan(0);
        expect(results[0].id).toBe('katrd-cap-2023');
      },
    );
  });

  describe('심부전 / heart failure', () => {
    test.each(['심부전', 'heart failure', 'HF', 'CHF', 'AHF'])(
      'matches keyword "%s"',
      (kw) => {
        const results = getGuidelinesForDiagnosis(kw);
        expect(results.length).toBeGreaterThan(0);
        expect(results[0].id).toBe('ksc-hf-2024');
      },
    );
  });

  describe('CKD / 신부전', () => {
    test.each(['CKD', 'ckd', '만성 신부전', 'AKI', '급성 신부전'])(
      'matches keyword "%s"',
      (kw) => {
        const results = getGuidelinesForDiagnosis(kw);
        expect(results.length).toBeGreaterThan(0);
        expect(results[0].id).toBe('ksn-ckd-2023');
      },
    );
  });

  describe('당뇨 / diabetes', () => {
    test.each(['당뇨', 'diabetes', 'DM', 'T2DM', 'HbA1c'])(
      'matches keyword "%s"',
      (kw) => {
        const results = getGuidelinesForDiagnosis(kw);
        expect(results.length).toBeGreaterThan(0);
        expect(results[0].id).toBe('kda-dm-2023');
      },
    );
  });

  describe('뇌졸중 / stroke', () => {
    test.each(['뇌졸중', 'stroke', 'TIA', 'CVA', 'Cerebrovascular'])(
      'matches keyword "%s"',
      (kw) => {
        const results = getGuidelinesForDiagnosis(kw);
        expect(results.length).toBeGreaterThan(0);
        expect(results[0].id).toBe('kss-stroke-2023');
      },
    );
  });

  it('returns [] for empty diagnosis', () => {
    expect(getGuidelinesForDiagnosis('')).toEqual([]);
  });

  it('returns [] for whitespace-only diagnosis', () => {
    expect(getGuidelinesForDiagnosis('   ')).toEqual([]);
  });

  it('returns [] for unknown diagnosis', () => {
    const result = getGuidelinesForDiagnosis('xanthomatosis');
    expect(result).toEqual([]);
  });

  it('respects maxResults', () => {
    const results = getGuidelinesForDiagnosis('폐렴', 2);
    expect(results.length).toBeLessThanOrEqual(2);
  });

  it('respects maxResults = 1', () => {
    const results = getGuidelinesForDiagnosis('심부전', 1);
    expect(results.length).toBe(1);
  });

  it('defaults to maxResults=3', () => {
    const results = getGuidelinesForDiagnosis('폐렴');
    expect(results.length).toBeLessThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// GuidelineMeta shape validation
// ---------------------------------------------------------------------------

describe('GuidelineMeta shape', () => {
  const allResults = getGuidelinesForDiagnosis('폐렴', 3);

  it('each result has required fields', () => {
    for (const meta of allResults) {
      expect(typeof meta.id).toBe('string');
      expect(typeof meta.nameKo).toBe('string');
      expect(typeof meta.society).toBe('string');
      expect(typeof meta.year).toBe('number');
      expect(typeof meta.url).toBe('string');
      // URL should start with https
      expect(meta.url).toMatch(/^https?:\/\//);
    }
  });
});

// ---------------------------------------------------------------------------
// GUIDELINE_REGISTRY completeness
// ---------------------------------------------------------------------------

describe('GUIDELINE_REGISTRY', () => {
  it('has at least 15 entries', () => {
    expect(Object.keys(GUIDELINE_REGISTRY).length).toBeGreaterThanOrEqual(15);
  });

  it('all entries have non-empty URLs', () => {
    for (const [, meta] of Object.entries(GUIDELINE_REGISTRY)) {
      expect(meta.url.length).toBeGreaterThan(0);
      expect(meta.url).toMatch(/^https?:\/\//);
    }
  });

  it('all entries have year >= 2009', () => {
    for (const [, meta] of Object.entries(GUIDELINE_REGISTRY)) {
      expect(meta.year).toBeGreaterThanOrEqual(2009);
    }
  });
});

// ---------------------------------------------------------------------------
// matchedDiagnosisLabel
// ---------------------------------------------------------------------------

describe('matchedDiagnosisLabel', () => {
  it('returns the original diagnosis string for a match', () => {
    expect(matchedDiagnosisLabel('폐렴 (CAP)')).toBe('폐렴 (CAP)');
  });

  it('returns the original string for no match', () => {
    expect(matchedDiagnosisLabel('희귀 질환')).toBe('희귀 질환');
  });

  it('returns empty for empty input', () => {
    expect(matchedDiagnosisLabel('')).toBe('');
  });
});
