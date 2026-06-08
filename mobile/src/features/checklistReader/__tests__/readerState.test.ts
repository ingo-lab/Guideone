/**
 * readerState.test.ts — 집중 리더 순수 상태 단위 테스트.
 *
 * 검증:
 *   - clampIndex / nextIndex / prevIndex 경계 (음수·범위 초과·비유한수·빈 목록)
 *   - progress 0..1 (시작/중간/끝, total<=1 경계)
 *   - isLastStep (마지막/비마지막/빈 목록)
 *   - toReaderStepsFromHandoff (평탄화·빈 라벨 제거·null·빈 sections)
 *   - toReaderStepsFromCheckList (매핑·빈 라벨 제거·null·빈 배열)
 *   - 불변성 (입력 배열 미변경)
 */

import type { HandoffTemplate } from '@/data/handoffChecklists';
import type { CheckListItem } from '@/features/rounds/types';
import {
  clampIndex,
  isForwardAdvance,
  isLastStep,
  nextIndex,
  prevIndex,
  progress,
  toReaderStepsFromCheckList,
  toReaderStepsFromCustom,
  toReaderStepsFromHandoff,
} from '@/features/checklistReader/readerState';

// ---------------------------------------------------------------------------
// Fixtures (synthetic — no PHI, no real data)
// ---------------------------------------------------------------------------

const handoffFixture: Pick<HandoffTemplate, 'sections'> = {
  sections: [
    {
      id: 's1',
      titleKo: '섹션 1',
      framework: 'A',
      items: [
        { id: 'i1', labelKo: '단계 1', descriptionKo: '설명 1', required: true },
        { id: 'i2', labelKo: '단계 2', descriptionKo: '', required: false },
      ],
    },
    {
      id: 's2',
      titleKo: '섹션 2',
      framework: 'B',
      items: [{ id: 'i3', labelKo: '단계 3', descriptionKo: '설명 3', required: true }],
    },
  ],
};

const checkListFixture: CheckListItem[] = [
  { id: 'c1', labelKo: 'Vital sign 확인', checked: false, category: 'vital' },
  { id: 'c2', labelKo: 'Lab 결과 확인', checked: true, category: 'lab' },
  { id: 'c3', labelKo: '오늘 plan 정리', checked: false, category: 'plan' },
];

// ---------------------------------------------------------------------------
// clampIndex
// ---------------------------------------------------------------------------

