/**
 * DR10 — guidelineVersionDiffs data unit tests.
 *
 * Covers:
 *   - 7 diffs exist; each diff has 4-8 change items
 *   - Every change item: non-empty topicKo, summaryKo, valid https sourceUrl
 *   - Every diff: oldVersion.year < newVersion.year
 *   - changeType values are valid enum members
 *   - Copyright guard: summaryKo <= 120 chars, overviewKo <= 200 chars,
 *     every change item carries a sourceUrl
 *   - F250 guard: no banned action verbs anywhere in Korean text
 *   - getDiffsBySpecialty / getDiffsByChangeType / searchDiffs behavior
 *   - ID uniqueness (across diffs + within change items)
 */

import {
  GUIDELINE_DIFFS,
  getDiffsBySpecialty,
  getDiffsByChangeType,
  searchDiffs,
  type ChangeType,
} from '../guidelineVersionDiffs';

const VALID_CHANGE_TYPES: ChangeType[] = ['added', 'revised', 'removed', 'reorganized'];

// F250: banned action verbs (SaMD guard)
const F250_BANNED_WORDS = ['처방', '투여', '권고', '시행', '처치'];

const HTTPS_URL = /^https:\/\/[^\s]+$/;

// ---------------------------------------------------------------------------
// Structure
// ---------------------------------------------------------------------------

describe('GUIDELINE_DIFFS structure', () => {
  it('contains exactly 7 version diffs', () => {
    expect(GUIDELINE_DIFFS).toHaveLength(7);
  });

  it('each diff has 4-8 change items', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.changes.length).toBeGreaterThanOrEqual(4);
      expect(diff.changes.length).toBeLessThanOrEqual(8);
    }
  });

  it('each diff has required string fields populated', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.id.trim().length).toBeGreaterThan(0);
      expect(diff.guidelineTitleKo.trim().length).toBeGreaterThan(0);
      expect(diff.societyKo.trim().length).toBeGreaterThan(0);
      expect(diff.societyAbbr.trim().length).toBeGreaterThan(0);
      expect(diff.specialty.trim().length).toBeGreaterThan(0);
      expect(diff.overviewKo.trim().length).toBeGreaterThan(0);
    }
  });

  it('each diff has a valid ISO date updatedAt', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(diff.updatedAt).getTime())).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------
// Change items
// ---------------------------------------------------------------------------

describe('change items', () => {
  it('each item has non-empty topicKo and summaryKo', () => {
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) {
        expect(item.topicKo.trim().length).toBeGreaterThan(0);
        expect(item.summaryKo.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('each item has a valid https sourceUrl', () => {
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) {
        expect(item.sourceUrl).toMatch(HTTPS_URL);
      }
    }
  });

  it('each item changeType is a valid enum member', () => {
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) {
        expect(VALID_CHANGE_TYPES).toContain(item.changeType);
      }
    }
  });

  it('diffs collectively span multiple change types', () => {
    const seen = new Set<ChangeType>();
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) seen.add(item.changeType);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});

// ---------------------------------------------------------------------------
// Version ordering
// ---------------------------------------------------------------------------

describe('version ordering', () => {
  it('oldVersion.year < newVersion.year for every diff', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.oldVersion.year).toBeLessThan(diff.newVersion.year);
    }
  });

  it('old and new version urls are valid https', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.oldVersion.url).toMatch(HTTPS_URL);
      expect(diff.newVersion.url).toMatch(HTTPS_URL);
    }
  });
});

// ---------------------------------------------------------------------------
// Copyright guard (Rule C)
// ---------------------------------------------------------------------------

