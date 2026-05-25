/**
 * PP01 — paperRecommendations Zustand store 단위 테스트
 *
 * Store owns:
 *   - savedPmids: string[] (persisted via AsyncStorage)
 *   - cachedPapers: Record<string, RecommendedPaper[]> (ephemeral)
 *   - lastFetched: Record<string, number> (ephemeral)
 *
 * Paper fetching itself is handled by TanStack Query in the screen;
 * this store only manages bookmarks and caching state.
 */

jest.mock('react-native-url-polyfill/auto', () => {});

jest.mock('@/lib/paperRecommendations', () => ({
  getRecommendedPapers: jest.fn(),
}));

import { usePaperRecommendationsStore } from '../paperRecommendations';
import type { RecommendedPaper } from '@/lib/paperRecommendations';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeRecommendedPaper(pmid: string): RecommendedPaper {
  return {
    pmid,
    title: `Test paper ${pmid}`,
    authors: 'Kim DY, Park JH',
    journal: 'N Engl J Med',
    year: 2026,
    source: 'N Engl J Med. 2026;394(1):1-10',
    doi: `10.1056/test-${pmid}`,
    impactFactor: 96.2,
    pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    relevanceReason: '내과 최신 문헌 — N Engl J Med 2026',
    specialtyCode: 'im',
  };
}

function resetStore() {
  usePaperRecommendationsStore.setState({
    savedPmids: [],
    cachedPapers: {},
    lastFetched: {},
  });
}

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// 1. Initial state
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('savedPmids 비어있음', () => {
    expect(usePaperRecommendationsStore.getState().savedPmids).toEqual([]);
  });

  test('cachedPapers 비어있음', () => {
    expect(usePaperRecommendationsStore.getState().cachedPapers).toEqual({});
  });

  test('lastFetched 비어있음', () => {
    expect(usePaperRecommendationsStore.getState().lastFetched).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// 2. savePaper
// ---------------------------------------------------------------------------

describe('savePaper', () => {
  test('pmid 추가됨', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    expect(usePaperRecommendationsStore.getState().savedPmids).toContain('pmid-001');
  });

  test('여러 pmid 저장', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    usePaperRecommendationsStore.getState().savePaper('pmid-002');
    const { savedPmids } = usePaperRecommendationsStore.getState();
    expect(savedPmids).toContain('pmid-001');
    expect(savedPmids).toContain('pmid-002');
  });

  test('중복 저장 idempotent — 한 번만 포함', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    const count = usePaperRecommendationsStore.getState().savedPmids.filter(
      (id) => id === 'pmid-001',
    ).length;
    expect(count).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 3. unsavePaper
// ---------------------------------------------------------------------------

describe('unsavePaper', () => {
  test('저장 후 제거됨', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    usePaperRecommendationsStore.getState().unsavePaper('pmid-001');
    expect(usePaperRecommendationsStore.getState().savedPmids).not.toContain('pmid-001');
  });

  test('다른 저장된 pmid 유지', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    usePaperRecommendationsStore.getState().savePaper('pmid-002');
    usePaperRecommendationsStore.getState().unsavePaper('pmid-001');
    const { savedPmids } = usePaperRecommendationsStore.getState();
    expect(savedPmids).not.toContain('pmid-001');
    expect(savedPmids).toContain('pmid-002');
  });

  test('존재하지 않는 pmid unsave — 오류 없음', () => {
    expect(() => {
      usePaperRecommendationsStore.getState().unsavePaper('nonexistent');
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 4. isSaved
// ---------------------------------------------------------------------------

describe('isSaved', () => {
  test('저장된 pmid → true', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-001');
    expect(usePaperRecommendationsStore.getState().isSaved('pmid-001')).toBe(true);
  });

  test('저장되지 않은 pmid → false', () => {
    expect(usePaperRecommendationsStore.getState().isSaved('pmid-999')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 5. cachedPapers
// ---------------------------------------------------------------------------

describe('cachedPapers', () => {
  test('setCachedPapers 로 분과별 캐시 저장', () => {
    const papers = [makeRecommendedPaper('pmid-001'), makeRecommendedPaper('pmid-002')];
    usePaperRecommendationsStore.getState().setCachedPapers('im', papers);
    expect(usePaperRecommendationsStore.getState().getCachedPapers('im')).toHaveLength(2);
  });

  test('getCachedPapers 미저장 분과 → 빈 배열', () => {
    expect(usePaperRecommendationsStore.getState().getCachedPapers('sx')).toEqual([]);
  });

  test('setCachedPapers 덮어쓰기', () => {
    const papers1 = [makeRecommendedPaper('pmid-001')];
    const papers2 = [makeRecommendedPaper('pmid-002'), makeRecommendedPaper('pmid-003')];
    usePaperRecommendationsStore.getState().setCachedPapers('im', papers1);
    usePaperRecommendationsStore.getState().setCachedPapers('im', papers2);
    const cached = usePaperRecommendationsStore.getState().getCachedPapers('im');
    expect(cached).toHaveLength(2);
    expect(cached[0].pmid).toBe('pmid-002');
  });

  test('setCachedPapers lastFetched 타임스탬프 설정', () => {
    const before = Date.now();
    usePaperRecommendationsStore.getState().setCachedPapers('er', []);
    const after = Date.now();
    const ts = usePaperRecommendationsStore.getState().lastFetched['er'];
    expect(ts).toBeGreaterThanOrEqual(before);
    expect(ts).toBeLessThanOrEqual(after);
  });

  test('분과별 독립 저장', () => {
    usePaperRecommendationsStore.getState().setCachedPapers('im', [makeRecommendedPaper('im-1')]);
    usePaperRecommendationsStore.getState().setCachedPapers('sx', [makeRecommendedPaper('sx-1')]);
    expect(usePaperRecommendationsStore.getState().getCachedPapers('im')).toHaveLength(1);
    expect(usePaperRecommendationsStore.getState().getCachedPapers('sx')).toHaveLength(1);
    expect(usePaperRecommendationsStore.getState().getCachedPapers('im')[0].pmid).toBe('im-1');
  });
});

// ---------------------------------------------------------------------------
// 6. Round-trip
// ---------------------------------------------------------------------------

describe('save/unsave round-trip', () => {
  test('save → unsave → savedPmids 에 미포함', () => {
    usePaperRecommendationsStore.getState().savePaper('pmid-rt');
    usePaperRecommendationsStore.getState().unsavePaper('pmid-rt');
    expect(usePaperRecommendationsStore.getState().isSaved('pmid-rt')).toBe(false);
  });

  test('getSavedPmids 반환 일관성', () => {
    usePaperRecommendationsStore.getState().savePaper('a');
    usePaperRecommendationsStore.getState().savePaper('b');
    const pmids = usePaperRecommendationsStore.getState().getSavedPmids();
    expect(pmids).toContain('a');
    expect(pmids).toContain('b');
    expect(pmids).toHaveLength(2);
  });
});
