/**
 * Round 180 — InsuranceRenewalBadge molecule tests (F042).
 *
 * Verifies that:
 *   1. Returns null (renders nothing) for dates < 90 days ago
 *   2. Renders yellow "N일 미갱신" for dates 90–179 days ago
 *   3. Renders red "N일 미갱신 — 검토 중" for dates ≥ 180 days ago
 *   4. Handles an unparseable date string without crashing (treats as 0 days)
 *   5. Accessibility: rendered badge has accessibilityRole="text"
 */

import { render, screen } from '@testing-library/react-native';
import React from 'react';

import { InsuranceRenewalBadge } from '../InsuranceRenewalBadge';

// ---------------------------------------------------------------------------
// Helper — produce an ISO date string N days before now
// ---------------------------------------------------------------------------

function isoDateDaysAgo(days: number): string {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// 1. < 90 days → renders nothing
// ---------------------------------------------------------------------------

describe('InsuranceRenewalBadge — < 90 days', () => {
  it('renders nothing when notice_date is 0 days ago', () => {
    const { toJSON } = render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(0)} />);
    expect(toJSON()).toBeNull();
  });

  it('renders nothing when notice_date is 89 days ago', () => {
    const { toJSON } = render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(89)} />);
    expect(toJSON()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 2. 90–179 days → yellow badge "N일 미갱신"
// ---------------------------------------------------------------------------

describe('InsuranceRenewalBadge — 90–179 days', () => {
  it('renders "N일 미갱신" text for a date exactly 90 days ago', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(90)} />);
    expect(screen.getByText(/90일 미갱신/)).toBeTruthy();
  });

  it('does NOT include "검토 중" text at 90 days', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(90)} />);
    expect(screen.queryByText(/검토 중/)).toBeNull();
  });

  it('renders "N일 미갱신" text for a date 179 days ago', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(179)} />);
    expect(screen.getByText(/179일 미갱신/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3. ≥ 180 days → red badge "N일 미갱신 — 검토 중"
// ---------------------------------------------------------------------------

describe('InsuranceRenewalBadge — ≥ 180 days', () => {
  it('renders "N일 미갱신 — 검토 중" for a date exactly 180 days ago', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(180)} />);
    expect(screen.getByText(/180일 미갱신 — 검토 중/)).toBeTruthy();
  });

  it('renders "N일 미갱신 — 검토 중" for a date 365 days ago', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(365)} />);
    expect(screen.getByText(/365일 미갱신 — 검토 중/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. Unparseable date string — no crash, renders nothing
// ---------------------------------------------------------------------------

describe('InsuranceRenewalBadge — invalid date', () => {
  it('renders nothing for an invalid date string', () => {
    const { toJSON } = render(<InsuranceRenewalBadge noticeDate="not-a-date" />);
    expect(toJSON()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. Accessibility: badge has accessibilityRole="text"
// ---------------------------------------------------------------------------

describe('InsuranceRenewalBadge — accessibility', () => {
  it('has accessibilityRole="text" on the badge text', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(95)} />);
    const el = screen.getByRole('text');
    expect(el).toBeTruthy();
  });

  it('accessibilityLabel matches the displayed text at ≥ 180 days', () => {
    render(<InsuranceRenewalBadge noticeDate={isoDateDaysAgo(200)} />);
    const el = screen.getByRole('text', { name: /200일 미갱신 — 검토 중/ });
    expect(el).toBeTruthy();
  });
});
