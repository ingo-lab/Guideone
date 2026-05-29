/**
 * CT01 — clinicalTips Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — 필터 'all', 빈 검색어, 빈 helpfulVotes
 *   2. getFilteredTips() — 필터 없이 전체 시드 데이터 반환
 *   3. getFilteredTips() — specialty 필터로 정확한 서브셋 반환
 *   4. getFilteredTips() — category 필터로 정확한 서브셋 반환
 *   5. getFilteredTips() — specialty + category 복합 필터 (교집합)
 *   6. searchQuery — title 매칭
 *   7. searchQuery — body 매칭
 *   8. searchQuery — 빈 쿼리 전체 반환
 *   9. toggleHelpful — isHelpful 상태 토글
 *  10. getHelpfulCount — 투표 전/후 count 반영
 *  11. toggleHelpful — 두 번 호출 시 toggle off
 *  12. setSpecialtyFilter / setCategoryFilter / setSearchQuery 상태 반영
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { useClinicalTipsStore } from '../clinicalTips';
import { CLINICAL_TIPS } from '../../data/clinicalTips';

// ---------------------------------------------------------------------------
// Store reset helper — reset only persistent/transient state, not methods
// ---------------------------------------------------------------------------

function resetStore() {
  useClinicalTipsStore.setState((state) => ({
    ...state,
    specialtyFilter: 'all',
    categoryFilter: 'all',
    searchQuery: '',
    helpfulVotes: {},
  }));
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// 1. Initial state
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('specialtyFilter 초기값은 "all"', () => {
    expect(useClinicalTipsStore.getState().specialtyFilter).toBe('all');
  });

  test('categoryFilter 초기값은 "all"', () => {
    expect(useClinicalTipsStore.getState().categoryFilter).toBe('all');
  });

  test('searchQuery 초기값은 빈 문자열', () => {
    expect(useClinicalTipsStore.getState().searchQuery).toBe('');
  });

  test('helpfulVotes 초기값은 빈 객체', () => {
    const { helpfulVotes } = useClinicalTipsStore.getState();
    expect(Object.keys(helpfulVotes)).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 2. getFilteredTips — no filter returns all seed data
// ---------------------------------------------------------------------------

describe('getFilteredTips — 필터 없음', () => {
  test('specialty=all, category=all 이면 전체 시드 데이터 반환', () => {
    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered.length).toBe(CLINICAL_TIPS.length);
    expect(filtered.length).toBeGreaterThan(0);
  });

  test('빈 searchQuery 이면 전체 시드 데이터 반환', () => {
    useClinicalTipsStore.getState().setSearchQuery('');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered.length).toBe(CLINICAL_TIPS.length);
  });

  test('결과가 helpfulCount 내림차순 정렬됨', () => {
    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    for (let i = 1; i < filtered.length; i++) {
      expect(filtered[i - 1].helpfulCount).toBeGreaterThanOrEqual(filtered[i].helpfulCount);
    }
  });
});

// ---------------------------------------------------------------------------
// 3. getFilteredTips — specialty filter
// ---------------------------------------------------------------------------

describe('getFilteredTips — specialty 필터', () => {
  test('specialty "im" 필터 적용 시 내과 tips 만 반환', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('im');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((tip) => {
      expect(tip.specialty).toBe('im');
    });
  });

  test('specialty "er" 필터 적용 시 응급 tips 만 반환', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('er');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((tip) => {
      expect(tip.specialty).toBe('er');
    });
  });

  test('setSpecialtyFilter("all") 호출 시 전체 반환', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('im');
    useClinicalTipsStore.getState().setSpecialtyFilter('all');

    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered.length).toBe(CLINICAL_TIPS.length);
  });
});

// ---------------------------------------------------------------------------
// 4. getFilteredTips — category filter
// ---------------------------------------------------------------------------

describe('getFilteredTips — category 필터', () => {
  test('category "pearl" 필터 적용 시 pearl tips 만 반환', () => {
    useClinicalTipsStore.getState().setCategoryFilter('pearl');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((tip) => {
      expect(tip.category).toBe('pearl');
    });
  });

  test('category "pitfall" 필터 적용 시 pitfall tips 만 반환', () => {
    useClinicalTipsStore.getState().setCategoryFilter('pitfall');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((tip) => {
      expect(tip.category).toBe('pitfall');
    });
  });

  test('setCategoryFilter("all") 호출 시 전체 반환', () => {
    useClinicalTipsStore.getState().setCategoryFilter('pearl');
    useClinicalTipsStore.getState().setCategoryFilter('all');

    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered.length).toBe(CLINICAL_TIPS.length);
  });
});

// ---------------------------------------------------------------------------
// 5. getFilteredTips — combined specialty + category filter
// ---------------------------------------------------------------------------

describe('getFilteredTips — specialty + category 복합 필터', () => {
  test('두 필터 모두 적용 시 교집합만 반환', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('im');
    useClinicalTipsStore.getState().setCategoryFilter('pearl');

    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    filtered.forEach((tip) => {
      expect(tip.specialty).toBe('im');
      expect(tip.category).toBe('pearl');
    });
  });

  test('교집합이 비어있으면 빈 배열 반환', () => {
    // "anes" + "pitfall" 조합이 없다고 가정 (시드 데이터 기준)
    // 대신 매우 제한적인 조합을 확인
    const allFiltered = CLINICAL_TIPS.filter(
      (t) => t.specialty === 'anes' && t.category === 'pitfall',
    );
    if (allFiltered.length > 0) {
      // 이 조합이 있으면 테스트 skip
      return;
    }

    useClinicalTipsStore.getState().setSpecialtyFilter('anes');
    useClinicalTipsStore.getState().setCategoryFilter('pitfall');

    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// 6–8. searchQuery
// ---------------------------------------------------------------------------

describe('getFilteredTips — searchQuery 검색 기능', () => {
  test('빈 쿼리 → 전체 tips 반환', () => {
    useClinicalTipsStore.getState().setSearchQuery('');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered.length).toBe(CLINICAL_TIPS.length);
  });

  test('title 에 포함된 단어로 검색 → 해당 tip 포함됨', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const targetTip = CLINICAL_TIPS[0];
    // Use a 4-char slice of the title as query
    const query = targetTip.title.slice(0, 4).trim();
    if (!query) return;

    useClinicalTipsStore.getState().setSearchQuery(query);
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    const hasMatch = filtered.some((t) => t.id === targetTip.id);
    expect(hasMatch).toBe(true);
  });

  test('body 에 포함된 단어로 검색 → 해당 tip 포함됨', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const targetTip = CLINICAL_TIPS[0];
    const bodyFragment = targetTip.body.slice(10, 15).trim();
    if (!bodyFragment) return;

    useClinicalTipsStore.getState().setSearchQuery(bodyFragment);
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    const hasMatch = filtered.some((t) => t.id === targetTip.id);
    expect(hasMatch).toBe(true);
  });

  test('매칭 없는 쿼리 → 빈 배열', () => {
    useClinicalTipsStore.getState().setSearchQuery('ZZZNOMATCH999XYZABC');
    const filtered = useClinicalTipsStore.getState().getFilteredTips();
    expect(filtered).toHaveLength(0);
  });

  test('relatedGuidelineKeywords 에 포함된 단어로 검색 가능', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const targetTip = CLINICAL_TIPS.find((t) => t.relatedGuidelineKeywords.length > 0);
    if (!targetTip) return;

    const keyword = targetTip.relatedGuidelineKeywords[0].slice(0, 3).trim();
    if (!keyword) return;

    useClinicalTipsStore.getState().setSearchQuery(keyword);
    const filtered = useClinicalTipsStore.getState().getFilteredTips();

    const hasMatch = filtered.some((t) => t.id === targetTip.id);
    expect(hasMatch).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 9–11. toggleHelpful
// ---------------------------------------------------------------------------

describe('toggleHelpful — 투표 기능', () => {
  test('toggleHelpful 호출 후 isHelpful(id) 가 true', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const tip = CLINICAL_TIPS[0];
    useClinicalTipsStore.getState().toggleHelpful(tip.id);

    expect(useClinicalTipsStore.getState().isHelpful(tip.id)).toBe(true);
  });

  test('getHelpfulCount — 투표 후 시드 count + 1 반환', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const tip = CLINICAL_TIPS[0];
    const before = useClinicalTipsStore.getState().getHelpfulCount(tip);

    useClinicalTipsStore.getState().toggleHelpful(tip.id);

    const after = useClinicalTipsStore.getState().getHelpfulCount(tip);
    expect(after).toBe(before + 1);
  });

  test('두 번째 toggleHelpful 호출 시 isHelpful(id) 가 false 로 복원', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const tip = CLINICAL_TIPS[0];
    useClinicalTipsStore.getState().toggleHelpful(tip.id); // on
    useClinicalTipsStore.getState().toggleHelpful(tip.id); // off

    expect(useClinicalTipsStore.getState().isHelpful(tip.id)).toBe(false);
  });

  test('두 번째 toggleHelpful 후 getHelpfulCount 가 시드 count 로 복원', () => {
    if (CLINICAL_TIPS.length === 0) return;

    const tip = CLINICAL_TIPS[0];
    const original = useClinicalTipsStore.getState().getHelpfulCount(tip);

    useClinicalTipsStore.getState().toggleHelpful(tip.id); // on
    useClinicalTipsStore.getState().toggleHelpful(tip.id); // off

    const final = useClinicalTipsStore.getState().getHelpfulCount(tip);
    expect(final).toBe(original);
  });

  test('다른 두 tips 에 각각 투표 — 각자 독립적으로 반영', () => {
    if (CLINICAL_TIPS.length < 2) return;

    const tipA = CLINICAL_TIPS[0];
    const tipB = CLINICAL_TIPS[1];
    const beforeA = useClinicalTipsStore.getState().getHelpfulCount(tipA);
    const beforeB = useClinicalTipsStore.getState().getHelpfulCount(tipB);

    useClinicalTipsStore.getState().toggleHelpful(tipA.id);
    useClinicalTipsStore.getState().toggleHelpful(tipB.id);

    expect(useClinicalTipsStore.getState().getHelpfulCount(tipA)).toBe(beforeA + 1);
    expect(useClinicalTipsStore.getState().getHelpfulCount(tipB)).toBe(beforeB + 1);
  });
});

// ---------------------------------------------------------------------------
// 12. setter actions — state updates
// ---------------------------------------------------------------------------

describe('setter actions — 상태 반영', () => {
  test('setSpecialtyFilter("im") 후 specialtyFilter 가 "im"', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('im');
    expect(useClinicalTipsStore.getState().specialtyFilter).toBe('im');
  });

  test('setSpecialtyFilter("all") 후 specialtyFilter 가 "all"', () => {
    useClinicalTipsStore.getState().setSpecialtyFilter('im');
    useClinicalTipsStore.getState().setSpecialtyFilter('all');
    expect(useClinicalTipsStore.getState().specialtyFilter).toBe('all');
  });

  test('setCategoryFilter("pearl") 후 categoryFilter 가 "pearl"', () => {
    useClinicalTipsStore.getState().setCategoryFilter('pearl');
    expect(useClinicalTipsStore.getState().categoryFilter).toBe('pearl');
  });

  test('setCategoryFilter("all") 후 categoryFilter 가 "all"', () => {
    useClinicalTipsStore.getState().setCategoryFilter('pitfall');
    useClinicalTipsStore.getState().setCategoryFilter('all');
    expect(useClinicalTipsStore.getState().categoryFilter).toBe('all');
  });

  test('setSearchQuery("당뇨") 후 searchQuery 가 "당뇨"', () => {
    useClinicalTipsStore.getState().setSearchQuery('당뇨');
    expect(useClinicalTipsStore.getState().searchQuery).toBe('당뇨');
  });

  test('setSearchQuery("") 후 searchQuery 가 빈 문자열', () => {
    useClinicalTipsStore.getState().setSearchQuery('무언가');
    useClinicalTipsStore.getState().setSearchQuery('');
    expect(useClinicalTipsStore.getState().searchQuery).toBe('');
  });
});
