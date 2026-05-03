/**
 * CSV export builder for bookmarks.
 * No external dependencies — manual string builder.
 */

import type { BookmarkEntry } from '@/stores/bookmarks';

function escapeCell(val: string | null | undefined): string {
  const s = val ?? '';
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildBookmarksCsv(items: BookmarkEntry[]): string {
  const header = ['cardId', 'titleKo', 'guidelineTitleKo', 'societyCode', 'recommendation', 'reviewedAt', 'createdAt'];
  const rows = items.map((b) => [
    b.cardId,
    b.titleKo,
    b.guidelineTitleKo,
    b.societyCode,
    b.recommendation ?? '',
    b.reviewedAt ?? '',
    b.createdAt,
  ].map(escapeCell).join(','));
  return [header.join(','), ...rows].join('\n');
}

export function buildSearchesCsv(queries: string[]): string {
  const header = ['query'];
  const rows = queries.map((q) => escapeCell(q));
  return [header.join(','), ...rows].join('\n');
}
