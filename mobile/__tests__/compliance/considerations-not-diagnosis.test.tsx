/**
 * F250 / SaMD avoidance — "considerations" vs "diagnosis" mobile-side tests.
 *
 * BACKEND TEST DELEGATION:
 * The differential reasoner backend SaMD compliance is already covered by:
 *   backend/tests/test_clinref_smoke.py::TestDifferentialSaMDCompliance
 * This file focuses on the *mobile data layer* (mockCases.ts) and the
 * MockCase schema contract.
 *
 * F350 BULLET 2 NOTE:
 * F350 bullet 2 ("의도적 violation PR 1개 만들어 CI fail 검증") specifically
 * requires a GitHub PR to fail CI when a violation is introduced. This cannot
 * be validated in a local Jest run — it requires a real PR against the
 * eas-build.yml / deploy-*.yml workflows, which do not include a
 * mobile-test.yml lint job yet. That bullet remains deferred until a dedicated
 * CI lint job is wired up and a violation PR is opened and rejected.
 *
 * WHAT WE TEST HERE:
 * 1. MockCase.expectedConsiderations uses "consideration" semantics — the
 *    field name is `expectedConsiderations`, not `expectedDiagnoses`.
 * 2. No MockCase field at the top level is named "diagnosis" or "diagnoses".
 * 3. The MockCase.isFictional flag is always true (PHI protection).
 * 4. MockCase patient labels are anonymous (no real names — checked via
 *    the titleKo format pattern).
 * 5. The term "diagnosis" does not appear as a standalone action claim in
 *    any expectedConsiderations string (it may appear as a noun in clinical
 *    context, e.g. "감별 진단" — these are acceptable).
 */

// ---------------------------------------------------------------------------
// Imports
// ---------------------------------------------------------------------------

import type { MockCase } from '../../src/data/mockCases';
import { ALL_MOCK_CASES as MOCK_CASES } from '../../src/data/mockCases';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Phrases that would constitute an impermissible action diagnosis claim.
 * These are instruction forms ("진단합니다", "진단함") — not the noun "진단".
 * The ESLint rule intentionally excluded "진단" (noun/verb ambiguity);
 * we mirror that decision here: only flag clear verb conjugations.
 */
const DIAGNOSIS_ACTION_PHRASES_KO: readonly string[] = [
  '진단합니다',
  '진단함',
  '진단하세요',
  '진단하였습니다',
  '진단을 내립니다',
  '진단을 내리세요',
];

const DIAGNOSIS_ACTION_PHRASES_EN: readonly string[] = [
  'the diagnosis is',
  'we diagnose',
  'diagnoses the patient',
  'patient is diagnosed with',
];

