/**
 * R169c — 회진 탭 dashboard 테스트
 *
 * 케이스:
 *   1. Active session 있을 때 — 이어서 보기 카드 표시
 *   2. Active session 없을 때 — "오늘 회진 시작" CTA 표시
 *   3. 최근 회진 기록 정렬 (newest first)
 *   4. 빈 상태 처리 (기록 없음 안내)
 *   5. 학습 카드 quick link — dueCount > 0 일 때만 표시
 *   6. F250 audit — 액션 동사 없음
 *   7. Active session 에서 "이어서 보기" 탭 → router.push('/rounds')
 *   8. 시작 CTA 탭 → router.push('/rounds/start')
 *   9. 기록 없을 때 "전체 보기" 버튼 미표시
 *  10. 완료 세션 3건 있을 때 기록 행 3개 표시
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ── Mocks (must precede component import) ────────────────────────────────────

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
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

import { useRoundsStore } from '@/features/rounds/store';
import type { RoundsSession } from '@/features/rounds/types';
import { useAuthStore } from '@/stores/auth';
import { useRoundsDashboardPrefs } from '@/stores/roundsDashboardPrefs';
import { useStudyCardsStore } from '@/stores/studyCards';
import type { StudyCard } from '@/stores/studyCards';

// Screen under test
import RoundsDashboardScreen from '../rounds';

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeActiveSession(id = 'sess-active'): RoundsSession {
  return {
    id,
    startedAt: Date.now() - 15 * 60 * 1000, // 15 min ago
    status: 'active',
    departmentCode: null,
    roleMode: 'r2',
    patientIds: [],
    totalLookups: 0,
    totalMemos: 0,
  };
}

function makeCompletedSession(id: string, startedAt: number): RoundsSession {
  return {
    id,
    startedAt,
    endedAt: startedAt + 60 * 60 * 1000,
    status: 'completed',
    departmentCode: null,
    roleMode: 'r2',
    patientIds: [],
    totalLookups: 0,
    totalMemos: 0,
  };
}

/** Seeds a single overdue study card into the store and returns its id. */
function seedOverdueStudyCard(): string {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const cardId = `sc_test_${Date.now()}`;

  const card: StudyCard = {
    id: cardId,
    kind: 'rounds-case',
    title: '심부전 케이스 분석',
    summary: '요약 텍스트',
    sourceKind: 'rounds-patient',
    sourceId: 'pat-001',
    specialty: '순환기',
    diagnosis: '급성 심부전',
    keyDecisions: [],
    references: [],
    createdAt: yesterday.toISOString(),
    srState: {
      stability: 1,
      difficulty: 0.3,
      reviewCount: 1,
      lapseCount: 0,
      lastReviewedAt: yesterday.toISOString(),
      nextReviewAt: yesterday.toISOString(), // overdue → isDueToday = true
    },
  };

  useStudyCardsStore.setState({ byId: { [cardId]: card } });
  return cardId;
}

// ── Setup / teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
  useRoundsStore.setState({
    activeSessionId: null,
    sessions: [],
    patients: [],
    syncMode: 'local-only',
    backendSessionId: null,
    backendPatientIds: {},
  });
  useStudyCardsStore.setState({ byId: {} });
  // R169d — Seed a clinical segment so resolver returns non-empty visibleBlocks.
  // Default r2 + im. Demo user kind matches existing test patterns.
  useAuthStore.setState({
    user: { kind: 'demo', email: 'demo@test.local', segment: 'r2', department: 'im' },
  });
  useRoundsDashboardPrefs.setState({
    enabled: {},
    lastSeededSegment: 'r2',
    lastSeededDept: 'im',
  });
  mockPush.mockClear();
});

// ── 1. Active session 있을 때 ─────────────────────────────────────────────────

describe('Active session 있을 때', () => {
  it('진행 중 회진 카드가 표시된다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({
      activeSessionId: session.id,
      sessions: [session],
    });

    render(<RoundsDashboardScreen />);

    expect(screen.getByLabelText('현재 진행 중인 회진 — 이어서 보기')).toBeTruthy();
  });

  it('"진행 중" 상태 레이블이 표시된다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({
      activeSessionId: session.id,
      sessions: [session],
    });

    render(<RoundsDashboardScreen />);

    expect(screen.getByText('진행 중')).toBeTruthy();
  });

  it('"이어서 보기" 텍스트가 표시된다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({
      activeSessionId: session.id,
      sessions: [session],
    });

    render(<RoundsDashboardScreen />);

    expect(screen.getByText('이어서 보기')).toBeTruthy();
  });

  it('"오늘 회진 시작" CTA 는 표시되지 않는다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({
      activeSessionId: session.id,
      sessions: [session],
    });

    render(<RoundsDashboardScreen />);

    expect(screen.queryByLabelText('오늘 회진 시작')).toBeNull();
  });
});

// ── 2. Active session 없을 때 ─────────────────────────────────────────────────

describe('Active session 없을 때', () => {
  it('"오늘 회진 시작" CTA 가 표시된다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });

  it('"오늘 회진 시작" 텍스트가 표시된다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.getByText('오늘 회진 시작')).toBeTruthy();
  });

  it('진행 중 카드는 표시되지 않는다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.queryByLabelText('현재 진행 중인 회진 — 이어서 보기')).toBeNull();
  });
});

// ── 3. 최근 회진 기록 정렬 (newest first) ─────────────────────────────────────

