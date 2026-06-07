/**
 * reviewQueue/cardContent.ts — 복습 카드 본문 빌더 (순수 함수).
 *
 * idea-collider #5 "복습 큐 (Spaced Review Queue)".
 *
 * 복습 후보 도구 code → 기존 SR 엔진({@link useSrCardsStore})에 넣을 카드 payload
 * ({ cardType, refId, front, back }) 로 변환.
 *
 * 저작권·SaMD 가드:
 *   - 본문은 *앱 자체 레지스트리* 의 메타데이터만 사용
 *     (점수/계산기 nameKo·categoryKo·description, 약물 nameKo·drugClass).
 *   - 가이드라인 본문은 단 1바이트도 쓰지 않음 — 앱은 본문 0 저장 원칙.
 *   - 임상 권고 아님: "복습해 보세요" 식 학습 prompt 일 뿐.
 *   - F250: 명사형. 액션 동사("처방·투여·시행·권고") 없음.
 *
 * 순수 · 불변. 레지스트리 어디에도 없는 code → null.
 */

import { getCalc } from '@/features/calc/registry';
import { getDrug } from '@/features/dosing/registry';
import { displayNameForCode } from '@/features/logbook/categoryForCode';
import { getScore } from '@/features/score/registry';
import type { SrCardType } from '@/data/db/schema';

/** SR 엔진 addCard() payload — id/FSRS 필드는 store 가 채움. */
export interface ReviewCardPayload {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
}

/** 카드 뒷면 말미 — 중립적 "열어서 확인" 포인터(액션 동사 아님). */
const OPEN_TO_CONFIRM = '앱에서 도구를 열어 항목·기준을 확인할 수 있습니다.';

/** 카드 앞면 — displayName 기반 회상 prompt(명사형). */
function buildFront(name: string): string {
  return `${name} — 구성 항목·해석 기준을 떠올려 보세요`;
}

/**
 * 점수/계산기/약물 code 로 복습 카드 payload 를 만든다.
 *
 * front = 회상 prompt(displayNameForCode 기반).
 * back  = 레지스트리 메타(분류 + 설명) + 중립 "열어서 확인" 포인터.
 *
 * @returns 레지스트리에 있으면 payload, 없으면 null.
 */
export function buildReviewCard(toolCode: string): ReviewCardPayload | null {
  const code = toolCode?.trim();
  if (!code) return null;

  const name = displayNameForCode(code);

  // 1) 점수 — categoryKo + description (앱 소유 데이터).
  const score = getScore(code);
  if (score) {
    const backLines = [
      `분류: ${score.categoryKo}`,
      score.description,
      OPEN_TO_CONFIRM,
    ].filter((l) => l && l.trim().length > 0);
    return {
      cardType: 'score',
      refId: code,
      front: buildFront(name),
      back: backLines.join('\n'),
    };
  }

  // 2) 계산기 — categoryKo + description (앱 소유 데이터).
  const calc = getCalc(code);
  if (calc) {
    const backLines = [
      `분류: ${calc.categoryKo}`,
      calc.description,
      OPEN_TO_CONFIRM,
    ].filter((l) => l && l.trim().length > 0);
    return {
      cardType: 'calc',
      refId: code,
      front: buildFront(name),
      back: backLines.join('\n'),
    };
  }

  // 3) 약물(용량 참고) — drugClass + 적응증(앱 소유 데이터). description 필드 없음.
  const drug = getDrug(code);
  if (drug) {
    const backLines = [
      `분류: ${drug.drugClass}`,
      drug.indications.length > 0 ? `적응증: ${drug.indications.join(', ')}` : '',
      OPEN_TO_CONFIRM,
    ].filter((l) => l && l.trim().length > 0);
    // 약물도 계산기 도구의 일종 → 'calc' cardType 재사용(새 union 멤버 도입 X).
    return {
      cardType: 'calc',
      refId: code,
      front: buildFront(name),
      back: backLines.join('\n'),
    };
  }

  // 레지스트리 어디에도 없음.
  return null;
}
