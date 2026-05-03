/**
 * 해시태그 유틸리티 — Round 44+.
 *
 * #tag 패턴 자동 추출, top-5 집계, 태그 필터 지원.
 * Phase 0: device-local 게시물 + 시드에서 집계.
 */

const HASHTAG_PATTERN = /#([a-zA-Z0-9가-힣_]{1,40})/g;

/** 본문에서 해시태그 배열 추출 (# 제거된 텍스트) */
export function extractHashtags(text: string): string[] {
  const matches: string[] = [];
  let match: RegExpExecArray | null;
  HASHTAG_PATTERN.lastIndex = 0;
  while ((match = HASHTAG_PATTERN.exec(text)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

/** 해시태그를 클릭 가능한 span 으로 나누기 위한 파싱 결과 */
export interface TextSegment {
  type: 'text' | 'hashtag';
  value: string;
}

/** 본문을 일반 텍스트 + 해시태그 segment 로 분리 */
export function parseHashtags(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  HASHTAG_PATTERN.lastIndex = 0;

  while ((match = HASHTAG_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }
    segments.push({ type: 'hashtag', value: match[1] });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return segments;
}

/** 여러 텍스트에서 해시태그 빈도 집계 - 상위 N개 반환 */
export function topHashtags(texts: string[], n = 5): Array<{ tag: string; count: number }> {
  const freq: Record<string, number> = {};
  for (const t of texts) {
    for (const tag of extractHashtags(t)) {
      freq[tag] = (freq[tag] ?? 0) + 1;
    }
  }
  return Object.entries(freq)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, n);
}
