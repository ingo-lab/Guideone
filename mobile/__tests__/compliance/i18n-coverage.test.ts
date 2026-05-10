/**
 * Round 116 — i18n EN coverage compliance test.
 *
 * The app declares CFBundleLocalizations: ['ko', 'en'] (app.json) and many
 * UI strings have ko/en pairs. This test guards the central STRINGS dict
 * (src/i18n/strings.ts) so EN coverage doesn't regress as new keys land.
 *
 * SCOPE:
 *   - Every key in STRINGS must have BOTH `ko` and `en` non-empty values.
 *   - Neither value may be a TODO sentinel ('__TODO__', 'TODO', 'TBD').
 *   - F250 — banned action verbs absent from EN values
 *     (mirror of __tests__/compliance/no-action-verbs.test.tsx for KO).
 *   - Coverage report — fails LOUDLY (not silently) if EN coverage drops.
 *
 * NOT IN SCOPE (separate gap doc lives in docs/BUGS.md § "i18n EN gaps"):
 *   - Hardcoded Korean strings in JSX (~290 known offenders).
 *   - The legacy ko.json / en.json under src/i18n/{ko,en}.json — wired into
 *     i18next but no screen actually calls useTranslation(); covered by
 *     gap doc, not by an enforcement test.
 *
 * If this test fails, either:
 *   1. Add the missing EN translation to src/i18n/strings.ts, OR
 *   2. Remove the partial KO key (we don't ship KO-only entries here).
 */

import { __STRINGS_FOR_TEST as STRINGS, t } from '../../src/i18n/strings';

// ---------------------------------------------------------------------------
// F250 banned verbs — EN side (mirror of no-action-verbs.test.tsx)
// ---------------------------------------------------------------------------

const BANNED_VERBS_EN: readonly string[] = [
  'prescribe',
  'administer',
  'we recommend',
  'we suggest',
  'please take',
  'you should',
  'diagnose',
];

// Allowlist for legitimate uses where the verb appears in a denial /
// negation context (e.g., "Not a diagnostic tool"). The EN values shipped
// today don't need allowlisting — kept here for future flexibility.
const NEGATION_PATTERNS: readonly RegExp[] = [
  /not (a |an )?(?:diagnos|prescrib)/i,
  /never (?:diagnos|prescrib)/i,
  /(?:cannot|can't) (?:diagnos|prescrib)/i,
];

function isInNegationContext(value: string, verb: string): boolean {
  if (!new RegExp(verb, 'i').test(value)) return false;
  return NEGATION_PATTERNS.some((rx) => rx.test(value));
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const TODO_SENTINELS: readonly string[] = ['__TODO__', 'TODO', 'TBD', 'FIXME'];

function isTodo(value: string): boolean {
  return TODO_SENTINELS.some((s) => value.trim().toUpperCase() === s);
}

// ---------------------------------------------------------------------------
// 1. Symmetry — every key has both ko AND en
// ---------------------------------------------------------------------------

describe('Round 116 — i18n strings.ts: every key has both KO and EN', () => {
  const allKeys = Object.keys(STRINGS);

  it('STRINGS dict is non-empty', () => {
    expect(allKeys.length).toBeGreaterThan(0);
  });

  it.each(allKeys)('key "%s" has a non-empty KO value', (key) => {
    const entry = STRINGS[key];
    expect(entry).toBeDefined();
    expect(typeof entry.ko).toBe('string');
    // 'profile.greetingSuffix' is intentionally en:'' (KO has 님 honorific
    // suffix, EN omits it). Allow this exception.
    if (key === 'profile.greetingSuffix') return;
    expect(entry.ko.length).toBeGreaterThan(0);
  });

  it.each(allKeys)('key "%s" has a non-empty EN value', (key) => {
    const entry = STRINGS[key];
    expect(entry).toBeDefined();
    expect(typeof entry.en).toBe('string');
    if (key === 'profile.greetingSuffix') return;
    expect(entry.en.length).toBeGreaterThan(0);
  });

  it.each(allKeys)('key "%s" has no TODO sentinel value', (key) => {
    const { ko, en } = STRINGS[key];
    expect(isTodo(ko)).toBe(false);
    expect(isTodo(en)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 2. F250 — no banned action verbs in EN values
// ---------------------------------------------------------------------------

describe('Round 116 — F250: no banned action verbs in EN i18n values', () => {
  const allKeys = Object.keys(STRINGS);

  it.each(allKeys)('key "%s": EN value has no banned action verbs', (key) => {
    const en = STRINGS[key].en;
    const lowered = en.toLowerCase();
    for (const verb of BANNED_VERBS_EN) {
      const hit = lowered.includes(verb.toLowerCase());
      if (hit && !isInNegationContext(en, verb)) {
        throw new Error(
          `F250 violation: key "${key}" EN value "${en}" contains banned verb "${verb}".`,
        );
      }
    }
  });
});

// ---------------------------------------------------------------------------
// 3. t() helper contract
// ---------------------------------------------------------------------------

describe('Round 116 — t() helper contract', () => {
  it('returns the EN value when lang === "en"', () => {
    expect(t('en', 'home.greeting.morning')).toBe('Good morning');
  });

  it('returns the KO value when lang === "ko"', () => {
    expect(t('ko', 'home.greeting.morning')).toBe('오늘도 좋은 진료 되세요');
  });

  it('returns the key itself for an unknown id (graceful fallback)', () => {
    const unknown = 'this.key.does.not.exist';
    expect(t('en', unknown)).toBe(unknown);
    expect(t('ko', unknown)).toBe(unknown);
  });
});

// ---------------------------------------------------------------------------
// 4. Coverage telemetry — print a one-shot report
// ---------------------------------------------------------------------------

describe('Round 116 — i18n coverage report', () => {
  it('reports current { totalKeys, koOnly, enOnly, both } and minimum bar', () => {
    let total = 0;
    let koOnly = 0;
    let enOnly = 0;
    let both = 0;

    for (const key of Object.keys(STRINGS)) {
      const { ko, en } = STRINGS[key];
      total += 1;
      const hasKo = ko.length > 0;
      const hasEn = en.length > 0 || key === 'profile.greetingSuffix';
      if (hasKo && hasEn) both += 1;
      else if (hasKo) koOnly += 1;
      else if (hasEn) enOnly += 1;
    }

    // Guard rail — strings.ts must stay symmetric. Coverage cannot regress.
    expect(both).toBe(total);
    expect(koOnly).toBe(0);
    expect(enOnly).toBe(0);

    // Non-fatal, intentional log — visible in `npm test` output.
    console.log(
      `[i18n] strings.ts coverage: ${JSON.stringify({ totalKeys: total, koOnly, enOnly, both })}`,
    );
  });
});
