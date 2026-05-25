/**
 * DR07 — feeCodes store 단위 테스트
 *
 * 검증 항목:
 *   - 초기 상태: bookmarkedCodes=[], recentSearches=[]
 *   - addBookmark: 코드 ID 추가
 *   - addBookmark: 이미 존재하는 ID 재추가 시 중복 없음 (idempotent)
 *   - removeBookmark: 코드 ID 제거
 *   - removeBookmark: 존재하지 않는 ID 제거 시 오류 없음
 *   - isBookmarked: 북마크 여부 확인
 *   - addRecentSearch: 검색어 추가
 *   - addRecentSearch: 빈 문자열 무시
 *   - addRecentSearch: 공백만 있는 문자열 무시
 *   - addRecentSearch: 동일 검색어 재추가 시 맨 앞으로 이동, 중복 없음
 *   - addRecentSearch: 최대 10개 유지
 *   - getRecentSearches: 목록 반환
 *   - persist key 확인
 */

import { useFeeCodesStore } from '../feeCodes';

// ---------------------------------------------------------------------------
// Reset store state before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useFeeCodesStore.setState({
    bookmarkedCodes: [],
    recentSearches: [],
  });
});

// ---------------------------------------------------------------------------
// 초기 상태
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  it('bookmarkedCodes 가 빈 배열', () => {
    const { bookmarkedCodes } = useFeeCodesStore.getState();
    expect(bookmarkedCodes).toEqual([]);
  });

  it('recentSearches 가 빈 배열', () => {
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// addBookmark
// ---------------------------------------------------------------------------

describe('addBookmark', () => {
  it('새 코드 ID 북마크 추가', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    const { bookmarkedCodes } = useFeeCodesStore.getState();
    expect(bookmarkedCodes).toContain('fc-001');
  });

  it('여러 코드 ID 북마크 추가 가능', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    useFeeCodesStore.getState().addBookmark('fc-016');
    const { bookmarkedCodes } = useFeeCodesStore.getState();
    expect(bookmarkedCodes).toContain('fc-001');
    expect(bookmarkedCodes).toContain('fc-016');
    expect(bookmarkedCodes).toHaveLength(2);
  });

  it('이미 존재하는 ID 재추가 시 중복 없음 (idempotent)', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    useFeeCodesStore.getState().addBookmark('fc-001');
    const { bookmarkedCodes } = useFeeCodesStore.getState();
    const count = bookmarkedCodes.filter((id) => id === 'fc-001').length;
    expect(count).toBe(1);
  });

  it('idempotent 호출 시 배열 참조 동일', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    const before = useFeeCodesStore.getState().bookmarkedCodes;
    useFeeCodesStore.getState().addBookmark('fc-001');
    const after = useFeeCodesStore.getState().bookmarkedCodes;
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// removeBookmark
// ---------------------------------------------------------------------------

describe('removeBookmark', () => {
  it('북마크된 코드 ID 제거', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    useFeeCodesStore.getState().addBookmark('fc-016');
    useFeeCodesStore.getState().removeBookmark('fc-001');
    const { bookmarkedCodes } = useFeeCodesStore.getState();
    expect(bookmarkedCodes).not.toContain('fc-001');
    expect(bookmarkedCodes).toContain('fc-016');
  });

  it('존재하지 않는 ID 제거 시 오류 없음', () => {
    expect(() => {
      useFeeCodesStore.getState().removeBookmark('nonexistent');
    }).not.toThrow();
  });

  it('제거 후 목록 길이 감소', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    useFeeCodesStore.getState().addBookmark('fc-016');
    useFeeCodesStore.getState().removeBookmark('fc-001');
    expect(useFeeCodesStore.getState().bookmarkedCodes).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// isBookmarked
// ---------------------------------------------------------------------------

describe('isBookmarked', () => {
  it('북마크된 ID 에 true 반환', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    expect(useFeeCodesStore.getState().isBookmarked('fc-001')).toBe(true);
  });

  it('북마크되지 않은 ID 에 false 반환', () => {
    expect(useFeeCodesStore.getState().isBookmarked('fc-001')).toBe(false);
  });

  it('제거 후 false 반환', () => {
    useFeeCodesStore.getState().addBookmark('fc-001');
    useFeeCodesStore.getState().removeBookmark('fc-001');
    expect(useFeeCodesStore.getState().isBookmarked('fc-001')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// addRecentSearch
// ---------------------------------------------------------------------------

describe('addRecentSearch', () => {
  it('검색어 추가', () => {
    useFeeCodesStore.getState().addRecentSearch('CBC');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toContain('CBC');
  });

  it('최근 추가 항목이 맨 앞', () => {
    useFeeCodesStore.getState().addRecentSearch('CBC');
    useFeeCodesStore.getState().addRecentSearch('CT');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches[0]).toBe('CT');
  });

  it('빈 문자열 무시', () => {
    useFeeCodesStore.getState().addRecentSearch('');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toHaveLength(0);
  });

  it('공백만 있는 문자열 무시', () => {
    useFeeCodesStore.getState().addRecentSearch('   ');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toHaveLength(0);
  });

  it('동일 검색어 재추가 시 맨 앞으로 이동, 중복 없음', () => {
    useFeeCodesStore.getState().addRecentSearch('CBC');
    useFeeCodesStore.getState().addRecentSearch('CT');
    useFeeCodesStore.getState().addRecentSearch('CBC');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toHaveLength(2);
    expect(recentSearches[0]).toBe('CBC');
  });

  it('최대 10개 유지 — 초과 시 오래된 항목 제거', () => {
    const terms = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
    for (const t of terms) {
      useFeeCodesStore.getState().addRecentSearch(t);
    }
    expect(useFeeCodesStore.getState().recentSearches).toHaveLength(10);

    // 11번째 추가
    useFeeCodesStore.getState().addRecentSearch('k');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches).toHaveLength(10);
    // 가장 최근 항목이 맨 앞
    expect(recentSearches[0]).toBe('k');
  });

  it('공백 트리밍 후 추가', () => {
    useFeeCodesStore.getState().addRecentSearch('  CBC  ');
    const { recentSearches } = useFeeCodesStore.getState();
    expect(recentSearches[0]).toBe('CBC');
  });
});

// ---------------------------------------------------------------------------
// getRecentSearches
// ---------------------------------------------------------------------------

describe('getRecentSearches', () => {
  it('빈 상태에서 빈 배열 반환', () => {
    const result = useFeeCodesStore.getState().getRecentSearches();
    expect(result).toEqual([]);
  });

  it('추가 후 목록 반환', () => {
    useFeeCodesStore.getState().addRecentSearch('CBC');
    useFeeCodesStore.getState().addRecentSearch('CT');
    const result = useFeeCodesStore.getState().getRecentSearches();
    expect(result).toHaveLength(2);
    expect(result[0]).toBe('CT');
  });
});

// ---------------------------------------------------------------------------
// persist key
// ---------------------------------------------------------------------------

describe('persist key', () => {
  it('storage key 가 "go.feeCodes.v1"', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name =
      (useFeeCodesStore as any).persist?.getOptions?.()?.name ??
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (useFeeCodesStore as any)._name;
    expect(String(name ?? '')).toBe('go.feeCodes.v1');
  });
});
