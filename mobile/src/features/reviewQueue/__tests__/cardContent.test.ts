/**
 * cardContent.test.ts — 복습 카드 본문 빌더 테스트.
 *
 * 검증: 실제 점수/계산기/약물 code 로 카드 생성, 미상 code → null,
 * cardType 이 SrCardType union 의 유효값, front 가 회상 prompt 형태,
 * back 이 앱 레지스트리 메타 + 중립 포인터만(가이드라인 본문 없음).
 */

import { buildReviewCard } from '@/features/reviewQueue/cardContent';
import { getScore } from '@/features/score/registry';
import { getCalc } from '@/features/calc/registry';
import { getDrug } from '@/features/dosing/registry';

const VALID_CARD_TYPES = new Set(['guideline', 'score', 'calc', 'note', 'score-case']);

describe('buildReviewCard', () => {
  it('실제 점수 code(chads-vasc) → score 카드 생성', () => {
    const card = buildReviewCard('chads-vasc');
    expect(card).not.toBeNull();
    expect(card!.cardType).toBe('score');
    expect(card!.refId).toBe('chads-vasc');
  });

  it('front 는 displayName 기반 회상 prompt(명사형)', () => {
    const card = buildReviewCard('chads-vasc')!;
    const name = getScore('chads-vasc')!.nameKo;
    expect(card.front).toContain(name);
    expect(card.front).toContain('구성 항목·해석 기준을 떠올려 보세요');
  });

  it('back 은 레지스트리 메타(분류 + description) + 중립 포인터', () => {
    const card = buildReviewCard('chads-vasc')!;
    const def = getScore('chads-vasc')!;
    expect(card.back).toContain(def.categoryKo); // '심혈관'
    expect(card.back).toContain(def.description); // '심방세동 뇌졸중 위험 평가'
    expect(card.back).toContain('앱에서 도구를 열어');
  });

  it('실제 계산기 code(egfr-ckd-epi) → calc 카드 생성', () => {
    const calc = getCalc('egfr-ckd-epi');
    expect(calc).not.toBeNull(); // 전제: 레지스트리에 존재
    const card = buildReviewCard('egfr-ckd-epi')!;
    expect(card.cardType).toBe('calc');
    expect(card.refId).toBe('egfr-ckd-epi');
    expect(card.back).toContain(calc!.categoryKo);
  });

  it('실제 약물 code(metformin) → calc 카드(약물=계산 도구 재사용)', () => {
    const drug = getDrug('metformin');
    expect(drug).not.toBeUndefined(); // 전제: 레지스트리에 존재
    const card = buildReviewCard('metformin')!;
    expect(card.cardType).toBe('calc');
    expect(card.refId).toBe('metformin');
    expect(card.back).toContain(drug!.drugClass);
  });

  it('미상 code → null', () => {
    expect(buildReviewCard('__not_a_real_tool__')).toBeNull();
  });

  it('빈/공백 code → null', () => {
    expect(buildReviewCard('')).toBeNull();
    expect(buildReviewCard('   ')).toBeNull();
  });

  it('cardType 은 항상 유효한 SrCardType union 값', () => {
    for (const code of ['chads-vasc', 'egfr-ckd-epi', 'metformin']) {
      const card = buildReviewCard(code);
      if (card) expect(VALID_CARD_TYPES.has(card.cardType)).toBe(true);
    }
  });

  it('back 에 가이드라인 본문/액션 동사 없음 (저작권·F250 가드)', () => {
    const card = buildReviewCard('chads-vasc')!;
    // 가이드라인 본문 인용·액션 동사가 들어가면 안 됨.
    const banned = ['처방', '투여', '시행', '권고', '복용하', '주입'];
    for (const word of banned) {
      expect(card.back).not.toContain(word);
    }
  });

  it('동일 code 는 안정적으로 같은 payload 를 반환 (순수)', () => {
    const a = buildReviewCard('chads-vasc');
    const b = buildReviewCard('chads-vasc');
    expect(a).toEqual(b);
  });
});
