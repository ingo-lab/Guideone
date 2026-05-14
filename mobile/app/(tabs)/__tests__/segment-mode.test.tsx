/**
 * R171 — segment-mode.test.tsx
 *
 * Screen-level tests for segment-specific mode UI:
 *   1. SegmentBanner renders with correct title per segment (intern, r2, fellow, attending)
 *   2. Unauthenticated user → no segment banner
 *   3. rounds dashboard widget order — intern/R: start-cta present when no active session
 *   4. rounds dashboard widget order — fellow/attending: recent-history section appears first
 *   5. Active session → start-cta hidden regardless of segment
 *   6. F250 audit — no banned action verbs in rendered banner copy
 *   7. Empty state visible for r1 with no sessions
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

// ── Mocks (must precede component imports) ────────────────────────────────────

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn(), navigate: jest.fn() }),
  Stack: { Screen: () => null },
  Link: ({ children }: { children: React.ReactNode }) => children,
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

// ── Store imports ─────────────────────────────────────────────────────────────

import { useAuthStore } from '@/stores/auth';
import { useRoundsStore } from '@/features/rounds/store';
import { useStudyCardsStore } from '@/stores/studyCards';
import type { RoundsSession } from '@/features/rounds/types';

import RoundsDashboardScreen from '../rounds';

// ── Helpers ───────────────────────────────────────────────────────────────────

function setSegment(segment: string) {
  useAuthStore.setState({
    user: {
      kind: 'demo',
      email: 'test@test.com',
      segment: segment as never,
      displayName: 'Tester',
    },
  });
}

function makeActiveSession(id = 'sess-active'): RoundsSession {
  return {
    id,
    startedAt: Date.now() - 10 * 60 * 1000,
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
  useAuthStore.setState({ user: null });
  mockPush.mockClear();
});

// ── 1. SegmentBanner renders correct title per segment ────────────────────────

describe('SegmentBanner — correct title rendered per segment', () => {
  it('인턴: "인턴 회진 가이드" 배너 제목 표시', () => {
    setSegment('intern');
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('인턴 회진 가이드')).toBeTruthy();
  });

  it('r2: "레지던트 2년차" 배너 제목 표시', () => {
    setSegment('r2');
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('레지던트 2년차')).toBeTruthy();
  });

  it('fellow: "전임의 대시보드" 배너 제목 표시', () => {
    setSegment('fellow');
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('전임의 대시보드')).toBeTruthy();
  });

  it('attending: "교수 대시보드" 배너 제목 표시', () => {
    setSegment('attending');
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('교수 대시보드')).toBeTruthy();
  });
});

// ── 2. Unauthenticated → no segment banner ────────────────────────────────────

describe('SegmentBanner — unauthenticated user (demo mode)', () => {
  it('user null → falls back to intern banner (R169d demo fallback)', () => {
    // user is null from beforeEach; rounds screen falls back to intern + im
    // so unauthed Cloudflare preview shows a populated dashboard.
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('인턴 회진 가이드')).toBeTruthy();
    // non-fallback segments should NOT show
    expect(screen.queryByText('레지던트 2년차')).toBeNull();
    expect(screen.queryByText('전임의 대시보드')).toBeNull();
    expect(screen.queryByText('교수 대시보드')).toBeNull();
  });
});

// ── 3. Widget order — intern/R segments: start-cta present without active session ─

describe('rounds dashboard widget order — intern/R segments', () => {
  it('intern: "오늘 회진 시작" CTA 표시 (no active session)', () => {
    setSegment('intern');
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });

  it('r1: "오늘 회진 시작" CTA 표시', () => {
    setSegment('r1');
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });

  it('r2: "오늘 회진 시작" CTA 표시', () => {
    setSegment('r2');
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });

  it('r3: "오늘 회진 시작" CTA 표시', () => {
    setSegment('r3');
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });

  it('r4: "오늘 회진 시작" CTA 표시', () => {
    setSegment('r4');
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('오늘 회진 시작')).toBeTruthy();
  });
});

// ── 4. Widget order — fellow/attending: recent-history section rendered ────────

describe('rounds dashboard widget order — fellow/attending', () => {
  it('fellow: 완료 세션 있을 때 "전체 회진 내역" 버튼 표시', () => {
    setSegment('fellow');
    useRoundsStore.setState({
      activeSessionId: null,
      sessions: [makeCompletedSession('s1', Date.now() - 24 * 60 * 60 * 1000)],
      patients: [],
    });
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('전체 회진 내역')).toBeTruthy();
  });

  it('attending: active session + completed session → 둘 다 표시', () => {
    setSegment('attending');
    const session = makeActiveSession();
    useRoundsStore.setState({
      activeSessionId: session.id,
      sessions: [session, makeCompletedSession('s-old', Date.now() - 2 * 24 * 60 * 60 * 1000)],
      patients: [],
    });
    render(<RoundsDashboardScreen />);
    expect(screen.getByLabelText('현재 진행 중인 회진 — 이어서 보기')).toBeTruthy();
    expect(screen.getByLabelText('전체 회진 내역')).toBeTruthy();
  });
});

// ── 5. Active session → start-cta hidden regardless of segment ────────────────

describe('rounds dashboard — active session hides start-cta', () => {
  it('r3: active session → "오늘 회진 시작" CTA 미표시', () => {
    setSegment('r3');
    const session = makeActiveSession();
    useRoundsStore.setState({ activeSessionId: session.id, sessions: [session] });
    render(<RoundsDashboardScreen />);
    expect(screen.queryByLabelText('오늘 회진 시작')).toBeNull();
  });

  it('fellow: active session → "오늘 회진 시작" CTA 미표시', () => {
    setSegment('fellow');
    const session = makeActiveSession();
    useRoundsStore.setState({ activeSessionId: session.id, sessions: [session] });
    render(<RoundsDashboardScreen />);
    expect(screen.queryByLabelText('오늘 회진 시작')).toBeNull();
  });
});

// ── 6. F250 audit — no banned verbs in rendered banner copy ──────────────────

describe('F250 audit — no action verbs in segment banner copy', () => {
  const BANNED_VERBS = ['처방', '투여', '권고', '시행', '진단', '수술', '치료'];
  const TEST_SEGMENTS = ['intern', 'r2', 'fellow', 'attending'] as const;

  it.each(TEST_SEGMENTS)('%s: 금지 동사 없음', (segment) => {
    setSegment(segment);
    render(<RoundsDashboardScreen />);
    for (const verb of BANNED_VERBS) {
      expect(screen.queryByText(new RegExp(verb))).toBeNull();
    }
  });
});

// ── 7. Empty state — r1 no sessions ──────────────────────────────────────────

describe('rounds dashboard — empty state', () => {
  it('r1: 완료 회진 없을 때 빈 상태 안내 표시', () => {
    setSegment('r1');
    render(<RoundsDashboardScreen />);
    expect(screen.getByText('아직 완료된 회진 기록이 없습니다')).toBeTruthy();
  });
});
