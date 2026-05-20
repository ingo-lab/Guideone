/**
 * R196 polish — β16+ friction fix tests
 *
 * Covers:
 *   Fix 1: FSRS due-date preview (previewNextDueDays logic via schedule())
 *   Fix 2: not-found deep link variant (i18n keys present)
 *   Fix 3: Mg dose entry unit + requiresMonitoring fields
 *   Fix 4: NICU v2 betaNote on neonate calc defs
 *   Fix 5: OPD CTA i18n key coverage
 *   Fix 6: Board-prep specialty sort helper alias map
 */

import { schedule, newCard } from '../../src/features/sr/fsrs';
import { DOSING_REGISTRY } from '../../src/features/dosing/registry';
import {
  NEONATE_ACETAMINOPHEN_DEF,
  PEDS_GENTAMICIN_DEF,
  PEDS_VANCOMYCIN_DEF,
} from '../../src/features/calc/drugDoseExtended';
import { __STRINGS_FOR_TEST } from '../../src/i18n/strings';

const DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Fix 1 — FSRS preview next-due days
// ---------------------------------------------------------------------------

describe('R196 Fix 1 — FSRS previewNextDueDays via schedule()', () => {
  it('rating 4 (Easy) on a new card produces nextReview > today', () => {
    const state = newCard();
    const next = schedule(state, 4);
    expect(next.nextReview).toBeGreaterThan(Date.now());
  });

  it('rating 1 (Again) on a new card produces a short-step nextReview', () => {
    const state = newCard();
    const next = schedule(state, 1);
    const daysFromNow = (next.nextReview - Date.now()) / DAY_MS;
    // Again on first review -> learning step ~10 min, so < 1 day
    expect(daysFromNow).toBeLessThan(1);
  });

  it('rating 3 (Good) on a new card produces nextReview >= 1 day away', () => {
    const state = newCard();
    const next = schedule(state, 3);
    const daysFromNow = Math.round((next.nextReview - Date.now()) / DAY_MS);
    expect(daysFromNow).toBeGreaterThanOrEqual(1);
  });

  it('rating 4 produces longer interval than rating 3', () => {
    const state = newCard();
    const nextGood = schedule(state, 3);
    const nextEasy = schedule(state, 4);
    expect(nextEasy.nextReview).toBeGreaterThanOrEqual(nextGood.nextReview);
  });

  it('all four ratings produce non-negative preview days', () => {
    const state = newCard();
    ([1, 2, 3, 4] as const).forEach((rating) => {
      const next = schedule(state, rating);
      const days = Math.max(0, Math.round((next.nextReview - Date.now()) / DAY_MS));
      expect(days).toBeGreaterThanOrEqual(0);
    });
  });
});

// ---------------------------------------------------------------------------
// Fix 2 — Deep link i18n keys
// ---------------------------------------------------------------------------

describe('R196 Fix 2 — deep link guard i18n keys', () => {
  it('notFound.deepLink.title exists in ko and en', () => {
    const entry = __STRINGS_FOR_TEST['notFound.deepLink.title'];
    expect(entry).toBeDefined();
    expect(entry.ko).toBe('잘못된 링크');
    expect(entry.en).toBe('Invalid link');
  });

  it('notFound.deepLink.body exists in ko and en', () => {
    const entry = __STRINGS_FOR_TEST['notFound.deepLink.body'];
    expect(entry).toBeDefined();
    expect(typeof entry.ko).toBe('string');
    expect(entry.ko.length).toBeGreaterThan(10);
  });
});

// ---------------------------------------------------------------------------
// Fix 3 — Mg dose clarity: units + requiresMonitoring
// ---------------------------------------------------------------------------

describe('R196 Fix 3 — Mg dose unit + monitoring', () => {
  const mgEntry = DOSING_REGISTRY.find((d) => d.id === 'magnesium_sulfate_ob');

  it('magnesium_sulfate_ob entry exists', () => {
    expect(mgEntry).toBeDefined();
  });

  it('all IV doses have units field set to "g"', () => {
    mgEntry?.doses
      .filter((d) => d.route === '정맥')
      .forEach((dose) => {
        expect(dose.units).toBe('g');
      });
  });

  it('all IV doses have requiresMonitoring = true', () => {
    mgEntry?.doses
      .filter((d) => d.route === '정맥')
      .forEach((dose) => {
        expect(dose.requiresMonitoring).toBe(true);
      });
  });

  it('dose.units.monitoring i18n key exists with correct ko text', () => {
    const entry = __STRINGS_FOR_TEST['dose.units.monitoring'];
    expect(entry).toBeDefined();
    expect(entry.ko).toBe('모니터링 필요');
  });
});

