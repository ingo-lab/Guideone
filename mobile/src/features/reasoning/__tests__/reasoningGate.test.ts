/**
 * reasoningGate 테스트 (RG01)
 *
 * 안전 불변식:
 *  - 학습 모드 꺼짐 → 절대 게이트 X(마찰 0)
 *  - 당직/근무 중 → 자동 우회(응급 빠른 조회 보호)  ← 사후검시관 플래그의 핵심
 *  - 오프·학생/연구자 → 활성(학습 문맥)
 *  - 빈 커밋은 결과를 열지 못한다
 */

import {
  decideGate,
  isCommitValid,
  calibrationOutcome,
} from '../reasoningGate';

describe('decideGate — 안전 경계', () => {
  it('학습 모드 꺼짐이면 어떤 상태든 우회한다(마찰 0)', () => {
    expect(decideGate('off', false)).toEqual({ active: false, reason: 'disabled' });
    expect(decideGate(null, false)).toEqual({ active: false, reason: 'disabled' });
    expect(decideGate('oncall', false)).toEqual({ active: false, reason: 'disabled' });
  });

  it('당직 중(oncall)엔 학습 모드여도 우회한다(응급 빠른 조회 보호)', () => {
    expect(decideGate('oncall', true)).toEqual({
      active: false,
      reason: 'bypass-oncall',
    });
  });

  it('근무 중(working)엔 우회한다(바쁨)', () => {
    expect(decideGate('working', true)).toEqual({
      active: false,
      reason: 'bypass-working',
    });
  });

  it('오프(off)엔 활성화된다(학습 여유)', () => {
    expect(decideGate('off', true)).toEqual({ active: true, reason: 'active-off' });
  });

  it('학생·연구자(state=null)는 상시 학습 문맥으로 활성화된다', () => {
    expect(decideGate(null, true)).toEqual({ active: true, reason: 'active-study' });
  });
});

describe('isCommitValid', () => {
  it('공백만·빈값·null 은 무효', () => {
    expect(isCommitValid('')).toBe(false);
    expect(isCommitValid('   ')).toBe(false);
    expect(isCommitValid(null)).toBe(false);
    expect(isCommitValid(undefined)).toBe(false);
  });

  it('내용이 있으면 유효', () => {
    expect(isCommitValid('패혈증 의심')).toBe(true);
    expect(isCommitValid('  2점대  ')).toBe(true);
  });
});

describe('calibrationOutcome', () => {
  it('정규화 후 일치하면 hit', () => {
    expect(calibrationOutcome('High', 'high')).toBe('hit');
    expect(calibrationOutcome(' 2점대 ', '2점대')).toBe('hit');
  });

  it('불일치면 miss(학습 신호)', () => {
    expect(calibrationOutcome('저위험', '고위험')).toBe('miss');
  });
});
