/**
 * composeParams — unit tests.
 * Round 335 — parseComposeMode, mapLegacyKindToThreadKind, constants.
 */

import {
  CAVEAT_AXES,
  DIVERGENCE_OPTIONS,
  mapLegacyKindToThreadKind,
  parseComposeMode,
} from '../composeParams';

// ---------------------------------------------------------------------------
// mapLegacyKindToThreadKind
// ---------------------------------------------------------------------------

describe('mapLegacyKindToThreadKind', () => {
  it('passes through valid ThreadKind values unchanged', () => {
    expect(mapLegacyKindToThreadKind('discussion')).toBe('discussion');
    expect(mapLegacyKindToThreadKind('caveat')).toBe('caveat');
    expect(mapLegacyKindToThreadKind('case')).toBe('case');
    expect(mapLegacyKindToThreadKind('focus')).toBe('focus');
  });

  it('maps legacy tip → discussion', () => {
    expect(mapLegacyKindToThreadKind('tip')).toBe('discussion');
  });

  it('maps legacy warning → caveat', () => {
    expect(mapLegacyKindToThreadKind('warning')).toBe('caveat');
  });

  it('maps legacy experience → case', () => {
    expect(mapLegacyKindToThreadKind('experience')).toBe('case');
  });

  it('maps legacy protocol → focus', () => {
    expect(mapLegacyKindToThreadKind('protocol')).toBe('focus');
  });

  it('falls back to discussion for unknown values', () => {
    expect(mapLegacyKindToThreadKind('unknown_xyz')).toBe('discussion');
    expect(mapLegacyKindToThreadKind('')).toBe('discussion');
  });
});

// ---------------------------------------------------------------------------
// parseComposeMode
// ---------------------------------------------------------------------------

describe('parseComposeMode — legacy mode', () => {
  it('returns legacy when no guidelineId', () => {
    expect(parseComposeMode({})).toEqual({ mode: 'legacy' });
  });

  it('returns legacy when guidelineId is empty string', () => {
    expect(parseComposeMode({ guidelineId: '' })).toEqual({ mode: 'legacy' });
  });
});

describe('parseComposeMode — adaptation mode', () => {
  it('returns adaptation when type=adaptation and guidelineId present', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      type: 'adaptation',
    });
    expect(result).toEqual({
      mode: 'adaptation',
      guidelineId: 'C01',
      pointKey: null,
    });
  });

  it('includes pointKey when present', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      type: 'adaptation',
      pointKey: 'dx-criteria.1',
    });
    expect(result).toEqual({
      mode: 'adaptation',
      guidelineId: 'C01',
      pointKey: 'dx-criteria.1',
    });
  });

  it('normalises empty-string pointKey to null', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      type: 'adaptation',
      pointKey: '',
    });
    expect(result).toEqual({
      mode: 'adaptation',
      guidelineId: 'C01',
      pointKey: null,
    });
  });
});

describe('parseComposeMode — thread mode', () => {
  it('returns thread with discussion default when no kind specified', () => {
    const result = parseComposeMode({ guidelineId: 'C01' });
    expect(result).toEqual({
      mode: 'thread',
      guidelineId: 'C01',
      pointKey: null,
      threadKind: 'discussion',
    });
  });

  it('returns thread with specified kind', () => {
    const result = parseComposeMode({ guidelineId: 'C01', kind: 'caveat' });
    expect(result).toEqual({
      mode: 'thread',
      guidelineId: 'C01',
      pointKey: null,
      threadKind: 'caveat',
    });
  });

  it('maps legacy kind via mapLegacyKindToThreadKind', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      kind: 'warning',
    });
    expect(result).toEqual({
      mode: 'thread',
      guidelineId: 'C01',
      pointKey: null,
      threadKind: 'caveat',
    });
  });

  it('includes pointKey when present', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      pointKey: 'tx.1',
      kind: 'case',
    });
    expect(result).toEqual({
      mode: 'thread',
      guidelineId: 'C01',
      pointKey: 'tx.1',
      threadKind: 'case',
    });
  });

  it('does NOT enter adaptation mode when type is something else', () => {
    const result = parseComposeMode({
      guidelineId: 'C01',
      type: 'thread',
      kind: 'focus',
    });
    expect(result.mode).toBe('thread');
  });
});

// ---------------------------------------------------------------------------
// CAVEAT_AXES constant
// ---------------------------------------------------------------------------

describe('CAVEAT_AXES', () => {
  it('has exactly 8 entries', () => {
    expect(CAVEAT_AXES).toHaveLength(8);
  });

  it('every entry has key, labelKo, labelEn', () => {
    for (const axis of CAVEAT_AXES) {
      expect(typeof axis.key).toBe('string');
      expect(typeof axis.labelKo).toBe('string');
      expect(typeof axis.labelEn).toBe('string');
    }
  });

  it('includes expected clinical axes', () => {
    const keys = CAVEAT_AXES.map((a) => a.key);
    expect(keys).toContain('elderly75');
    expect(keys).toContain('ckd');
    expect(keys).toContain('pregnancy');
    expect(keys).toContain('pediatric');
    expect(keys).toContain('anticoag');
    expect(keys).toContain('primary_care');
    expect(keys).toContain('night_shift');
  });

  it('labels are F250-clean (no action verbs)', () => {
    const BANNED_KO = ['처방', '권고', '시행', '투여', '처치', '하세요', '권장', '추천'];
    const BANNED_EN = ['prescribe', 'administer', 'we recommend', 'you should', 'diagnose'];
    for (const axis of CAVEAT_AXES) {
      for (const verb of BANNED_KO) {
        expect(axis.labelKo).not.toContain(verb);
      }
      const lower = axis.labelEn.toLowerCase();
      for (const verb of BANNED_EN) {
        expect(lower).not.toContain(verb);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// DIVERGENCE_OPTIONS constant
// ---------------------------------------------------------------------------

describe('DIVERGENCE_OPTIONS', () => {
  it('has 5 options covering all DivergenceKind values', () => {
    expect(DIVERGENCE_OPTIONS).toHaveLength(5);
    const keys = DIVERGENCE_OPTIONS.map((o) => o.key);
    expect(keys).toContain('aligned');
    expect(keys).toContain('narrower');
    expect(keys).toContain('broader');
    expect(keys).toContain('differs');
    expect(keys).toContain('unspecified');
  });
});
