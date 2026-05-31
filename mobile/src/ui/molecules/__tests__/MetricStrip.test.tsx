import { render, screen } from '@testing-library/react-native';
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
});
