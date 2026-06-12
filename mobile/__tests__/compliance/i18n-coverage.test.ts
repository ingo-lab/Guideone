/**
 * Round 116 — i18n EN coverage compliance test.
 * Round 290 — added F250 KO banned-verb scan for STRINGS ko values.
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
 *   - F250 — banned action verbs absent from KO values (Round 290 gap close).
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
// 3. F250 — no banned action verbs in KO values (Round 290)
//
// WHY: The EN side was already scanned (section 2). The KO side was an
// unscanned gap — new KO strings added to strings.ts could silently introduce
// banned clinical action verbs that would appear to Korean-locale users.
//
// BANNED LIST: exact mirror of BANNED_VERBS_KO in no-action-verbs.test.tsx
// (source of truth = mobile/eslint-rules/no-medical-action-verbs.js ACTION_VERBS).
// Sync this array whenever that ESLint rule is updated.
//
// ALLOWLIST RATIONALE (KO_NEGATION_PATTERNS):
// Several current STRINGS ko values contain banned verb substrings in safe
// noun-form or clinician-deferral contexts. Each allowlist entry is documented
// with the specific key(s) it covers and why it is safe under F250:
//
//   • 권고 as a NOUN label (동일 권고, 권고 수, 핵심 권고, 권고 등급 요약, etc.)
//     These are category labels, column headers, and metadata counts — the word
//     describes a clinical recommendation as an object, it does not direct the
//     user to act. Covered by: /권고\s*[\({（（]|권고\s*[수등]/
//     and the broader noun-pairing pattern below.
//
//   • 처방 inside "진단·처방은 의료진의 판단에 따라야 합니다"
//     (symptomsheet.disclaimer) — the sentence explicitly defers prescription
//     decisions to the clinician. This is an F250-compliant disclaimer, not an
//     app action directive.
//     Covered by: /처방은 의료진/
//
//   • 처치 inside urgency tooltip definitions ("STAT = 즉시 처치 필요")
//     These are descriptive definitions of the STAT urgency tier label, not
//     instructions issued by the app. The app is telling the user what STAT
//     *means*, not telling the user to perform treatment.
//     Covered by: /처치 필요/
// ---------------------------------------------------------------------------

// Canonical KO banned verbs — mirror of no-action-verbs.test.tsx BANNED_VERBS_KO.
const BANNED_VERBS_KO: readonly string[] = [
  '처방',
  '권고',
  '시행',
  '투여',
  '처치',
];

/**
 * Safe KO patterns where a banned verb substring is acceptable under F250.
 * Each regex must be as narrow as possible to avoid masking real violations.
 */
const KO_SAFE_PATTERNS: readonly RegExp[] = [
  // '권고' as a pure NOUN label (not an action directive):
  //   "동일 권고", "권고 수", "공통 권고 {n}개", "권고 사항", "권고 (신규): …",
  //   "권고 등급 요약", "핵심 권고 ({count})", "카드 / 권고 / 약 / 점수 검색"
  //   "본문에서 핵심 권고 5-7개와 …"
  // Heuristic: '권고' followed/preceded by a noun-marker character or end-of-value.
  // This covers "…권고" (as trailing noun), "권고 수/등/사항/…" (as leading noun),
  // and "권고 (…)" (parenthetical qualifier). NOT matched: bare imperative "권고하다".
  /권고\s*[수등급사항(（{]/,
  /권고\s*\{/,                // "권고 {n}개" — placeholder follows
  /공통\s*권고/,              // "공통 권고 {n}개"
  /동일\s*권고/,              // "동일 권고"
  /핵심\s*권고/,              // "핵심 권고 …"
  /카드\s*\/\s*권고/,         // "카드 / 권고 / 약 / 점수 검색" — search category
  /권고\s*\(/,               // "권고 (신규)", "권고 (차이)"
  /권고:\s*/,                 // "권고: {text}" — a11y label: just the noun + colon
  /권고\s*5/,                 // "핵심 권고 5-7개" — count following

  // '처방' in a clinician-deferral disclaimer context:
  //   "실제 진단·처방은 의료진의 판단에 따라야 합니다"
  // Safe because the sentence explicitly places prescription authority with
  // the clinician, not with the app.
  /처방은 의료진/,

  // '처치' in urgency tier DEFINITION copy:
  //   "STAT = 즉시 처치 필요 (5분 escalation)"
  //   "STAT: 즉시 처치 필요. 5분 후 자동 escalation"
  // Safe because these are definitional descriptions of the STAT tier label —
  // the app is explaining what the tier means, not instructing the user to
  // perform treatment. The EN equivalent ("highest priority") does not use
  // a banned verb.
  /즉시 처치 필요/,
];

function isKoSafeContext(value: string): boolean {
  return KO_SAFE_PATTERNS.some((rx) => rx.test(value));
}

describe('Round 290 — F250: no banned action verbs in KO i18n values', () => {
  const allKeys = Object.keys(STRINGS);

  it.each(allKeys)('key "%s": KO value has no banned action verbs', (key) => {
    const ko = STRINGS[key].ko;
    for (const verb of BANNED_VERBS_KO) {
      if (!ko.includes(verb)) continue;
      // The substring matched — check if the full value is in an allowlisted safe context.
      if (isKoSafeContext(ko)) continue;
      // Genuine violation: the verb appears in an action-directive framing.
      throw new Error(
        `F250 KO violation: key "${key}" ko value "${ko.slice(0, 120)}" ` +
          `contains banned verb "${verb}". ` +
          `If this is a noun or negation context, add a narrow KO_SAFE_PATTERNS entry ` +
          `with an inline comment explaining why it is safe.`,
      );
    }
  });
});

// ---------------------------------------------------------------------------
// 4. t() helper contract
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
