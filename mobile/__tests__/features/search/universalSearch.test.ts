/**
 * @jest-environment jsdom
 *
 * UX02 — universalSearch unit tests
 *
 * Covers:
 *   - Empty query returns recent items (capped at 12)
 *   - Query "고혈압" returns guidelines + related cards (via searchEngine)
 *   - Query "CHADS" returns score result
 *   - Query "MELD" returns calc result
 *   - Results always capped at 12
 *   - Returns empty array when truly no match (gibberish query)
 *   - Score + calc types present in registry
 *   - Deduplication: same id only appears once
 */

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

// react-native
jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
}));

// expo-router
jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

// searchEngine — return empty array by default; tests that need hits override per-test
jest.mock('../../../src/features/search/searchEngine', () => ({
  searchAll: jest.fn(() => []),
  buildSearchIndex: jest.fn(),
  searchEngineStats: jest.fn(() => ({ ready: false, docCount: 0 })),
}));

// bookmarks store — empty by default
jest.mock('../../../src/stores/bookmarks', () => ({
  useBookmarksStore: {
    getState: jest.fn(() => ({
      top20: jest.fn(() => []),
      search: jest.fn(() => []),
    })),
  },
}));

// srCards store — empty by default
jest.mock('../../../src/stores/srCards', () => ({
  useSrCardsStore: {
    getState: jest.fn(() => ({
      cards: {},
    })),
  },
}));

// ---------------------------------------------------------------------------
// Import under test (after mocks)
// ---------------------------------------------------------------------------

import { universalSearch, type UniversalResult } from '../../../src/features/search/universalSearch';
import { searchAll } from '../../../src/features/search/searchEngine';
import { useBookmarksStore } from '../../../src/stores/bookmarks';
import { useSrCardsStore } from '../../../src/stores/srCards';

const mockSearchAll = searchAll as jest.Mock;
const mockBookmarks = useBookmarksStore as unknown as { getState: jest.Mock };
const mockSrCards = useSrCardsStore as unknown as { getState: jest.Mock };

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function makeGuidelineHit(id: string, titleKo: string, score = 15): object {
  return {
    id,
    docType: 'guideline',
    titleKo,
    subtitle: '대한순환기학회 · 2023',
    score,
    societyNameKo: '대한순환기학회',
    officialUrl: `https://example.com/${id}`,
  };
}

// ---------------------------------------------------------------------------
// 1. Empty query
// ---------------------------------------------------------------------------

describe('empty query', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('returns an array (not null/undefined)', () => {
    const results = universalSearch('');
    expect(Array.isArray(results)).toBe(true);
  });

  it('returns no more than 12 items', () => {
    const results = universalSearch('');
    expect(results.length).toBeLessThanOrEqual(12);
  });

  it('does not call searchAll (no guideline search on empty query)', () => {
    universalSearch('');
    expect(mockSearchAll).not.toHaveBeenCalled();
  });

  it('includes top calcs in default items', () => {
    const results = universalSearch('');
    const calcItems = results.filter((r) => r.type === 'calc');
    expect(calcItems.length).toBeGreaterThan(0);
  });

  it('includes recent bookmarks when present', () => {
    mockBookmarks.getState.mockReturnValue({
      top20: () => [
        {
          id: 'bm1',
          targetType: 'card',
          targetId: 'stemi-1',
          titleSnapshot: 'STEMI 진단 기준',
          categorySnapshot: 'STEMI',
          createdAt: Date.now(),
          lastAccessedAt: Date.now(),
          accessCount: 5,
        },
      ],
      search: () => [],
    });

    const results = universalSearch('');
    const bookmarkItems = results.filter((r) => r.type === 'bookmark');
    expect(bookmarkItems.length).toBeGreaterThanOrEqual(1);
    expect(bookmarkItems[0].title).toBe('STEMI 진단 기준');
  });

  it('includes recent SR cards when present', () => {
    const now = Date.now();
    mockSrCards.getState.mockReturnValue({
      cards: {
        'sr-1': {
          id: 'sr-1',
          cardType: 'guideline',
          refId: 'stemi',
          front: 'STEMI의 ST 상승 기준은?',
          back: '2mm in V1-V3, 1mm in other leads',
          stability: 1,
          difficulty: 0.3,
          reps: 2,
          lapses: 0,
          state: 'review',
          lastReview: now,
          nextReview: now + 86400000,
          createdAt: now,
        },
      },
    });

    const results = universalSearch('');
    const noteItems = results.filter((r) => r.type === 'note');
    expect(noteItems.length).toBeGreaterThanOrEqual(1);
    expect(noteItems[0].title).toBe('STEMI의 ST 상승 기준은?');
  });
});

// ---------------------------------------------------------------------------
// 2. Query "고혈압" — guidelines + cards
// ---------------------------------------------------------------------------

