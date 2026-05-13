/**
 * Round 160 — Unit tests for displayStatusPresets.ts
 *
 * Verifies:
 *   - Each preset has options.length >= 3
 *   - Every priority key exists in options (no orphan entries)
 *   - All options have a priority entry
 *   - DEFAULT_PRESET exists in PRESETS
 *   - getStatusPriority returns correct values and FALLBACK_PRIORITY for unknown keys
 *   - isStatusInPreset correctly identifies membership
 *   - getPreset falls back to general for unknown IDs
 */

import {
  DEFAULT_PRESET,
  FALLBACK_PRIORITY,
  PRESETS,
  getPreset,
  getStatusPriority,
  isStatusInPreset,
  type DisplayStatusPresetId,
} from '../displayStatusPresets';

// ---------------------------------------------------------------------------
// Structural invariants — all presets
// ---------------------------------------------------------------------------

describe('PRESETS structural invariants', () => {
  const presetIds = Object.keys(PRESETS) as DisplayStatusPresetId[];

  test('at least 4 presets defined', () => {
    expect(presetIds.length).toBeGreaterThanOrEqual(4);
  });

  test.each(presetIds)('preset %s: options.length >= 3', (id) => {
    expect(PRESETS[id].options.length).toBeGreaterThanOrEqual(3);
  });

  test.each(presetIds)('preset %s: every priority key exists in options', (id) => {
    const preset = PRESETS[id];
    const optionSet = new Set(preset.options);
    for (const key of Object.keys(preset.priority)) {
      expect(optionSet.has(key)).toBe(true);
    }
  });

  test.each(presetIds)('preset %s: all options have a priority entry', (id) => {
    const preset = PRESETS[id];
    for (const opt of preset.options) {
      expect(Object.prototype.hasOwnProperty.call(preset.priority, opt)).toBe(true);
    }
  });

  test.each(presetIds)('preset %s: priority values are non-negative integers', (id) => {
    const preset = PRESETS[id];
    for (const val of Object.values(preset.priority)) {
      expect(Number.isInteger(val)).toBe(true);
      expect(val).toBeGreaterThanOrEqual(0);
    }
  });

  test.each(presetIds)('preset %s: label and description are non-empty strings', (id) => {
    const preset = PRESETS[id];
    expect(preset.label.length).toBeGreaterThan(0);
    expect(preset.description.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// DEFAULT_PRESET
// ---------------------------------------------------------------------------

describe('DEFAULT_PRESET', () => {
  test('DEFAULT_PRESET exists in PRESETS', () => {
    expect(Object.prototype.hasOwnProperty.call(PRESETS, DEFAULT_PRESET)).toBe(true);
  });

  test('DEFAULT_PRESET is general', () => {
    expect(DEFAULT_PRESET).toBe('general');
  });
});

// ---------------------------------------------------------------------------
// general preset — backward compat with R157 values
// ---------------------------------------------------------------------------

describe('general preset backward compat', () => {
  const general = PRESETS.general;

  test('contains legacy values: 신환, TODO, 중환자, 퇴원', () => {
    expect(general.options).toContain('신환');
    expect(general.options).toContain('TODO');
    expect(general.options).toContain('중환자');
    expect(general.options).toContain('퇴원');
  });

  test('중환자 has lowest priority number (sorts first)', () => {
    const critical = general.priority['중환자'];
    const others = Object.values(general.priority).filter((v) => v !== critical);
    for (const other of others) {
      expect(critical).toBeLessThan(other);
    }
  });

  test('퇴원 has highest priority number (sorts last)', () => {
    const discharge = general.priority['퇴원'];
    const others = Object.values(general.priority).filter((v) => v !== discharge);
    for (const other of others) {
      expect(discharge).toBeGreaterThan(other);
    }
  });
});

// ---------------------------------------------------------------------------
// er preset
// ---------------------------------------------------------------------------

describe('er preset', () => {
  const er = PRESETS.er;

  test('contains ESI 1 through ESI 5', () => {
    for (let i = 1; i <= 5; i++) {
      expect(er.options).toContain(`ESI ${i}`);
    }
  });

  test('ESI 1 has lower priority number than ESI 5 (most critical sorts first)', () => {
    expect(er.priority['ESI 1']).toBeLessThan(er.priority['ESI 5']);
  });
});

// ---------------------------------------------------------------------------
// surgery preset
// ---------------------------------------------------------------------------

describe('surgery preset', () => {
  const surgery = PRESETS.surgery;

  test('contains pre-op, OR, and at least one POD entry', () => {
    expect(surgery.options).toContain('pre-op');
    expect(surgery.options).toContain('OR');
    expect(surgery.options.some((o) => o.startsWith('POD'))).toBe(true);
  });

  test('pre-op sorts before OR', () => {
    expect(surgery.priority['pre-op']).toBeLessThan(surgery.priority['OR']);
  });
});

// ---------------------------------------------------------------------------
// dialysis preset
// ---------------------------------------------------------------------------

describe('dialysis preset', () => {
  const dialysis = PRESETS.dialysis;

  test('contains HD day 1, HD day 2, HD day 3', () => {
    expect(dialysis.options).toContain('HD day 1');
    expect(dialysis.options).toContain('HD day 2');
    expect(dialysis.options).toContain('HD day 3');
  });

  test('HD day 1 sorts before HD day 3', () => {
    expect(dialysis.priority['HD day 1']).toBeLessThan(dialysis.priority['HD day 3']);
  });
});

// ---------------------------------------------------------------------------
// getStatusPriority
// ---------------------------------------------------------------------------

describe('getStatusPriority', () => {
  const general = PRESETS.general;

  test('returns correct priority for known status', () => {
    expect(getStatusPriority('중환자', general)).toBe(general.priority['중환자']);
    expect(getStatusPriority('퇴원', general)).toBe(general.priority['퇴원']);
  });

  test('returns FALLBACK_PRIORITY for status not in preset', () => {
    expect(getStatusPriority('ESI 1', general)).toBe(FALLBACK_PRIORITY);
    expect(getStatusPriority('pre-op', general)).toBe(FALLBACK_PRIORITY);
  });

  test('returns FALLBACK_PRIORITY for undefined status', () => {
    expect(getStatusPriority(undefined, general)).toBe(FALLBACK_PRIORITY);
  });

  test('legacy general value in er preset gets FALLBACK_PRIORITY', () => {
    const er = PRESETS.er;
    expect(getStatusPriority('신환', er)).toBe(FALLBACK_PRIORITY);
    expect(getStatusPriority('중환자', er)).toBe(FALLBACK_PRIORITY);
  });
});

// ---------------------------------------------------------------------------
// isStatusInPreset
// ---------------------------------------------------------------------------

describe('isStatusInPreset', () => {
  const general = PRESETS.general;
  const er = PRESETS.er;

  test('returns true for status in preset', () => {
    expect(isStatusInPreset('신환', general)).toBe(true);
    expect(isStatusInPreset('ESI 1', er)).toBe(true);
  });

  test('returns false for status not in preset', () => {
    expect(isStatusInPreset('ESI 1', general)).toBe(false);
    expect(isStatusInPreset('신환', er)).toBe(false);
  });

  test('returns false for undefined', () => {
    expect(isStatusInPreset(undefined, general)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// getPreset
// ---------------------------------------------------------------------------

describe('getPreset', () => {
  test('returns correct preset for each valid ID', () => {
    expect(getPreset('er').id).toBe('er');
    expect(getPreset('surgery').id).toBe('surgery');
    expect(getPreset('dialysis').id).toBe('dialysis');
    expect(getPreset('general').id).toBe('general');
  });

  test('falls back to general for unknown ID string', () => {
    expect(getPreset('unknown_preset').id).toBe('general');
    expect(getPreset('').id).toBe('general');
  });
});
