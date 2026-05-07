/**
 * Score History Store Tests
 *
 * Tests for src/stores/scoreHistory.ts — the Zustand persist store that
 * records every completed score calculation for later review.
 *
 * Covers:
 *   - addRecord: generates ID, sets calculatedAt, prepends to list
 *   - removeRecord: removes by ID, leaves other records untouched
 *   - clearHistory: empties all records
 *   - getByScore: filters records by scoreCode
 *   - severityToHex: maps severity to expected color hex
 *   - Boundary: adding many records, prepend order
 */

import { useScoreHistoryStore, severityToHex } from '@/stores/scoreHistory';
import type { ScoreCalcRecord } from '@/stores/scoreHistory';

// ---------------------------------------------------------------------------
// Factory helper — builds a minimal addRecord payload (no id / calculatedAt)
// ---------------------------------------------------------------------------

type RecordPayload = Omit<ScoreCalcRecord, 'id' | 'calculatedAt'>;

function makePayload(overrides: Partial<RecordPayload> = {}): RecordPayload {
  return {
    scoreCode: 'qsofa',
    scoreNameKo: 'qSOFA',
    categoryKo: '호흡·중환자',
    totalScore: 2,
    tierLabelKo: '양성',
    tierColorHex: '#EF4444',
    severity: 'high',
    selectedItems: ['altered_mentation', 'sbp_100'],
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Reset store state before each test to ensure full isolation
// ---------------------------------------------------------------------------

beforeEach(() => {
  useScoreHistoryStore.setState({ records: [] });
});

// ---------------------------------------------------------------------------
// addRecord
// ---------------------------------------------------------------------------

describe('addRecord', () => {
  it('adds a record and returns a non-empty string ID', () => {
    const id = useScoreHistoryStore.getState().addRecord(makePayload());
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('the returned ID matches the stored record ID', () => {
    const id = useScoreHistoryStore.getState().addRecord(makePayload());
    const records = useScoreHistoryStore.getState().records;
    expect(records[0].id).toBe(id);
  });

  it('sets calculatedAt to a valid ISO 8601 timestamp', () => {
    useScoreHistoryStore.getState().addRecord(makePayload());
    const record = useScoreHistoryStore.getState().records[0];
    expect(record.calculatedAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
    expect(() => new Date(record.calculatedAt)).not.toThrow();
    const parsed = new Date(record.calculatedAt).getTime();
    expect(parsed).not.toBeNaN();
  });

  it('calculatedAt is close to the current time (within 5 seconds)', () => {
    const before = Date.now();
    useScoreHistoryStore.getState().addRecord(makePayload());
    const after = Date.now();
    const record = useScoreHistoryStore.getState().records[0];
    const ts = new Date(record.calculatedAt).getTime();
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after + 5000);
  });

  it('stores all payload fields on the record', () => {
    const payload = makePayload({
      scoreCode: 'wells-dvt',
      totalScore: 3,
      tierLabelKo: '높음',
      severity: 'high',
      selectedItems: ['active_cancer', 'entire_leg_swollen', 'localized_tenderness'],
    });
    useScoreHistoryStore.getState().addRecord(payload);
    const record = useScoreHistoryStore.getState().records[0];
    expect(record.scoreCode).toBe('wells-dvt');
    expect(record.totalScore).toBe(3);
    expect(record.tierLabelKo).toBe('높음');
    expect(record.severity).toBe('high');
    expect(record.selectedItems).toEqual([
      'active_cancer',
      'entire_leg_swollen',
      'localized_tenderness',
    ]);
  });

  it('optionally stores a note field', () => {
    const payload: RecordPayload = { ...makePayload(), note: '임상 메모 테스트' };
    useScoreHistoryStore.getState().addRecord(payload);
    const record = useScoreHistoryStore.getState().records[0];
    expect(record.note).toBe('임상 메모 테스트');
  });

  it('record without note has note as undefined', () => {
    useScoreHistoryStore.getState().addRecord(makePayload());
    const record = useScoreHistoryStore.getState().records[0];
    expect(record.note).toBeUndefined();
  });

  it('generates unique IDs across multiple calls', () => {
    const id1 = useScoreHistoryStore.getState().addRecord(makePayload());
    const id2 = useScoreHistoryStore.getState().addRecord(makePayload());
    const id3 = useScoreHistoryStore.getState().addRecord(makePayload());
    expect(id1).not.toBe(id2);
    expect(id2).not.toBe(id3);
    expect(id1).not.toBe(id3);
  });

  it('prepends new records (most recent first)', () => {
    const id1 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    const id2 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'gcs' }));
    const records = useScoreHistoryStore.getState().records;
    expect(records[0].id).toBe(id2); // gcs was added last → should be first
    expect(records[1].id).toBe(id1);
  });

  it('increments record count by 1 on each call', () => {
    expect(useScoreHistoryStore.getState().records).toHaveLength(0);
    useScoreHistoryStore.getState().addRecord(makePayload());
    expect(useScoreHistoryStore.getState().records).toHaveLength(1);
    useScoreHistoryStore.getState().addRecord(makePayload());
    expect(useScoreHistoryStore.getState().records).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// removeRecord
// ---------------------------------------------------------------------------

describe('removeRecord', () => {
  it('removes the record with the matching ID', () => {
    const id = useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().removeRecord(id);
    const records = useScoreHistoryStore.getState().records;
    expect(records.find((r) => r.id === id)).toBeUndefined();
  });

  it('leaves other records untouched when one is removed', () => {
    const id1 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    const id2 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'gcs' }));
    const id3 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'nihss' }));

    useScoreHistoryStore.getState().removeRecord(id2);

    const records = useScoreHistoryStore.getState().records;
    expect(records).toHaveLength(2);
    expect(records.find((r) => r.id === id1)).toBeDefined();
    expect(records.find((r) => r.id === id2)).toBeUndefined();
    expect(records.find((r) => r.id === id3)).toBeDefined();
  });

  it('is a no-op when the ID does not exist (no error thrown)', () => {
    useScoreHistoryStore.getState().addRecord(makePayload());
    expect(() => {
      useScoreHistoryStore.getState().removeRecord('non-existent-id');
    }).not.toThrow();
    // Original record is still present
    expect(useScoreHistoryStore.getState().records).toHaveLength(1);
  });

  it('record count decreases by 1 after remove', () => {
    const id1 = useScoreHistoryStore.getState().addRecord(makePayload());
    const id2 = useScoreHistoryStore.getState().addRecord(makePayload());
    expect(useScoreHistoryStore.getState().records).toHaveLength(2);
    useScoreHistoryStore.getState().removeRecord(id1);
    expect(useScoreHistoryStore.getState().records).toHaveLength(1);
    expect(useScoreHistoryStore.getState().records[0].id).toBe(id2);
  });

  it('store is empty after removing the only record', () => {
    const id = useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().removeRecord(id);
    expect(useScoreHistoryStore.getState().records).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// clearHistory
// ---------------------------------------------------------------------------

describe('clearHistory', () => {
  it('empties all records', () => {
    useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().clearHistory();
    expect(useScoreHistoryStore.getState().records).toHaveLength(0);
  });

  it('is safe to call when history is already empty', () => {
    expect(() => {
      useScoreHistoryStore.getState().clearHistory();
    }).not.toThrow();
    expect(useScoreHistoryStore.getState().records).toHaveLength(0);
  });

  it('new records can be added after clearHistory', () => {
    useScoreHistoryStore.getState().addRecord(makePayload());
    useScoreHistoryStore.getState().clearHistory();
    const id = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'curb-65' }));
    const records = useScoreHistoryStore.getState().records;
    expect(records).toHaveLength(1);
    expect(records[0].id).toBe(id);
    expect(records[0].scoreCode).toBe('curb-65');
  });
});

