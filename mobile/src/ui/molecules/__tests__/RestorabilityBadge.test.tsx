import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { RestorabilityBadge } from '../RestorabilityBadge';

describe('RestorabilityBadge (조각노트)', () => {
  it('caseType 없으면(수동 새 메모) 렌더 안 함', () => {
    render(<RestorabilityBadge body="아무 내용" testID="badge" />);
    expect(screen.queryByTestId('badge')).toBeNull();
  });

  it('매칭 안 되는 caseType 이면 렌더 안 함', () => {
    render(
      <RestorabilityBadge body="아무 내용" caseType="unknown" testID="badge" />,
    );
    expect(screen.queryByTestId('badge')).toBeNull();
  });

  it('encounter, 빈 body → 복원력 0/4 표시 + 다음 힌트', () => {
    render(<RestorabilityBadge body="" caseType="encounter" testID="badge" />);
    expect(screen.getByTestId('badge')).toBeTruthy();
    expect(screen.getByText('복원력 0/4 (0%)')).toBeTruthy();
    expect(screen.getByText('· 다음: 환자 양상')).toBeTruthy();
  });

  it('일부 섹션 채워지면 비율 반영', () => {
    const body = '## 환자 양상\n65세 남, 흉통\n';
    render(<RestorabilityBadge body={body} caseType="encounter" testID="badge" />);
    expect(screen.getByText('복원력 1/4 (25%)')).toBeTruthy();
  });

  it('모두 채워지면 다음 힌트 없음', () => {
    const body =
      '## 환자 양상\nA\n\n## 임상 의문\nB\n\n## 학습 포인트\nC\n\n## 다음 확인사항\nD\n';
    render(<RestorabilityBadge body={body} caseType="encounter" testID="badge" />);
    expect(screen.getByText('복원력 4/4 (100%)')).toBeTruthy();
    expect(screen.queryByText(/다음:/)).toBeNull();
  });
});