describe('copyright guard', () => {
  it('every summaryKo is <= 120 chars (prevents body-text reproduction)', () => {
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) {
        expect(item.summaryKo.length).toBeLessThanOrEqual(120);
      }
    }
  });

  it('every overviewKo is <= 200 chars', () => {
    for (const diff of GUIDELINE_DIFFS) {
      expect(diff.overviewKo.length).toBeLessThanOrEqual(200);
    }
  });

  it('every change item carries a sourceUrl deep link', () => {
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) {
        expect(typeof item.sourceUrl).toBe('string');
        expect(item.sourceUrl.length).toBeGreaterThan(0);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// F250 guard (SaMD)
// ---------------------------------------------------------------------------

describe('F250 guard — no banned action verbs', () => {
  it('topicKo / summaryKo / overviewKo / sectionKo contain 0 banned words', () => {
    const violations: string[] = [];
    for (const diff of GUIDELINE_DIFFS) {
      const diffText = `${diff.overviewKo} ${diff.guidelineTitleKo}`;
      for (const word of F250_BANNED_WORDS) {
        if (diffText.includes(word)) {
          violations.push(`${diff.id} overview/title: "${word}"`);
        }
      }
      for (const item of diff.changes) {
        const itemText = `${item.topicKo} ${item.summaryKo} ${item.sectionKo ?? ''}`;
        for (const word of F250_BANNED_WORDS) {
          if (itemText.includes(word)) {
            violations.push(`${item.id}: "${word}"`);
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// ID uniqueness
// ---------------------------------------------------------------------------

describe('id uniqueness', () => {
  it('diff ids are globally unique', () => {
    const ids = GUIDELINE_DIFFS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('change item ids are globally unique across all diffs', () => {
    const ids: string[] = [];
    for (const diff of GUIDELINE_DIFFS) {
      for (const item of diff.changes) ids.push(item.id);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// getDiffsBySpecialty
// ---------------------------------------------------------------------------

describe('getDiffsBySpecialty', () => {
  it('returns only diffs matching the given specialty', () => {
    const im = getDiffsBySpecialty('im');
    expect(im.length).toBeGreaterThan(0);
    expect(im.every((d) => d.specialty === 'im')).toBe(true);
  });

  it('returns the neuro stroke diff', () => {
    const neuro = getDiffsBySpecialty('neuro');
    expect(neuro.length).toBe(1);
    expect(neuro[0].id).toBe('diff-kss-stroke');
  });

  it('returns empty array for an unknown specialty', () => {
    expect(getDiffsBySpecialty('__none__')).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// getDiffsByChangeType
// ---------------------------------------------------------------------------

describe('getDiffsByChangeType', () => {
  it('returns all diffs for "all"', () => {
    expect(getDiffsByChangeType('all')).toHaveLength(GUIDELINE_DIFFS.length);
  });

  it('returns only diffs containing at least one matching change type', () => {
    const added = getDiffsByChangeType('added');
    expect(added.length).toBeGreaterThan(0);
    expect(added.every((d) => d.changes.some((c) => c.changeType === 'added'))).toBe(true);
  });

  it('returns diffs that contain a removed change item', () => {
    const removed = getDiffsByChangeType('removed');
    expect(removed.every((d) => d.changes.some((c) => c.changeType === 'removed'))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// searchDiffs
// ---------------------------------------------------------------------------

describe('searchDiffs', () => {
  it('returns all diffs for an empty query', () => {
    expect(searchDiffs('')).toHaveLength(GUIDELINE_DIFFS.length);
    expect(searchDiffs('   ')).toHaveLength(GUIDELINE_DIFFS.length);
  });

  it('matches by guideline title', () => {
    const result = searchDiffs('심부전');
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((d) => d.id === 'diff-ksc-hf')).toBe(true);
  });

  it('matches by society name', () => {
    const result = searchDiffs('대한당뇨병학회');
    expect(result.some((d) => d.id === 'diff-kda-dm')).toBe(true);
  });

  it('matches by society abbreviation case-insensitively', () => {
    const result = searchDiffs('kss');
    expect(result.some((d) => d.id === 'diff-kss-stroke')).toBe(true);
  });

  it('returns empty array when nothing matches', () => {
    expect(searchDiffs('zzzznomatch')).toEqual([]);
  });
});