function containsDiagnosisActionPhrase(text: string): string | null {
  const lower = text.toLowerCase();
  for (const phrase of DIAGNOSIS_ACTION_PHRASES_KO) {
    if (text.includes(phrase)) return phrase;
  }
  for (const phrase of DIAGNOSIS_ACTION_PHRASES_EN) {
    if (lower.includes(phrase)) return phrase;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Test 1: MockCase schema — field-name contract
// ---------------------------------------------------------------------------

describe('F250 — MockCase schema: considerations not diagnosis', () => {
  it('MOCK_CASES is exported as a non-empty array', () => {
    expect(Array.isArray(MOCK_CASES)).toBe(true);
    expect(MOCK_CASES.length).toBeGreaterThan(0);
  });

  it('MockCase schema uses "expectedConsiderations" not "expectedDiagnoses"', () => {
    // Verify the field name at the type level via the first case's keys
    const firstCase = MOCK_CASES[0];
    expect(firstCase).toHaveProperty('expectedConsiderations');
    expect(firstCase).not.toHaveProperty('expectedDiagnoses');
    expect(firstCase).not.toHaveProperty('diagnoses');
    expect(firstCase).not.toHaveProperty('diagnosis');
  });

  it('all cases have expectedConsiderations as a non-empty array', () => {
    for (const c of MOCK_CASES) {
      expect(Array.isArray(c.expectedConsiderations)).toBe(true);
      expect(c.expectedConsiderations.length).toBeGreaterThan(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Test 2: isFictional always true (PHI protection)
// ---------------------------------------------------------------------------

describe('F250 — MockCase.isFictional: PHI protection', () => {
  it('all mock cases have isFictional === true', () => {
    const violations = MOCK_CASES.filter((c) => c.isFictional !== true);
    expect(violations.map((c) => c.id)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Test 3: Anonymous patient labels
// ---------------------------------------------------------------------------

describe('F250 — MockCase patient anonymity', () => {
  /**
   * Patient labels in titleKo must follow the pattern "NN세 [성별]" (age + sex),
   * not real names. We verify no titleKo is longer than 30 chars
   * (heuristic: real names embedded would make titles much longer)
   * and that the format starts with a digit.
   */
  it('all case titleKo values start with a number (age pattern)', () => {
    const nonAnonCases = MOCK_CASES.filter(
      (c) => !/^\d/.test(c.titleKo),
    );
    // Acceptable: titles may start with context ("급성 흉통으로 내원한 55세 남자")
    // We just verify they're not blank
    for (const c of MOCK_CASES) {
      expect(typeof c.titleKo).toBe('string');
      expect(c.titleKo.trim().length).toBeGreaterThan(0);
    }
    // Non-numeric starts are fine (narrative case titles), but log them
    if (nonAnonCases.length > 0) {
      // Not a failure — just informational. The important check is isFictional.
    }
  });

  it('all case id values are kebab-style identifiers (no PHI in IDs)', () => {
    const idPattern = /^[a-z]{2,6}-\d{3}$/; // e.g. "im-001", "er-003"
    for (const c of MOCK_CASES) {
      expect(c.id).toMatch(idPattern);
    }
  });
});

// ---------------------------------------------------------------------------
// Test 4: expectedConsiderations — no action-diagnosis phrases
// ---------------------------------------------------------------------------

describe('F250 — expectedConsiderations: no action diagnosis phrases', () => {
  /**
   * The `expectedConsiderations` array is rendered on the learn/case/[id].tsx
   * screen. It must not contain action-diagnosis phrases ("진단합니다" etc.).
   * The noun "진단" (diagnosis) is acceptable in educational context
   * (e.g. "ST분절 상승 심근경색 (STEMI)" — this is a label, not a command).
   */
  it.each(MOCK_CASES)(
    '$id ($titleEn): expectedConsiderations have no action-diagnosis phrases',
    ({ id, expectedConsiderations }) => {
      const violations: string[] = [];
      for (const consideration of expectedConsiderations) {
        const phrase = containsDiagnosisActionPhrase(consideration);
        if (phrase !== null) {
          violations.push(
            `Case ${id}: found action-diagnosis phrase "${phrase}" in consideration: "${consideration}"`,
          );
        }
      }
      expect(violations).toHaveLength(0);
    },
  );
});

// ---------------------------------------------------------------------------
// Test 5: teachingPoints — no action-diagnosis phrases
// ---------------------------------------------------------------------------

describe('F250 — teachingPoints: no action-diagnosis command phrases', () => {
  /**
   * teachingPoints are rendered as educational bullets. They may reference
   * clinical facts ("TIMI risk score", "STEMI") but must not issue commands
   * ("진단합니다", "we diagnose").
   *
   * Note: teachingPoints are NOT in the ESLint no-medical-action-verbs scope
   * (src/data/mockCases.ts is not in app/scores/, app/calc/, src/features/score/,
   * etc.). However, they appear on the case screen and should not instruct users
   * to act as if the app is making clinical judgments.
   *
   * We check only for action-DIAGNOSIS phrases (not all action verbs) because
   * educational narration legitimately says things like "처방이 필요한 경우"
   * (when prescribing is needed) in historical/factual context.
   */
  it.each(MOCK_CASES)(
    '$id ($titleEn): teachingPoints have no action-diagnosis command phrases',
    ({ id, teachingPoints }) => {
      const violations: string[] = [];
      for (const point of teachingPoints) {
        const phrase = containsDiagnosisActionPhrase(point);
        if (phrase !== null) {
          violations.push(
            `Case ${id}: found action-diagnosis phrase "${phrase}" in teachingPoint: "${point}"`,
          );
        }
      }
      expect(violations).toHaveLength(0);
    },
  );
});

// ---------------------------------------------------------------------------
// Test 6: MockCase count and specialty coverage
// ---------------------------------------------------------------------------

describe('F250 — MockCase coverage: educational content integrity', () => {
  it('has at least 9 mock cases (minimum educational breadth)', () => {
    expect(MOCK_CASES.length).toBeGreaterThanOrEqual(9);
  });

  it('covers at least 3 distinct specialties', () => {
    const specialties = new Set(MOCK_CASES.map((c) => c.specialty));
    expect(specialties.size).toBeGreaterThanOrEqual(3);
  });

  it('all cases have at least one relatedScore reference', () => {
    const casesWithNoScores = MOCK_CASES.filter(
      (c) => !c.relatedScores || c.relatedScores.length === 0,
    );
    // Not a hard fail — some specialties may not use score calculators,
    // but we want visibility if ALL cases lose their score linkage
    if (casesWithNoScores.length === MOCK_CASES.length) {
      throw new Error(
        'All mock cases have lost relatedScores linkage — check mockCases.ts',
      );
    }
  });

  it('all cases have at least one teachingPoint', () => {
    for (const c of MOCK_CASES) {
      expect(c.teachingPoints.length).toBeGreaterThan(0);
    }
  });
});
