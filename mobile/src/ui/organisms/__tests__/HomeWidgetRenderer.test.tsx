/**
 * HomeWidgetRenderer — per-role layout order + gating tests.
 *
 * Verifies the payoff of the modes work: each segment's homeLayout
 * (roleFeatureGates.ts) drives both WHICH widgets render and in WHAT ORDER.
 *
 *   1. researcher → research widget renders FIRST (homeLayout[0] = 'research').
 *   2. student    → study/daily learning renders FIRST; no research/teaching.
 *   3. attending  → rounds + teaching_cases both render, rounds before teaching.
 *   4. gating     → a widget absent from a segment's homeLayout does NOT render;
 *                   oncall is skipped when department is null even if in layout.
 *
 * Order is asserted via the position of each widget's stable testID inside the
 * rendered tree's JSON serialization (earlier index === rendered earlier).
 *
 * Child widgets read real Zustand stores, which default to empty (safe empty
 * states), so no store seeding is needed for an order/presence check.
 */

const mockNavigate = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, navigate: mockNavigate, back: jest.fn() }),
}));

import { render } from '@testing-library/react-native';
import React from 'react';

import { HomeWidgetRenderer } from '../HomeWidgetRenderer';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const noop = () => {};

/** Default props that keep every per-widget gate "on" so order reflects layout. */
const baseProps = {
  showOncall: true,
  showRounds: true,
  showDailyCuration: true,
  department: 'im' as const,
  activeRoundsSession: null,
  onRoundsStart: noop,
  onRoundsResume: noop,
};

/** Index of a testID within the serialized tree (-1 if absent). */
function indexOfTestId(json: unknown, testID: string): number {
  return JSON.stringify(json).indexOf(`"testID":"${testID}"`);
}

beforeEach(() => {
  mockNavigate.mockClear();
  mockPush.mockClear();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('HomeWidgetRenderer', () => {
  it('renders nothing for a guest (segment === null)', () => {
    const { toJSON } = render(<HomeWidgetRenderer {...baseProps} segment={null} />);
    expect(toJSON()).toBeNull();
  });

  it('researcher → research widget renders first', () => {
    // researcher homeLayout:
    //   ['research', 'daily_learning', 'my_tools', 'trending', 'recent_calc']
    const { toJSON } = render(
      <HomeWidgetRenderer {...baseProps} segment="researcher" />,
    );
    const json = toJSON();

    const research = indexOfTestId(json, 'home-research');
    const myTools = indexOfTestId(json, 'home-my-tools');
    const trending = indexOfTestId(json, 'home-peer-trending');
    const recentCalc = indexOfTestId(json, 'home-recent-calc');

    expect(research).toBeGreaterThanOrEqual(0);
    // research comes before my_tools, trending and recent_calc
    expect(research).toBeLessThan(myTools);
    expect(research).toBeLessThan(trending);
    expect(research).toBeLessThan(recentCalc);
    // my_tools (역할 추천 도구) renders before trending in layout order.
    expect(myTools).toBeGreaterThanOrEqual(0);
    expect(myTools).toBeLessThan(trending);
  });

  it('student → study/daily learning first; no research or teaching', () => {
    // student homeLayout:
    //   ['daily_learning', 'my_tools', 'trending', 'recent_calc']
    const { toJSON } = render(
      <HomeWidgetRenderer {...baseProps} segment="student" />,
    );
    const json = toJSON();

    const study = indexOfTestId(json, 'home-study-progress');
    const myTools = indexOfTestId(json, 'home-my-tools');
    const trending = indexOfTestId(json, 'home-peer-trending');
    const research = indexOfTestId(json, 'home-research');
    const teaching = indexOfTestId(json, 'home-teaching');

    // student gets the StudyProgressWidget in the daily_learning slot, first.
    expect(study).toBeGreaterThanOrEqual(0);
    expect(study).toBeLessThan(trending);
    // my_tools renders after daily_learning and before trending.
    expect(myTools).toBeGreaterThanOrEqual(0);
    expect(study).toBeLessThan(myTools);
    expect(myTools).toBeLessThan(trending);
    // research + teaching are NOT in student's homeLayout → absent.
    expect(research).toBe(-1);
    expect(teaching).toBe(-1);
  });

  it('attending → rounds before teaching_cases; both present', () => {
    // attending homeLayout:
    //   ['rounds', 'teaching_cases', 'research', 'followup', 'trending']
    const { toJSON } = render(
      <HomeWidgetRenderer {...baseProps} segment="attending" />,
    );
    const json = toJSON();
    const serialized = JSON.stringify(json);

    const teaching = indexOfTestId(json, 'home-teaching');
    const research = indexOfTestId(json, 'home-research');
    const trending = indexOfTestId(json, 'home-peer-trending');

    // rounds has no testID of its own, but its 회진 모드 eyebrow appears first.
    const roundsLabel = serialized.indexOf('회진 모드');

    expect(roundsLabel).toBeGreaterThanOrEqual(0);
    expect(teaching).toBeGreaterThanOrEqual(0);
    expect(research).toBeGreaterThanOrEqual(0);
    expect(trending).toBeGreaterThanOrEqual(0);
    // rounds before teaching_cases before research (layout order).
    expect(roundsLabel).toBeLessThan(teaching);
    expect(teaching).toBeLessThan(research);
  });

  it('my_tools (역할 추천 도구) renders for representative segments', () => {
    // Every segment has a curated tool set → the rail renders with its eyebrow.
    for (const segment of ['student', 'intern', 'attending', 'private'] as const) {
      const { toJSON } = render(
        <HomeWidgetRenderer {...baseProps} segment={segment} />,
      );
      const serialized = JSON.stringify(toJSON());
      expect(serialized).toContain('"testID":"home-my-tools"');
      expect(serialized).toContain('역할 추천 도구');
    }
  });

  it('attending → my_tools renders after research, before trending', () => {
    // attending homeLayout:
    //   ['rounds', 'teaching_cases', 'research', 'followup', 'my_tools', 'trending']
    const { toJSON } = render(
      <HomeWidgetRenderer {...baseProps} segment="attending" />,
    );
    const json = toJSON();

    const research = indexOfTestId(json, 'home-research');
    const myTools = indexOfTestId(json, 'home-my-tools');
    const trending = indexOfTestId(json, 'home-peer-trending');

    expect(myTools).toBeGreaterThanOrEqual(0);
    expect(research).toBeLessThan(myTools);
    expect(myTools).toBeLessThan(trending);
  });

  it('skips oncall when department is null even if oncall is in the layout', () => {
    // intern homeLayout includes 'oncall'; with department null it must not render.
    const { toJSON } = render(
      <HomeWidgetRenderer {...baseProps} segment="intern" department={null} />,
    );
    const serialized = JSON.stringify(toJSON());
    // OncallWidget renders the '오늘 당직' header — absent when gated off.
    expect(serialized).not.toContain('오늘 당직');
  });
});
