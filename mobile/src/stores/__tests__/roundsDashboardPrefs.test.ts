/**
 * R169d Track B tests — User prefs Zustand store.
 */

import { act, renderHook } from '@testing-library/react-native';

import {
  useBlockEnabled,
  useRoundsDashboardPrefs,
} from '@/stores/roundsDashboardPrefs';
import type { EnabledMap } from '@/data/roundsDashboardTypes';

function resetStore() {
  act(() => {
    useRoundsDashboardPrefs.setState({
      enabled: {},
      lastSeededSegment: null,
      lastSeededDept: null,
    });
  });
}

describe('useRoundsDashboardPrefs — initial state', () => {
  beforeEach(resetStore);

  it('starts with empty enabled map and null seeds', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    expect(result.current.enabled).toEqual({});
    expect(result.current.lastSeededSegment).toBe(null);
    expect(result.current.lastSeededDept).toBe(null);
  });
});

describe('toggleBlock — 3-state cycle', () => {
  beforeEach(resetStore);

  it('undefined → false (default-ON block being turned off)', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.toggleBlock('todo-aggregate'));
    expect(result.current.enabled['todo-aggregate']).toBe(false);
  });

  it('false → true', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('todo-aggregate', false));
    act(() => result.current.toggleBlock('todo-aggregate'));
    expect(result.current.enabled['todo-aggregate']).toBe(true);
  });

  it('true → false', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('todo-aggregate', true));
    act(() => result.current.toggleBlock('todo-aggregate'));
    expect(result.current.enabled['todo-aggregate']).toBe(false);
  });

  it('repeated toggle: undefined → false → true → false', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.toggleBlock('missed-items'));
    expect(result.current.enabled['missed-items']).toBe(false);
    act(() => result.current.toggleBlock('missed-items'));
    expect(result.current.enabled['missed-items']).toBe(true);
    act(() => result.current.toggleBlock('missed-items'));
    expect(result.current.enabled['missed-items']).toBe(false);
  });
});

describe('setBlockEnabled', () => {
  beforeEach(resetStore);

  it('sets a block to true', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('score-quick', true));
    expect(result.current.enabled['score-quick']).toBe(true);
  });

  it('overwrites existing value', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('score-quick', true));
    act(() => result.current.setBlockEnabled('score-quick', false));
    expect(result.current.enabled['score-quick']).toBe(false);
  });
});

describe('clearBlockOverride', () => {
  beforeEach(resetStore);

  it('removes an explicit override', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('new-admits', false));
    act(() => result.current.clearBlockOverride('new-admits'));
    expect('new-admits' in result.current.enabled).toBe(false);
  });

  it('is a no-op for blocks without overrides', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.clearBlockOverride('new-admits'));
    expect(result.current.enabled).toEqual({});
  });
});

describe('resetToDefault', () => {
  beforeEach(resetStore);

  it('clears all overrides', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('todo-aggregate', false));
    act(() => result.current.setBlockEnabled('score-quick', true));
    act(() => result.current.resetToDefault());
    expect(result.current.enabled).toEqual({});
  });

  it('preserves lastSeeded fields', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.markSeeded('intern', 'im'));
    act(() => result.current.resetToDefault());
    expect(result.current.lastSeededSegment).toBe('intern');
    expect(result.current.lastSeededDept).toBe('im');
  });
});

describe('markSeeded', () => {
  beforeEach(resetStore);

  it('stores segment + department', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.markSeeded('r2', 'sx'));
    expect(result.current.lastSeededSegment).toBe('r2');
    expect(result.current.lastSeededDept).toBe('sx');
  });

  it('accepts null values', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.markSeeded('intern', 'im'));
    act(() => result.current.markSeeded(null, null));
    expect(result.current.lastSeededSegment).toBe(null);
    expect(result.current.lastSeededDept).toBe(null);
  });
});

describe('countNewlyRelevant', () => {
  beforeEach(resetStore);

  it('counts all default-ON blocks when no overrides exist', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    const seedMap: EnabledMap = { 'todo-aggregate': true, 'missed-items': true };
    expect(result.current.countNewlyRelevant(seedMap)).toBe(2);
  });

  it('skips blocks with existing user entry (= already seen)', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    act(() => result.current.setBlockEnabled('todo-aggregate', false));
    const seedMap: EnabledMap = { 'todo-aggregate': true, 'missed-items': true };
    expect(result.current.countNewlyRelevant(seedMap)).toBe(1);
  });

  it('skips seed entries that are false', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    const seedMap: EnabledMap = { 'todo-aggregate': true, 'missed-items': false };
    expect(result.current.countNewlyRelevant(seedMap)).toBe(1);
  });

  it('returns 0 for empty seed map', () => {
    const { result } = renderHook(() => useRoundsDashboardPrefs());
    expect(result.current.countNewlyRelevant({})).toBe(0);
  });
});

describe('useBlockEnabled selector', () => {
  beforeEach(resetStore);

  it('returns undefined when no override', () => {
    const { result } = renderHook(() => useBlockEnabled('todo-aggregate'));
    expect(result.current).toBeUndefined();
  });

  it('returns the explicit override value', () => {
    useRoundsDashboardPrefs.setState({
      enabled: { 'todo-aggregate': false },
      lastSeededSegment: null,
      lastSeededDept: null,
    });
    const { result } = renderHook(() => useBlockEnabled('todo-aggregate'));
    expect(result.current).toBe(false);
  });
});
