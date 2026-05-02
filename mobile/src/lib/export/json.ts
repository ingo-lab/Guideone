/**
 * JSON export builder — raw bookmarks + searches snapshot.
 */

import type { BookmarkEntry } from '@/stores/bookmarks';

export function buildExportJson(bookmarks: BookmarkEntry[], searches: string[]): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    note: '본인 디바이스의 데이터만 내보냅니다. 서버 전송 없음.',
    bookmarks,
    recentSearches: searches,
  };
  return JSON.stringify(payload, null, 2);
}
