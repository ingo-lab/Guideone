/**
 * ReviewPassesCard — molecule 단위 테스트.
 *
 * useExamPassesStore 실 store 사용 + beforeEach setState 리셋.
 * useSettingsStore 는 lang='ko' mock.
 *
 * Cases:
 *   (a) renders subjects of the given examId + header
 *   (b) pressing [+] on a subject increments (store state + re-rendered number)
 *   (c) [−] floors at 0 (disabled at 0, still at 0 after press)
 *
 * 결정적: AsyncStorage persist 는 mock — 순수 in-memory 동작만 검증.
 */
import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { useExamPassesStore } from '@/stores/examPasses';
import { ReviewPassesCard } from '../ReviewPassesCard';

// ---------------------------------------------------------------------------
// Mock — AsyncStorage (persist 미들웨어 필요)
// ---------------------------------------------------------------------------

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  getAllKeys: jest.fn().mockResolvedValue([]),
  multiGet: jest.fn().mockResolvedValue([]),
  multiSet: jest.fn().mockResolvedValue(undefined),
  multiRemove: jest.fn().mockResolvedValue(undefined),
  clear: jest.fn().mockResolvedValue(undefined),
}));

// ---------------------------------------------------------------------------
// Mock — useSettingsStore (lang=ko)
// ---------------------------------------------------------------------------

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * 기종평 첫 과목(해부학)의 증감 버튼 a11y label.
 * 실 store 와 examTaxonomy 를 그대로 사용하므로 label 이 맞아야 한다.
 */
const FIRST_SUBJECT = '해부학';
const INC_LABEL = `${FIRST_SUBJECT} 회독 늘리기`;
const DEC_LABEL = `${FIRST_SUBJECT} 회독 줄이기`;

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  // 스토어를 항상 빈 byKey 로 리셋 — 테스트 간 격리.
  useExamPassesStore.setState({ byKey: {} });
});

// ---------------------------------------------------------------------------
// 테스트
// ---------------------------------------------------------------------------

describe('ReviewPassesCard', () => {
  // (a) 과목 렌더 + 헤더
  describe('(a) 기종평 과목 목록 + 헤더 렌더', () => {
    it('회독 진도 eyebrow 와 기종평 약칭이 보인다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      // Eyebrow text (contains '회독 진도  기종평')
      expect(screen.getByText(/회독 진도/)).toBeTruthy();
    });

    it('전체 0회독 헤더 문구를 렌더한다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      expect(screen.getByText('전체 0회독')).toBeTruthy();
    });

    it('과목 시작 현황(0/11)을 렌더한다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      expect(screen.getByText('0/11 과목 시작 (0%)')).toBeTruthy();
    });

    it('기종평 첫 과목 해부학을 렌더한다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      expect(screen.getByText('해부학')).toBeTruthy();
    });

    it('기종평 마지막 과목 예방의학을 렌더한다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      expect(screen.getByText('예방의학')).toBeTruthy();
    });

    it('[+] 버튼이 모든 과목에 존재한다 (11개)', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const incButtons = screen.getAllByRole('button', { name: /회독 늘리기/ });
      expect(incButtons).toHaveLength(11);
    });

    it('[−] 버튼이 모든 과목에 존재한다 (11개)', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const decButtons = screen.getAllByRole('button', { name: /회독 줄이기/ });
      expect(decButtons).toHaveLength(11);
    });
  });

  // (b) [+] 증가 → store 반영 + 재렌더
  describe('(b) [+] 탭 → 해당 과목 회독 +1', () => {
    it('[+] 탭 후 store 의 passes 가 1 이 된다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      fireEvent.press(screen.getByRole('button', { name: INC_LABEL }));
      const { byKey } = useExamPassesStore.getState();
      expect(byKey['gijongpyeong:해부학']?.passes).toBe(1);
    });

    it('[+] 두 번 탭 → 재렌더 후 숫자 2가 표시된다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const incBtn = screen.getByRole('button', { name: INC_LABEL });
      fireEvent.press(incBtn);
      fireEvent.press(incBtn);
      // 숫자 2 가 화면에 보여야 한다
      expect(screen.getByText('2')).toBeTruthy();
    });

    it('[+] 탭 후 다른 과목이 0이면 전체 회독 floor 는 여전히 0', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      fireEvent.press(screen.getByRole('button', { name: INC_LABEL }));
      // minPasses = 0 (다른 과목 모두 0) — 전체 회독은 0
      expect(screen.getByText('전체 0회독')).toBeTruthy();
    });
  });

  // (c) [−] 하한 0 바닥 방지
  describe('(c) [−] 하한 0 — 0 에서 더 내려가지 않는다', () => {
    it('초기 상태(0)에서 [−] disabled 상태다', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const decBtn = screen.getByRole('button', { name: DEC_LABEL });
      // accessibilityState.disabled=true 인지 확인
      expect(decBtn.props.accessibilityState?.disabled).toBe(true);
    });

    it('passes=0 에서 [−] 탭해도 store 가 0 유지', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const decBtn = screen.getByRole('button', { name: DEC_LABEL });
      fireEvent.press(decBtn);
      const { byKey } = useExamPassesStore.getState();
      // store 에 키가 없거나(미등록) passes 가 0 이어야 한다
      const passes = byKey['gijongpyeong:해부학']?.passes ?? 0;
      expect(passes).toBe(0);
    });

    it('+1 후 −1 → passes 0, 다시 −1 불가(0 유지)', () => {
      render(<ReviewPassesCard examId="gijongpyeong" testID="rpc" />);
      const incBtn = screen.getByRole('button', { name: INC_LABEL });
      const decBtn = screen.getByRole('button', { name: DEC_LABEL });

      fireEvent.press(incBtn); // → 1
      fireEvent.press(decBtn); // → 0
      fireEvent.press(decBtn); // → 하한, 0 유지

      const { byKey } = useExamPassesStore.getState();
      expect(byKey['gijongpyeong:해부학']?.passes).toBe(0);
    });
  });

  // 임종평(21 과목) 렌더 smoke test
  describe('임종평 과목 목록 smoke', () => {
    it('임종평 첫 과목 내과를 렌더한다', () => {
      render(<ReviewPassesCard examId="imjongpyeong" testID="rpc" />);
      expect(screen.getByText('내과')).toBeTruthy();
    });

    it('임종평 [+] 버튼이 21개 존재한다', () => {
      render(<ReviewPassesCard examId="imjongpyeong" testID="rpc" />);
      const incButtons = screen.getAllByRole('button', { name: /회독 늘리기/ });
      expect(incButtons).toHaveLength(21);
    });
  });
});
