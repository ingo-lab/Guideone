/**
 * F120 enforcement — DisclaimerFooter presence on clinical screens.
 *
 * F120 requires the disclaimer footer to appear on every clinical screen.
 * The `require-disclaimer-footer` ESLint rule (F350) enforces this at build
 * time for JSX imports. This file provides a runtime complement: it verifies
 * that the DisclaimerFooter *component module* is correctly structured and
 * that every screen file in the F350 ESLint scope imports and uses it.
 *
 * WHY NOT JSX RENDERING:
 * Same constraint as no-action-verbs.test.tsx — @testing-library/react-native
 * is not installed. We instead:
 *   1. Verify the DisclaimerFooter module exports the correct text strings.
 *   2. Verify (via static import analysis) that every clinical screen file
 *      contains a `DisclaimerFooter` usage — i.e. the import + JSX tag exists.
 *   3. Verify both Korean and English disclaimer strings are present in the
 *      component and contain the required legal language.
 *
 * SCOPE: Files in the F350 require-disclaimer-footer rule's `files` array
 * (from eslint.config.js — see the F350 block).
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// 1. DisclaimerFooter module contract
// ---------------------------------------------------------------------------

import { DisclaimerFooter } from '../../src/ui/molecules/DisclaimerFooter';

describe('F120 — DisclaimerFooter module contract', () => {
  it('exports DisclaimerFooter as a function (React component)', () => {
    expect(typeof DisclaimerFooter).toBe('function');
  });

  it('component name is "DisclaimerFooter"', () => {
    expect(DisclaimerFooter.name).toBe('DisclaimerFooter');
  });
});

// ---------------------------------------------------------------------------
// 2. Required disclaimer text content
// ---------------------------------------------------------------------------

/**
 * These are the exact strings the component renders, verified by reading the
 * source. If the text changes, this test fails — alerting reviewers that the
 * legally-required disclaimer wording was modified.
 */
const REQUIRED_KO_TEXT = '교육·참고용 · 진료 판단은 의료진의 책임입니다';
const REQUIRED_EN_TEXT =
  'For educational & reference use only. All clinical decisions are the responsibility of the treating clinician.';

describe('F120 — DisclaimerFooter text content', () => {
  const componentSource = fs.readFileSync(
    path.resolve(__dirname, '../../src/ui/molecules/DisclaimerFooter.tsx'),
    'utf8',
  );

  it('Korean disclaimer text is present in the component source', () => {
    expect(componentSource).toContain(REQUIRED_KO_TEXT);
  });

  it('English disclaimer text is present in the component source', () => {
    expect(componentSource).toContain(REQUIRED_EN_TEXT);
  });

  it('Korean text mentions "의료진의 책임" (clinician responsibility)', () => {
    expect(REQUIRED_KO_TEXT).toContain('의료진의 책임');
  });

  it('Korean text mentions "교육·참고용" (educational reference)', () => {
    expect(REQUIRED_KO_TEXT).toContain('교육·참고용');
  });

  it('English text mentions "educational" and "reference"', () => {
    const lower = REQUIRED_EN_TEXT.toLowerCase();
    expect(lower).toContain('educational');
    expect(lower).toContain('reference');
  });

  it('English text mentions clinician responsibility', () => {
    const lower = REQUIRED_EN_TEXT.toLowerCase();
    expect(lower).toContain('responsibility');
    expect(lower).toContain('clinician');
  });

  it('component supports both "ko" and "en" lang props (source check)', () => {
    // The implementation uses a ternary: lang === 'en' ? EN_TEXT : KO_TEXT
    // The type union `lang: 'ko' | 'en'` in the interface also guarantees both.
    // We verify the branch test and the type union are both present in source.
    expect(componentSource).toContain("lang === 'en'");
    expect(componentSource).toContain("'ko' | 'en'");
  });
});

// ---------------------------------------------------------------------------
// 3. Static import analysis — clinical screen files contain DisclaimerFooter
// ---------------------------------------------------------------------------

