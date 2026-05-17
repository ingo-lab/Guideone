/**
 * Round 183 — Feature 2: Diagnosis-adaptive checklists
 *
 * Pure data tests + F250 SaMD audit on labelKo.
 */

import {
  DIAGNOSIS_CHECKLISTS,
  getDiagnosisChecklistItems,
} from '@/data/diagnosisChecklists';

describe('DIAGNOSIS_CHECKLISTS — data contract', () => {
  it('contains at least 15 diagnosis keys', () => {
    const keys = Object.keys(DIAGNOSIS_CHECKLISTS);
    expect(keys.length).toBeGreaterThanOrEqual(15);
  });

  it('every entry has non-empty items array with required fields', () => {
    for (const [, items] of Object.entries(DIAGNOSIS_CHECKLISTS)) {
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(typeof item.labelKo).toBe('string');
        expect(item.labelKo.length).toBeGreaterThan(0);
        expect(typeof item.category).toBe('string');
      }
    }
  });

  it('F250 SaMD audit — no action verbs in any labelKo', () => {
    // F250: 처방/권고/시행/투여/처치 banned (Software Medical Device avoidance).
    // "확인 / 측정 / 평가 / follow-up" 는 정보형 (information-oriented) — OK.
    const banned = /처방|권고|시행|투여|처치|즉시|응급호출/;
    const violations: string[] = [];
    for (const [diagnosis, items] of Object.entries(DIAGNOSIS_CHECKLISTS)) {
      for (const item of items) {
        if (banned.test(item.labelKo)) {
          violations.push(`${diagnosis}: ${item.labelKo}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('contains key cardiology diagnoses', () => {
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('심부전');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('STEMI');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('AF');
  });

  it('contains key pulmonary / critical-care diagnoses', () => {
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('폐렴');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('COPD');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('Sepsis');
  });

  it('contains diabetes / endocrine + GI + neuro coverage', () => {
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('당뇨');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('GIB');
    expect(DIAGNOSIS_CHECKLISTS).toHaveProperty('뇌졸중');
  });
});

describe('getDiagnosisChecklistItems()', () => {
  it('returns array for an exact diagnosis match', () => {
    const items = getDiagnosisChecklistItems('심부전');
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBeGreaterThan(0);
  });

  it('returns [] for unknown diagnosis', () => {
    const items = getDiagnosisChecklistItems('unknown-diagnosis-xyz');
    expect(items).toEqual([]);
  });

  it('returns [] for empty / null-ish diagnosis', () => {
    expect(getDiagnosisChecklistItems('')).toEqual([]);
    expect(getDiagnosisChecklistItems(null as unknown as string)).toEqual([]);
    expect(getDiagnosisChecklistItems(undefined as unknown as string)).toEqual([]);
  });

  it('matches substring keywords (e.g. "STEMI 의증" → STEMI checklist)', () => {
    // Substring matching means free-form diagnosis text like
    // "STEMI 의증, ACS r/o" still hits the STEMI checklist.
    const items = getDiagnosisChecklistItems('STEMI 의증');
    expect(items.length).toBeGreaterThan(0);
  });

  it('every returned item has F250-safe labelKo (no action verbs)', () => {
    const banned = /처방|권고|시행|투여|처치|즉시|응급호출/;
    const items = getDiagnosisChecklistItems('심부전');
    for (const item of items) {
      expect(item.labelKo).not.toMatch(banned);
    }
  });
});
