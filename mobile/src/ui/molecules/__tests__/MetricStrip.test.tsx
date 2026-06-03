import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { MetricStrip, type Metric } from '../MetricStrip';

const items: Metric[] = [
  { label: '내 관', value: '3' },
  { label: '최근 본', value: '12' },
  { label: '즐겨찾기', value: '8', tone: 'accent' },
];

describe('MetricStrip', () => {
  it('각 메트릭의 값과 라벨을 렌더한다', () => {
    render(<MetricStrip items={items} />);
    expect(screen.getByText('3')).toBeTruthy();
    expect(screen.getByText('내 관')).toBeTruthy();
    expect(screen.getByText('즐겨찾기')).toBeTruthy();
  });
  it('빈 배열이면 아무것도 렌더하지 않는다(null)', () => {
    const { toJSON } = render(<MetricStrip items={[]} />);
    expect(toJSON()).toBeNull();
  });
  it('최대 3개까지만 렌더한다', () => {
    const four: Metric[] = [...items, { label: '추가', value: '99' }];
    render(<MetricStrip items={four} />);
    expect(screen.queryByText('99')).toBeNull();
  });
  it('progress 가 주어져도 크래시 없이 값/라벨을 렌더한다', () => {
    const withProgress: Metric[] = [
      { label: '진척', value: '7', progress: 0.6 },
      { label: '완료', value: '10', tone: 'accent', progress: 1 },
    ];
    render(<MetricStrip items={withProgress} testID="metric-strip" />);
    expect(screen.getByTestId('metric-strip')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    expect(screen.getByText('진척')).toBeTruthy();
    expect(screen.getByText('10')).toBeTruthy();
  });
  it('범위를 벗어난 progress 도 안전하게 처리한다', () => {
    const outOfRange: Metric[] = [{ label: '초과', value: '5', progress: 1.8 }];
    render(<MetricStrip items={outOfRange} />);
    expect(screen.getByText('5')).toBeTruthy();
    expect(screen.getByText('초과')).toBeTruthy();
  });
  it('onPress 가 있는 메트릭은 탭하면 onPress 를 호출한다', () => {
    const onPress = jest.fn();
    const tappable: Metric[] = [
      { label: '내 도구', value: '4', onPress },
      { label: '읽을거리', value: '2' },
    ];
    render(<MetricStrip items={tappable} />);
    // accessibilityRole="button" + accessibilityLabel="<label> <value>"
    fireEvent.press(screen.getByLabelText('내 도구 4'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
  it('onPress 가 없는 메트릭은 button role 을 갖지 않는다(backward-compatible)', () => {
    const plain: Metric[] = [{ label: '읽을거리', value: '2' }];
    render(<MetricStrip items={plain} />);
    expect(screen.queryByLabelText('읽을거리 2')).toBeNull();
  });
});