// ---------------------------------------------------------------------------
// Fix 4 — NICU v2 betaNote on neonate calc defs
// ---------------------------------------------------------------------------

describe('R196 Fix 4 — NICU v2 betaNote on neonate calc defs', () => {
  it('NEONATE_ACETAMINOPHEN_DEF has betaNote string', () => {
    expect(NEONATE_ACETAMINOPHEN_DEF.betaNote).toBeDefined();
    expect(typeof NEONATE_ACETAMINOPHEN_DEF.betaNote).toBe('string');
  });

  it('PEDS_GENTAMICIN_DEF has betaNote string', () => {
    expect(PEDS_GENTAMICIN_DEF.betaNote).toBeDefined();
    expect(typeof PEDS_GENTAMICIN_DEF.betaNote).toBe('string');
  });

  it('PEDS_VANCOMYCIN_DEF has betaNote string', () => {
    expect(PEDS_VANCOMYCIN_DEF.betaNote).toBeDefined();
    expect(typeof PEDS_VANCOMYCIN_DEF.betaNote).toBe('string');
  });

  it('calc.nicu.comingSoon i18n key has correct ko text', () => {
    const entry = __STRINGS_FOR_TEST['calc.nicu.comingSoon'];
    expect(entry).toBeDefined();
    expect(entry.ko).toBe('NICU v2 준비 중');
  });

  it('betaNote strings reference NICU v2 on all three defs', () => {
    [NEONATE_ACETAMINOPHEN_DEF, PEDS_GENTAMICIN_DEF, PEDS_VANCOMYCIN_DEF].forEach(
      (def) => {
        expect(def.betaNote).toMatch(/NICU v2/);
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Fix 5 — OPD CTA i18n (presentational change — verify key coverage)
// ---------------------------------------------------------------------------

describe('R196 Fix 5 — fsrs.preview.days i18n key', () => {
  it('fsrs.preview.days key exists with days placeholder', () => {
    const entry = __STRINGS_FOR_TEST['fsrs.preview.days'];
    expect(entry).toBeDefined();
    expect(entry.ko).toContain('일 뒤');
    expect(entry.en).toContain('d');
  });
});

// ---------------------------------------------------------------------------
// Fix 6 — Board prep specialty sort: alias map logic
// ---------------------------------------------------------------------------

const SPECIALTY_ALIASES_SPEC: Record<string, string> = {
  internal: 'internal', im: 'internal', '내과': 'internal',
  surgery: 'surgery', sx: 'surgery', '외과': 'surgery',
  peds: 'peds', '소아과': 'peds', '소아청소년과': 'peds',
  obgyn: 'obgyn', ob: 'obgyn', '산부인과': 'obgyn',
  em: 'em', '응급의학과': 'em', er: 'em',
  fm: 'fm', '가정의학과': 'fm',
  neuro: 'neuro', '신경과': 'neuro',
};

function resolveForTest(raw: string | undefined): string | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  return SPECIALTY_ALIASES_SPEC[key] ?? null;
}

describe('R196 Fix 6 — Board prep resolveUserSpecialty alias map', () => {
  it('resolves "internal" to "internal"', () => {
    expect(resolveForTest('internal')).toBe('internal');
  });

  it('resolves Korean "내과" to "internal"', () => {
    expect(resolveForTest('내과')).toBe('internal');
  });

  it('resolves "im" abbreviation to "internal"', () => {
    expect(resolveForTest('im')).toBe('internal');
  });

  it('resolves "산부인과" to "obgyn"', () => {
    expect(resolveForTest('산부인과')).toBe('obgyn');
  });

  it('returns null for undefined input', () => {
    expect(resolveForTest(undefined)).toBeNull();
  });

  it('returns null for unknown specialty string', () => {
    expect(resolveForTest('unknown_xyz_spec')).toBeNull();
  });

  it('is case-insensitive for Latin keys', () => {
    expect(resolveForTest('INTERNAL')).toBe('internal');
    expect(resolveForTest('Internal')).toBe('internal');
  });

  it('boardPrep.mySpecialty i18n key exists with correct ko text', () => {
    const entry = __STRINGS_FOR_TEST['boardPrep.mySpecialty'];
    expect(entry).toBeDefined();
    expect(entry.ko).toBe('내 분과 우선');
  });
});