describe('최근 회진 기록 정렬', () => {
  it('최대 5개까지만 기록이 표시된다', () => {
    const now = Date.now();
    const sessions = Array.from({ length: 7 }, (_, i) =>
      makeCompletedSession(`sess-${i}`, now - (i + 1) * 24 * 60 * 60 * 1000),
    );

    useRoundsStore.setState({ activeSessionId: null, sessions, patients: [] });

    render(<RoundsDashboardScreen />);

    const historyRows = screen.getAllByLabelText(/회진 기록 보기/);
    expect(historyRows.length).toBeLessThanOrEqual(5);
  });

  it('완료 세션이 있을 때 기록 행이 표시된다', () => {
    const now = Date.now();
    const sessions = [
      makeCompletedSession('s-a', now - 1 * 24 * 60 * 60 * 1000),
      makeCompletedSession('s-b', now - 2 * 24 * 60 * 60 * 1000),
    ];

    useRoundsStore.setState({ activeSessionId: null, sessions, patients: [] });

    render(<RoundsDashboardScreen />);

    expect(screen.getAllByLabelText(/회진 기록 보기/).length).toBe(2);
  });
});

// ── 4. 빈 상태 처리 ───────────────────────────────────────────────────────────

describe('빈 상태 — 완료된 회진 없을 때', () => {
  it('빈 상태 안내 문구가 표시된다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.getByText('아직 완료된 회진 기록이 없습니다')).toBeTruthy();
  });

  it('보조 안내 문구가 표시된다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.getByText('회진을 마치면 기록이 쌓입니다')).toBeTruthy();
  });

  it('"전체 보기" 버튼이 표시되지 않는다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.queryByLabelText('전체 회진 내역')).toBeNull();
  });
});

// ── 5. 학습 카드 quick link ───────────────────────────────────────────────────

describe('학습 카드 quick link', () => {
  it('dueCount 0 이면 quick link 가 표시되지 않는다', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.queryByLabelText(/오늘 복습할 학습 카드/)).toBeNull();
  });

  it('overdue 카드 있으면 quick link 가 표시된다', () => {
    seedOverdueStudyCard();

    render(<RoundsDashboardScreen />);

    expect(screen.getByLabelText(/오늘 복습할 학습 카드/)).toBeTruthy();
  });
});

// ── 6. F250 audit ─────────────────────────────────────────────────────────────

describe('F250 audit — 액션 동사 없음', () => {
  const BANNED_VERBS = ['처방', '투여', '권고', '시행', '진단', '수술', '치료'];

  it('active session 없을 때 금지 동사가 없다', () => {
    render(<RoundsDashboardScreen />);

    for (const verb of BANNED_VERBS) {
      expect(screen.queryByText(new RegExp(verb))).toBeNull();
    }
  });

  it('active session 있을 때도 금지 동사가 없다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({ activeSessionId: session.id, sessions: [session] });

    render(<RoundsDashboardScreen />);

    for (const verb of BANNED_VERBS) {
      expect(screen.queryByText(new RegExp(verb))).toBeNull();
    }
  });
});

// ── 7. Navigation — "이어서 보기" ─────────────────────────────────────────────

describe('Navigation — active session', () => {
  it('"이어서 보기" 카드 탭 시 /rounds 로 이동한다', () => {
    const session = makeActiveSession();
    useRoundsStore.setState({ activeSessionId: session.id, sessions: [session] });

    render(<RoundsDashboardScreen />);

    fireEvent.press(screen.getByLabelText('현재 진행 중인 회진 — 이어서 보기'));

    expect(mockPush).toHaveBeenCalledWith('/rounds');
  });
});

// ── 8. Navigation — 시작 CTA ──────────────────────────────────────────────────

describe('Navigation — start CTA', () => {
  it('"오늘 회진 시작" 탭 시 /rounds/start 로 이동한다', () => {
    render(<RoundsDashboardScreen />);

    fireEvent.press(screen.getByLabelText('오늘 회진 시작'));

    expect(mockPush).toHaveBeenCalledWith('/rounds/start');
  });
});

// ── 9. "전체 보기" 버튼 가시성 ────────────────────────────────────────────────

describe('"전체 보기" 버튼', () => {
  it('완료된 회진 없을 때 미표시', () => {
    render(<RoundsDashboardScreen />);

    expect(screen.queryByLabelText('전체 회진 내역')).toBeNull();
  });

  it('완료된 회진 있을 때 표시', () => {
    const session = makeCompletedSession('sess-c1', Date.now() - 60 * 60 * 1000);
    useRoundsStore.setState({ activeSessionId: null, sessions: [session], patients: [] });

    render(<RoundsDashboardScreen />);

    expect(screen.getByLabelText('전체 회진 내역')).toBeTruthy();
  });
});

// ── 10. 완료 세션 3건 → 기록 행 3개 ──────────────────────────────────────────

describe('History rows count', () => {
  it('완료 세션 3건 → 기록 행 3개 표시', () => {
    const now = Date.now();
    const sessions = [
      makeCompletedSession('s1', now - 1 * 24 * 60 * 60 * 1000),
      makeCompletedSession('s2', now - 2 * 24 * 60 * 60 * 1000),
      makeCompletedSession('s3', now - 3 * 24 * 60 * 60 * 1000),
    ];

    useRoundsStore.setState({ activeSessionId: null, sessions, patients: [] });

    render(<RoundsDashboardScreen />);

    expect(screen.getAllByLabelText(/회진 기록 보기/)).toHaveLength(3);
  });
});
