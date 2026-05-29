/**
 * DR05 — patientExplanations Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — favorites 빈 배열, recentlyViewed 빈 배열
 *   2. addFavorite — favorites 에 추가
 *   3. addFavorite — 중복 추가 무시
 *   4. removeFavorite — favorites 에서 제거
 *   5. isFavorite — true/false 반환
 *   6. addRecentlyViewed — recentlyViewed 에 추가
 *   7. addRecentlyViewed — 기존 항목이면 맨 앞으로 이동
 *   8. addRecentlyViewed — 최대 20개 유지
 *   9. getRecentlyViewed — 현재 목록 반환
 *  10. 독립성 — favorites 와 recentlyViewed 상호 영향 없음
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { usePatientExplanationsStore } from '../patientExplanations';

// ---------------------------------------------------------------------------
// Store reset helper
// ---------------------------------------------------------------------------

function resetStore() {
  usePatientExplanationsStore.setState((state) => ({
    ...state,
    favorites: [],
    recentlyViewed: [],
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
  test('favorites 초기값은 빈 배열', () => {
    expect(usePatientExplanationsStore.getState().favorites).toEqual([]);
  });

  test('recentlyViewed 초기값은 빈 배열', () => {
    expect(usePatientExplanationsStore.getState().recentlyViewed).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. addFavorite
// ---------------------------------------------------------------------------

describe('addFavorite — 즐겨찾기 추가', () => {
  test('addFavorite 호출 후 favorites 에 id 가 포함됨', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    expect(usePatientExplanationsStore.getState().favorites).toContain('pe-001');
  });

  test('여러 id 추가 시 모두 포함됨', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().addFavorite('pe-002');
    usePatientExplanationsStore.getState().addFavorite('pe-003');

    const { favorites } = usePatientExplanationsStore.getState();
    expect(favorites).toContain('pe-001');
    expect(favorites).toContain('pe-002');
    expect(favorites).toContain('pe-003');
    expect(favorites).toHaveLength(3);
  });
});

// ---------------------------------------------------------------------------
// 3. addFavorite — 중복 무시
// ---------------------------------------------------------------------------

describe('addFavorite — 중복 추가 무시', () => {
  test('같은 id 를 두 번 추가해도 1개만 저장됨', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().addFavorite('pe-001');

    const { favorites } = usePatientExplanationsStore.getState();
    expect(favorites.filter((f) => f === 'pe-001')).toHaveLength(1);
  });

  test('같은 id 를 10번 추가해도 favorites.length 는 1', () => {
    for (let i = 0; i < 10; i++) {
      usePatientExplanationsStore.getState().addFavorite('pe-005');
    }
    expect(usePatientExplanationsStore.getState().favorites).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// 4. removeFavorite
// ---------------------------------------------------------------------------

describe('removeFavorite — 즐겨찾기 제거', () => {
  test('removeFavorite 호출 후 해당 id 가 favorites 에서 제거됨', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().removeFavorite('pe-001');

    expect(usePatientExplanationsStore.getState().favorites).not.toContain('pe-001');
  });

  test('여러 favorites 중 하나만 제거', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().addFavorite('pe-002');
    usePatientExplanationsStore.getState().addFavorite('pe-003');
    usePatientExplanationsStore.getState().removeFavorite('pe-002');

    const { favorites } = usePatientExplanationsStore.getState();
    expect(favorites).toContain('pe-001');
    expect(favorites).not.toContain('pe-002');
    expect(favorites).toContain('pe-003');
    expect(favorites).toHaveLength(2);
  });

  test('존재하지 않는 id 제거 시 에러 없이 무시됨', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    expect(() => {
      usePatientExplanationsStore.getState().removeFavorite('pe-999');
    }).not.toThrow();
    expect(usePatientExplanationsStore.getState().favorites).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// 5. isFavorite
// ---------------------------------------------------------------------------

describe('isFavorite — 즐겨찾기 여부 확인', () => {
  test('추가 전 isFavorite 는 false', () => {
    expect(usePatientExplanationsStore.getState().isFavorite('pe-001')).toBe(false);
  });

  test('addFavorite 후 isFavorite 는 true', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    expect(usePatientExplanationsStore.getState().isFavorite('pe-001')).toBe(true);
  });

  test('removeFavorite 후 isFavorite 는 false', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().removeFavorite('pe-001');
    expect(usePatientExplanationsStore.getState().isFavorite('pe-001')).toBe(false);
  });

  test('다른 id 에 대해 isFavorite 는 false', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    expect(usePatientExplanationsStore.getState().isFavorite('pe-002')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 6. addRecentlyViewed
// ---------------------------------------------------------------------------

describe('addRecentlyViewed — 최근 열람 추가', () => {
  test('addRecentlyViewed 후 recentlyViewed 에 id 포함됨', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    expect(usePatientExplanationsStore.getState().recentlyViewed).toContain('pe-001');
  });

  test('새 항목은 맨 앞(index 0)에 추가됨', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002');

    const { recentlyViewed } = usePatientExplanationsStore.getState();
    expect(recentlyViewed[0]).toBe('pe-002');
    expect(recentlyViewed[1]).toBe('pe-001');
  });
});

// ---------------------------------------------------------------------------
// 7. addRecentlyViewed — 기존 항목 맨 앞으로 이동
// ---------------------------------------------------------------------------

describe('addRecentlyViewed — 기존 항목 맨 앞으로 이동', () => {
  test('이미 있는 id 를 다시 추가하면 맨 앞으로 이동', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-003');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001'); // 다시 추가

    const { recentlyViewed } = usePatientExplanationsStore.getState();
    expect(recentlyViewed[0]).toBe('pe-001');
    // 중복 없어야 함
    expect(recentlyViewed.filter((r) => r === 'pe-001')).toHaveLength(1);
  });

  test('기존 항목 이동 후 전체 길이 변화 없음', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-003');
    const lenBefore = usePatientExplanationsStore.getState().recentlyViewed.length;

    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002'); // 이미 있음
    const lenAfter = usePatientExplanationsStore.getState().recentlyViewed.length;

    expect(lenAfter).toBe(lenBefore);
  });
});

// ---------------------------------------------------------------------------
// 8. addRecentlyViewed — 최대 20개
// ---------------------------------------------------------------------------

describe('addRecentlyViewed — 최대 20개 유지', () => {
  test('21개 추가 시 recentlyViewed.length 는 20', () => {
    for (let i = 1; i <= 21; i++) {
      usePatientExplanationsStore.getState().addRecentlyViewed(
        `pe-${String(i).padStart(3, '0')}`,
      );
    }
    expect(usePatientExplanationsStore.getState().recentlyViewed).toHaveLength(20);
  });

  test('30개 추가 시 최신 20개만 유지', () => {
    for (let i = 1; i <= 30; i++) {
      usePatientExplanationsStore.getState().addRecentlyViewed(
        `pe-${String(i).padStart(3, '0')}`,
      );
    }
    const { recentlyViewed } = usePatientExplanationsStore.getState();
    expect(recentlyViewed).toHaveLength(20);
    // 가장 최근 항목이 index 0
    expect(recentlyViewed[0]).toBe('pe-030');
    // 오래된 항목은 없음
    expect(recentlyViewed).not.toContain('pe-001');
    expect(recentlyViewed).not.toContain('pe-010');
  });

  test('정확히 20개 추가 시 recentlyViewed.length 는 20', () => {
    for (let i = 1; i <= 20; i++) {
      usePatientExplanationsStore.getState().addRecentlyViewed(
        `pe-${String(i).padStart(3, '0')}`,
      );
    }
    expect(usePatientExplanationsStore.getState().recentlyViewed).toHaveLength(20);
  });
});

// ---------------------------------------------------------------------------
// 9. getRecentlyViewed
// ---------------------------------------------------------------------------

describe('getRecentlyViewed — 현재 목록 반환', () => {
  test('빈 상태에서 getRecentlyViewed 는 빈 배열 반환', () => {
    expect(usePatientExplanationsStore.getState().getRecentlyViewed()).toEqual([]);
  });

  test('항목 추가 후 getRecentlyViewed 에 반영됨', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002');

    const recent = usePatientExplanationsStore.getState().getRecentlyViewed();
    expect(recent).toContain('pe-001');
    expect(recent).toContain('pe-002');
  });

  test('getRecentlyViewed 가 recentlyViewed 상태와 일치', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-005');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-010');

    const viaGetter = usePatientExplanationsStore.getState().getRecentlyViewed();
    const viaState = usePatientExplanationsStore.getState().recentlyViewed;
    expect(viaGetter).toEqual(viaState);
  });
});

// ---------------------------------------------------------------------------
// 10. 독립성 — favorites 와 recentlyViewed 상호 영향 없음
// ---------------------------------------------------------------------------

describe('독립성 — favorites 와 recentlyViewed 상호 영향 없음', () => {
  test('favorites 변경이 recentlyViewed 에 영향 없음', () => {
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-001');
    usePatientExplanationsStore.getState().addRecentlyViewed('pe-002');
    const recentBefore = [...usePatientExplanationsStore.getState().recentlyViewed];

    usePatientExplanationsStore.getState().addFavorite('pe-010');
    usePatientExplanationsStore.getState().addFavorite('pe-011');
    usePatientExplanationsStore.getState().removeFavorite('pe-010');

    const recentAfter = usePatientExplanationsStore.getState().recentlyViewed;
    expect(recentAfter).toEqual(recentBefore);
  });

  test('recentlyViewed 변경이 favorites 에 영향 없음', () => {
    usePatientExplanationsStore.getState().addFavorite('pe-001');
    usePatientExplanationsStore.getState().addFavorite('pe-002');
    const favBefore = [...usePatientExplanationsStore.getState().favorites];

    for (let i = 10; i <= 25; i++) {
      usePatientExplanationsStore.getState().addRecentlyViewed(
        `pe-${String(i).padStart(3, '0')}`,
      );
    }

    const favAfter = usePatientExplanationsStore.getState().favorites;
    expect(favAfter).toEqual(favBefore);
  });
});
