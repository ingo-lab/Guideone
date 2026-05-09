/**
 * EN02 — dailyCuration store unit tests (round-99)
 *
 * Following project convention (srCards.test.ts): direct store.getState() calls,
 * no @testing-library/react-hooks dependency.
 *
 * Verifies:
 *   - ack() marks date
 *   - hasAcked returns true after ack, false otherwise
 *   - Idempotent (ack same date twice = single state entry)
 *   - Persist round-trip (AsyncStorage mock)
 */

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  multiGet: jest.fn().mockResolvedValue([]),
  multiSet: jest.fn().mockResolvedValue(undefined),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDailyCurationStore } from '../../src/stores/dailyCuration';

// ---------------------------------------------------------------------------
// Reset store between tests
// ---------------------------------------------------------------------------

beforeEach(() => {
  useDailyCurationStore.setState({ ackedDates: {} });
});

// ---------------------------------------------------------------------------
// hasAcked — initial state
// ---------------------------------------------------------------------------

describe('hasAcked', () => {
  it('returns false for a date that has not been acked', () => {
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(false);
  });

  it('returns false for any unacked date', () => {
    expect(useDailyCurationStore.getState().hasAcked('2020-01-01')).toBe(false);
    expect(useDailyCurationStore.getState().hasAcked('2026-12-31')).toBe(false);
    expect(useDailyCurationStore.getState().hasAcked('')).toBe(false);
  });

  it('does not bleed across tests', () => {
    // Previous test's ack should be cleared by beforeEach
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// ack()
// ---------------------------------------------------------------------------

describe('ack', () => {
  it('marks a date as acked', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(true);
  });

  it('does not affect other dates', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    expect(useDailyCurationStore.getState().hasAcked('2026-05-10')).toBe(false);
    expect(useDailyCurationStore.getState().hasAcked('2026-05-08')).toBe(false);
  });

  it('can ack multiple distinct dates', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    useDailyCurationStore.getState().ack('2026-05-10');
    useDailyCurationStore.getState().ack('2026-05-11');
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(true);
    expect(useDailyCurationStore.getState().hasAcked('2026-05-10')).toBe(true);
    expect(useDailyCurationStore.getState().hasAcked('2026-05-11')).toBe(true);
  });

  it('does not clear previously acked dates when acking a new date', () => {
    useDailyCurationStore.getState().ack('2026-01-01');
    useDailyCurationStore.getState().ack('2026-06-15');
    expect(useDailyCurationStore.getState().hasAcked('2026-01-01')).toBe(true);
    expect(useDailyCurationStore.getState().hasAcked('2026-06-15')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Idempotency
// ---------------------------------------------------------------------------

describe('idempotency', () => {
  it('acking the same date twice results in a single entry', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    useDailyCurationStore.getState().ack('2026-05-09');
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(true);
    // ackedDates only has one key for that date
    const keys = Object.keys(useDailyCurationStore.getState().ackedDates);
    const matching = keys.filter((k) => k === '2026-05-09');
    expect(matching.length).toBe(1);
  });

  it('acking same date 10 times does not corrupt state', () => {
    for (let i = 0; i < 10; i++) {
      useDailyCurationStore.getState().ack('2026-05-09');
    }
    expect(useDailyCurationStore.getState().hasAcked('2026-05-09')).toBe(true);
    expect(Object.keys(useDailyCurationStore.getState().ackedDates)).toHaveLength(1);
  });

  it('ack on already-acked date does not change other dates', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    useDailyCurationStore.getState().ack('2026-05-10');
    // Re-ack 2026-05-09 — 2026-05-10 should still be acked
    useDailyCurationStore.getState().ack('2026-05-09');
    expect(useDailyCurationStore.getState().hasAcked('2026-05-10')).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Persist round-trip (AsyncStorage mock)
// ---------------------------------------------------------------------------

describe('persist round-trip', () => {
  it('calls AsyncStorage.setItem when ack is called', async () => {
    const mockSetItem = AsyncStorage.setItem as jest.Mock;
    mockSetItem.mockClear();

    useDailyCurationStore.getState().ack('2026-05-09');

    // Zustand persist middleware calls setItem asynchronously
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(mockSetItem).toHaveBeenCalled();
  });

  it('storage key is go.dailyCuration', async () => {
    const mockSetItem = AsyncStorage.setItem as jest.Mock;
    mockSetItem.mockClear();

    useDailyCurationStore.getState().ack('2026-01-01');

    await new Promise((resolve) => setTimeout(resolve, 50));
    const storedKey = mockSetItem.mock.calls[0]?.[0];
    expect(storedKey).toBe('go.dailyCuration');
  });

  it('stored value contains ackedDates key', async () => {
    const mockSetItem = AsyncStorage.setItem as jest.Mock;
    mockSetItem.mockClear();

    useDailyCurationStore.getState().ack('2026-05-09');

    await new Promise((resolve) => setTimeout(resolve, 50));
    const storedValue = mockSetItem.mock.calls[0]?.[1];
    expect(typeof storedValue).toBe('string');
    expect(storedValue).toContain('ackedDates');
  });
});

// ---------------------------------------------------------------------------
// ackedDates record shape
// ---------------------------------------------------------------------------

describe('ackedDates record', () => {
  it('stores true as value for acked date', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    expect(useDailyCurationStore.getState().ackedDates['2026-05-09']).toBe(true);
  });

  it('does not set keys for non-acked dates', () => {
    useDailyCurationStore.getState().ack('2026-05-09');
    expect('2026-05-10' in useDailyCurationStore.getState().ackedDates).toBe(false);
  });

  it('ackedDates is empty by default', () => {
    expect(Object.keys(useDailyCurationStore.getState().ackedDates)).toHaveLength(0);
  });
});
