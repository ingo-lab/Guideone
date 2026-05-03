/**
 * builders.ts — Selection-aware export builders.
 *
 * Each builder accepts a `selection: Set<ExportCategory>` and assembles output
 * that contains ONLY the categories the user explicitly chose.
 *
 * Idempotent: same selection + same data → same output bytes (no random tokens,
 * timestamps are ISO-deterministic relative to call time which callers freeze).
 */

import type { BookmarkEntry } from '@/stores/bookmarks';
import type { CaseNote } from '@/stores/caseNotes';
import type { NoteComment } from '@/data/communityNotes';
import type { SettingsState } from '@/stores/settings';

// ─── Category enum ────────────────────────────────────────────────────────────

export type ExportCategory =
  | 'bookmarks'
  | 'searches'
  | 'caseNotes'
  | 'comments'
  | 'subscriptions'
  | 'settings';

// ─── Payload type (each field optional — populated based on selection) ────────

export interface ExportPayload {
  bookmarks?: BookmarkEntry[];
  recentSearches?: string[];
  caseNotes?: CaseNote[];
  /** User-authored comments only (no seed comments). */
  comments?: Record<string, NoteComment[]>;
  /** Subscribed guideline IDs with subscribe timestamp. */
  subscriptions?: Record<string, { subscribedAt: string }>;
  settings?: Pick<SettingsState, 'lang' | 'theme' | 'fontScale' | 'emrVisionEnabled'>;
}

// ─── Helper: CSV cell escaping ────────────────────────────────────────────────

