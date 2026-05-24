/**
 * Personal Library — Store unit tests (F011)
 * Round 191
 *
 * Tests useLibraryStore (Zustand) in isolation.
 * secureStorage is mocked so no real IndexedDB / Keychain access.
 */

import { act } from 'react';

// Mock secureStorage before importing the store
jest.mock('@/lib/secureStorage', () => ({
  secureStorage: {
    getItem: jest.fn().mockResolvedValue(null),
    setItem: jest.fn().mockResolvedValue(undefined),
    removeItem: jest.fn().mockResolvedValue(undefined),
  },
}));

import type { LibraryEntry } from '@/features/personalLibrary/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeEntry(overrides: Partial<LibraryEntry> = {}): LibraryEntry {
  return {
    id: 'test-id-1',
    guidelineId: 'C01',
    filename: 'test.pdf',
    localUri: 'file:///test/library/test-id-1.pdf',
    fileSize: 1024,
    addedAt: 1716000000000,
    lastOpenedAt: null,
    matchConfidence: 'exact',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('useLibraryStore', () => {
  // Import store fresh per test file (module cache preserved within describe)
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useLibraryStore } = require('@/features/personalLibrary/store');

  beforeEach(() => {
    // Reset store state between tests to prevent cross-test pollution
    act(() => {
      useLibraryStore.setState({ entries: [], _hasHydrated: false });
    });
  });

  test('initial state has empty entries', () => {
    expect(useLibraryStore.getState().entries).toHaveLength(0);
  });

  test('initial _hasHydrated is false', () => {
    expect(useLibraryStore.getState()._hasHydrated).toBe(false);
  });

  test('addEntry adds an entry to the store', () => {
    const entry = makeEntry({ id: 'add-1' });

    act(() => {
      useLibraryStore.getState().addEntry(entry);
    });

    expect(useLibraryStore.getState().entries).toHaveLength(1);
    expect(useLibraryStore.getState().entries[0]).toEqual(entry);
  });

  test('addEntry prepends so newest is first', () => {
    const first = makeEntry({ id: 'first', addedAt: 1000 });
    const second = makeEntry({ id: 'second', addedAt: 2000 });

    act(() => {
      useLibraryStore.getState().addEntry(first);
      useLibraryStore.getState().addEntry(second);
    });

    const entries = useLibraryStore.getState().entries;
    expect(entries[0].id).toBe('second');
    expect(entries[1].id).toBe('first');
  });

  test('removeEntry removes the specified entry', () => {
    const entry = makeEntry({ id: 'to-remove' });

    act(() => {
      useLibraryStore.getState().addEntry(entry);
      useLibraryStore.getState().removeEntry('to-remove');
    });

    expect(useLibraryStore.getState().entries).toHaveLength(0);
  });

  test('removeEntry does not remove other entries', () => {
    const keep = makeEntry({ id: 'keep', guidelineId: 'C01' });
    const remove = makeEntry({ id: 'remove', guidelineId: 'C02' });

    act(() => {
      useLibraryStore.getState().addEntry(keep);
      useLibraryStore.getState().addEntry(remove);
      useLibraryStore.getState().removeEntry('remove');
    });

    const entries = useLibraryStore.getState().entries;
    expect(entries).toHaveLength(1);
    expect(entries[0].id).toBe('keep');
  });

  test('updateEntry patches an existing entry', () => {
    const entry = makeEntry({ id: 'upd', lastOpenedAt: null });

    act(() => {
      useLibraryStore.getState().addEntry(entry);
      useLibraryStore.getState().updateEntry('upd', { lastOpenedAt: 9999 });
    });

    const updated = useLibraryStore.getState().entries.find((e: LibraryEntry) => e.id === 'upd');
    expect(updated).toBeDefined();
    expect(updated!.lastOpenedAt).toBe(9999);
    // Other fields unchanged (immutable update)
    expect(updated!.filename).toBe('test.pdf');
    expect(updated!.guidelineId).toBe('C01');
  });

  test('findByGuidelineId returns the correct entry', () => {
    const entry = makeEntry({ id: 'by-gid', guidelineId: 'C10' });

    act(() => {
      useLibraryStore.getState().addEntry(entry);
    });

    const found = useLibraryStore.getState().findByGuidelineId('C10');
    expect(found).not.toBeNull();
    expect(found!.id).toBe('by-gid');
  });

  test('findByGuidelineId returns null when not found', () => {
    const found = useLibraryStore.getState().findByGuidelineId('Z99');
    expect(found).toBeNull();
  });

  test('getAll returns a shallow copy', () => {
    const e1 = makeEntry({ id: 'ga1' });
    const e2 = makeEntry({ id: 'ga2' });

    act(() => {
      useLibraryStore.getState().addEntry(e1);
      useLibraryStore.getState().addEntry(e2);
    });

    const all = useLibraryStore.getState().getAll();
    expect(all).toHaveLength(2);

    // Mutating the returned array should not affect the store
    all.push(makeEntry({ id: 'injected' }));
    expect(useLibraryStore.getState().entries).toHaveLength(2);
  });

  test('_setHasHydrated sets flag to true', () => {
    act(() => {
      useLibraryStore.getState()._setHasHydrated(true);
    });

    expect(useLibraryStore.getState()._hasHydrated).toBe(true);
  });
});
