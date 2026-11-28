/**
 * LicenseBadge molecule tests.
 *
 * Guards the license-token contract described in docs/LEGAL.md §1.3 and
 * docs/GUIDELINE_LICENSE_TIERS.md. The bug this suite exists to prevent:
 * `scripts/audit-licenses.py` recommended a `PUBLIC_DOMAIN_US_GOV` token that
 * did not exist in the `LicenseType` union, so the badge would fall back to the
 * UNKNOWN tone and `canDisplayFullText()` would return false — treating genuine
 * US federal public-domain guidelines as link-only (Round 307).
 *
 * Tests:
 *   1. canDisplayFullText() has a defined verdict for EVERY token in the union
 *   2. canDisplayFullText() fails closed for undefined / unrecognised values
 *   3. TONES is exhaustive — no token falls through to the UNKNOWN tone
 *   4. Every token resolves to its own i18n label (no missing string, no
 *      copy-pasted labelKey)
 *   5. PUBLIC_DOMAIN_US_GOV renders in both ko and en
 *
 * The two `Record<LicenseType, …>` maps below are the enforcement mechanism:
 * adding a member to `LicenseType` without updating them is a `tsc` error, so
 * this suite cannot silently go stale.
 */

import { cleanup, render, screen } from '@testing-library/react-native';
import React from 'react';

import { t } from '@/i18n/strings';
import type { LicenseType } from '@/lib/api';
import { useSettingsStore } from '@/stores/settings';

import { LicenseBadge, canDisplayFullText } from '../LicenseBadge';

/**
 * Expected in-app fulltext-display verdict per token, per docs/LEGAL.md §1.3.
 *
 * `true` here is a legal assertion, not a UI preference — each one must trace
 * to a Tier 1 entry in docs/GUIDELINE_LICENSE_TIERS.md.
 */
const EXPECTED_FULLTEXT: Record<LicenseType, boolean> = {
  PUBLIC_NURI: true, // 공공누리 — verified Korean gov open license
  PUBLIC_NURI_CANDIDATE: false, // presumed 공공누리, pending legal-counsel review
  PUBLIC_DOMAIN_US_GOV: true, // 17 USC §105 — no copyright attaches at all
  CC_BY: true,
  CC_BY_ND: false, // Tier 1 doc lists it; LEGAL.md §1.3 does not — code stays conservative
  CC_BY_NC: false, // non-commercial only; GuideOne is freemium
  CC_BY_NC_ND: false,
  PROPRIETARY: false,
  UNKNOWN: false, // default — must always be link-only
};

/** Each token must resolve to its OWN i18n key — catches copy-pasted labelKeys. */
const EXPECTED_LABEL_KEY: Record<LicenseType, string> = {
  PUBLIC_NURI: 'licensebadge.publicNuri',
  PUBLIC_NURI_CANDIDATE: 'licensebadge.publicNuriCandidate',
  PUBLIC_DOMAIN_US_GOV: 'licensebadge.publicDomainUsGov',
  CC_BY: 'licensebadge.ccBy',
  CC_BY_ND: 'licensebadge.ccByNd',
  CC_BY_NC: 'licensebadge.ccByNc',
  CC_BY_NC_ND: 'licensebadge.ccByNcNd',
  PROPRIETARY: 'licensebadge.proprietary',
  UNKNOWN: 'licensebadge.unknown',
};

/** Runtime enumeration of the union, kept honest by the Records above. */
const ALL_LICENSES = Object.keys(EXPECTED_FULLTEXT) as LicenseType[];

const UNKNOWN_LABEL_KO = t('ko', 'licensebadge.unknown');

describe('canDisplayFullText', () => {
  it.each(ALL_LICENSES)('has an explicit verdict for %s', (license) => {
    expect(canDisplayFullText(license)).toBe(EXPECTED_FULLTEXT[license]);
  });

  it('allows exactly the three Tier 1 tokens and nothing else', () => {
    const allowed = ALL_LICENSES.filter((l) => canDisplayFullText(l)).sort();
    expect(allowed).toEqual(['CC_BY', 'PUBLIC_DOMAIN_US_GOV', 'PUBLIC_NURI']);
  });

  it('fails closed when the license is undefined', () => {
    expect(canDisplayFullText(undefined)).toBe(false);
    expect(canDisplayFullText()).toBe(false);
  });

  it('fails closed for a token the app does not recognise', () => {
    // Backends / catalogs can emit tokens ahead of a mobile release — those must
    // stay link-only rather than defaulting open.
    expect(canDisplayFullText('KOGL_TYPE_1_CANDIDATE' as LicenseType)).toBe(false);
    expect(canDisplayFullText('' as LicenseType)).toBe(false);
  });
});

describe('LicenseBadge TONES exhaustiveness', () => {
  it.each(ALL_LICENSES.filter((l) => l !== 'UNKNOWN'))(
    'renders a dedicated tone for %s rather than falling back to UNKNOWN',
    (license) => {
      render(<LicenseBadge license={license} />);
      expect(screen.queryByText(UNKNOWN_LABEL_KO)).toBeNull();
    },
  );

  it.each(ALL_LICENSES)('renders the %s label from its own i18n key', (license) => {
    render(<LicenseBadge license={license} />);
    const expected = t('ko', EXPECTED_LABEL_KEY[license]);
    // t() echoes the key back when a string is missing — assert we got a real label.
    expect(expected).not.toBe(EXPECTED_LABEL_KEY[license]);
    expect(screen.getByText(expected)).toBeTruthy();
  });

  it('gives every token a distinct label', () => {
    const labels = ALL_LICENSES.map((l) => t('ko', EXPECTED_LABEL_KEY[l]));
    expect(new Set(labels).size).toBe(ALL_LICENSES.length);
  });

  it('defaults to UNKNOWN when no license prop is supplied', () => {
    render(<LicenseBadge />);
    expect(screen.getByText(UNKNOWN_LABEL_KO)).toBeTruthy();
  });

  // Proves the assertion above has teeth: a token with no TONES entry really
  // does render the UNKNOWN label, so "did not render UNKNOWN" is a valid
  // exhaustiveness signal rather than a vacuous pass.
  it('falls back to the UNKNOWN tone for a token with no TONES entry', () => {
    render(<LicenseBadge license={'NOT_A_REAL_TOKEN' as LicenseType} />);
    expect(screen.getByText(UNKNOWN_LABEL_KO)).toBeTruthy();
  });
});

describe('LicenseBadge — PUBLIC_DOMAIN_US_GOV (Round 307)', () => {
  // Unmount BEFORE touching the store: with nothing subscribed, the language
  // reset schedules no React update and needs no act() wrapper. cleanup() is
  // idempotent, so RNTL's own auto-cleanup afterEach stays happy.
  afterEach(() => {
    cleanup();
    useSettingsStore.setState({ lang: 'ko' });
  });

  it('renders the Korean label', () => {
    render(<LicenseBadge license="PUBLIC_DOMAIN_US_GOV" />);
    expect(screen.getByText('미국 연방 공개저작물')).toBeTruthy();
  });

  it('renders the English label', () => {
    useSettingsStore.setState({ lang: 'en' });
    render(<LicenseBadge license="PUBLIC_DOMAIN_US_GOV" />);
    expect(screen.getByText('US Gov · public domain')).toBeTruthy();
  });

  it('renders in compact mode without crashing', () => {
    render(<LicenseBadge license="PUBLIC_DOMAIN_US_GOV" compact />);
    expect(screen.getByText('미국 연방 공개저작물')).toBeTruthy();
  });
});
