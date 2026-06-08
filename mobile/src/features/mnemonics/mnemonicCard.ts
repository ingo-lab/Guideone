/**
 * mnemonics/mnemonicCard.ts — 니모닉 → 복습(SR) 카드 본문 빌더 (순수 함수). MN01/R242.
 *
 * R242 페르소나 검증에서 "니모닉을 한 번 보고 끝 — 복습(SR) 연계 없음" 이
 * 지적됨. 사용자가 한 탭으로 니모닉을 기존 SR 엔진({@link useSrCardsStore})에
 * 넣어 간격 반복 복습으로 다시 떠오르게 한다(passive→active 학습 완성).
 *
 * MedicalMnemonic → SR addCard() payload({ cardType, refId, front, back }) 변환.
 *
 * 카드 형태:
 *   front = `${mnemonic} — ${topicKo}`  (회상 prompt: 니모닉만 보고 항목 떠올리기)
 *   back  = items 의 `key: meaningKo` 줄바꿈 결합 (정답 — 명사형 나열)
 *   refId = `mnemonic:${id}`  (다른 cardType 과 충돌 없는 안정 키)
 *
 * cardType:
 *   - SrCardType union = 'guideline' | 'score' | 'calc' | 'note' | 'score-case'.
 *   - 니모닉은 자유 텍스트 학습 카드 → 가장 일반적인 'note' 재사용.
 *     (새 union 멤버/스키마 변경 도입 X — R231 cardContent 와 동일 원칙.)
 *
 * SaMD·F250 가드:
 *   - 교육용 암기 보조이며 임상 권고 아님. front/back 모두 명사형.
 *   - 입력 데이터(medicalMnemonics)는 액션 동사 금지 test 로 이미 enforce 됨 →
 *     본 빌더는 그 데이터를 가공만 하므로 생성 카드도 명사형 유지.
 *
 * 순수 · 불변: 입력 객체를 변경하지 않고 항상 새 payload 를 반환.
 */

import type { SrCardType } from '@/data/db/schema';
import type { MedicalMnemonic } from '@/data/medicalMnemonics';

/** SR 엔진 addCard() payload — id/FSRS 필드는 store 가 채움. */
export interface MnemonicCardPayload {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
}

/** 니모닉 카드의 cardType — 자유 텍스트 학습 카드이므로 'note' 재사용. */
const MNEMONIC_CARD_TYPE: SrCardType = 'note';

/** refId 네임스페이스 — 다른 cardType refId 와 충돌 방지. */
function refIdFor(id: string): string {
  return `mnemonic:${id}`;
}

/**
 * 니모닉 한 개로 SR 복습 카드 payload 를 만든다.
 *
 * front = `${mnemonic} — ${topicKo}` (회상 prompt).
 * back  = items 의 `key: meaningKo` 줄바꿈 결합 (명사형 정답).
 *
 * @param m - MedicalMnemonic 한 개.
 * @returns SR addCard() 에 그대로 넘길 수 있는 payload(불변).
 */
export function buildMnemonicCard(m: MedicalMnemonic): MnemonicCardPayload {
  const front = `${m.mnemonic} — ${m.topicKo}`;
  const items = Array.isArray(m.items) ? m.items : [];
  const back = items.map((it) => `${it.key}: ${it.meaningKo}`).join('\n');

  return {
    cardType: MNEMONIC_CARD_TYPE,
    refId: refIdFor(m.id),
    front,
    back,
  };
}