// ---------------------------------------------------------------------------
// getByScore
// ---------------------------------------------------------------------------

describe('getByScore', () => {
  it('returns only records matching the given scoreCode', () => {
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'gcs' }));
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));

    const qsofaRecords = useScoreHistoryStore.getState().getByScore('qsofa');
    expect(qsofaRecords).toHaveLength(2);
    for (const r of qsofaRecords) {
      expect(r.scoreCode).toBe('qsofa');
    }
  });

  it('returns empty array when no records match the scoreCode', () => {
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    const result = useScoreHistoryStore.getState().getByScore('wells-dvt');
    expect(result).toHaveLength(0);
  });

  it('returns empty array when store is empty', () => {
    const result = useScoreHistoryStore.getState().getByScore('qsofa');
    expect(result).toHaveLength(0);
  });

  it('returns all records when all have the same scoreCode', () => {
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'nihss' }));
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'nihss' }));
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'nihss' }));
    const result = useScoreHistoryStore.getState().getByScore('nihss');
    expect(result).toHaveLength(3);
  });

  it('does not mutate the store records array (returns a filtered copy)', () => {
    useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    const filtered = useScoreHistoryStore.getState().getByScore('qsofa');
    // Modifying the returned array should not affect the store
    filtered.pop();
    expect(useScoreHistoryStore.getState().records).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// severityToHex
// ---------------------------------------------------------------------------

describe('severityToHex', () => {
  it('maps low → green (#10B981)', () => {
    expect(severityToHex('low')).toBe('#10B981');
  });

  it('maps medium → amber (#F59E0B)', () => {
    expect(severityToHex('medium')).toBe('#F59E0B');
  });

  it('maps high → red (#EF4444)', () => {
    expect(severityToHex('high')).toBe('#EF4444');
  });

  it('returns a valid hex color string for each severity', () => {
    const hexPattern = /^#[0-9A-F]{6}$/i;
    expect(severityToHex('low')).toMatch(hexPattern);
    expect(severityToHex('medium')).toMatch(hexPattern);
    expect(severityToHex('high')).toMatch(hexPattern);
  });
});

// ---------------------------------------------------------------------------
// ScoreCalcRecord shape integrity
// ---------------------------------------------------------------------------

describe('ScoreCalcRecord — stored shape', () => {
  it('stored record has all required fields', () => {
    const payload = makePayload({
      scoreCode: 'chads-vasc',
      scoreNameKo: 'CHA₂DS₂-VASc',
      categoryKo: '심혈관',
      totalScore: 4,
      tierLabelKo: '고위험',
      tierColorHex: '#EF4444',
      severity: 'high',
      selectedItems: ['hypertension', 'age_75', 'stroke_tia'],
    });
    useScoreHistoryStore.getState().addRecord(payload);
    const record = useScoreHistoryStore.getState().records[0];

    expect(record).toHaveProperty('id');
    expect(record).toHaveProperty('calculatedAt');
    expect(record).toHaveProperty('scoreCode');
    expect(record).toHaveProperty('scoreNameKo');
    expect(record).toHaveProperty('categoryKo');
    expect(record).toHaveProperty('totalScore');
    expect(record).toHaveProperty('tierLabelKo');
    expect(record).toHaveProperty('tierColorHex');
    expect(record).toHaveProperty('severity');
    expect(record).toHaveProperty('selectedItems');
  });

  it('selectedItems is preserved as an array', () => {
    const items = ['confusion', 'rr_30', 'age_65'];
    useScoreHistoryStore.getState().addRecord(makePayload({ selectedItems: items }));
    const record = useScoreHistoryStore.getState().records[0];
    expect(Array.isArray(record.selectedItems)).toBe(true);
    expect(record.selectedItems).toEqual(items);
  });

  it('totalScore is stored as a number', () => {
    useScoreHistoryStore.getState().addRecord(makePayload({ totalScore: 3 }));
    const record = useScoreHistoryStore.getState().records[0];
    expect(typeof record.totalScore).toBe('number');
    expect(record.totalScore).toBe(3);
  });

  it('severity is one of the three valid values', () => {
    for (const sev of ['low', 'medium', 'high'] as const) {
      useScoreHistoryStore.setState({ records: [] });
      useScoreHistoryStore.getState().addRecord(makePayload({ severity: sev }));
      const record = useScoreHistoryStore.getState().records[0];
      expect(['low', 'medium', 'high']).toContain(record.severity);
    }
  });
});

// ---------------------------------------------------------------------------
// Boundary: many records
// ---------------------------------------------------------------------------

describe('multiple records — ordering and volume', () => {
  it('10 records are all stored and accessible', () => {
    const ids: string[] = [];
    for (let i = 0; i < 10; i++) {
      ids.push(
        useScoreHistoryStore.getState().addRecord(makePayload({ totalScore: i })),
      );
    }
    expect(useScoreHistoryStore.getState().records).toHaveLength(10);
  });

  it('records are stored in most-recent-first order (last added is index 0)', () => {
    const id1 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'qsofa' }));
    const id2 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'gcs' }));
    const id3 = useScoreHistoryStore.getState().addRecord(makePayload({ scoreCode: 'nihss' }));
    const records = useScoreHistoryStore.getState().records;
    expect(records[0].id).toBe(id3);
    expect(records[1].id).toBe(id2);
    expect(records[2].id).toBe(id1);
  });

  it('removeRecord called for each ID clears the store completely', () => {
    const ids: string[] = [];
    for (let i = 0; i < 5; i++) {
      ids.push(useScoreHistoryStore.getState().addRecord(makePayload()));
    }
    for (const id of ids) {
      useScoreHistoryStore.getState().removeRecord(id);
    }
    expect(useScoreHistoryStore.getState().records).toHaveLength(0);
  });
});
