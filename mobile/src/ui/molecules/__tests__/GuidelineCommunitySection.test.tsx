/**
 * GuidelineCommunitySection tests — Round 334/335.
 *
 * Tests:
 *   1. When thread count > 0 → PointDiscussionPill visible
 *   2. When thread count === 0 → pill absent
 *   3. Adaptation cards rendered for listForPoint results
 *   4. Guideline-level degrade note shown when pointKey is null
 *   5. No F250 banned action verbs in rendered Korean strings
 *   6. CTA buttons rendered
 *   (Round 335) License gate: visitor press → Alert; authenticated badge shown
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import { Alert } from 'react-native';
import React from 'react';

import { GuidelineCommunitySection } from '../GuidelineCommunitySection';
import type { HospitalAdaptation } from '@/features/communityHospital/types';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

// License gate — controlled per test
let mockCanDiscuss = false;
let mockCanAdapt = false;

jest.mock('@/lib/useLicenseGate', () => ({
  useLicenseGate: (tier: 'student' | 'physician') => ({
    hasAccess: tier === 'student' ? mockCanDiscuss : mockCanAdapt,
    currentTier: mockCanAdapt ? 'physician' : mockCanDiscuss ? 'student' : 'visitor',
    upgradeUrl: '/profile/license',
  }),
}));

// Auth store — controlled per test
let mockUser: Record<string, unknown> | null = null;

jest.mock('@/stores/auth', () => ({
  useAuthStore: (selector: (s: { user: unknown }) => unknown) =>
    selector({ user: mockUser }),
}));

// Mock stores — return stable maps (component filters via useMemo).
// Returning a fresh array from a selector method caused Maximum update depth.
let mockThreads: Record<string, { id: string; status: string; guidelineId?: string; pointKey?: string | null }> = {};
let mockAdaptationsMap: Record<string, HospitalAdaptation> = {};

jest.mock('@/stores/communityThreads', () => ({
  useCommunityThreadsStore: (selector: (s: { threads: typeof mockThreads }) => unknown) =>
    selector({ threads: mockThreads }),
}));

jest.mock('@/stores/adaptations', () => ({
  useAdaptationsStore: (selector: (s: { adaptations: typeof mockAdaptationsMap }) => unknown) =>
    selector({ adaptations: mockAdaptationsMap }),
}));

function sampleAdaptation(id: string): HospitalAdaptation {
  return {
    id,
    hospitalCode: 'HOSP_A',
    baseGuidelineId: 'C01',
    pointKey: 'dx-criteria.1',
    title: `원내 메모 ${id}`,
    bodyMd: '이 병원의 운영 참고 내용입니다.',
    divergence: 'aligned',
    visibility: 'hospital',
    status: 'published',
    version: 1,
    createdBy: 'user_abc',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };
}

function seedThreads(count: number, guidelineId = 'C01', pointKey: string | null = 'dx-criteria.1') {
  mockThreads = {};
  for (let i = 0; i < count; i++) {
    const id = `thr_${i}`;
    mockThreads[id] = { id, status: 'published', guidelineId, pointKey };
  }
}

beforeEach(() => {
  mockThreads = {};
  mockAdaptationsMap = {};
  mockCanDiscuss = false;
  mockCanAdapt = false;
  mockUser = null;
});

// ---------------------------------------------------------------------------
// 1. Thread count > 0 → pill visible
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — thread count > 0', () => {
  it('shows PointDiscussionPill when thread count > 0', () => {
    seedThreads(4);
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey="dx-criteria.1" />,
    );
    // Pill label should include the count
    expect(screen.getByText(/4/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Thread count === 0 → pill absent
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — thread count 0', () => {
  it('does not render the discussion pill when count is 0', () => {
    seedThreads(0);
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey="dx-criteria.1" />,
    );
    // PointDiscussionPill returns null for count === 0
    // The pill label contains "동료 토론" so its absence confirms null render
    expect(screen.queryByText(/동료 토론 \(/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. Adaptation cards rendered
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — adaptation cards', () => {
  it('renders adaptation cards for each item in listForPoint', () => {
    const a1 = sampleAdaptation('adapt_001');
    const a2 = sampleAdaptation('adapt_002');
    mockAdaptationsMap = { [a1.id]: a1, [a2.id]: a2 };
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey="dx-criteria.1" />,
    );
    expect(screen.getByText('원내 메모 adapt_001')).toBeTruthy();
    expect(screen.getByText('원내 메모 adapt_002')).toBeTruthy();
  });

  it('renders no adaptation cards when listForPoint is empty', () => {
    mockAdaptationsMap = {};
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey="dx-criteria.1" />,
    );
    expect(screen.queryByText(/원내 메모/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 4. Guideline-level degrade note when pointKey is null
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — pointKey null degrade', () => {
  it('shows guideline-level degrade note when pointKey is null', () => {
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey={null} />,
    );
    expect(screen.getByText(/세부 항목이 설정되지 않았습니다/)).toBeTruthy();
  });

  it('does not show degrade note when pointKey is set', () => {
    render(
      <GuidelineCommunitySection guidelineId="C01" pointKey="dx-criteria.1" />,
    );
    expect(screen.queryByText(/세부 항목이 설정되지 않았습니다/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. F250 — no banned action verbs
// ---------------------------------------------------------------------------

const KO_BANNED = ['처방', '권고', '시행', '투여', '처치', '하세요', '권장', '추천'];

describe('GuidelineCommunitySection — F250 clean', () => {
  it('contains no banned action verbs', () => {
    seedThreads(3, 'C01', null);
    const a1 = sampleAdaptation('adapt_001');
    a1.pointKey = null;
    mockAdaptationsMap = { [a1.id]: a1 };
    const { toJSON } = render(
      <GuidelineCommunitySection guidelineId="C01" pointKey={null} />,
    );
    const json = JSON.stringify(toJSON());
    for (const verb of KO_BANNED) {
      expect(json).not.toContain(verb);
    }
  });
});

// ---------------------------------------------------------------------------
// 6. CTA buttons rendered
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — CTA buttons', () => {
  it('renders "동료 토론 시작" button', () => {
    render(<GuidelineCommunitySection guidelineId="C01" />);
    expect(screen.getByLabelText('동료 토론 시작')).toBeTruthy();
  });

  it('renders "원내 적용 메모 작성" button', () => {
    render(<GuidelineCommunitySection guidelineId="C01" />);
    expect(screen.getByLabelText('원내 적용 메모 작성')).toBeTruthy();
  });

  it('"동료 토론 시작" button calls router.push when pressed', () => {
    mockCanDiscuss = true;
    const mockPush = jest.fn();
    jest.spyOn(require('expo-router'), 'useRouter').mockReturnValue({ push: mockPush });
    render(<GuidelineCommunitySection guidelineId="C01" />);
    fireEvent.press(screen.getByLabelText('동료 토론 시작'));
    expect(mockPush).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Round 335 — CM02 License gate
// ---------------------------------------------------------------------------

describe('GuidelineCommunitySection — license gate (visitor)', () => {
  it('shows Alert when visitor presses discussion CTA', () => {
    mockCanDiscuss = false;
    mockCanAdapt = false;
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    render(<GuidelineCommunitySection guidelineId="C01" />);
    fireEvent.press(screen.getByLabelText('동료 토론 시작'));
    expect(alertSpy).toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('shows Alert when visitor presses adaptation CTA', () => {
    mockCanDiscuss = false;
    mockCanAdapt = false;
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    render(<GuidelineCommunitySection guidelineId="C01" />);
    fireEvent.press(screen.getByLabelText('원내 적용 메모 작성'));
    expect(alertSpy).toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});

describe('GuidelineCommunitySection — license gate (student)', () => {
  it('student can press discussion CTA without Alert', () => {
    mockCanDiscuss = true;
    mockCanAdapt = false;
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    const mockPush = jest.fn();
    jest.spyOn(require('expo-router'), 'useRouter').mockReturnValue({ push: mockPush });
    render(<GuidelineCommunitySection guidelineId="C01" />);
    fireEvent.press(screen.getByLabelText('동료 토론 시작'));
    expect(alertSpy).not.toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it('student pressing adaptation CTA shows Alert (physician required)', () => {
    mockCanDiscuss = true;
    mockCanAdapt = false;
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
    render(<GuidelineCommunitySection guidelineId="C01" />);
    fireEvent.press(screen.getByLabelText('원내 적용 메모 작성'));
    expect(alertSpy).toHaveBeenCalled();
    alertSpy.mockRestore();
  });
});

describe('GuidelineCommunitySection — AuthorBadge for authenticated user', () => {
  it('shows AuthorBadge when user is student-tier authenticated', () => {
    mockCanDiscuss = true;
    mockUser = {
      kind: 'demo',
      email: 'doc@test.ac.kr',
      segment: 'r2',
      specialty: '내과',
      licenseStatus: 'approved',
      licenseExpiresAt: Date.now() + 1_000_000,
    };
    render(<GuidelineCommunitySection guidelineId="C01" />);
    // The AuthorBadge renders a chip with "인증 의사"
    expect(screen.getByTestId('author-badge-handle')).toBeTruthy();
  });

  it('does not show AuthorBadge when visitor (canDiscuss=false)', () => {
    mockCanDiscuss = false;
    mockUser = null;
    render(<GuidelineCommunitySection guidelineId="C01" />);
    expect(screen.queryByTestId('author-badge-handle')).toBeNull();
  });
});
