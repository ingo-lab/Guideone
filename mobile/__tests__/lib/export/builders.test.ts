/**
 * Round 184 — F110 PIPA export builder tests.
 *
 * Pure functions only: deterministic input → deterministic string output.
 * Covers escape rules, empty arrays, F250 audit on output content.
 */

import { buildBookmarksCsv, buildSearchesCsv } from '@/lib/export/csv';
import { buildExportJson } from '@/lib/export/json';
import { buildMarkdown } from '@/lib/export/markdown';
import type { BookmarkEntry } from '@/stores/bookmarks';

const sampleBookmark: BookmarkEntry = {
  cardId: 'card-stemi-001',
  titleKo: 'STEMI 응급 처치 흐름',
  guidelineTitleKo: '대한심장학회 STEMI 가이드',
  societyCode: 'KSC',
  recommendation: 'Class I',
  reviewedAt: '2026-01-15',
  createdAt: '2026-04-10T08:30:00.000Z',
};

const trickyBookmark: BookmarkEntry = {
  // CSV escape edge cases — commas, quotes, newlines in titleKo
  cardId: 'card-tricky-002',
  titleKo: 'Quote "test", with comma',
  guidelineTitleKo: 'Line\nbreak guideline',
  societyCode: 'KSC',
  recommendation: null,
  reviewedAt: null,
  createdAt: '2026-04-11T10:00:00.000Z',
};

// ---------------------------------------------------------------------------
// JSON builder
// ---------------------------------------------------------------------------

describe('buildExportJson()', () => {
  it('produces valid JSON parseable round-trip', () => {
    const out = buildExportJson([sampleBookmark], ['STEMI']);
    const parsed = JSON.parse(out) as {
      exportedAt: string;
      note: string;
      bookmarks: BookmarkEntry[];
      recentSearches: string[];
    };
    expect(parsed.bookmarks).toHaveLength(1);
    expect(parsed.bookmarks[0]?.cardId).toBe('card-stemi-001');
    expect(parsed.recentSearches).toEqual(['STEMI']);
  });

  it('includes privacy note in payload', () => {
    const out = buildExportJson([], []);
    expect(out).toContain('본인 디바이스의 데이터만');
    expect(out).toContain('서버 전송 없음');
  });

  it('handles empty inputs without crash', () => {
    const out = buildExportJson([], []);
    const parsed = JSON.parse(out) as { bookmarks: unknown[]; recentSearches: unknown[] };
    expect(parsed.bookmarks).toEqual([]);
    expect(parsed.recentSearches).toEqual([]);
  });

  it('exportedAt is a valid ISO-8601 string', () => {
    const out = buildExportJson([], []);
    const parsed = JSON.parse(out) as { exportedAt: string };
    expect(Number.isNaN(Date.parse(parsed.exportedAt))).toBe(false);
  });

  it('F250 audit — no action verbs in serialized payload structure', () => {
    const out = buildExportJson([sampleBookmark], []);
    // Note: bookmark data itself may legitimately contain medical terms;
    // we only audit the JSON structural elements (keys + envelope strings).
    expect(out).not.toMatch(/처방 권고|시행하세요|투여하세요/);
  });
});

// ---------------------------------------------------------------------------
// CSV builders
// ---------------------------------------------------------------------------

describe('buildBookmarksCsv()', () => {
  it('emits header + 1 row for single entry', () => {
    const csv = buildBookmarksCsv([sampleBookmark]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('cardId');
    expect(lines[0]).toContain('titleKo');
    expect(lines[1]).toContain('card-stemi-001');
  });

  it('returns header-only when bookmarks empty', () => {
    const csv = buildBookmarksCsv([]);
    expect(csv.split('\n')).toHaveLength(1);
  });

  it('escapes commas in titleKo with quotes', () => {
    const csv = buildBookmarksCsv([trickyBookmark]);
    expect(csv).toContain('"Quote ""test"", with comma"');
  });

  it('escapes newlines and doubles internal double-quotes', () => {
    const csv = buildBookmarksCsv([trickyBookmark]);
    expect(csv).toContain('"Line\nbreak guideline"');
    expect(csv).toContain('""test""');
  });

  it('renders null recommendation + reviewedAt as empty cells', () => {
    // Use a clean fixture (no embedded commas/newlines) so the row stays single-line.
    const nullFields: BookmarkEntry = {
      cardId: 'card-null-fields',
      titleKo: 'Plain title',
      guidelineTitleKo: 'Plain guideline',
      societyCode: 'KSC',
      recommendation: null,
      reviewedAt: null,
      createdAt: '2026-04-12T00:00:00.000Z',
    };
    const csv = buildBookmarksCsv([nullFields]);
    const dataLine = csv.split('\n')[1] ?? '';
    // Header order: cardId,titleKo,guidelineTitleKo,societyCode,recommendation,reviewedAt,createdAt
    // recommendation + reviewedAt both empty → 2 consecutive commas
    expect(dataLine).toContain('KSC,,,'); // empty rec, empty reviewedAt
  });
});

describe('buildSearchesCsv()', () => {
  it('emits header + N rows', () => {
    const csv = buildSearchesCsv(['STEMI', 'sepsis']);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('query');
    expect(lines[1]).toBe('STEMI');
    expect(lines[2]).toBe('sepsis');
  });

  it('escapes queries containing commas/quotes', () => {
    const csv = buildSearchesCsv(['hello, world', 'say "hi"']);
    const lines = csv.split('\n');
    expect(lines[1]).toBe('"hello, world"');
    expect(lines[2]).toBe('"say ""hi"""');
  });

  it('handles empty list', () => {
    const csv = buildSearchesCsv([]);
    expect(csv).toBe('query');
  });
});

// ---------------------------------------------------------------------------
// Markdown builder
// ---------------------------------------------------------------------------

describe('buildMarkdown()', () => {
  it('starts with H1 title', () => {
    const md = buildMarkdown([], []);
    expect(md.split('\n')[0]).toBe('# GuideOne 내보내기');
  });

  it('includes export timestamp + privacy note', () => {
    const md = buildMarkdown([], []);
    expect(md).toContain('내보낸 시각');
    expect(md).toContain('서버 전송 없음');
  });

  it('emits placeholder when bookmarks empty', () => {
    const md = buildMarkdown([], []);
    expect(md).toContain('## 즐겨찾기');
    expect(md).toContain('_저장된 즐겨찾기 없음_');
  });

  it('renders bookmarks as table when present', () => {
    const md = buildMarkdown([sampleBookmark], []);
    expect(md).toContain('| 제목 | 가이드라인 | 권고등급 | 추가일 |');
    expect(md).toContain('STEMI 응급 처치 흐름');
    expect(md).toContain('2026-04-10');
  });

  it('emits placeholder when searches empty', () => {
    const md = buildMarkdown([], []);
    expect(md).toContain('## 검색 히스토리');
    expect(md).toContain('_검색 기록 없음_');
  });

  it('numbers search history entries', () => {
    const md = buildMarkdown([], ['STEMI', 'sepsis']);
    expect(md).toContain('1. STEMI');
    expect(md).toContain('2. sepsis');
  });

  it('shows "-" for missing recommendation', () => {
    const noRec: BookmarkEntry = { ...sampleBookmark, recommendation: null };
    const md = buildMarkdown([noRec], []);
    expect(md).toContain('| - |');
  });
});
