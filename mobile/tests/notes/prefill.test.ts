/**
 * Note prefill helper tests.
 */

import { buildCalcMemoPrefill, buildScoreMemoPrefill, prefillToNote } from '@/lib/notes/prefill';
import { BMI_DEF } from '@/features/calc/bmi';
import type { CalcResult } from '@/features/calc/types';
import { QSOFA_DEF } from '@/features/score/qsofa';
import type { ScoreResult } from '@/features/score/types';

// --- Calc prefill ---

describe('buildCalcMemoPrefill', () => {
  const bmiResult: CalcResult = {
    value: 24.2,
    formatted: '24.2',
    unit: 'kg/m²',
    tierLabelKo: '과체중',
    tierSeverity: 'medium',
    tierSubtitle: 'KSSO 2018 기준 (한국·아시아인)',
  };
  const inputs = { height: '170', weight: '70' };

  it('title contains calc name', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.title).toContain('BMI');
  });

  it('body starts with 🧮 emoji line', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.body).toMatch(/^🧮/);
  });

  it('body contains formatted result and unit', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.body).toContain('24.2');
    expect(p.body).toContain('kg/m²');
  });

  it('body contains 입력 line', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.body).toContain('입력:');
  });

  it('body contains 해석 line when tier exists', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.body).toContain('해석:');
    expect(p.body).toContain('과체중');
  });

  it('prefilledFrom kind is calc', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.prefilledFrom.kind).toBe('calc');
    expect(p.prefilledFrom.code).toBe('bmi');
  });

  it('link kind is calc with correct id', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(p.links[0].kind).toBe('calc');
    expect(p.links[0].id).toBe('bmi');
  });

  it('id is non-empty string', () => {
    const p = buildCalcMemoPrefill(BMI_DEF, inputs, bmiResult);
    expect(typeof p.id).toBe('string');
    expect(p.id.length).toBeGreaterThan(0);
  });
});

// --- Score prefill ---

describe('buildScoreMemoPrefill', () => {
  const scoreResult: ScoreResult = {
    score: 2,
    severity: 'high',
    labelKo: '양성',
    references: QSOFA_DEF.references,
  };

  it('title contains score name', () => {
    const p = buildScoreMemoPrefill(QSOFA_DEF, scoreResult);
    expect(p.title).toContain('qSOFA');
  });

  it('body starts with 📊 emoji', () => {
    const p = buildScoreMemoPrefill(QSOFA_DEF, scoreResult);
    expect(p.body).toMatch(/^📊/);
  });

  it('body contains score value', () => {
    const p = buildScoreMemoPrefill(QSOFA_DEF, scoreResult);
    expect(p.body).toContain('2점');
  });

  it('body contains tier label', () => {
    const p = buildScoreMemoPrefill(QSOFA_DEF, scoreResult);
    expect(p.body).toContain('양성');
  });

  it('prefilledFrom kind is score', () => {
    const p = buildScoreMemoPrefill(QSOFA_DEF, scoreResult);
    expect(p.prefilledFrom.kind).toBe('score');
    expect(p.prefilledFrom.code).toBe('qsofa');
  });

  it('probability pct shown when present', () => {
    const withProb: ScoreResult = { ...scoreResult, probabilityPct: 27 };
    const p = buildScoreMemoPrefill(QSOFA_DEF, withProb);
    expect(p.body).toContain('27%');
  });
});

// --- prefillToNote ---

describe('prefillToNote', () => {
  it('maps id, title, body, links, prefilledFrom', () => {
    const bmiResult: CalcResult = {
      value: 22,
      formatted: '22.0',
      unit: 'kg/m²',
    };
    const prefill = buildCalcMemoPrefill(BMI_DEF, { height: '170', weight: '63' }, bmiResult);
    const note = prefillToNote(prefill);
    expect(note.id).toBe(prefill.id);
    expect(note.title).toBe(prefill.title);
    expect(note.body).toBe(prefill.body);
    expect(note.links).toEqual(prefill.links);
    expect(note.prefilledFrom).toEqual(prefill.prefilledFrom);
  });
});
