/**
 * DS01 — tokens.css contract tests
 *
 * Verifies the 12-token system is correctly defined in tokens.css.
 * These tests operate on the raw CSS file contents — no browser/RN env needed.
 *
 * Acceptance criteria (DS01):
 *   - tokens.css imports successfully (file exists and is readable)
 *   - All 12 expected token CSS variables are present in @theme block
 *   - Dark mode @media overrides exist for surface/text/urgency tokens
 *   - All 4 urgency colors are defined
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Load the CSS file
// ---------------------------------------------------------------------------

const TOKEN_CSS_PATH = path.resolve(__dirname, '../../tokens.css');
let cssContent = '';

beforeAll(() => {
  cssContent = fs.readFileSync(TOKEN_CSS_PATH, 'utf-8');
});

// ---------------------------------------------------------------------------
// File exists
// ---------------------------------------------------------------------------

describe('tokens.css — file presence', () => {
  it('tokens.css exists at mobile/tokens.css', () => {
    expect(fs.existsSync(TOKEN_CSS_PATH)).toBe(true);
  });

  it('tokens.css is non-empty', () => {
    expect(cssContent.length).toBeGreaterThan(100);
  });

  it('tokens.css contains @theme directive', () => {
    expect(cssContent).toContain('@theme');
  });
});

// ---------------------------------------------------------------------------
// 12 required token CSS variables
// ---------------------------------------------------------------------------

const REQUIRED_TOKENS = [
  // Surface (4)
  '--color-primary',
  '--color-surface',
  '--color-surface-elevated',
  '--color-border',
  // Text (3)
  '--color-text-primary',
  '--color-text-secondary',
  '--color-text-disabled',
  // Semantic (3)
  '--color-success',
  '--color-warning',
  '--color-danger',
  // Urgency 4-tier (4) — counts as the last 2 of the 12-token base + 2 extras
  '--color-urgency-stat',
  '--color-urgency-urgent',
];

describe('tokens.css — 12 required base tokens', () => {
  for (const token of REQUIRED_TOKENS) {
    it(`defines ${token}`, () => {
      expect(cssContent).toContain(token);
    });
  }
});

// ---------------------------------------------------------------------------
// Urgency 4-tier completeness
// ---------------------------------------------------------------------------

describe('tokens.css — urgency 4-tier colors', () => {
  it('defines --color-urgency-stat (STAT / red)', () => {
    expect(cssContent).toContain('--color-urgency-stat');
  });

  it('defines --color-urgency-urgent (긴급 / orange)', () => {
    expect(cssContent).toContain('--color-urgency-urgent');
  });

  it('defines --color-urgency-callback (콜부탁 / blue)', () => {
    expect(cssContent).toContain('--color-urgency-callback');
  });

  it('defines --color-urgency-fyi (FYI / gray)', () => {
    expect(cssContent).toContain('--color-urgency-fyi');
  });

  it('all 4 urgency tokens are distinct definitions', () => {
    const statCount = (cssContent.match(/--color-urgency-stat/g) ?? []).length;
    const urgentCount = (cssContent.match(/--color-urgency-urgent/g) ?? []).length;
    const callbackCount = (cssContent.match(/--color-urgency-callback/g) ?? []).length;
    const fyiCount = (cssContent.match(/--color-urgency-fyi/g) ?? []).length;

    // Each appears at least twice: once in light @theme, once in dark @theme
    expect(statCount).toBeGreaterThanOrEqual(2);
    expect(urgentCount).toBeGreaterThanOrEqual(2);
    expect(callbackCount).toBeGreaterThanOrEqual(2);
    expect(fyiCount).toBeGreaterThanOrEqual(2);
  });
});

// ---------------------------------------------------------------------------
// Dark mode overrides
// ---------------------------------------------------------------------------

describe('tokens.css — dark mode overrides', () => {
  it('contains @media (prefers-color-scheme: dark) block', () => {
    expect(cssContent).toContain('@media (prefers-color-scheme: dark)');
  });

  it('dark block overrides --color-surface', () => {
    const darkBlockMatch = cssContent.match(/@media \(prefers-color-scheme: dark\)([\s\S]*)/);
    expect(darkBlockMatch).not.toBeNull();
    const darkBlock = darkBlockMatch![1];
    expect(darkBlock).toContain('--color-surface');
  });

  it('dark block overrides --color-text-primary', () => {
    const darkBlockMatch = cssContent.match(/@media \(prefers-color-scheme: dark\)([\s\S]*)/);
    const darkBlock = darkBlockMatch?.[1] ?? '';
    expect(darkBlock).toContain('--color-text-primary');
  });

  it('dark block overrides urgency colors (desaturated for dark mode)', () => {
    const darkBlockMatch = cssContent.match(/@media \(prefers-color-scheme: dark\)([\s\S]*)/);
    const darkBlock = darkBlockMatch?.[1] ?? '';
    expect(darkBlock).toContain('--color-urgency-stat');
    expect(darkBlock).toContain('--color-urgency-fyi');
  });
});

// ---------------------------------------------------------------------------
// OKLCH color format
// ---------------------------------------------------------------------------

describe('tokens.css — color format', () => {
  it('uses oklch() color format for perceptual uniformity', () => {
    expect(cssContent).toContain('oklch(');
  });

  it('primary color is oklch', () => {
    const match = cssContent.match(/--color-primary:\s*(oklch[^;]+)/);
    expect(match).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Spacing + radius tokens
// ---------------------------------------------------------------------------

describe('tokens.css — spacing and radius tokens', () => {
  it('defines --spacing-4 (base spacing unit)', () => {
    expect(cssContent).toContain('--spacing-4');
  });

  it('defines --radius-md', () => {
    expect(cssContent).toContain('--radius-md');
  });

  it('defines --font-sans (Pretendard Variable)', () => {
    expect(cssContent).toContain('--font-sans');
  });
});
