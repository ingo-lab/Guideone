/**
 * callLog/exportText.ts — "당직 콜 지진계" 텍스트 내보내기 빌더 (idea-collider #3).
 *
 * 순수 함수: CallEvent 배열 → 사람이 읽을 한글 요약 텍스트(근거자료).
 * React / store import 없음. Share.share({ message }) 로 그대로 전달 가능.
 *
 * PHI 없음: 카테고리·비-PHI 병동 라벨·시간대·집계 수치만 출력.
 * 환자 식별자·성명·차트번호 X.
 * F250: 업무량 집계(명사형)만. 액션 동사 없음.
 */

import {
  busiestHours,
  countByCategory,
  countByWard,
  type CallEvent,
} from './aggregate';

const TOP_HOURS = 3;

/** 'HH시' 라벨(0-padded). */
function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}시`;
}

/**
 * 콜 기록 전체를 한글 요약 텍스트로 직렬화.
 * 같은 입력 + 같은 now → 같은 출력(결정적).
 */
export function buildCallLogText(events: readonly CallEvent[], now: number): string {
  const total = Array.isArray(events) ? events.length : 0;
  const lines: string[] = [];

  lines.push('[GuideOne] 당직 콜 기록 — 업무량 요약');
  lines.push(`내보낸 시각: ${new Date(now).toLocaleString('ko-KR')}`);
  lines.push(`총 콜 ${total}건`);

  const peak = busiestHours(events, TOP_HOURS);
  if (peak.length > 0) {
    lines.push('');
    lines.push('## 바쁜 시간대');
    for (const { hour, count } of peak) {
      lines.push(`- ${hourLabel(hour)}: ${count}건`);
    }
  }

  const byCat = countByCategory(events);
  if (byCat.length > 0) {
    lines.push('');
    lines.push('## 사유별 집계');
    for (const { category, count } of byCat) {
      lines.push(`- ${category}: ${count}건`);
    }
  }

  const byWard = countByWard(events);
  if (byWard.length > 0) {
    lines.push('');
    lines.push('## 병동별 집계');
    for (const { ward, count } of byWard) {
      lines.push(`- ${ward}: ${count}건`);
    }
  }

  lines.push('');
  lines.push('— GuideOne · 본인 업무량 집계(참고용) · 환자 정보 없음');
  return lines.join('\n');
}
