/**
 * Markdown export builder — suitable for Notion / Obsidian paste.
 * No external dependencies.
 */

import type { BookmarkEntry } from '@/stores/bookmarks';

export function buildMarkdown(bookmarks: BookmarkEntry[], searches: string[]): string {
  const now = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
  const lines: string[] = [];

  lines.push('# GuideOne 내보내기');
  lines.push('');
  lines.push(`> 내보낸 시각: ${now}  `);
  lines.push('> 본인 디바이스의 데이터만 포함됩니다. 서버 전송 없음.');
  lines.push('');

  // Bookmarks section
  lines.push('## 즐겨찾기');
  lines.push('');
  if (bookmarks.length === 0) {
    lines.push('_저장된 즐겨찾기 없음_');
  } else {
    lines.push('| 제목 | 가이드라인 | 권고등급 | 추가일 |');
    lines.push('|------|-----------|---------|--------|');
    for (const b of bookmarks) {
      const date = b.createdAt ? b.createdAt.slice(0, 10) : '';
      lines.push(`| ${b.titleKo} | ${b.guidelineTitleKo} | ${b.recommendation ?? '-'} | ${date} |`);
    }
  }
  lines.push('');

  // Search history section
  lines.push('## 검색 히스토리');
  lines.push('');
  if (searches.length === 0) {
    lines.push('_검색 기록 없음_');
  } else {
    searches.forEach((q, i) => {
      lines.push(`${i + 1}. ${q}`);
    });
  }
  lines.push('');

  return lines.join('\n');
}
