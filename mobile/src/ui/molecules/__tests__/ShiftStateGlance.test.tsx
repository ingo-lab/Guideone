import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { ShiftGlance } from '@/features/shiftState/resolveShiftState';
import { ShiftStateGlance } from '../ShiftStateGlance';

function glance(over: Partial<ShiftGlance> = {}): ShiftGlance {
  return { state: 'oncall', source: 'time', contextOverride: null, ...over };
}

describe('ShiftStateGlance', () => {
  it('state=null(학생·연구자) → null 렌더', () => {
    const onCorrect = jest.fn();
    render(<ShiftStateGlance glance={glance({ state: null })} onCorrect={onCorrect} testID="g" />);
    expect(screen.queryByTestId('g')).toBeNull();
  });

  it('당직 상태 라벨(당직 중)을 표시 — 배너 + 칩', () => {
    render(<ShiftStateGlance glance={glance({ state: 'oncall' })} onCorrect={jest.fn()} />);
    // 배너 + oncall 칩 양쪽에 '당직 중' 노출 → 최소 1개 이상.
    expect(screen.getAllByText('당직 중').length).toBeGreaterThanOrEqual(1);
  });

  it('source=time → 자동 추정 힌트 표시', () => {
    render(<ShiftStateGlance glance={glance({ state: 'working', source: 'time' })} onCorrect={jest.fn()} />);
    expect(screen.getByText(/자동 추정/)).toBeTruthy();
  });

  it('source=roster(오늘 당직 일정) → 당직 일정 기준 표시', () => {
    render(<ShiftStateGlance glance={glance({ state: 'oncall', source: 'roster' })} onCorrect={jest.fn()} />);
    expect(screen.getByText('당직 일정 기준')).toBeTruthy();
  });

  it('칩 탭 → onCorrect(해당 상태) 호출', () => {
    const onCorrect = jest.fn();
    render(<ShiftStateGlance glance={glance({ state: 'working', source: 'time' })} onCorrect={onCorrect} />);
    fireEvent.press(screen.getByLabelText('오프 로 설정'));
    expect(onCorrect).toHaveBeenCalledWith('off');
  });

  it('이미 manual 로 선택된 칩 재탭 → onCorrect(null)(자동 복귀 토글)', () => {
    const onCorrect = jest.fn();
    render(<ShiftStateGlance glance={glance({ state: 'oncall', source: 'manual' })} onCorrect={onCorrect} />);
    fireEvent.press(screen.getByLabelText('당직 중 로 설정'));
    expect(onCorrect).toHaveBeenCalledWith(null);
  });

  it('nextDuty 있으면 다음 당직 D-count 표시', () => {
    render(
      <ShiftStateGlance
        glance={glance({ state: 'off' })}
        onCorrect={jest.fn()}
        nextDuty={{ days: 3, label: '당직' }}
      />,
    );
    expect(screen.getByText('다음 당직 D-3')).toBeTruthy();
  });

  it('nextDuty 없으면 D-count 미표시', () => {
    render(<ShiftStateGlance glance={glance({ state: 'off' })} onCorrect={jest.fn()} />);
    expect(screen.queryByText(/다음 당직/)).toBeNull();
  });
});
