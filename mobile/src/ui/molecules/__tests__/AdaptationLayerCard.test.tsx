/**
 * AdaptationLayerCard tests — Round 334.
 *
 * Tests:
 *   1. Renders title and body excerpt
 *   2. Divergence banner text present for each divergence kind
 *   3. onOpenOfficial fires when the link button is pressed
 *   4. Staleness badge shows when lastVerifiedAt is old
 *   5. No F250 banned action verbs in rendered Korean strings
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { AdaptationLayerCard } from '../AdaptationLayerCard';
import type { HospitalAdaptation } from '@/features/communityHospital/types';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({}),
}));

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

function makeAdaptation(overrides: Partial<HospitalAdaptation> = {}): HospitalAdaptation {
  return {
    id: 'adapt_001',
    hospitalCode: 'HOSP_A',
    baseGuidelineId: 'C01',
    pointKey: 'dx-criteria.1',
    title: '원내 STEMI 진단 기준',
    bodyMd: '이 병원에서는 Troponin I ≥ 0.4 ng/mL 를 기준으로 합니다.',
    divergence: 'aligned',
    visibility: 'hospital',
    status: 'published',
    version: 1,
    createdBy: 'user_abc',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// 1. Renders title + body excerpt
// ---------------------------------------------------------------------------

describe('AdaptationLayerCard — renders content', () => {
  it('shows the adaptation title', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation()} />);
    expect(screen.getByText('원내 STEMI 진단 기준')).toBeTruthy();
  });

  it('shows a body excerpt', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation()} />);
    expect(screen.getByText(/Troponin/)).toBeTruthy();
  });

  it('truncates body over 200 chars and appends ellipsis', () => {
    const longBody = 'A'.repeat(300);
    render(<AdaptationLayerCard adaptation={makeAdaptation({ bodyMd: longBody })} />);
    expect(screen.getByText(/A{1,200}…/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Divergence banner text present
// ---------------------------------------------------------------------------

describe('AdaptationLayerCard — divergence banners', () => {
  it('shows aligned banner', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'aligned' })} />);
    expect(screen.getByText(/학회 지침과 같은 방향/)).toBeTruthy();
  });

  it('shows narrower banner', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'narrower' })} />);
    expect(screen.getByText(/적용 범위가 다른/)).toBeTruthy();
  });

  it('shows broader banner', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'broader' })} />);
    expect(screen.getByText(/적용 범위가 다른/)).toBeTruthy();
  });

  it('shows differs banner', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'differs' })} />);
    expect(screen.getByText(/학회 지침과 내용이 다릅니다/)).toBeTruthy();
  });

  it('shows unspecified banner', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'unspecified' })} />);
    expect(screen.getByText(/학회 지침과의 관계를 표시하지 않았습니다/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3. onOpenOfficial fires
// ---------------------------------------------------------------------------

describe('AdaptationLayerCard — open official link', () => {
  it('calls onOpenOfficial when the link button is pressed', () => {
    const onOpenOfficial = jest.fn();
    render(
      <AdaptationLayerCard
        adaptation={makeAdaptation()}
        onOpenOfficial={onOpenOfficial}
      />,
    );
    fireEvent.press(screen.getByRole('button'));
    expect(onOpenOfficial).toHaveBeenCalledTimes(1);
  });

  it('does not render link button when onOpenOfficial is not provided', () => {
    render(<AdaptationLayerCard adaptation={makeAdaptation()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 4. Staleness badge
// ---------------------------------------------------------------------------

describe('AdaptationLayerCard — staleness badge', () => {
  it('shows 90-day stale badge when lastVerifiedAt is 91 days ago', () => {
    const ninetyOneDaysAgo = new Date(Date.now() - 91 * 24 * 60 * 60 * 1000).toISOString();
    render(
      <AdaptationLayerCard
        adaptation={makeAdaptation({ lastVerifiedAt: ninetyOneDaysAgo })}
      />,
    );
    expect(screen.getByText('검수 90일 경과')).toBeTruthy();
    expect(screen.getByText(/90일 이상 검수 기록이 없는/)).toBeTruthy();
  });

  it('shows 180-day stale badge when lastVerifiedAt is 181 days ago', () => {
    const oneEightyOneDaysAgo = new Date(Date.now() - 181 * 24 * 60 * 60 * 1000).toISOString();
    render(
      <AdaptationLayerCard
        adaptation={makeAdaptation({ lastVerifiedAt: oneEightyOneDaysAgo })}
      />,
    );
    expect(screen.getByText('검수 180일 경과')).toBeTruthy();
    expect(screen.getByText(/180일 이상 검수 기록이 없는/)).toBeTruthy();
  });

  it('does not show staleness badge for recent lastVerifiedAt', () => {
    const recentDate = new Date().toISOString();
    render(
      <AdaptationLayerCard
        adaptation={makeAdaptation({ lastVerifiedAt: recentDate })}
      />,
    );
    expect(screen.queryByText(/검수.*경과/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. F250 — no banned action verbs in rendered Korean text
// ---------------------------------------------------------------------------

const KO_BANNED = ['처방', '권고', '시행', '투여', '처치', '하세요', '권장', '추천'];

describe('AdaptationLayerCard — F250 clean', () => {
  it('contains no banned action verbs for aligned divergence', () => {
    const { toJSON } = render(
      <AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'aligned' })} />,
    );
    const json = JSON.stringify(toJSON());
    for (const verb of KO_BANNED) {
      expect(json).not.toContain(verb);
    }
  });

  it('contains no banned action verbs for differs divergence', () => {
    const { toJSON } = render(
      <AdaptationLayerCard adaptation={makeAdaptation({ divergence: 'differs' })} />,
    );
    const json = JSON.stringify(toJSON());
    for (const verb of KO_BANNED) {
      expect(json).not.toContain(verb);
    }
  });
});
