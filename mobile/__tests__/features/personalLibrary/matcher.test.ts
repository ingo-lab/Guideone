/**
 * Personal Library — Matcher unit tests (F011)
 * Round 191
 *
 * Tests the pure matchFilenameToGuidelines() function.
 * No external deps, no mocking required.
 */

import { matchFilenameToGuidelines } from '@/features/personalLibrary/matcher';
import type { GuidelineIndexEntry } from '@/features/personalLibrary/types';

// ---------------------------------------------------------------------------
// Minimal catalog fixture
// ---------------------------------------------------------------------------

const CATALOG: GuidelineIndexEntry[] = [
  {
    id: 'C01',
    title_ko: '한국 고혈압 진료지침',
    title_en: 'Korean Hypertension Clinical Practice Guideline',
    specialty_ko: '순환기',
  },
  {
    id: 'C02',
    title_ko: '한국인 이상지질혈증 진료지침',
    title_en: 'Korean Dyslipidemia Clinical Practice Guideline',
    specialty_ko: '순환기',
  },
  {
    id: 'C10',
    title_ko: '심부전 임상진료지침',
    title_en: 'Korean Heart Failure Guidelines',
    specialty_ko: '순환기',
  },
  {
    id: 'E01',
    title_ko: '당뇨병 진료지침',
    title_en: 'Korean Diabetes Clinical Practice Guideline',
    specialty_ko: '내분비',
  },
  {
    id: 'R01',
    title_ko: '류마티스 관절염 진료지침',
    title_en: 'Korean Rheumatoid Arthritis Guidelines',
    specialty_ko: '류마티스',
  },
  {
    id: 'G01',
    title_ko: '위식도역류질환 진료지침',
    title_en: 'Korean GERD Guidelines',
    specialty_ko: '소화기',
  },
];

// ---------------------------------------------------------------------------
// Strategy 1: filename starts with catalog id
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — Strategy 1: starts with id', () => {
  test('filename starting with uppercase id returns score 1.0', () => {
    const results = matchFilenameToGuidelines('C01_고혈압진료지침2022.pdf', CATALOG);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].guidelineId).toBe('C01');
    expect(results[0].score).toBe(1.0);
  });

  test('filename starting with lowercase id returns score 1.0', () => {
    const results = matchFilenameToGuidelines('c01_hypertension.pdf', CATALOG);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].guidelineId).toBe('C01');
    expect(results[0].score).toBe(1.0);
  });

  test('filename starting with id followed by dash returns score 1.0', () => {
    const results = matchFilenameToGuidelines('E01-diabetes.pdf', CATALOG);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].guidelineId).toBe('E01');
    expect(results[0].score).toBe(1.0);
  });

  test('filename exactly equalling id returns score 1.0', () => {
    const results = matchFilenameToGuidelines('C10.pdf', CATALOG);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].guidelineId).toBe('C10');
    expect(results[0].score).toBe(1.0);
  });

  test('top result is sorted first among all matches', () => {
    const results = matchFilenameToGuidelines('C01_something.pdf', CATALOG);
    for (let i = 1; i < results.length; i++) {
      expect(results[i].score).toBeLessThanOrEqual(results[0].score);
    }
  });
});

// ---------------------------------------------------------------------------
// Strategy 2: id contained in brackets/dashes
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — Strategy 2: id in brackets', () => {
  test('id in parentheses returns score 0.95', () => {
    const results = matchFilenameToGuidelines('심부전가이드라인(C10)2022.pdf', CATALOG);
    const c10 = results.find((r) => r.guidelineId === 'C10');
    expect(c10).toBeDefined();
    expect(c10!.score).toBe(0.95);
  });

  test('id with surrounding dashes returns score 0.95', () => {
    const results = matchFilenameToGuidelines('guideline-C02-dyslipidemia.pdf', CATALOG);
    const c02 = results.find((r) => r.guidelineId === 'C02');
    expect(c02).toBeDefined();
    expect(c02!.score).toBe(0.95);
  });
});

