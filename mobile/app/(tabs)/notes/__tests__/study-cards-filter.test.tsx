/**
 * R168 Track B — 학습 카드 filter chip tests.
 *
 * Tests:
 *   1. "학습 카드" chip 화면 렌더 확인
 *   2. 학습 카드 chip 활성 시 카드 list 표시
 *   3. 빈 상태 메시지 ("회진 종료 시 학습 카드가 자동 생성됩니다") 표시
 *   4. 카드 행 클릭 → router.push('/study-card/<id>') 호출 확인
 *   5. 학습 카드 chip 비활성 시 studyCard title 표시 X
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ── Mocks (must precede component import) ────────────────────────────────────

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...p }: React.PropsWithChildren<object>) => (
      <View {...p}>{children}</View>
    ),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// ── Store imports (after mocks) ───────────────────────────────────────────────

import { useCaseNotesStore } from '@/stores/caseNotes';
import { useFollowupStore } from '@/stores/followup';
import { useStudyCardsStore } from '@/stores/studyCards';

// Screen under test
import NotesIndexScreen from '../index';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Seeds one synthetic study card and returns its generated id. */
function seedStudyCard(): string {
  return useStudyCardsStore.getState().create({
    kind: 'rounds-case',
    title: '심부전 악화 케이스 분석',
    summary: 'NT-proBNP 상승 동반 호흡곤란 케이스',
    sourceKind: 'rounds-patient',
    sourceId: 'pat_test_001',
    specialty: '순환기',
    diagnosis: '급성 심부전',
    keyDecisions: ['이뇨제 반응 평가', 'BNP 추적'],
    references: [{ label: 'ESC 2021 심부전 가이드라인', url: 'https://example.com/esc2021' }],
  });
}

// ── Setup / teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
  useStudyCardsStore.setState({ byId: {} });
  useCaseNotesStore.setState({ byId: {} });
  mockPush.mockClear();
});

// ── 1. chip 렌더 ──────────────────────────────────────────────────────────────

describe('학습 카드 chip — 렌더', () => {
  it('학습 카드 chip 이 화면에 표시된다', () => {
    render(<NotesIndexScreen />);
    // accessibilityLabel contains "학습 카드 필터"
    expect(screen.getByLabelText(/학습 카드 필터/)).toBeTruthy();
  });

  it('카드가 없을 때 chip 에 count 없이 표시된다', () => {
    render(<NotesIndexScreen />);
    expect(screen.getByText('학습 카드')).toBeTruthy();
  });

  it('카드 1건 seed 시 chip 에 "학습 카드 1" 로 표시된다', () => {
    seedStudyCard();
    render(<NotesIndexScreen />);
    expect(screen.getByText('학습 카드 1')).toBeTruthy();
  });
});

// ── 2. chip 활성 시 list 표시 ─────────────────────────────────────────────────

describe('학습 카드 chip — 활성 시 list', () => {
  it('chip 탭 후 학습 카드 제목이 표시된다', () => {
    seedStudyCard();
    render(<NotesIndexScreen />);

    fireEvent.press(screen.getByLabelText(/학습 카드 필터/));

    expect(screen.getByText('심부전 악화 케이스 분석')).toBeTruthy();
  });

  it('chip 탭 후 진단명이 표시된다', () => {
    seedStudyCard();
    render(<NotesIndexScreen />);

    fireEvent.press(screen.getByLabelText(/학습 카드 필터/));

    expect(screen.getByText('급성 심부전')).toBeTruthy();
  });
});

// ── 3. 빈 상태 메시지 ────────────────────────────────────────────────────────

describe('학습 카드 chip — 빈 상태', () => {
  it('카드 없을 때 빈 상태 제목이 표시된다', () => {
    render(<NotesIndexScreen />);

    fireEvent.press(screen.getByLabelText(/학습 카드 필터/));

    expect(screen.getByText('아직 학습 카드가 없습니다')).toBeTruthy();
  });

  it('카드 없을 때 회진 종료 안내 문구가 표시된다', () => {
    render(<NotesIndexScreen />);

    fireEvent.press(screen.getByLabelText(/학습 카드 필터/));

    expect(screen.getByText(/회진 종료 시 학습 카드가 자동 생성됩니다/)).toBeTruthy();
  });
});

// ── 4. 카드 클릭 → navigation ────────────────────────────────────────────────

describe('학습 카드 chip — navigation', () => {
  it('카드 행 클릭 시 router.push 가 /study-card/<id> 로 호출된다', () => {
    const cardId = seedStudyCard();
    render(<NotesIndexScreen />);

    fireEvent.press(screen.getByLabelText(/학습 카드 필터/));

    const row = screen.getByLabelText(/심부전 악화 케이스 분석/);
    fireEvent.press(row);

    expect(mockPush).toHaveBeenCalledWith(`/study-card/${cardId}`);
  });
});

// ── 5. chip 비활성 시 — studyCard title 표시 X ───────────────────────────────

describe('학습 카드 chip — 비활성 시', () => {
  it('"전체" 기본 상태에서는 학습 카드 제목이 표시되지 않는다', () => {
    seedStudyCard();
    render(<NotesIndexScreen />);

    // Default chip is "전체" — shows notes list, not study cards list
    expect(screen.queryByText('심부전 악화 케이스 분석')).toBeNull();
  });
});