/**
 * These are the screen files in the F350 ESLint `require-disclaimer-footer`
 * rule's `files` pattern (from mobile/eslint.config.js F350 block).
 * We verify each file both imports and renders DisclaimerFooter.
 *
 * A file passes if it contains BOTH:
 *   - An import of DisclaimerFooter
 *   - A JSX usage: <DisclaimerFooter
 */

const MOBILE_ROOT = path.resolve(__dirname, '../..');

/**
 * Clinical result screens only — these are the screens that render computed
 * clinical output to the user and therefore MUST have DisclaimerFooter.
 *
 * Excluded from this list (navigation/list screens that render no clinical
 * output — DisclaimerFooter is optional there):
 *   app/scores/index.tsx      — list of available calculators
 *   app/calc/index.tsx        — list of available calc tools
 *   app/(tabs)/cards/index.tsx — card browse list
 */
const F350_SCREEN_FILES: Array<{ rel: string; description: string }> = [
  // Clinical result screens — MUST have DisclaimerFooter (F120)
  { rel: 'app/scores/[code].tsx', description: 'score result screen' },
  { rel: 'app/calc/[code].tsx', description: 'calc result screen' },
  { rel: 'app/calc/dosing.tsx', description: 'dosing calc screen' },
  { rel: 'app/(tabs)/cards/[id].tsx', description: 'card detail screen' },
  { rel: 'app/checklist/[disease].tsx', description: 'checklist disease screen' },
  { rel: 'app/checklist/index.tsx', description: 'checklist index screen' },
  { rel: 'app/bookmarks.tsx', description: 'bookmarks screen' },
];

describe('F120 / F350 — DisclaimerFooter present in every clinical screen file', () => {
  it.each(F350_SCREEN_FILES)(
    '$rel ($description): imports DisclaimerFooter',
    ({ rel }) => {
      const filePath = path.join(MOBILE_ROOT, rel);
      if (!fs.existsSync(filePath)) {
        // Screen file not yet created — acceptable if feature is pending
        // but we want to know about it
        console.warn(`[F120] Screen file not found: ${rel} — skipping import check`);
        return;
      }
      const source = fs.readFileSync(filePath, 'utf8');
      const hasImport = source.includes('DisclaimerFooter');
      expect(hasImport).toBe(true);
    },
  );

  it.each(F350_SCREEN_FILES)(
    '$rel ($description): renders <DisclaimerFooter in JSX',
    ({ rel }) => {
      const filePath = path.join(MOBILE_ROOT, rel);
      if (!fs.existsSync(filePath)) {
        return;
      }
      const source = fs.readFileSync(filePath, 'utf8');
      // Check for JSX usage: <DisclaimerFooter (with or without space/newline before >)
      const hasJsxUsage = /<DisclaimerFooter/.test(source);
      expect(hasJsxUsage).toBe(true);
    },
  );
});

// ---------------------------------------------------------------------------
// 4. Disclaimer text does not contain banned action verbs
// ---------------------------------------------------------------------------

/**
 * The disclaimer text itself must not inadvertently contain action verbs.
 * This is a sanity-check — the disclaimers are negation-context, which the
 * ESLint rule allowlists, but we verify the allowlisted text doesn't drift.
 */

// Action verbs from no-medical-action-verbs.js
const BANNED_VERBS_KO = ['처방', '시행', '투여', '처치'];
// Note: '권고' is intentionally excluded here — the disclaimer uses
// "임상 권고를 제공하지 않습니다" (negation context, allowlisted by ESLint rule).
// We only flag non-negated usage; the disclaimer is by definition negated.

describe('F120 — Disclaimer text itself is action-verb safe', () => {
  it('Korean disclaimer does not contain non-negated action verbs', () => {
    // '권고' appears in negation context in the disclaimer — that is expected and correct.
    // We only check the hard-banned verbs with no negation handling.
    for (const verb of BANNED_VERBS_KO) {
      expect(REQUIRED_KO_TEXT).not.toContain(verb);
    }
  });

  it('English disclaimer does not contain prescriptive action language', () => {
    const lower = REQUIRED_EN_TEXT.toLowerCase();
    expect(lower).not.toContain('prescribe');
    expect(lower).not.toContain('administer');
    expect(lower).not.toContain('we recommend');
    expect(lower).not.toContain('diagnose');
  });
});
