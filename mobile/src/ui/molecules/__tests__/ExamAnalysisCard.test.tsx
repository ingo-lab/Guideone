/**
 * ExamAnalysisCard — molecule 단위 테스트(프레젠테이셔널).
 *
 * useExamAnalysis 훅은 mock — 훅 로직은 examAnalysis/examPrepInputs 순수 테스트가 커버.
 * useSettingsStore 는 lang='ko' mock. 분석값별 렌더 + 병목 칩 콜백을 검증.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { ExamAnalysis } from '@/features/examPrep/examAnalysis';
import { useExamAnalysis } from '@/hooks/useExamAnalysis';
import { ExamAnalysisCard } from '../ExamAnalysisCard';

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

jest.mock('@/hooks/useExamAnalysis', () => ({
  useExamAnalysis: jest.fn(),
}));

const mockUseExamAnalysis = useExamAnalysis as jest.MockedFunction<
  typeof useExamAnalysis
>;

function analysis(over: Partial<ExamAnalysis> = {}): ExamAnalysis {
  return {
    hasExam: false,
    dDay: null,
    readiness: 1,
    atRiskCount: 0,
    fullPasses: 0,
    percentStarted: 0,
    weakSubjects: [],
    ...over,
  };
}

describe('ExamAnalysisCard', () => {
  it('준비도 분석 eyebrow + 전체 회독 수를 렌더', () => {
    mockUseExamAnalysis.mockReturnValue(analysis({ fullPasses: 2 }));
    render(<ExamAnalysisCard examId="kmle" testID="eac" />);
    expect(screen.getByText(/준비도 분석/)).toBeTruthy();
    expect(screen.getByText('전체 2회독')).toBeTruthy();
  });

  it('시험 설정 시 준비도% + 위험 카드 수 노출', () => {
    mockUseExamAnalysis.mockReturnValue(
      analysis({ hasExam: true, readiness: 0.8, atRiskCount: 3 }),
    );
    render(<ExamAnalysisCard examId="kmle" testID="eac" />);
    expect(screen.getByText('준비도 80%')).toBeTruthy();
    expect(screen.getByText('시험 전 위험 3장')).toBeTruthy();
  });

  it('병목 과목 칩 탭 → onWeakSubject(subject)', () => {
    mockUseExamAnalysis.mockReturnValue(
      analysis({ weakSubjects: [{ subject: '내과', passes: 0 }] }),
    );
    const onWeak = jest.fn();
    render(<ExamAnalysisCard examId="kmle" onWeakSubject={onWeak} testID="eac" />);
    fireEvent.press(screen.getByLabelText('내과 개념 도감 열기'));
    expect(onWeak).toHaveBeenCalledWith('내과');
  });

  it('병목 없음 → "고르게 진행 중" 안내', () => {
    mockUseExamAnalysis.mockReturnValue(analysis({ weakSubjects: [] }));
    render(<ExamAnalysisCard examId="kmle" testID="eac" />);
    expect(screen.getByText('회독이 고르게 진행 중')).toBeTruthy();
  });
});
