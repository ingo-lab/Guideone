/**
 * 홈 슬롯 예산 테스트 — "홈은 서가다" (idea-collider 2026-08-02).
 *
 * 이 파일의 핵심은 런타임 assert 가 아니라 **@ts-expect-error 한 줄**이다.
 * 예산 타입이 느슨해지는 순간(예: 튜플을 배열로 되돌리면) 그 지시자가
 * "쓸모없는 @ts-expect-error" 로 판정되어 tsc 가 실패한다. 즉 이 테스트는
 * 컴파일 시점에 예산 강제 장치 자체를 지킨다.
 */
import {
  HOME_SLOT_BUDGET,
  ROLE_FEATURE_GATES,
  type HomeLayoutSlots,
  type HomeWidgetType,
} from '../roleFeatureGates';

describe('홈 슬롯 예산 (HOME_SLOT_BUDGET)', () => {
  it('모든 역할 프리셋이 예산을 넘지 않는다', () => {
    for (const [segment, gate] of Object.entries(ROLE_FEATURE_GATES)) {
      expect({ segment, ok: gate.homeLayout.length <= HOME_SLOT_BUDGET }).toEqual({
        segment,
        ok: true,
      });
      expect(gate.homeLayout.length).toBeGreaterThan(0);
    }
  });

  it('한 프리셋 안에 같은 위젯이 두 번 오지 않는다', () => {
    for (const [segment, gate] of Object.entries(ROLE_FEATURE_GATES)) {
      const unique = new Set(gate.homeLayout);
      expect({ segment, size: unique.size }).toEqual({
        segment,
        size: gate.homeLayout.length,
      });
    }
  });

  it('예산 이내 길이는 타입이 허용한다', () => {
    const one: HomeLayoutSlots = ['rounds'];
    const six: HomeLayoutSlots = [
      'followup',
      'rounds',
      'oncall',
      'daily_learning',
      'my_tools',
      'recent_calc',
    ];
    expect(one).toHaveLength(1);
    expect(six).toHaveLength(HOME_SLOT_BUDGET);
  });

  it('예산을 넘기면 컴파일이 거부한다 — 이 장치가 이 라운드의 산출물이다', () => {
    const seven: readonly HomeWidgetType[] = [
      'followup',
      'rounds',
      'oncall',
      'daily_learning',
      'my_tools',
      'recent_calc',
      'research',
    ];
    // @ts-expect-error 7칸은 HOME_SLOT_BUDGET(6) 초과 — 타입이 거부해야 한다.
    const overBudget: HomeLayoutSlots = seven;
    expect(overBudget.length).toBeGreaterThan(HOME_SLOT_BUDGET);
  });
});
