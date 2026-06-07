/**
 * Round 215 — scanSuggestion unit tests.
 *
 * Verifies the chart-scan → alias-only suggestion logic:
 *   - deriveScanSuggestion builds a PHI-safe alias from non-PHI tokens only
 *     (diagnosis hashtag), never a name; diagnosis label derived from fields;
 *     room always empty (ward redacted upstream).
 *   - The derived alias always passes isPhiSafeAlias.
 *   - encodeScanParams / decodeScanParams round-trip a suggestion losslessly,
 *     tolerate expo-router's string | string[] shape, and reject empty payloads.
 */

import type { AnonymizedMemo, EMRField } from '@/features/emr-vision';
import { isPhiSafeAlias } from '../aliasGuard';
import {
  decodeScanParams,
  deriveScanSuggestion,
  encodeScanParams,
  SCAN_ALIAS_FALLBACK,
  SCAN_DIAGNOSIS_FALLBACK,
  type ScanSuggestion,
} from '../scanSuggestion';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

function makeMemo(fields: EMRField[]): AnonymizedMemo {
  return {
    maskedText: '[NAME] BP 142/91 [RRN] HTN I10',
    fields,
    redactedFields: [],
    hashId: 'emr_deadbeef0000',
    suggestedTitle: 'EMR 메모 — 순환기',
    durationMs: 12,
    source: 'mock',
  };
}

const DX_FIELD: EMRField = {
  kind: 'diagnosis',
  key: 'HTN',
  value: 'I10',
  confidence: 0.85,
};

// ---------------------------------------------------------------------------
// deriveScanSuggestion
// ---------------------------------------------------------------------------

describe('deriveScanSuggestion', () => {
  it('builds alias from the diagnosis tag (not a name)', () => {
    // Arrange
    const memo = makeMemo([DX_FIELD]);

    // Act
    const s = deriveScanSuggestion(memo);

    // Assert
    expect(s.alias).toBe('#HTN');
    expect(s.diagnosis).toBe('HTN (I10)');
    expect(s.room).toBe('');
  });

  it('derived alias always passes the PHI guard', () => {
    const memo = makeMemo([DX_FIELD]);
    const s = deriveScanSuggestion(memo);
    expect(isPhiSafeAlias(s.alias)).toBe(true);
  });

  it('falls back to neutral alias and placeholder diagnosis when no diagnosis field', () => {
    // Arrange — only vitals/labs, no diagnosis
    const memo = makeMemo([
      { kind: 'vital', key: 'BP', value: '142/91', unit: 'mmHg' },
      { kind: 'lab', key: 'Cr', value: '1.5', unit: 'mg/dL' },
    ]);

    // Act
    const s = deriveScanSuggestion(memo);

    // Assert
    expect(s.alias).toBe(SCAN_ALIAS_FALLBACK);
    expect(s.diagnosis).toBe(SCAN_DIAGNOSIS_FALLBACK);
    expect(isPhiSafeAlias(s.alias)).toBe(true);
  });

  it('uses key alone for diagnosis label when value duplicates key', () => {
    const memo = makeMemo([{ kind: 'diagnosis', key: '폐렴', value: '폐렴' }]);
    const s = deriveScanSuggestion(memo);
    expect(s.diagnosis).toBe('폐렴');
    expect(s.alias).toBe('#폐렴');
    expect(isPhiSafeAlias(s.alias)).toBe(true);
  });

  it('strips punctuation/spaces from the alias tag', () => {
    const memo = makeMemo([{ kind: 'diagnosis', key: 'CHF 악화', value: 'I50.0' }]);
    const s = deriveScanSuggestion(memo);
    // spaces removed from the tag token
    expect(s.alias).toBe('#CHF악화');
    expect(isPhiSafeAlias(s.alias)).toBe(true);
  });

  it('never derives a room (ward is redacted upstream)', () => {
    const memo = makeMemo([DX_FIELD]);
    expect(deriveScanSuggestion(memo).room).toBe('');
  });
});

// ---------------------------------------------------------------------------
// encode / decode round-trip
// ---------------------------------------------------------------------------

describe('encodeScanParams / decodeScanParams', () => {
  it('round-trips a suggestion losslessly', () => {
    // Arrange
    const original: ScanSuggestion = {
      alias: '침대7 #폐렴',
      diagnosis: '폐렴',
      room: '712',
    };

    // Act
    const params = encodeScanParams(original);
    const decoded = decodeScanParams(params);

    // Assert
    expect(params).toEqual({
      scannedAlias: '침대7 #폐렴',
      scannedDiagnosis: '폐렴',
      scannedRoom: '712',
    });
    expect(decoded).toEqual(original);
  });

  it('returns null when no scan payload is present', () => {
    expect(decodeScanParams({})).toBeNull();
    expect(decodeScanParams({ scannedAlias: '' })).toBeNull();
    expect(decodeScanParams({ scannedAlias: '   ' })).toBeNull();
  });

  it('tolerates expo-router string[] params (collapses to first)', () => {
    const decoded = decodeScanParams({
      scannedAlias: ['#HTN', 'ignored'],
      scannedDiagnosis: ['HTN (I10)'],
      scannedRoom: ['712'],
    });
    expect(decoded).toEqual({
      alias: '#HTN',
      diagnosis: 'HTN (I10)',
      room: '712',
    });
  });

  it('applies the diagnosis fallback when diagnosis param is blank', () => {
    const decoded = decodeScanParams({ scannedAlias: '#HTN' });
    expect(decoded).toEqual({
      alias: '#HTN',
      diagnosis: SCAN_DIAGNOSIS_FALLBACK,
      room: '',
    });
  });

  it('decoded alias from a derived suggestion still passes the PHI guard', () => {
    const memo = makeMemo([DX_FIELD]);
    const suggestion = deriveScanSuggestion(memo);
    const decoded = decodeScanParams(encodeScanParams(suggestion));
    expect(decoded).not.toBeNull();
    expect(isPhiSafeAlias(decoded!.alias)).toBe(true);
  });
});
