/**
 * mnemonicCard.test.ts — 니모닉 → 복습(SR) 카드 빌더 테스트. MN01/R242.
 *
 * 검증:
 *   - 유효한 SrCardType union 값 (스키마 변경 없이 기존 'note' 재사용)
 *   - refId 가 `mnemonic:${id}` 네임스페이스
 *   - front = `${mnemonic} — ${topicKo}`, back = items 의 `key: meaningKo` 결합
 *   - front/back 비어 있지 않음
 *   - F250: 생성 카드에 액션 동사 없음 (명사형)
 *   - 순수: 동일 입력 → 동일 payload, 입력 객체 미변경
 *   - 번들 전체 니모닉에 대해 가드 유지
 */

import { buildMnemonicCard } from '@/features/mnemonics/mnemonicCard';
import { MEDICAL_MNEMONICS, type MedicalMnemonic } from '@/data/medicalMnemonics';

const VALID_CARD_TYPES = new Set(['guideline', 'score', 'calc', 'note', 'score-case']);

// F250: 생성 카드 본문에 등장하면 안 되는 액션 동사(명령형).
const BANNED_ACTION_VERBS = [
  '처방',
  '투여',
  '복용하',
  '시행',
  '권고',
  '주입',
  'give',
  'administer',
  'prescribe',
];

const sample: MedicalMnemonic = {
  id: 'mudpiles',
  mnemonic: 'MUDPILES',
  topicKo: '음이온차 증가 대사산증의 원인',
  category: 'differential',
  items: [
    { key: 'M', meaningKo: '메탄올' },
    { key: 'U', meaningKo: '요독증 (신부전)' },
  ],
};

describe('buildMnemonicCard', () => {
  it('cardType 은 유효한 SrCardType union 값 ("note", 스키마 변경 없음)', () => {
    const card = buildMnemonicCard(sample);
    expect(VALID_CARD_TYPES.has(card.cardType)).toBe(true);
    expect(card.cardType).toBe('note');
  });

  it('refId 는 mnemonic:${id} 네임스페이스', () => {
    expect(buildMnemonicCard(sample).refId).toBe('mnemonic:mudpiles');
  });

  it('front = `${mnemonic} — ${topicKo}` (회상 prompt)', () => {
    expect(buildMnemonicCard(sample).front).toBe(
      'MUDPILES — 음이온차 증가 대사산증의 원인',
    );
  });

  it('back = items 의 `key: meaningKo` 줄바꿈 결합', () => {
    expect(buildMnemonicCard(sample).back).toBe('M: 메탄올\nU: 요독증 (신부전)');
  });

  it('front/back 은 비어 있지 않다', () => {
    const card = buildMnemonicCard(sample);
    expect(card.front.length).toBeGreaterThan(0);
    expect(card.back.length).toBeGreaterThan(0);
  });

  it('items 가 비어 있어도 안전하게 빈 back 을 반환(throw 없음)', () => {
    const empty: MedicalMnemonic = { ...sample, id: 'x', items: [] };
    const card = buildMnemonicCard(empty);
    expect(card.back).toBe('');
    expect(card.front.length).toBeGreaterThan(0);
  });

  it('F250: 생성 카드에 액션 동사가 없다 (명사형)', () => {
    const card = buildMnemonicCard(sample);
    const blob = `${card.front}\n${card.back}`.toLowerCase();
    for (const verb of BANNED_ACTION_VERBS) {
      expect(blob).not.toContain(verb.toLowerCase());
    }
  });

  it('순수: 동일 입력 → 동일 payload, 입력 객체 미변경', () => {
    const before = JSON.stringify(sample);
    const a = buildMnemonicCard(sample);
    const b = buildMnemonicCard(sample);
    expect(a).toEqual(b);
    expect(JSON.stringify(sample)).toBe(before); // 입력 불변
  });

  it('번들 전체 니모닉: 유효 cardType · refId · 비어있지 않은 front · F250 가드', () => {
    for (const m of MEDICAL_MNEMONICS) {
      const card = buildMnemonicCard(m);
      expect(VALID_CARD_TYPES.has(card.cardType)).toBe(true);
      expect(card.refId).toBe(`mnemonic:${m.id}`);
      expect(card.front.length).toBeGreaterThan(0);
      const blob = `${card.front}\n${card.back}`.toLowerCase();
      for (const verb of BANNED_ACTION_VERBS) {
        expect(blob).not.toContain(verb.toLowerCase());
      }
    }
  });
});