describe('query "고혈압"', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([
      makeGuidelineHit('htn-guideline-2022', '고혈압 진료지침 2022', 18),
      {
        id: 'htn-card-1',
        docType: 'card',
        titleKo: '고혈압 진단 기준',
        subtitle: 'STEMI 카드 · 진단',
        score: 12,
      },
    ]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('calls searchAll with the query', () => {
    universalSearch('고혈압');
    expect(mockSearchAll).toHaveBeenCalledWith('고혈압');
  });

  it('returns guideline results', () => {
    const results = universalSearch('고혈압');
    const guidelineItems = results.filter((r) => r.type === 'guideline');
    expect(guidelineItems.length).toBeGreaterThanOrEqual(1);
    expect(guidelineItems[0].title).toBe('고혈압 진료지침 2022');
  });

  it('returns card results', () => {
    const results = universalSearch('고혈압');
    const cardItems = results.filter((r) => r.type === 'card');
    expect(cardItems.length).toBeGreaterThanOrEqual(1);
  });

  it('results have correct href for guidelines', () => {
    const results = universalSearch('고혈압');
    const guideline = results.find((r) => r.type === 'guideline');
    // Guidelines open the search screen (external link via search.tsx)
    expect(guideline?.href).toBe('/search');
  });

  it('results have correct href for cards', () => {
    const results = universalSearch('고혈압');
    const card = results.find((r) => r.type === 'card');
    expect(card?.href).toContain('htn-card-1');
  });
});

// ---------------------------------------------------------------------------
// 3. Query "CHADS" — score result
// ---------------------------------------------------------------------------

describe('query "CHADS"', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('returns at least one score result', () => {
    const results = universalSearch('CHADS');
    const scoreItems = results.filter((r) => r.type === 'score');
    expect(scoreItems.length).toBeGreaterThanOrEqual(1);
  });

  it('CHA2DS2-VASc score is found', () => {
    const results = universalSearch('CHADS');
    const chads = results.find(
      (r) => r.type === 'score' && r.id.includes('chads'),
    );
    expect(chads).toBeDefined();
  });

  it('score href points to /scores/:code', () => {
    const results = universalSearch('CHADS');
    const score = results.find((r) => r.type === 'score');
    expect(score?.href).toMatch(/^\/scores\//);
  });
});

// ---------------------------------------------------------------------------
// 4. Query "MELD" — calc result
// ---------------------------------------------------------------------------

describe('query "MELD"', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('returns at least one calc result', () => {
    const results = universalSearch('MELD');
    const calcItems = results.filter((r) => r.type === 'calc');
    expect(calcItems.length).toBeGreaterThanOrEqual(1);
  });

  it('calc href points to /calc/:code', () => {
    const results = universalSearch('MELD');
    const calc = results.find((r) => r.type === 'calc');
    expect(calc?.href).toMatch(/^\/calc\//);
  });
});

// ---------------------------------------------------------------------------
// 5. Results capped at 12
// ---------------------------------------------------------------------------

describe('result cap', () => {
  beforeEach(() => {
    // Return many guideline hits to force the cap
    const manyHits = Array.from({ length: 20 }, (_, i) =>
      makeGuidelineHit(`guideline-${i}`, `가이드라인 ${i}`, 10 + i),
    );
    mockSearchAll.mockReturnValue(manyHits);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('never returns more than 12 results', () => {
    const results = universalSearch('검색');
    expect(results.length).toBeLessThanOrEqual(12);
  });
});

// ---------------------------------------------------------------------------
// 6. Gibberish query → empty results
// ---------------------------------------------------------------------------

describe('gibberish query', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('returns empty array for non-matching query', () => {
    const results = universalSearch('zzz_no_match_xyzzy_1234');
    expect(results).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 7. Result shape
// ---------------------------------------------------------------------------

describe('result shape', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([makeGuidelineHit('g1', '심방세동 진료지침', 15)]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('every result has required fields', () => {
    const results = universalSearch('심방세동');
    for (const r of results) {
      expect(typeof r.type).toBe('string');
      expect(typeof r.id).toBe('string');
      expect(typeof r.title).toBe('string');
      expect(typeof r.href).toBe('string');
      expect(typeof r.score).toBe('number');
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(1);
    }
  });

  it('results are sorted by score descending', () => {
    const results = universalSearch('심방세동');
    for (let i = 0; i < results.length - 1; i++) {
      expect(results[i].score).toBeGreaterThanOrEqual(results[i + 1].score);
    }
  });
});

// ---------------------------------------------------------------------------
// 8. Deduplication
// ---------------------------------------------------------------------------

describe('deduplication', () => {
  beforeEach(() => {
    // Return the same guideline hit twice
    const hit = makeGuidelineHit('dup-1', '중복 가이드라인', 15);
    mockSearchAll.mockReturnValue([hit, hit]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('de-duplicates results with the same id', () => {
    const results = universalSearch('중복');
    const ids = results.map((r) => r.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ---------------------------------------------------------------------------
// 9. Static shortcuts
// ---------------------------------------------------------------------------

describe('static shortcuts', () => {
  beforeEach(() => {
    mockSearchAll.mockReturnValue([]);
    mockBookmarks.getState.mockReturnValue({
      top20: () => [],
      search: () => [],
    });
    mockSrCards.getState.mockReturnValue({ cards: {} });
  });

  it('query "계산기" returns shortcut result', () => {
    const results = universalSearch('계산기');
    const shortcuts = results.filter((r) => r.type === 'shortcut');
    expect(shortcuts.length).toBeGreaterThanOrEqual(1);
  });

  it('query "페이징" returns paging inbox shortcut', () => {
    const results = universalSearch('페이징');
    const paging = results.find(
      (r) => r.type === 'shortcut' && r.href === '/paging/inbox',
    );
    expect(paging).toBeDefined();
  });
});
