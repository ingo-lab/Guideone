/**
 * R203 — teach-tab.test.tsx
 *
 * Screen-level tests for the 교육 탭 (attending segment) full implementation.
 *
 * Coverage:
 *   1. Three section headers render (학습카드 공유 / 케이스 컨퍼런스 템플릿 / 교육 레퍼런스)
 *   2. 준비 중 stub block removed (no "준비 중", no "progress tracker")
 *   3. 학습 카드 라이브러리 row → router.push('/(tabs)/notes?filter=study')
 *   4. 학습 카드 모음 공유 → shareViaOS with metadata-only collection payload
 *   5. 템플릿 복사 → copyToClipboard (after expanding the conference section)
 *   6. 교육 레퍼런스 links → Linking.openURL with external URLs
 *   7. F250 audit — no banned action verbs in rendered copy
 *   8. PHI/PII audit — no per-person tracker terms in rendered copy
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ── Mocks (must precede component import) ────────────────────────────────────

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useRouter: () => ({ push: mockPush, back: jest.fn() }),
}));

const mockOpenURL = jest.fn((_url: string) => Promise.resolve());
jest.mock('expo-linking', () => ({
  openURL: (url: string) => mockOpenURL(url),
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

const mockShareViaOS = jest.fn((_payload: unknown) =>
  Promise.resolve({ success: true, method: 'os' }),
);
const mockCopyToClipboard = jest.fn((_payload: unknown) =>
  Promise.resolve({ success: true, method: 'clipboard' }),
);
jest.mock('@/lib/sharing', () => {
  const actual = jest.requireActual('@/lib/sharing');
  return {
    ...actual,
    shareViaOS: (payload: unknown) => mockShareViaOS(payload),
    copyToClipboard: (payload: unknown) => mockCopyToClipboard(payload),
  };
});

// ── Store imports (after mocks) ───────────────────────────────────────────────

import { useStudyCardsStore } from '@/stores/studyCards';

import TeachTabScreen from '../teach';

// ── Setup / teardown ──────────────────────────────────────────────────────────

beforeEach(() => {
  useStudyCardsStore.setState({ byId: {} });
  mockPush.mockClear();
  mockOpenURL.mockClear();
  mockShareViaOS.mockClear();
  mockCopyToClipboard.mockClear();
});

// ── 1. Section headers ────────────────────────────────────────────────────────

describe('teach tab — section headers', () => {
  it('세 섹션 헤더 모두 렌더', () => {
    render(<TeachTabScreen />);
    expect(screen.getByText('학습카드 공유')).toBeTruthy();
    expect(screen.getByText('케이스 컨퍼런스 템플릿')).toBeTruthy();
    expect(screen.getByText('교육 레퍼런스')).toBeTruthy();
  });
});

// ── 2. Stub removed ───────────────────────────────────────────────────────────

describe('teach tab — 준비 중 stub removed', () => {
  it('"준비 중" 플레이스홀더 미표시', () => {
    render(<TeachTabScreen />);
    expect(screen.queryByText('준비 중')).toBeNull();
  });

  it('per-resident progress tracker 문구 미표시 (PII 금지)', () => {
    render(<TeachTabScreen />);
    expect(screen.queryByText(/progress tracker/i)).toBeNull();
    expect(screen.queryByText(/전공의 progress/i)).toBeNull();
  });
});

// ── 3. Study-card library route ───────────────────────────────────────────────

describe('teach tab — 학습 카드 라이브러리 route', () => {
  it('라이브러리 행 클릭 → notes?filter=study 라우팅', () => {
    render(<TeachTabScreen />);
    fireEvent.press(screen.getByLabelText('학습 카드 라이브러리 열기'));
    expect(mockPush).toHaveBeenCalledWith('/(tabs)/notes?filter=study');
  });

  it('카드 장수 반영 (스토어 count)', () => {
    useStudyCardsStore.getState().create({
      kind: 'rounds-case',
      title: '심부전 케이스 분석',
      summary: 'BNP 상승 케이스',
      sourceKind: 'rounds-patient',
      sourceId: 'pat_synth_001',
    });
    render(<TeachTabScreen />);
    expect(screen.getByText(/현재 카드 1장/)).toBeTruthy();
  });
});

// ── 4. Share collection (metadata-only) ───────────────────────────────────────

describe('teach tab — 학습 카드 모음 공유', () => {
  it('공유 버튼 → shareViaOS 호출 (collection 타입 메타데이터)', () => {
    render(<TeachTabScreen />);
    fireEvent.press(screen.getByLabelText('학습 카드 모음 공유'));
    expect(mockShareViaOS).toHaveBeenCalledTimes(1);
    const payload = mockShareViaOS.mock.calls[0][0] as {
      type: string;
      deepLink: string;
      summary: string;
    };
    expect(payload.type).toBe('collection');
    expect(payload.deepLink).toBe('guideone://content/collection/study-deck');
    // No patient identifiers leak into the summary
    expect(payload.summary).not.toMatch(/MRN|RRN|차트|주민/);
  });
});

// ── 5. Copy conference template ───────────────────────────────────────────────

describe('teach tab — 케이스 컨퍼런스 템플릿 복사', () => {
  it('섹션 펼친 뒤 복사 버튼 → copyToClipboard 호출', () => {
    render(<TeachTabScreen />);
    // section starts collapsed (defaultOpen=false) — expand it first
    fireEvent.press(screen.getByTestId('conference-template-section'));
    fireEvent.press(screen.getByLabelText('컨퍼런스 템플릿 복사'));
    expect(mockCopyToClipboard).toHaveBeenCalledTimes(1);
    const payload = mockCopyToClipboard.mock.calls[0][0] as { type: string; summary: string };
    expect(payload.type).toBe('checklist');
    // Template is a blank generic structure — no patient data
    expect(payload.summary).toContain('주제');
    expect(payload.summary).toContain('참고문헌');
  });
});

// ── 6. Teaching-reference external links ──────────────────────────────────────

describe('teach tab — 교육 레퍼런스 외부 링크', () => {
  it('레퍼런스 카드 클릭 → Linking.openURL(외부 URL)', () => {
    render(<TeachTabScreen />);
    fireEvent.press(screen.getByLabelText('한국의학교육학회 외부 자료 열기'));
    expect(mockOpenURL).toHaveBeenCalledWith('https://www.ksmed.or.kr');
  });
});

// ── 7. F250 audit ─────────────────────────────────────────────────────────────

describe('teach tab — F250 audit (no action verbs)', () => {
  const BANNED_VERBS = ['처방', '투여', '권고', '시행', '처치', '진단', '수술', '치료'];

  it.each(BANNED_VERBS)('금지 동사 "%s" 미표시', (verb) => {
    render(<TeachTabScreen />);
    expect(screen.queryByText(new RegExp(verb))).toBeNull();
  });
});

// ── 8. PHI/PII audit ──────────────────────────────────────────────────────────

describe('teach tab — PHI/PII audit', () => {
  const PII_TERMS = ['주민', 'MRN', '차트번호', '실명', '개인별 추적'];

  it.each(PII_TERMS)('PII 용어 "%s" 미표시', (term) => {
    render(<TeachTabScreen />);
    expect(screen.queryByText(new RegExp(term))).toBeNull();
  });
});