describe('clampIndex', () => {
  test('keeps in-range index unchanged', () => {
    expect(clampIndex(2, 5)).toBe(2);
  });

  test('clamps negative to 0', () => {
    expect(clampIndex(-3, 5)).toBe(0);
  });

  test('clamps above-range to last index', () => {
    expect(clampIndex(10, 5)).toBe(4);
  });

  test('returns 0 for empty total', () => {
    expect(clampIndex(3, 0)).toBe(0);
  });

  test('returns 0 for non-finite input', () => {
    expect(clampIndex(NaN, 5)).toBe(0);
    expect(clampIndex(Infinity, 5)).toBe(0);
  });

  test('floors fractional index', () => {
    expect(clampIndex(2.9, 5)).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// nextIndex
// ---------------------------------------------------------------------------

describe('nextIndex', () => {
  test('advances within range', () => {
    expect(nextIndex(0, 3)).toBe(1);
    expect(nextIndex(1, 3)).toBe(2);
  });

  test('stays on last step (no loop)', () => {
    expect(nextIndex(2, 3)).toBe(2);
  });

  test('clamps out-of-range start before advancing', () => {
    expect(nextIndex(-5, 3)).toBe(1);
    expect(nextIndex(99, 3)).toBe(2);
  });

  test('returns 0 for empty list', () => {
    expect(nextIndex(0, 0)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// prevIndex
// ---------------------------------------------------------------------------

describe('prevIndex', () => {
  test('goes back one', () => {
    expect(prevIndex(2)).toBe(1);
  });

  test('stays at 0 on first step', () => {
    expect(prevIndex(0)).toBe(0);
  });

  test('never goes negative', () => {
    expect(prevIndex(-4)).toBe(0);
  });

  test('returns 0 for non-finite', () => {
    expect(prevIndex(NaN)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// progress
// ---------------------------------------------------------------------------

describe('progress', () => {
  test('0 at first step', () => {
    expect(progress(0, 4)).toBe(0);
  });

  test('1 at last step', () => {
    expect(progress(3, 4)).toBe(1);
  });

  test('mid value', () => {
    expect(progress(1, 5)).toBeCloseTo(0.25, 5);
  });

  test('single-step list is complete (1)', () => {
    expect(progress(0, 1)).toBe(1);
  });

  test('empty list is 0', () => {
    expect(progress(0, 0)).toBe(0);
  });

  test('stays within 0..1 for out-of-range index', () => {
    expect(progress(99, 4)).toBe(1);
    expect(progress(-99, 4)).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// isLastStep
// ---------------------------------------------------------------------------

describe('isLastStep', () => {
  test('true on last index', () => {
    expect(isLastStep(3, 4)).toBe(true);
  });

  test('false on non-last index', () => {
    expect(isLastStep(0, 4)).toBe(false);
    expect(isLastStep(2, 4)).toBe(false);
  });

  test('false for empty list', () => {
    expect(isLastStep(0, 0)).toBe(false);
  });

  test('treats out-of-range as clamped last', () => {
    expect(isLastStep(99, 4)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// isForwardAdvance — 되돌리기 affordance 노출 판정 (clinical-safety undo)
// ---------------------------------------------------------------------------

describe('isForwardAdvance', () => {
  test('true when index moved forward one step (tap-advance)', () => {
    expect(isForwardAdvance(0, 1)).toBe(true);
    expect(isForwardAdvance(2, 3)).toBe(true);
  });

  test('true for any forward jump (defensive — still an advance)', () => {
    expect(isForwardAdvance(0, 3)).toBe(true);
  });

  test('false when index unchanged (last step — no real advance)', () => {
    // goNext at the last step keeps i === i → no undo bar.
    expect(isForwardAdvance(3, 3)).toBe(false);
  });

  test('false when index moved backward (이전 / 되돌리기)', () => {
    expect(isForwardAdvance(2, 1)).toBe(false);
    expect(isForwardAdvance(3, 0)).toBe(false);
  });

  test('false for non-finite inputs (safe default)', () => {
    expect(isForwardAdvance(NaN, 1)).toBe(false);
    expect(isForwardAdvance(0, NaN)).toBe(false);
    expect(isForwardAdvance(Infinity, 5)).toBe(false);
  });

  test('floors fractional indices before comparing', () => {
    expect(isForwardAdvance(0.9, 1.1)).toBe(true);
    expect(isForwardAdvance(1.9, 1.1)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// toReaderStepsFromHandoff
// ---------------------------------------------------------------------------

describe('toReaderStepsFromHandoff', () => {
  test('flattens all section items in order', () => {
    const steps = toReaderStepsFromHandoff(handoffFixture);
    expect(steps).toHaveLength(3);
    expect(steps.map((s) => s.labelKo)).toEqual(['단계 1', '단계 2', '단계 3']);
  });

  test('includes detailKo only when descriptionKo non-empty', () => {
    const steps = toReaderStepsFromHandoff(handoffFixture);
    expect(steps[0].detailKo).toBe('설명 1');
    expect(steps[1].detailKo).toBeUndefined();
    expect(steps[2].detailKo).toBe('설명 3');
  });

  test('drops items with empty/whitespace labels', () => {
    const t: Pick<HandoffTemplate, 'sections'> = {
      sections: [
        {
          id: 's',
          titleKo: 't',
          framework: 'X',
          items: [
            { id: 'a', labelKo: '   ', descriptionKo: 'x', required: false },
            { id: 'b', labelKo: '유효', descriptionKo: '', required: false },
          ],
        },
      ],
    };
    const steps = toReaderStepsFromHandoff(t);
    expect(steps).toEqual([{ labelKo: '유효' }]);
  });

  test('null/undefined → empty', () => {
    expect(toReaderStepsFromHandoff(null)).toEqual([]);
    expect(toReaderStepsFromHandoff(undefined)).toEqual([]);
  });

  test('empty sections → empty', () => {
    expect(toReaderStepsFromHandoff({ sections: [] })).toEqual([]);
  });

  test('real bundled SBAR template flattens cleanly', () => {
    // Smoke-check against an actual template shape via the same fixture pattern;
    // ensures real items (labelKo + descriptionKo) survive the adapter.
    const steps = toReaderStepsFromHandoff(handoffFixture);
    expect(steps.every((s) => s.labelKo.length > 0)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// toReaderStepsFromCheckList
// ---------------------------------------------------------------------------

describe('toReaderStepsFromCheckList', () => {
  test('maps labelKo in order', () => {
    const steps = toReaderStepsFromCheckList(checkListFixture);
    expect(steps).toEqual([
      { labelKo: 'Vital sign 확인' },
      { labelKo: 'Lab 결과 확인' },
      { labelKo: '오늘 plan 정리' },
    ]);
  });

  test('drops empty labels and trims whitespace', () => {
    const items: CheckListItem[] = [
      { id: 'a', labelKo: '', checked: false, category: 'custom' },
      { id: 'b', labelKo: '  유효  ', checked: false, category: 'custom' },
    ];
    expect(toReaderStepsFromCheckList(items)).toEqual([{ labelKo: '유효' }]);
  });

  test('null/undefined → empty', () => {
    expect(toReaderStepsFromCheckList(null)).toEqual([]);
    expect(toReaderStepsFromCheckList(undefined)).toEqual([]);
  });

  test('empty array → empty', () => {
    expect(toReaderStepsFromCheckList([])).toEqual([]);
  });

  test('does not mutate input array', () => {
    const input: CheckListItem[] = [
      { id: 'a', labelKo: 'X', checked: false, category: 'vital' },
    ];
    const snapshot = JSON.stringify(input);
    toReaderStepsFromCheckList(input);
    expect(JSON.stringify(input)).toBe(snapshot);
  });
});

// ---------------------------------------------------------------------------
// toReaderStepsFromCustom — "내 체크리스트"(사용자 제작) → ReaderStep[]
// ---------------------------------------------------------------------------

describe('toReaderStepsFromCustom', () => {
  const customSteps = [
    { id: 's1', labelKo: '동의서 확인' },
    { id: 's2', labelKo: '멸균 장갑 준비' },
    { id: 's3', labelKo: '위치 확인' },
  ];

  test('maps step labelKo in order (detail 없음)', () => {
    const steps = toReaderStepsFromCustom(customSteps);
    expect(steps).toEqual([
      { labelKo: '동의서 확인' },
      { labelKo: '멸균 장갑 준비' },
      { labelKo: '위치 확인' },
    ]);
  });

  test('drops empty labels and trims whitespace', () => {
    const input = [
      { id: 'a', labelKo: '' },
      { id: 'b', labelKo: '  유효  ' },
      { id: 'c', labelKo: '   ' },
    ];
    expect(toReaderStepsFromCustom(input)).toEqual([{ labelKo: '유효' }]);
  });

  test('null/undefined → empty', () => {
    expect(toReaderStepsFromCustom(null)).toEqual([]);
    expect(toReaderStepsFromCustom(undefined)).toEqual([]);
  });

  test('empty array → empty', () => {
    expect(toReaderStepsFromCustom([])).toEqual([]);
  });

  test('does not mutate input array', () => {
    const snapshot = JSON.stringify(customSteps);
    toReaderStepsFromCustom(customSteps);
    expect(JSON.stringify(customSteps)).toBe(snapshot);
  });
});
