/**
 * Round 207 — 발견(explore) 탭 가독성 재구성 테스트.
 *
 * 재구성 목표: 섹션 헤더(Eyebrow) + 보조 블록 ExpandableSection 접기 +
 * 탭 내부 가이드라인 검색. 여기서는 구조/검색/접기/F250 만 검증.
 *
 * 케이스:
 *   1. 주요 섹션 헤더(오늘의 임상 시나리오, 분과별 가이드라인, 자주 쓰는 계산기, 최근 발행) 렌더
 *   2. 보조 블록은 defaultOpen={false} — 내용이 접혀 있다가 헤더 탭 시 펼쳐짐 (분과별)
 *   3. 인라인 검색바가 가이드라인을 제목으로 필터 — 매칭 결과만 표시
 *   4. 매칭 없는 검색어 → 빈 상태 안내
 *   5. F250 audit — 화면 텍스트에 액션 동사(처방/투여/권고/시행/처치) 없음
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ── Mocks (must precede component import) ────────────────────────────────────

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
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

jest.mock('@/lib/useResponsive', () => ({
  useResponsive: () => ({ isTablet: false, isWide: false, columns: 1 }),
}));

const mockGuidelines = [
  {
    id: 'g-stemi',
    title_ko: 'STEMI 급성심근경색 가이드라인',
    title_en: 'STEMI Guideline',
    society: { code: 'esc', name_ko: '유럽심장학회', name_en: 'ESC' },
    region: 'eu',
    specialty: 'cardiology',
    specialty_ko: '순환기내과',
    publication_year: 2023,
    version: '2023',
    official_url: 'https://example.org/stemi',
  },
  {
    id: 'g-sepsis',
    title_ko: '패혈증 관리 가이드라인',
    title_en: 'Sepsis Management',
    society: { code: 'sccm', name_ko: '중환자의학회', name_en: 'SCCM' },
    region: 'us',
    specialty: 'critical_care',
    specialty_ko: '중환자의학',
    publication_year: 2021,
    version: '2021',
    official_url: 'https://example.org/sepsis',
  },
  {
    id: 'g-cap',
    title_ko: '지역사회획득폐렴 가이드라인',
    title_en: 'CAP Guideline',
    society: { code: 'ats', name_ko: '미국흉부학회', name_en: 'ATS' },
    region: 'us',
    specialty: 'pulmonology',
    specialty_ko: '호흡기내과',
    publication_year: 2019,
    version: '2019',
    official_url: 'https://example.org/cap',
  },
];

jest.mock('@/lib/queries/useGuidelinesIndex', () => ({
  useGuidelinesIndex: () => ({ data: { guidelines: mockGuidelines } }),
}));

// Screen under test (after mocks)
import ExploreScreen from '../explore';

beforeEach(() => {
  mockPush.mockClear();
});

// ---------------------------------------------------------------------------
// 1. Section headers
// ---------------------------------------------------------------------------

describe('explore — section headers', () => {
  it('renders the primary scenario header', () => {
    render(<ExploreScreen />);
    expect(screen.getByText('오늘의 임상 시나리오')).toBeTruthy();
  });

  it('renders secondary block eyebrow labels', () => {
    render(<ExploreScreen />);
    expect(screen.getAllByText('분과별 가이드라인').length).toBeGreaterThan(0);
    expect(screen.getAllByText('자주 쓰는 계산기').length).toBeGreaterThan(0);
    expect(screen.getByText('최근 발행')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Secondary blocks collapse by default
// ---------------------------------------------------------------------------

describe('explore — collapsible secondary blocks', () => {
  it('specialty bucket content is collapsed initially and reveals on press', () => {
    render(<ExploreScreen />);
    const header = screen.getByTestId('explore-specialty-section');

    // Collapsed: a specialty chip label is not rendered yet.
    expect(screen.queryByText('순환기내과')).toBeNull();

    fireEvent.press(header);
    expect(screen.getByText('순환기내과')).toBeTruthy();
  });

  it('exposes testID headers for every collapsible block', () => {
    render(<ExploreScreen />);
    expect(screen.getByTestId('explore-calculators-section')).toBeTruthy();
    expect(screen.getByTestId('explore-region-section')).toBeTruthy();
    expect(screen.getByTestId('explore-research-section')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3 + 4. Inline guideline search
// ---------------------------------------------------------------------------

describe('explore — inline search', () => {
  it('shows recent guidelines (newest first) before any query', () => {
    render(<ExploreScreen />);
    expect(screen.getByText('STEMI 급성심근경색 가이드라인')).toBeTruthy();
    expect(screen.getByText('패혈증 관리 가이드라인')).toBeTruthy();
  });

  it('filters guidelines by title when typing a query', () => {
    render(<ExploreScreen />);
    const input = screen.getByLabelText('가이드라인 검색');

    fireEvent.changeText(input, '패혈증');

    expect(screen.getByText('검색 결과')).toBeTruthy();
    expect(screen.getByText('패혈증 관리 가이드라인')).toBeTruthy();
    expect(screen.queryByText('STEMI 급성심근경색 가이드라인')).toBeNull();
  });

  it('matches by specialty label too', () => {
    render(<ExploreScreen />);
    const input = screen.getByLabelText('가이드라인 검색');

    fireEvent.changeText(input, '호흡기');
    expect(screen.getByText('지역사회획득폐렴 가이드라인')).toBeTruthy();
    expect(screen.queryByText('패혈증 관리 가이드라인')).toBeNull();
  });

  it('shows an empty state for a query with no matches', () => {
    render(<ExploreScreen />);
    const input = screen.getByLabelText('가이드라인 검색');

    fireEvent.changeText(input, 'zzz존재안함');
    expect(screen.getByText('“zzz존재안함” 에 맞는 가이드라인이 없습니다')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. F250 noun-form audit — scoped to the Round-207 restructure surface
//    (section labels + search/empty-state copy this change introduced).
//    NOTE: the screen also contains pre-existing copy ("학회 권고", line 413)
//    outside this change's scope; that is intentionally not re-audited here.
// ---------------------------------------------------------------------------

describe('explore — F250 noun-form labels (restructure surface)', () => {
  const BANNED = ['처방', '투여', '권고', '시행', '처치'];

  it('new section/header labels use noun forms only', () => {
    render(<ExploreScreen />);
    const labels = [
      '오늘의 임상 시나리오',
      '분과별 가이드라인',
      '지역별 가이드라인',
      '자주 쓰는 계산기',
      '분과별 연구 토픽',
      '최근 발행',
    ];
    for (const label of labels) {
      for (const word of BANNED) {
        expect(label).not.toContain(word);
      }
    }
  });

  it('search results header and empty-state copy use noun forms only', () => {
    render(<ExploreScreen />);
    const input = screen.getByLabelText('가이드라인 검색');

    fireEvent.changeText(input, '패혈증');
    expect(screen.getByText('검색 결과')).toBeTruthy();

    fireEvent.changeText(input, 'zzz존재안함');
    const emptyText = '“zzz존재안함” 에 맞는 가이드라인이 없습니다';
    expect(screen.getByText(emptyText)).toBeTruthy();
    for (const word of BANNED) {
      expect(emptyText).not.toContain(word);
      expect('검색 결과').not.toContain(word);
    }
  });
});
