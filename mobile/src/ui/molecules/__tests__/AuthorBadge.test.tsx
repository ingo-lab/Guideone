/**
 * AuthorBadge tests — Round 335 CM02.
 *
 * Tests:
 *   1. pending=true → "심사 대기" chip
 *   2. verified=false → "미인증" chip
 *   3. identityMode='anonymous' → "인증됨 · 익명" chip
 *   4. identityMode='segment_only' + segment → role label shown
 *   5. identityMode='handle' + specialty + segment → "인증 의사 · {specialty} · {segment}" shown
 *   6. identityMode='handle' with no specialty → prefix-only label
 *   7. F250 clean — no banned action verbs in rendered output
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { AuthorBadge } from '../AuthorBadge';

jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: { lang: 'ko' }) => unknown) =>
    selector({ lang: 'ko' }),
}));

// ---------------------------------------------------------------------------
// 1. pending → 심사 대기
// ---------------------------------------------------------------------------

describe('AuthorBadge — pending', () => {
  it('renders "심사 대기" chip when pending=true', () => {
    render(
      <AuthorBadge identityMode="handle" pending verified />,
    );
    expect(screen.getByTestId('author-badge-pending')).toBeTruthy();
    expect(screen.getByText('심사 대기')).toBeTruthy();
  });

  it('pending overrides verified=true and shows pending chip', () => {
    render(
      <AuthorBadge identityMode="segment_only" pending={true} verified={true} segment="r2" />,
    );
    expect(screen.getByTestId('author-badge-pending')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. verified=false → 미인증
// ---------------------------------------------------------------------------

describe('AuthorBadge — unverified', () => {
  it('renders "미인증" chip when verified=false', () => {
    render(
      <AuthorBadge identityMode="handle" verified={false} />,
    );
    expect(screen.getByTestId('author-badge-unverified')).toBeTruthy();
    expect(screen.getByText('미인증')).toBeTruthy();
  });

  it('does not show physician label when unverified', () => {
    render(
      <AuthorBadge
        identityMode="handle"
        verified={false}
        segment="fellow"
        specialtyLabel="순환기"
      />,
    );
    expect(screen.queryByText(/인증 의사/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. anonymous mode
// ---------------------------------------------------------------------------

describe('AuthorBadge — anonymous', () => {
  it('renders "인증됨 · 익명" for anonymous identityMode', () => {
    render(
      <AuthorBadge identityMode="anonymous" verified />,
    );
    expect(screen.getByTestId('author-badge-anonymous')).toBeTruthy();
    expect(screen.getByText('인증됨 · 익명')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. segment_only mode
// ---------------------------------------------------------------------------

describe('AuthorBadge — segment_only', () => {
  it('shows specialty · segment label in segment_only mode', () => {
    render(
      <AuthorBadge
        identityMode="segment_only"
        verified
        segment="r3"
        specialtyLabel="응급의학"
      />,
    );
    expect(screen.getByTestId('author-badge-segment')).toBeTruthy();
    expect(screen.getByText('응급의학 · R3')).toBeTruthy();
  });

  it('falls back to "인증됨 · 익명" label when segment and specialty are both absent', () => {
    render(
      <AuthorBadge identityMode="segment_only" verified />,
    );
    // The fallback label matches cm.badge.anonymous text
    expect(screen.getByText('인증됨 · 익명')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 5. handle mode — full physician label
// ---------------------------------------------------------------------------

describe('AuthorBadge — handle (physician)', () => {
  it('renders "인증 의사 · {specialty} · {segment}" in handle mode', () => {
    render(
      <AuthorBadge
        identityMode="handle"
        verified
        segment="attending"
        specialtyLabel="내과"
        handle="doc_alias_42"
      />,
    );
    expect(screen.getByTestId('author-badge-handle')).toBeTruthy();
    expect(screen.getByText('인증 의사 · 내과 · 전문의')).toBeTruthy();
  });

  it('renders prefix-only when no specialty or segment', () => {
    render(
      <AuthorBadge identityMode="handle" verified />,
    );
    expect(screen.getByTestId('author-badge-handle')).toBeTruthy();
    expect(screen.getByText('인증 의사')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 6. handle mode — segment-only, no specialty
// ---------------------------------------------------------------------------

describe('AuthorBadge — handle without specialty', () => {
  it('renders "인증 의사 · {segment}" when specialty is absent', () => {
    render(
      <AuthorBadge
        identityMode="handle"
        verified
        segment="fellow"
      />,
    );
    expect(screen.getByText('인증 의사 · Fellow')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 7. F250 — no banned action verbs
// ---------------------------------------------------------------------------

const KO_BANNED = ['처방', '권고', '시행', '투여', '처치', '하세요', '권장', '추천'];

describe('AuthorBadge — F250 clean', () => {
  it('contains no banned action verbs in any rendered state', () => {
    const states = [
      <AuthorBadge key="1" identityMode="handle" verified segment="r1" specialtyLabel="내과" />,
      <AuthorBadge key="2" identityMode="anonymous" verified />,
      <AuthorBadge key="3" identityMode="segment_only" verified segment="r2" />,
      <AuthorBadge key="4" identityMode="handle" pending />,
      <AuthorBadge key="5" identityMode="handle" verified={false} />,
    ];
    for (const el of states) {
      const { toJSON } = render(el);
      const json = JSON.stringify(toJSON());
      for (const verb of KO_BANNED) {
        expect(json).not.toContain(verb);
      }
    }
  });
});
