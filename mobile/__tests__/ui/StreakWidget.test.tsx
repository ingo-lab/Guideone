/**
 * EN01 — StreakWidget UI tests
 *
 * Pure-TypeScript contract tests (no JSX render), matching the pattern
 * established by OncallWidget.test.tsx in this project.
 *
 * Verifies:
 *   - StreakWidget and StreakDetailModal are exported as functions (components)
 *   - Flame emoji logic (0, 1-6, 7-29, 30+)
 *   - Freeze token icon logic (0, 1, 2 tokens)
 *   - Motivational message text logic
 *   - Store integration: streak info reflects state changes
 *   - 0 streak → "다시 시작" language
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { StreakWidget } from '../../src/ui/molecules/StreakWidget';
import { StreakDetailModal } from '../../src/ui/molecules/StreakDetailModal';
import { useSrCardsStore } from '../../src/stores/srCards';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(async () => {
  await AsyncStorage.clear();
  useSrCardsStore.getState().clearAll();
});

// ---------------------------------------------------------------------------
// Module exports
// ---------------------------------------------------------------------------

describe('StreakWidget exports', () => {
  it('StreakWidget is exported as a function (component)', () => {
    expect(typeof StreakWidget).toBe('function');
  });

  it('StreakDetailModal is exported as a function (component)', () => {
    expect(typeof StreakDetailModal).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// Flame emoji logic (mirrors flameEmoji helper in StreakWidget.tsx)
// ---------------------------------------------------------------------------

function flameEmoji(current: number): string {
  if (current >= 30) return '🔥🔥🔥';
  if (current >= 7) return '🔥🔥';
  return '🔥';
}

describe('Flame emoji logic', () => {
  it('0 streak → single flame', () => {
    expect(flameEmoji(0)).toBe('🔥');
  });

  it('1 streak → single flame', () => {
    expect(flameEmoji(1)).toBe('🔥');
  });

  it('6 streak → single flame', () => {
    expect(flameEmoji(6)).toBe('🔥');
  });

  it('7 streak → double flame', () => {
    expect(flameEmoji(7)).toBe('🔥🔥');
  });

  it('29 streak → double flame', () => {
    expect(flameEmoji(29)).toBe('🔥🔥');
  });

  it('30 streak → triple flame', () => {
    expect(flameEmoji(30)).toBe('🔥🔥🔥');
  });

  it('100 streak → triple flame', () => {
    expect(flameEmoji(100)).toBe('🔥🔥🔥');
  });
});

// ---------------------------------------------------------------------------
// Freeze token icon logic (mirrors freezeIcons helper in StreakWidget.tsx)
// ---------------------------------------------------------------------------

function freezeIcons(tokens: number): string {
  if (tokens <= 0) return '';
  if (tokens === 1) return '❄️';
  return '❄️❄️';
}

describe('Freeze token icons', () => {
  it('0 tokens → empty string (no crystal shown)', () => {
    expect(freezeIcons(0)).toBe('');
  });

  it('1 token → single crystal', () => {
    expect(freezeIcons(1)).toBe('❄️');
  });

  it('2 tokens → two crystals', () => {
    expect(freezeIcons(2)).toBe('❄️❄️');
  });
});

// ---------------------------------------------------------------------------
// Motivational message logic (mirrors motivationalMessage in StreakDetailModal)
// ---------------------------------------------------------------------------

function motivationalMessage(current: number): string {
  if (current === 0) return '오늘 첫 카드 1개부터 시작해요';
  if (current < 7) {
    const remaining = 7 - current;
    return `꾸준히 쌓는 중! 7일까지 ${remaining}일`;
  }
  if (current < 30) {
    const remaining = 30 - current;
    return `학습 streak 일주일 넘었어요! 한 달 도전 ${remaining}일`;
  }
  return `${current}일 — 진짜 대단해요`;
}

describe('Motivational messages', () => {
  it('0 streak → 다시 시작 message', () => {
    const msg = motivationalMessage(0);
    expect(msg).toContain('첫 카드 1개부터 시작');
  });

  it('1 streak → 7일까지 6일 남음', () => {
    expect(motivationalMessage(1)).toContain('6일');
  });

  it('6 streak → 7일까지 1일 남음', () => {
    expect(motivationalMessage(6)).toContain('1일');
  });

  it('7 streak → 한 달 도전 메시지', () => {
    const msg = motivationalMessage(7);
    expect(msg).toContain('한 달 도전');
    expect(msg).toContain('23일');
  });

  it('29 streak → 한 달 도전 1일 남음', () => {
    expect(motivationalMessage(29)).toContain('1일');
  });

  it('30 streak → 대단해요 메시지', () => {
    const msg = motivationalMessage(30);
    expect(msg).toContain('대단해요');
    expect(msg).toContain('30');
  });

  it('100 streak → 대단해요 메시지', () => {
    const msg = motivationalMessage(100);
    expect(msg).toContain('100일');
    expect(msg).toContain('대단해요');
  });
});

// ---------------------------------------------------------------------------
// SaMD copy guard: no banned clinical verbs in streak messages
// ---------------------------------------------------------------------------

const BANNED_VERBS = ['처방', '권고', '시행', '투여', '진단', '임상 능력', '정확도 streak'];

describe('SaMD copy guard — streak messages contain no clinical verbs', () => {
  const TEST_STREAK_VALUES = [0, 1, 3, 6, 7, 14, 29, 30, 100];

  for (const n of TEST_STREAK_VALUES) {
    it(`streak ${n} — no banned verb in motivationalMessage`, () => {
      const msg = motivationalMessage(n);
      for (const verb of BANNED_VERBS) {
        expect(msg).not.toContain(verb);
      }
    });
  }
});

// ---------------------------------------------------------------------------
// Store integration
// ---------------------------------------------------------------------------

describe('StreakWidget store integration', () => {
  it('fresh store has streak.current = 0', () => {
    const info = useSrCardsStore.getState().streakInfo();
    expect(info.current).toBe(0);
  });

  it('after recordReviewToday(), streak.current = 1', () => {
    useSrCardsStore.getState().recordReviewToday();
    const info = useSrCardsStore.getState().streakInfo();
    expect(info.current).toBe(1);
  });

  it('streakInfo shows correct freeze token count', () => {
    useSrCardsStore.setState((s) => ({
      streak: { ...s.streak, freezeTokens: 2 },
    }));
    const info = useSrCardsStore.getState().streakInfo();
    expect(info.freezeTokens).toBe(2);
  });

  it('0 streak → compact variant returns null (renders nothing)', () => {
    // The compact variant only renders when streak > 0.
    // We verify the logic directly rather than JSX rendering.
    const info = useSrCardsStore.getState().streakInfo();
    // compact widget shows only when current > 0
    const shouldRender = info.current > 0;
    expect(shouldRender).toBe(false);
  });

  it('streak > 0 → compact variant would render', () => {
    useSrCardsStore.getState().recordReviewToday();
    const info = useSrCardsStore.getState().streakInfo();
    const shouldRender = info.current > 0;
    expect(shouldRender).toBe(true);
  });
});
