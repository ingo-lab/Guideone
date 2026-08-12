import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

import { ReasoningGate } from '../ReasoningGate';

const RESULT = '도구 결과 내용';

describe('ReasoningGate (RG01)', () => {
  it('학습 모드 꺼짐 → 마찰 없이 결과 즉시 렌더', () => {
    render(
      <ReasoningGate glanceState="off" learningMode={false}>
        <Text>{RESULT}</Text>
      </ReasoningGate>,
    );
    expect(screen.getByText(RESULT)).toBeTruthy();
    // 예측 프롬프트는 없어야 함
    expect(screen.queryByText('먼저 추론')).toBeNull();
  });

  it('당직 중(oncall) → 학습 모드여도 우회(응급 조회 보호)', () => {
    render(
      <ReasoningGate glanceState="oncall" learningMode={true}>
        <Text>{RESULT}</Text>
      </ReasoningGate>,
    );
    expect(screen.getByText(RESULT)).toBeTruthy();
    expect(screen.queryByText('먼저 추론')).toBeNull();
  });

  it('오프 + 학습 모드 → 커밋 전엔 결과를 숨기고 예측을 요구', () => {
    render(
      <ReasoningGate glanceState="off" learningMode={true} options={['저위험', '고위험']}>
        <Text>{RESULT}</Text>
      </ReasoningGate>,
    );
    expect(screen.getByText('먼저 추론')).toBeTruthy();
    expect(screen.queryByText(RESULT)).toBeNull();
  });

  it('예측 커밋 후 결과가 공개되고 onCommit 이 호출된다', () => {
    const onCommit = jest.fn();
    render(
      <ReasoningGate
        glanceState="off"
        learningMode={true}
        options={['저위험', '고위험']}
        onCommit={onCommit}
      >
        <Text>{RESULT}</Text>
      </ReasoningGate>,
    );

    fireEvent.press(screen.getByLabelText('예측: 고위험'));

    expect(onCommit).toHaveBeenCalledWith('고위험');
    expect(screen.getByText(RESULT)).toBeTruthy();
    expect(screen.getByText('고위험')).toBeTruthy(); // 내 예측 칩
  });
});
