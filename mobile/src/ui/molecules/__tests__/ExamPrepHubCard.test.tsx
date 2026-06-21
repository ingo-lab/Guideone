/**
 * ExamPrepHubCard — molecule 단위 테스트.
 *
 * 훅을 mock 해 세 가지 상태 검증:
 *   (a) 목표시험 미설정 → 설정 CTA
 *   (b) hasExam + todayCount>0 → D-day + 준비도 + 정조준 CTA → onReview 호출
 *   (c) hasExam + todayCount===0 → 완료 상태
 *
 * 결정적: 실시간 store / FSRS 계산 없음 — mock 반환값만 의존.
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import type { ExamPrepSummary } from '@/features/examPrep/examPrepSummary';
import { ExamPrepHubCard } from '../ExamPrepHubCard';

// ---------------------------------------------------------------------------
// Mock — useExamPrepSummary (store + 순수계산 격리)
// ---------------------------------------------------------------------------

jest.mock('@/hooks/useExamPrepSummary', () => ({
  useExamPrepSummary: jest.fn(),
}));

// useSettingsStore 는 lang 만 필요 — 가볍게 mock.
jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

import { useExamPrepSummary } from '@/hooks/useExamPrepSummary';

const mockUseExamPrepSummary = useExamPrepSummary as jest.MockedFunction<
  typeof useExamPrepSummary
>;

// ---------------------------------------------------------------------------
// 헬퍼 — ExamPrepSummary 기본값
// ---------------------------------------------------------------------------

function makeSummary(over: Partial<ExamPrepSummary> = {}): ExamPrepSummary {
  return {
    hasExam: false,
    dDay: null,
    readiness: 0,
    atRiskCount: 0,
    todayCount: 0,
    todayTop: null,
    ...over,
  };
}

// ---------------------------------------------------------------------------
// 테스트
// ---------------------------------------------------------------------------

describe('ExamPrepHubCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // (a) 목표시험 미설정
  describe('목표시험 미설정 (hasExam=false)', () => {
    beforeEach(() => {
      mockUseExamPrepSummary.mockReturnValue(makeSummary({ hasExam: false }));
    });

    it('목표시험 설정 안내 문구를 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('목표시험을 설정해 주세요')).toBeTruthy();
    });

    it('목표시험 설정 CTA 버튼이 보인다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('목표시험 설정')).toBeTruthy();
    });

    it('목표시험 설정 CTA 탭 → onSetExam 콜백 호출', () => {
      const onSetExam = jest.fn();
      render(<ExamPrepHubCard onSetExam={onSetExam} testID="card" />);
      fireEvent.press(screen.getByText('목표시험 설정'));
      expect(onSetExam).toHaveBeenCalledTimes(1);
    });

    it('D-day / 준비도 / 정조준 CTA 는 표시되지 않는다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.queryByText(/D-/)).toBeNull();
      expect(screen.queryByText(/준비도/)).toBeNull();
      expect(screen.queryByText('오늘의 정조준 한 장')).toBeNull();
    });
  });

  // (b) hasExam + todayCount>0
  describe('목표시험 설정됨, 오늘 정조준 카드 있음 (hasExam=true, todayCount>0)', () => {
    beforeEach(() => {
      mockUseExamPrepSummary.mockReturnValue(
        makeSummary({
          hasExam: true,
          dDay: 30,
          readiness: 0.62,
          atRiskCount: 5,
          todayCount: 3,
          todayTop: { id: 'sr-abc', stability: 2.1, lastReview: 1_700_000_000_000 },
        }),
      );
    });

    it('D-day 라벨을 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('D-30')).toBeTruthy();
    });

    it('준비도 % 를 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('준비도 62%')).toBeTruthy();
    });

    it('위험 카드 수를 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('시험 전 위험 5장')).toBeTruthy();
    });

    it('오늘의 정조준 한 장 CTA 버튼이 보인다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('오늘의 정조준 한 장')).toBeTruthy();
    });

    it('오늘의 정조준 한 장 CTA 탭 → onReview 콜백 호출', () => {
      const onReview = jest.fn();
      render(<ExamPrepHubCard onReview={onReview} testID="card" />);
      fireEvent.press(screen.getByText('오늘의 정조준 한 장'));
      expect(onReview).toHaveBeenCalledTimes(1);
    });

    it('완료 상태 문구는 표시되지 않는다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.queryByText('오늘 정조준 복습 완료')).toBeNull();
    });
  });

  // (c) hasExam + todayCount===0
  describe('목표시험 설정됨, 오늘 정조준 카드 없음 (hasExam=true, todayCount=0)', () => {
    beforeEach(() => {
      mockUseExamPrepSummary.mockReturnValue(
        makeSummary({
          hasExam: true,
          dDay: 14,
          readiness: 0.85,
          atRiskCount: 0,
          todayCount: 0,
          todayTop: null,
        }),
      );
    });

    it('D-day 라벨을 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('D-14')).toBeTruthy();
    });

    it('완료 상태 문구를 렌더한다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.getByText('오늘 정조준 복습 완료')).toBeTruthy();
    });

    it('정조준 CTA 버튼은 표시되지 않는다', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.queryByText('오늘의 정조준 한 장')).toBeNull();
    });

    it('atRiskCount=0 이므로 위험 카드 수 표시 없음', () => {
      render(<ExamPrepHubCard testID="card" />);
      expect(screen.queryByText(/위험/)).toBeNull();
    });
  });
});