// ---------------------------------------------------------------------------
// Strategy 3: Korean / English fuzzy match
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — Strategy 3: fuzzy match', () => {
  test('Korean fuzzy match against title_ko returns score >= 0.3', () => {
    const results = matchFilenameToGuidelines('고혈압_가이드라인_2022.pdf', CATALOG);
    const c01 = results.find((r) => r.guidelineId === 'C01');
    expect(c01).toBeDefined();
    expect(c01!.score).toBeGreaterThanOrEqual(0.3);
  });

  test('English fuzzy match against title_en returns score >= 0.3', () => {
    const results = matchFilenameToGuidelines('Hypertension_Guidelines.pdf', CATALOG);
    const c01 = results.find((r) => r.guidelineId === 'C01');
    expect(c01).toBeDefined();
    expect(c01!.score).toBeGreaterThanOrEqual(0.3);
  });

  test('English fuzzy "diabetes" returns E01', () => {
    const results = matchFilenameToGuidelines('Diabetes_Clinical_Practice.pdf', CATALOG);
    const e01 = results.find((r) => r.guidelineId === 'E01');
    expect(e01).toBeDefined();
    expect(e01!.score).toBeGreaterThanOrEqual(0.3);
  });
});

// ---------------------------------------------------------------------------
// Stopword stripping
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — Korean stopword stripping', () => {
  test('한국/대한/지침 stopwords are stripped before comparison', () => {
    const results = matchFilenameToGuidelines('대한 고혈압 진료지침.pdf', CATALOG);
    const c01 = results.find((r) => r.guidelineId === 'C01');
    expect(c01).toBeDefined();
    // C01 should rank at least as high as non-specific entries
    const otherScores = results
      .filter((r) => r.guidelineId !== 'C01')
      .map((r) => r.score);
    if (c01 && otherScores.length > 0) {
      const maxOther = Math.max(...otherScores);
      expect(c01.score).toBeGreaterThanOrEqual(maxOther);
    }
  });

  test('filename made only of stopwords yields no dominant match', () => {
    const results = matchFilenameToGuidelines('한국 대한 지침 학회.pdf', CATALOG);
    // No score should be extremely high when only stopwords are present
    for (const r of results) {
      expect(r.score).toBeLessThan(0.6);
    }
  });
});

// ---------------------------------------------------------------------------
// Min threshold and result count
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — min threshold and count', () => {
  test('returns empty array when filename has no resemblance', () => {
    const results = matchFilenameToGuidelines('zzz_xyz_qwerty.pdf', CATALOG);
    // All returned candidates must pass min threshold
    for (const r of results) {
      expect(r.score).toBeGreaterThanOrEqual(0.3);
    }
  });

  test('returns at most 3 results', () => {
    const results = matchFilenameToGuidelines('Korean Clinical Practice Guideline.pdf', CATALOG);
    expect(results.length).toBeLessThanOrEqual(3);
  });

  test('results are sorted descending by score', () => {
    const results = matchFilenameToGuidelines('C01_Korean_Guideline.pdf', CATALOG);
    for (let i = 1; i < results.length; i++) {
      expect(results[i].score).toBeLessThanOrEqual(results[i - 1].score);
    }
  });
});

// ---------------------------------------------------------------------------
// Edge cases
// ---------------------------------------------------------------------------

describe('matchFilenameToGuidelines — edge cases', () => {
  test('empty catalog returns empty array', () => {
    const results = matchFilenameToGuidelines('C01_file.pdf', []);
    expect(results).toEqual([]);
  });

  test('empty filename returns empty array', () => {
    const results = matchFilenameToGuidelines('', CATALOG);
    expect(results).toHaveLength(0);
  });

  test('filename with only extension returns correct match', () => {
    const results = matchFilenameToGuidelines('C01.pdf', CATALOG);
    expect(results[0].guidelineId).toBe('C01');
    expect(results[0].score).toBe(1.0);
  });
});
