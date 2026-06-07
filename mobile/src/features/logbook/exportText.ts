/**
 * logbook/exportText.ts — "내 활동" 텍스트 내보내기 빌더 (Round 215).
 *
 * 순수 함수: LogbookEntry 배열 → 사람이 읽을 한글 요약 텍스트.
 * React / store import 없음. Share.share({ message }) 로 그대로 전달 가능.
 *
 * PHI 없음: 도구 이름·카테고리·집계 수치만 출력. 환자 식별자·계산 입력/결과 X.
 * F250: 사용량 집계(명사형)만. 액션 동사 없음.
 */

import { countByCategory, countByTool, type LogbookEntry } from './aggregate';
import { displayNameForCode } from './categoryForCode';

/**
 * 로그북 전체를 한글 요약 텍스트로 직렬화.
 * 같은 입력 + 같은 now → 같은 출력(결정적).
 */
export function buildLogbookText(entries: readonly LogbookEntry[], now: number): string {
  const total = Array.isArray(entries) ? entries.length : 0;
  const lines: string[] = [];

  lines.push('[GuideOne] 내 활동 — 자동 수련 로그북');
  lines.push(`내보낸 시각: ${new Date(now).toLocaleString('ko-KR')}`);
  lines.push(`총 활동 ${total}건`);

  const byCat = countByCategory(entries);
  if (byCat.length > 0) {
    lines.push('');
    lines.push('## 분과별 집계');
    for (const { category, count } of byCat) {
      lines.push(`- ${category}: ${count}건`);
    }
  }

  const byTool = countByTool(entries);
  if (byTool.length > 0) {
    lines.push('');
    lines.push('## 도구별 집계');
    for (const { toolCode, count } of byTool) {
      lines.push(`- ${displayNameForCode(toolCode)}: ${count}건`);
    }
  }

  lines.push('');
  lines.push('— GuideOne · 사용량 집계(참고용) · 환자 정보 없음');
  return lines.join('\n');
}
