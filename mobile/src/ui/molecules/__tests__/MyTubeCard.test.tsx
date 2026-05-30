/**
 * MyTubeCard molecule — 렌더 테스트 (Idea-Collider #3 "내 관").
 *
 * 검증 항목:
 *   1. 이름 + 사용량("N회 / 30일") 렌더
 *   2. 스텝 라벨 렌더
 *   3. isNew 일 때 NEW 배지 표시 / 아니면 미표시
 *   4. 접근성 라벨에 이름 + 사용량 포함
 *   5. F250 — 표시 텍스트에 임상 액션 동사 없음
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { MyTubeCard } from '../MyTubeCard';
import type { TubeStep } from '@/lib/myTubes';

const STEPS: TubeStep[] = [
  { key: '/(tabs)/cards/antibiotics', label: '항생제 참고' },
  { key: '/(tabs)/scores/dose', label: '용량 계산' },
];

describe('MyTubeCard — rendering', () => {
  it('이름과 사용량을 렌더한다', () => {
    render(<MyTubeCard name="감염 회진" steps={STEPS} tier="strong" recentCount={24} />);
    expect(screen.getByText('감염 회진')).toBeTruthy();
    expect(screen.getByText('24회 / 30일')).toBeTruthy();
  });

  it('스텝 라벨을 모두 렌더한다', () => {
    render(<MyTubeCard name="x" steps={STEPS} tier="mid" recentCount={11} />);
    expect(screen.getByText('항생제 참고')).toBeTruthy();
    expect(screen.getByText('용량 계산')).toBeTruthy();
  });
});

describe('MyTubeCard — NEW 배지', () => {
  it('isNew 일 때 NEW 를 보인다', () => {
    render(<MyTubeCard name="저널클럽" steps={STEPS} tier="new" recentCount={3} isNew />);
    expect(screen.getByText('NEW')).toBeTruthy();
  });

  it('isNew 아니면 NEW 가 없다', () => {
    render(<MyTubeCard name="x" steps={STEPS} tier="strong" recentCount={24} />);
    expect(screen.queryByText('NEW')).toBeNull();
  });
});

describe('MyTubeCard — a11y & F250', () => {
  it('접근성 라벨에 이름과 사용량이 들어간다', () => {
    render(<MyTubeCard name="감염 회진" steps={STEPS} tier="strong" recentCount={24} />);
    expect(screen.getByLabelText('감염 회진, 최근 30일 24회')).toBeTruthy();
  });

  it('F250 — 표시 텍스트에 임상 액션 동사가 없다', () => {
    render(<MyTubeCard name="감염 회진" steps={STEPS} tier="strong" recentCount={24} isNew />);
    for (const verb of ['처방', '투여', '권고', '시행']) {
      expect(screen.queryByText(new RegExp(verb))).toBeNull();
    }
  });
});
