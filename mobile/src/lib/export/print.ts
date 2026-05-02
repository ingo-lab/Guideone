/**
 * Print / PDF export — web only.
 * On native: returns false so the caller can show "준비 중" alert.
 */

import type { BookmarkEntry } from '@/stores/bookmarks';

export function isWeb(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function printBookmarks(bookmarks: BookmarkEntry[], searches: string[]): boolean {
  if (!isWeb()) return false;

  const now = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });

  const bookmarkRows = bookmarks.length === 0
    ? '<tr><td colspan="4" style="text-align:center;color:#8B95A1">즐겨찾기 없음</td></tr>'
    : bookmarks.map((b) => `
      <tr>
        <td>${b.titleKo}</td>
        <td>${b.guidelineTitleKo}</td>
        <td>${b.recommendation ?? '-'}</td>
        <td>${b.createdAt ? b.createdAt.slice(0, 10) : ''}</td>
      </tr>`).join('');

  const searchItems = searches.length === 0
    ? '<li style="color:#8B95A1">검색 기록 없음</li>'
    : searches.map((q) => `<li>${q}</li>`).join('');

  const html = `
<!DOCTYPE html>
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
  <p class="meta">내보낸 시각: ${now} &nbsp;·&nbsp; 본인 디바이스 데이터만 포함 · 서버 전송 없음</p>

  <h2>즐겨찾기</h2>
  <table>
    <thead>
      <tr><th>제목</th><th>가이드라인</th><th>권고등급</th><th>추가일</th></tr>
    </thead>
    <tbody>${bookmarkRows}</tbody>
  </table>

  <h2>검색 히스토리</h2>
  <ul>${searchItems}</ul>

  <div class="disclaimer">
    교육·참고용 정보입니다. 실제 진료 판단은 반드시 담당 의료진과 상의하세요.
  </div>

  <script>window.onload = function(){ window.print(); }<\/script>
</body>
</html>`;

  // Round 43 — popup blocker 회피. window.open(url, '_blank') 는 user gesture
  // chain 안에서도 일부 브라우저가 막음. 동일 탭에서 인쇄 다이얼로그 띄우는
  // 안전한 경로 = data URL 로 redirect → onload 시 print() 호출.
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  // user-gesture 안에서 호출되므로 same-tab 이동은 차단되지 않음.
  window.location.href = url;
  return true;
}
