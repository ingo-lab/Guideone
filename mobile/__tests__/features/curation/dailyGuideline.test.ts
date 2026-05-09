/**
 * EN02 — dailyGuideline.ts unit tests
 *
 * Verifies:
 *   - Same date → same guideline (deterministic)
 *   - Different dates → different guidelines (mostly)
 *   - All return values have valid externalUrl
 *   - estimatedReadMin = 5
 *   - djb2Hash stability
 *   - formatDateKey correctness
 */

import { getTodaysCuration, djb2Hash, formatDateKey } from '../../../src/features/curation/dailyGuideline';

// ---------------------------------------------------------------------------
// djb2Hash
// ---------------------------------------------------------------------------

describe('djb2Hash', () => {
  it('returns a non-negative integer', () => {
    const h = djb2Hash('2026-05-09');
    expect(h).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(h)).toBe(true);
  });

  it('is deterministic for the same input', () => {
    expect(djb2Hash('hello')).toBe(djb2Hash('hello'));
    expect(djb2Hash('2026-05-09')).toBe(djb2Hash('2026-05-09'));
  });

  it('produces different values for different inputs', () => {
    expect(djb2Hash('2026-05-09')).not.toBe(djb2Hash('2026-05-10'));
    expect(djb2Hash('2026-05-09')).not.toBe(djb2Hash('2026-06-09'));
  });

  it('handles empty string without throwing', () => {
    expect(() => djb2Hash('')).not.toThrow();
  });

  it('handles Korean characters', () => {
    const h = djb2Hash('가이드라인');
    expect(h).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// formatDateKey
// ---------------------------------------------------------------------------

describe('formatDateKey', () => {
  it('formats a known date correctly', () => {
    const d = new Date(2026, 4, 9); // May 9, 2026 (month is 0-indexed)
    expect(formatDateKey(d)).toBe('2026-05-09');
  });

  it('pads single-digit months and days', () => {
    const d = new Date(2026, 0, 1); // Jan 1
    expect(formatDateKey(d)).toBe('2026-01-01');
  });

  it('handles December 31', () => {
    const d = new Date(2026, 11, 31);
    expect(formatDateKey(d)).toBe('2026-12-31');
  });
});

// ---------------------------------------------------------------------------
// getTodaysCuration — determinism
// ---------------------------------------------------------------------------

describe('getTodaysCuration', () => {
  it('returns same guideline for same date (deterministic)', () => {
    const dateA = new Date(2026, 4, 9);
    const dateB = new Date(2026, 4, 9);
    const a = getTodaysCuration(dateA);
    const b = getTodaysCuration(dateB);
    expect(a.guidelineId).toBe(b.guidelineId);
    expect(a.chapterIndex).toBe(b.chapterIndex);
    expect(a.date).toBe(b.date);
  });

  it('returns same result on repeated calls with same date (stable)', () => {
    const d = new Date(2026, 3, 15); // April 15
    const results = Array.from({ length: 5 }, () => getTodaysCuration(d));
    const ids = results.map((r) => r.guidelineId);
    expect(new Set(ids).size).toBe(1);
  });

  it('returns different guidelines for different dates (mostly)', () => {
    // Test 10 consecutive days — expect at least 5 unique guidelines
    const results = Array.from({ length: 10 }, (_, i) => {
      const d = new Date(2026, 4, 1 + i);
      return getTodaysCuration(d).guidelineId;
    });
    const unique = new Set(results).size;
    expect(unique).toBeGreaterThan(4);
  });

  it('date field matches YYYY-MM-DD format of input date', () => {
    const d = new Date(2026, 4, 9);
    const result = getTodaysCuration(d);
    expect(result.date).toBe('2026-05-09');
  });

  // ---------------------------------------------------------------------------
  // Return value shape
  // ---------------------------------------------------------------------------

  it('estimatedReadMin is always 5', () => {
    const dates = [
      new Date(2026, 0, 1),
      new Date(2026, 3, 15),
      new Date(2026, 4, 9),
      new Date(2026, 6, 20),
      new Date(2026, 11, 31),
    ];
    for (const d of dates) {
      expect(getTodaysCuration(d).estimatedReadMin).toBe(5);
    }
  });

  it('externalUrl is a string starting with http', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.externalUrl).toMatch(/^https?:\/\//);
  });

  it('externalUrl varies across different dates (matches index)', () => {
    const urls = Array.from({ length: 10 }, (_, i) =>
      getTodaysCuration(new Date(2026, 4, 1 + i)).externalUrl,
    );
    // At least some different URLs among 10 days
    expect(new Set(urls).size).toBeGreaterThan(1);
  });

  it('societyName is non-empty', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.societyName.length).toBeGreaterThan(0);
  });

  it('guidelineTitle is non-empty', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.guidelineTitle.length).toBeGreaterThan(0);
  });

  it('chapterTitle is non-empty', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.chapterTitle.length).toBeGreaterThan(0);
  });

  it('oneLineRecommendation is ≤ 15 words (F350 guard)', () => {
    // Test many dates to cover all chapter pools
    const dates = Array.from({ length: 30 }, (_, i) => new Date(2026, 4, 1 + (i % 30)));
    for (const d of dates) {
      const rec = getTodaysCuration(d).oneLineRecommendation;
      const wordCount = rec.split(' ').length;
      expect(wordCount).toBeLessThanOrEqual(15);
    }
  });

  it('guidelineId is a non-empty string', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.guidelineId.length).toBeGreaterThan(0);
  });

  it('chapterIndex is a non-negative integer', () => {
    const result = getTodaysCuration(new Date(2026, 4, 9));
    expect(result.chapterIndex).toBeGreaterThanOrEqual(0);
    expect(Number.isInteger(result.chapterIndex)).toBe(true);
  });

  it('uses default date (today) when no date argument provided', () => {
    // Should not throw and should return a valid selection
    expect(() => getTodaysCuration()).not.toThrow();
    const result = getTodaysCuration();
    expect(result.guidelineId.length).toBeGreaterThan(0);
  });

  it('matches guidelines-index externalUrl for its guidelineId', () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const index = require('guideone-content/samples/guidelines-index.json') as {
      guidelines: Array<{ id: string; official_url: string }>;
    };
    const result = getTodaysCuration(new Date(2026, 4, 9));
    const match = index.guidelines.find((g) => g.id === result.guidelineId);
    expect(match).toBeDefined();
    expect(match!.official_url).toBe(result.externalUrl);
  });

  it('does not contain SaMD-banned verbs in recommendation', () => {
    const bannedVerbs = ['권고', '시행', '처방', '투여', '처치'];
    const dates = Array.from({ length: 30 }, (_, i) => new Date(2026, 4, 1 + (i % 28)));
    for (const d of dates) {
      const rec = getTodaysCuration(d).oneLineRecommendation;
      for (const verb of bannedVerbs) {
        expect(rec).not.toContain(verb);
      }
    }
  });
});
