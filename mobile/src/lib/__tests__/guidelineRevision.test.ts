/**
 * Unit tests for guidelineRevision.ts — R195 · F080
 *
 * All tests use a deterministic nowMs to avoid flaky time-dependent failures.
 *
 * "Now" anchor: 2026-05-20T00:00:00.000Z = 1747699200000
 * Six months back from anchor: approx 2025-11-20
 */

import {
  isRecentlyChanged,
  daysSinceRevision,
} from '../guidelineRevision';
import type { GuidelineIndexEntry } from '../api';

// ── helpers ────────────────────────────────────────────────────────────────────

/** Minimal GuidelineIndexEntry stub for testing. */
function makeEntry(
  overrides: Partial<GuidelineIndexEntry> = {},
): GuidelineIndexEntry {
  return {
    id: 'test-gl-001',
    title_ko: '테스트 가이드라인',
    society: { code: 'TEST', name_ko: '테스트학회', name_en: 'Test Society' },
    specialty: 'internal',
    specialty_ko: '내과',
    publication_year: 2024,
    version: '2024',
    official_url: 'https://example.com/gl',
    ...overrides,
  };
}

// Anchor: 2026-05-20T00:00:00.000Z
const NOW_MS = 1747699200000;

// ── isRecentlyChanged ──────────────────────────────────────────────────────────

describe('isRecentlyChanged', () => {
  it('returns false when neither date field is present', () => {
    const entry = makeEntry();
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(false);
  });

  it('returns true when published_date is 1 day ago', () => {
    const oneDayAgo = new Date(NOW_MS - 1 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({ published_date: oneDayAgo });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(true);
  });

  it('returns true when last_revised_date is exactly today', () => {
    const today = new Date(NOW_MS).toISOString().slice(0, 10);
    const entry = makeEntry({ last_revised_date: today });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(true);
  });

  it('returns true when within 6 months (170 days ago)', () => {
    const daysAgo = NOW_MS - 170 * 24 * 60 * 60 * 1000;
    const dateStr = new Date(daysAgo).toISOString().slice(0, 10);
    const entry = makeEntry({ published_date: dateStr });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(true);
  });

  it('returns false when exactly 181 days ago (beyond 6 months)', () => {
    const daysAgo = NOW_MS - 181 * 24 * 60 * 60 * 1000;
    const dateStr = new Date(daysAgo).toISOString().slice(0, 10);
    const entry = makeEntry({ published_date: dateStr });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(false);
  });

  it('uses the more-recent of published_date and last_revised_date', () => {
    // published_date is old, last_revised_date is recent
    const oldDate = new Date(NOW_MS - 400 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const recentDate = new Date(NOW_MS - 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({
      published_date: oldDate,
      last_revised_date: recentDate,
    });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(true);
  });

  it('returns false when only old published_date, no last_revised_date', () => {
    const oldDate = new Date(NOW_MS - 400 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({ published_date: oldDate });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(false);
  });

  it('returns false when published_date is in the future', () => {
    const futureDate = new Date(NOW_MS + 10 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({ published_date: futureDate });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(false);
  });

  it('returns false when published_date is an invalid string', () => {
    const entry = makeEntry({ published_date: 'not-a-date' });
    expect(isRecentlyChanged(entry, NOW_MS)).toBe(false);
  });
});

// ── daysSinceRevision ──────────────────────────────────────────────────────────

describe('daysSinceRevision', () => {
  it('returns null when no date fields are present', () => {
    const entry = makeEntry();
    expect(daysSinceRevision(entry, NOW_MS)).toBeNull();
  });

  it('returns 0 when published_date is today', () => {
    const today = new Date(NOW_MS).toISOString().slice(0, 10);
    const entry = makeEntry({ published_date: today });
    expect(daysSinceRevision(entry, NOW_MS)).toBe(0);
  });

  it('returns 7 when last_revised_date is exactly 7 days ago', () => {
    const sevenDaysAgo = new Date(NOW_MS - 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({ last_revised_date: sevenDaysAgo });
    expect(daysSinceRevision(entry, NOW_MS)).toBe(7);
  });

  it('returns 0 when published_date is in the future (clamped)', () => {
    const futureDate = new Date(NOW_MS + 5 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({ published_date: futureDate });
    expect(daysSinceRevision(entry, NOW_MS)).toBe(0);
  });

  it('uses the most-recent date when both fields present', () => {
    const older = new Date(NOW_MS - 60 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const newer = new Date(NOW_MS - 10 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const entry = makeEntry({
      published_date: older,
      last_revised_date: newer,
    });
    expect(daysSinceRevision(entry, NOW_MS)).toBe(10);
  });

  it('returns null when date string is invalid', () => {
    const entry = makeEntry({ published_date: 'INVALID' });
    expect(daysSinceRevision(entry, NOW_MS)).toBeNull();
  });
});