function esc(val: string | number | boolean | null | undefined): string {
  const s = String(val ?? '');
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function row(...cells: (string | number | boolean | null | undefined)[]): string {
  return cells.map(esc).join(',');
}

// ─── JSON builder ─────────────────────────────────────────────────────────────

export function buildJson(
  payload: ExportPayload,
  exportedAt: string,
): string {
  const output: Record<string, unknown> = {
    exportedAt,
    note: '본인 디바이스의 데이터만 내보냅니다. 서버 전송 없음.',
  };
  if (payload.bookmarks !== undefined) output.bookmarks = payload.bookmarks;
  if (payload.recentSearches !== undefined) output.recentSearches = payload.recentSearches;
  if (payload.caseNotes !== undefined) output.caseNotes = payload.caseNotes;
  if (payload.comments !== undefined) output.comments = payload.comments;
  if (payload.subscriptions !== undefined) output.subscriptions = payload.subscriptions;
  if (payload.settings !== undefined) output.settings = payload.settings;
  return JSON.stringify(output, null, 2);
}

// ─── CSV builder ──────────────────────────────────────────────────────────────

export function buildCsv(payload: ExportPayload): string {
  const sections: string[] = [];

  if (payload.bookmarks !== undefined) {
    const header = row('cardId', 'titleKo', 'guidelineTitleKo', 'societyCode', 'recommendation', 'reviewedAt', 'createdAt');
    const rows = payload.bookmarks.map((b) =>
      row(b.cardId, b.titleKo, b.guidelineTitleKo, b.societyCode, b.recommendation, b.reviewedAt, b.createdAt),
    );
    sections.push(`## 즐겨찾기\n${[header, ...rows].join('\n')}`);
  }

  if (payload.recentSearches !== undefined) {
    const header = row('query');
    const rows = payload.recentSearches.map((q) => row(q));
    sections.push(`## 검색 히스토리\n${[header, ...rows].join('\n')}`);
  }

  if (payload.caseNotes !== undefined) {
    const header = row('id', 'title', 'caseAlias', 'specialty', 'body', 'createdAt', 'updatedAt');
    const rows = payload.caseNotes.map((n) =>
      row(n.id, n.title, n.caseAlias, n.specialty, n.body, n.createdAt, n.updatedAt),
    );
    sections.push(`## 케이스 메모\n${[header, ...rows].join('\n')}`);
  }

  if (payload.comments !== undefined) {
    const header = row('noteId', 'commentId', 'bodyKo', 'segment', 'hospitalAlias', 'upvotes', 'createdAt');
    const rows: string[] = [];
    for (const [noteId, comments] of Object.entries(payload.comments)) {
      for (const c of comments) {
        rows.push(row(noteId, c.id, c.bodyKo, c.segment, c.hospitalAlias, c.upvotes, c.createdAt));
      }
    }
    sections.push(`## 내 댓글\n${[header, ...rows].join('\n')}`);
  }

  if (payload.subscriptions !== undefined) {
    const header = row('guidelineId', 'subscribedAt');
    const rows = Object.entries(payload.subscriptions).map(([id, v]) =>
      row(id, v.subscribedAt),
    );
    sections.push(`## 알림 구독\n${[header, ...rows].join('\n')}`);
  }

  if (payload.settings !== undefined) {
    const s = payload.settings;
    const header = row('key', 'value');
    const rows = [
      row('lang', s.lang),
      row('theme', s.theme),
      row('fontScale', s.fontScale),
      row('emrVisionEnabled', s.emrVisionEnabled),
    ];
    sections.push(`## 설정값\n${[header, ...rows].join('\n')}`);
  }

  return sections.join('\n\n');
}

// ─── Markdown builder ─────────────────────────────────────────────────────────

export function buildMarkdownDoc(payload: ExportPayload, exportedAt: string): string {
  const koTime = new Date(exportedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
  const lines: string[] = [
    '# GuideOne 내보내기',
    '',
    `> 내보낸 시각: ${koTime}  `,
    '> 본인 디바이스의 데이터만 포함됩니다. 서버 전송 없음.',
    '',
  ];

  if (payload.bookmarks !== undefined) {
    lines.push('## 즐겨찾기', '');
    if (payload.bookmarks.length === 0) {
      lines.push('_저장된 즐겨찾기 없음_');
    } else {
      lines.push('| 제목 | 가이드라인 | 권고등급 | 추가일 |');
      lines.push('|------|-----------|---------|--------|');
      for (const b of payload.bookmarks) {
        lines.push(`| ${b.titleKo} | ${b.guidelineTitleKo} | ${b.recommendation ?? '-'} | ${b.createdAt.slice(0, 10)} |`);
      }
    }
    lines.push('');
  }

  if (payload.recentSearches !== undefined) {
    lines.push('## 검색 히스토리', '');
    if (payload.recentSearches.length === 0) {
      lines.push('_검색 기록 없음_');
    } else {
      payload.recentSearches.forEach((q, i) => lines.push(`${i + 1}. ${q}`));
    }
    lines.push('');
  }

  if (payload.caseNotes !== undefined) {
    lines.push('## 케이스 메모', '');
    if (payload.caseNotes.length === 0) {
      lines.push('_저장된 케이스 메모 없음_');
    } else {
      for (const n of payload.caseNotes) {
        lines.push(`### ${n.title}`);
        if (n.caseAlias) lines.push(`- 케이스: ${n.caseAlias}`);
        if (n.specialty) lines.push(`- 전문분야: ${n.specialty}`);
        lines.push(`- 작성: ${n.createdAt.slice(0, 10)}`);
        lines.push('');
        lines.push(n.body);
        lines.push('');
      }
    }
    lines.push('');
  }

  if (payload.comments !== undefined) {
    lines.push('## 내 댓글', '');
    const allComments = Object.entries(payload.comments);
    if (allComments.every(([, v]) => v.length === 0)) {
      lines.push('_작성한 댓글 없음_');
    } else {
      for (const [noteId, comments] of allComments) {
        if (comments.length === 0) continue;
        lines.push(`### 노트 ${noteId}`, '');
        for (const c of comments) {
          lines.push(`- ${c.bodyKo} _(${c.createdAt.slice(0, 10)})_`);
        }
        lines.push('');
      }
    }
    lines.push('');
  }

  if (payload.subscriptions !== undefined) {
    lines.push('## 알림 구독', '');
    const ids = Object.keys(payload.subscriptions);
    if (ids.length === 0) {
      lines.push('_구독 중인 가이드라인 없음_');
    } else {
      ids.forEach((id) => {
        const sub = payload.subscriptions![id];
        lines.push(`- ${id} (구독일: ${sub.subscribedAt.slice(0, 10)})`);
      });
    }
    lines.push('');
  }

  if (payload.settings !== undefined) {
    const s = payload.settings;
    lines.push('## 설정값', '');
    lines.push(`- 언어: ${s.lang}`);
    lines.push(`- 테마: ${s.theme}`);
    lines.push(`- 글자 크기 배율: ${s.fontScale}`);
    lines.push(`- EMR Vision: ${s.emrVisionEnabled ? '켜짐' : '꺼짐'}`);
    lines.push('');
  }

  return lines.join('\n');
}

// ─── HTML/Print builder ───────────────────────────────────────────────────────

export function buildPrintHtml(payload: ExportPayload, exportedAt: string): string {
  const koTime = new Date(exportedAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
  const sectionHtmlParts: string[] = [];

  if (payload.bookmarks !== undefined) {
    const rows = payload.bookmarks.length === 0
      ? '<tr><td colspan="4" style="text-align:center;color:#8B95A1">즐겨찾기 없음</td></tr>'
      : payload.bookmarks.map((b) => `<tr><td>${b.titleKo}</td><td>${b.guidelineTitleKo}</td><td>${b.recommendation ?? '-'}</td><td>${b.createdAt.slice(0, 10)}</td></tr>`).join('');
    sectionHtmlParts.push(`
      <h2>즐겨찾기</h2>
      <table>
        <thead><tr><th>제목</th><th>가이드라인</th><th>권고등급</th><th>추가일</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`);
  }

  if (payload.recentSearches !== undefined) {
    const items = payload.recentSearches.length === 0
      ? '<li style="color:#8B95A1">검색 기록 없음</li>'
      : payload.recentSearches.map((q) => `<li>${q}</li>`).join('');
    sectionHtmlParts.push(`<h2>검색 히스토리</h2><ul>${items}</ul>`);
  }

  if (payload.caseNotes !== undefined) {
    const items = payload.caseNotes.length === 0
      ? '<p style="color:#8B95A1">케이스 메모 없음</p>'
      : payload.caseNotes.map((n) => `<div style="margin-bottom:16px"><strong>${n.title}</strong>${n.caseAlias ? ` (${n.caseAlias})` : ''}<p style="font-size:12px;color:#555;white-space:pre-wrap">${n.body}</p></div>`).join('');
    sectionHtmlParts.push(`<h2>케이스 메모</h2>${items}`);
  }

  if (payload.subscriptions !== undefined) {
    const ids = Object.keys(payload.subscriptions);
    const items = ids.length === 0
      ? '<li style="color:#8B95A1">구독 없음</li>'
      : ids.map((id) => `<li>${id}</li>`).join('');
    sectionHtmlParts.push(`<h2>알림 구독</h2><ul>${items}</ul>`);
  }

  if (payload.settings !== undefined) {
    const s = payload.settings;
    sectionHtmlParts.push(`
      <h2>설정값</h2>
      <table>
        <thead><tr><th>항목</th><th>값</th></tr></thead>
        <tbody>
          <tr><td>언어</td><td>${s.lang}</td></tr>
          <tr><td>테마</td><td>${s.theme}</td></tr>
          <tr><td>글자 크기 배율</td><td>${s.fontScale}</td></tr>
          <tr><td>EMR Vision</td><td>${s.emrVisionEnabled ? '켜짐' : '꺼짐'}</td></tr>
        </tbody>
      </table>`);
  }

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8" />
  <title>GuideOne 내보내기</title>
  <style>
    body { font-family: -apple-system, sans-serif; margin: 40px; color: #191F28; }
    h1 { font-size: 24px; font-weight: 900; margin-bottom: 4px; }
    .meta { color: #8B95A1; font-size: 12px; margin-bottom: 32px; }
    h2 { font-size: 16px; font-weight: 800; margin-top: 32px; margin-bottom: 12px; border-bottom: 1px solid #E5E8EB; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { background: #F2F4F6; padding: 8px 10px; text-align: left; font-weight: 700; }
    td { padding: 8px 10px; border-bottom: 1px solid #F2F4F6; }
    ul { font-size: 13px; line-height: 2; padding-left: 20px; }
    .disclaimer { margin-top: 48px; padding: 12px; background: #FFF9EC; border-left: 3px solid #F59E0B; font-size: 11px; color: #92400E; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <h1>GuideOne 내보내기</h1>
  <p class="meta">내보낸 시각: ${koTime} &nbsp;·&nbsp; 본인 디바이스 데이터만 포함 · 서버 전송 없음</p>
  ${sectionHtmlParts.join('\n')}
  <div class="disclaimer">교육·참고용 정보입니다. 실제 진료 판단은 반드시 담당 의료진과 상의하세요.</div>
  <script>window.onload = function(){ window.print(); }<\/script>
</body>
</html>`;
}
