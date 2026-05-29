/**
 * DR10 — guidelineVersionDiffs store unit tests.
 *
 * Covers:
 *   - Initial state: empty viewedDiffs + favoriteDiffs
 *   - markViewed / isViewed (idempotent, no-op reference stability)
 *   - getUnviewedCount(allDiffIds)
 *   - favorites CRUD: addFavorite / removeFavorite / isFavorite (idempotent)
 *   - persist key + persisted slice shape
 */

import { useGuidelineChangesStore } from '../guidelineVersionDiffs';

const A = 'diff-ksc-hf';
const B = 'diff-kda-dm';
const C = 'diff-kss-stroke';

beforeEach(() => {
  useGuidelineChangesStore.setState({
    viewedDiffs: [],
    favoriteDiffs: [],
  });
});

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

describe('initial state', () => {
  it('has empty viewedDiffs and favoriteDiffs', () => {
    const { viewedDiffs, favoriteDiffs } = useGuidelineChangesStore.getState();
    expect(viewedDiffs).toEqual([]);
    expect(favoriteDiffs).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// markViewed / isViewed
// ---------------------------------------------------------------------------

describe('markViewed / isViewed', () => {
  it('marks a diff as viewed', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    expect(useGuidelineChangesStore.getState().isViewed(A)).toBe(true);
  });

  it('isViewed returns false for an unviewed diff', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    expect(useGuidelineChangesStore.getState().isViewed(B)).toBe(false);
  });

  it('is idempotent — no duplicate ids', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    useGuidelineChangesStore.getState().markViewed(A);
    const occurrences = useGuidelineChangesStore
      .getState()
      .viewedDiffs.filter((id) => id === A).length;
    expect(occurrences).toBe(1);
  });

  it('returns same array reference on no-op repeat call', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    const before = useGuidelineChangesStore.getState().viewedDiffs;
    useGuidelineChangesStore.getState().markViewed(A);
    const after = useGuidelineChangesStore.getState().viewedDiffs;
    expect(after).toBe(before);
  });

  it('tracks multiple distinct viewed diffs', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    useGuidelineChangesStore.getState().markViewed(B);
    const { viewedDiffs } = useGuidelineChangesStore.getState();
    expect(viewedDiffs).toEqual([A, B]);
  });
});

// ---------------------------------------------------------------------------
// getUnviewedCount
// ---------------------------------------------------------------------------

describe('getUnviewedCount', () => {
  it('returns full count when nothing viewed', () => {
    const count = useGuidelineChangesStore.getState().getUnviewedCount([A, B, C]);
    expect(count).toBe(3);
  });

  it('decrements as diffs are viewed', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    expect(useGuidelineChangesStore.getState().getUnviewedCount([A, B, C])).toBe(2);
    useGuidelineChangesStore.getState().markViewed(B);
    expect(useGuidelineChangesStore.getState().getUnviewedCount([A, B, C])).toBe(1);
  });

  it('returns 0 when all provided ids are viewed', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    useGuidelineChangesStore.getState().markViewed(B);
    expect(useGuidelineChangesStore.getState().getUnviewedCount([A, B])).toBe(0);
  });

  it('returns 0 for an empty id list', () => {
    expect(useGuidelineChangesStore.getState().getUnviewedCount([])).toBe(0);
  });

  it('ignores viewed ids not present in the provided list', () => {
    useGuidelineChangesStore.getState().markViewed(C);
    expect(useGuidelineChangesStore.getState().getUnviewedCount([A, B])).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// favorites CRUD
// ---------------------------------------------------------------------------

describe('favorites CRUD', () => {
  it('adds a favorite', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    expect(useGuidelineChangesStore.getState().isFavorite(A)).toBe(true);
  });

  it('isFavorite returns false for non-favorited id', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    expect(useGuidelineChangesStore.getState().isFavorite(B)).toBe(false);
  });

  it('addFavorite is idempotent', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    useGuidelineChangesStore.getState().addFavorite(A);
    const occurrences = useGuidelineChangesStore
      .getState()
      .favoriteDiffs.filter((id) => id === A).length;
    expect(occurrences).toBe(1);
  });

  it('removeFavorite removes the id', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    useGuidelineChangesStore.getState().removeFavorite(A);
    expect(useGuidelineChangesStore.getState().isFavorite(A)).toBe(false);
    expect(useGuidelineChangesStore.getState().favoriteDiffs).toEqual([]);
  });

  it('removeFavorite is a no-op for an id not favorited', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    const before = useGuidelineChangesStore.getState().favoriteDiffs;
    useGuidelineChangesStore.getState().removeFavorite(B);
    const after = useGuidelineChangesStore.getState().favoriteDiffs;
    expect(after).toBe(before);
  });

  it('keeps other favorites when removing one', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    useGuidelineChangesStore.getState().addFavorite(B);
    useGuidelineChangesStore.getState().removeFavorite(A);
    expect(useGuidelineChangesStore.getState().favoriteDiffs).toEqual([B]);
  });
});

// ---------------------------------------------------------------------------
// independence of viewed vs favorite slices
// ---------------------------------------------------------------------------

describe('slice independence', () => {
  it('marking viewed does not affect favorites', () => {
    useGuidelineChangesStore.getState().markViewed(A);
    expect(useGuidelineChangesStore.getState().isFavorite(A)).toBe(false);
  });

  it('adding favorite does not affect viewed state', () => {
    useGuidelineChangesStore.getState().addFavorite(A);
    expect(useGuidelineChangesStore.getState().isViewed(A)).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// persist config
// ---------------------------------------------------------------------------

describe('persist config', () => {
  it('uses storage key "go.guidelineChanges.v1"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name = (useGuidelineChangesStore as any).persist?.getOptions?.()?.name
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? (useGuidelineChangesStore as any)._name;
    expect(String(name ?? '')).toBe('go.guidelineChanges.v1');
  });

  it('persisted slice contains only viewedDiffs + favoriteDiffs', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = (useGuidelineChangesStore as any).persist?.getOptions?.();
    const partialize = options?.partialize;
    expect(typeof partialize).toBe('function');
    useGuidelineChangesStore.setState({ viewedDiffs: [A], favoriteDiffs: [B] });
    const slice = partialize(useGuidelineChangesStore.getState());
    expect(Object.keys(slice).sort()).toEqual(['favoriteDiffs', 'viewedDiffs']);
    expect(slice.viewedDiffs).toEqual([A]);
    expect(slice.favoriteDiffs).toEqual([B]);
  });
});
