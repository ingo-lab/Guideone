/**
 * MS03 — osceProgress Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — checkedItems 빈 객체, favoriteStations 빈 배열
 *   2. toggleItem / isItemChecked — 항목 체크/해제
 *   3. getScore — 체크 수·전체 수·미체크 필수(criticalMissed) 수
 *   4. resetStation — 특정 스테이션 체크 초기화
 *   5. addFavorite / removeFavorite / isFavorite — 즐겨찾기 CRUD
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { useOsceProgressStore } from '../osceProgress';
import { OSCE_STATIONS } from '../../data/osceStations';

// ---------------------------------------------------------------------------
// Store reset helper
// ---------------------------------------------------------------------------

function resetStore() {
  useOsceProgressStore.setState({
    checkedItems: {},
    favoriteStations: [],
  });
}

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const FIRST_STATION = OSCE_STATIONS[0];
const FIRST_STATION_ID = FIRST_STATION.id;
const FIRST_ITEM_ID = FIRST_STATION.checklist[0].id;
const SECOND_ITEM_ID = FIRST_STATION.checklist[1].id;

const SECOND_STATION = OSCE_STATIONS[1];
const SECOND_STATION_ID = SECOND_STATION.id;

const CRITICAL_ITEMS = FIRST_STATION.checklist.filter((c) => c.weight === 'critical');

// ---------------------------------------------------------------------------
// 1. 초기 상태
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('checkedItems 초기값은 빈 객체', () => {
    expect(useOsceProgressStore.getState().checkedItems).toEqual({});
  });

  test('favoriteStations 초기값은 빈 배열', () => {
    expect(useOsceProgressStore.getState().favoriteStations).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. toggleItem / isItemChecked
// ---------------------------------------------------------------------------

describe('toggleItem / isItemChecked', () => {
  test('항목 체크 시 isItemChecked true', () => {
    const { toggleItem, isItemChecked } = useOsceProgressStore.getState();
    expect(isItemChecked(FIRST_STATION_ID, FIRST_ITEM_ID)).toBe(false);
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    expect(useOsceProgressStore.getState().isItemChecked(FIRST_STATION_ID, FIRST_ITEM_ID)).toBe(true);
  });

  test('동일 항목 재토글 시 해제', () => {
    const { toggleItem } = useOsceProgressStore.getState();
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    expect(useOsceProgressStore.getState().isItemChecked(FIRST_STATION_ID, FIRST_ITEM_ID)).toBe(false);
  });

  test('다른 스테이션 체크 상태는 독립적', () => {
    const { toggleItem } = useOsceProgressStore.getState();
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    const state = useOsceProgressStore.getState();
    expect(state.isItemChecked(FIRST_STATION_ID, FIRST_ITEM_ID)).toBe(true);
    expect(state.isItemChecked(SECOND_STATION_ID, FIRST_ITEM_ID)).toBe(false);
  });

  test('상태 업데이트는 불변 — 새 객체 반환', () => {
    const before = useOsceProgressStore.getState().checkedItems;
    useOsceProgressStore.getState().toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    const after = useOsceProgressStore.getState().checkedItems;
    expect(after).not.toBe(before);
  });
});

// ---------------------------------------------------------------------------
// 3. getScore
// ---------------------------------------------------------------------------

describe('getScore', () => {
  test('초기 점수 checked=0, total=항목 수, criticalMissed=critical 항목 수', () => {
    const score = useOsceProgressStore.getState().getScore(FIRST_STATION_ID, FIRST_STATION);
    expect(score.checked).toBe(0);
    expect(score.total).toBe(FIRST_STATION.checklist.length);
    expect(score.criticalMissed).toBe(CRITICAL_ITEMS.length);
  });

  test('2개 체크 후 checked=2', () => {
    const { toggleItem } = useOsceProgressStore.getState();
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    toggleItem(FIRST_STATION_ID, SECOND_ITEM_ID);
    const score = useOsceProgressStore.getState().getScore(FIRST_STATION_ID, FIRST_STATION);
    expect(score.checked).toBe(2);
    expect(score.total).toBe(FIRST_STATION.checklist.length);
  });

  test('critical 항목 체크 시 criticalMissed 감소', () => {
    const { toggleItem } = useOsceProgressStore.getState();
    const before = useOsceProgressStore
      .getState()
      .getScore(FIRST_STATION_ID, FIRST_STATION).criticalMissed;
    toggleItem(FIRST_STATION_ID, CRITICAL_ITEMS[0].id);
    const after = useOsceProgressStore
      .getState()
      .getScore(FIRST_STATION_ID, FIRST_STATION).criticalMissed;
    expect(after).toBe(before - 1);
  });

  test('모든 critical 체크 시 criticalMissed=0', () => {
    const { toggleItem } = useOsceProgressStore.getState();
    CRITICAL_ITEMS.forEach((c) => toggleItem(FIRST_STATION_ID, c.id));
    const score = useOsceProgressStore.getState().getScore(FIRST_STATION_ID, FIRST_STATION);
    expect(score.criticalMissed).toBe(0);
  });

  test('non-critical 항목 체크는 criticalMissed 영향 없음', () => {
    const nonCritical = FIRST_STATION.checklist.find((c) => c.weight !== 'critical');
    expect(nonCritical).toBeDefined();
    const { toggleItem } = useOsceProgressStore.getState();
    const before = useOsceProgressStore
      .getState()
      .getScore(FIRST_STATION_ID, FIRST_STATION).criticalMissed;
    toggleItem(FIRST_STATION_ID, nonCritical!.id);
    const after = useOsceProgressStore
      .getState()
      .getScore(FIRST_STATION_ID, FIRST_STATION).criticalMissed;
    expect(after).toBe(before);
  });
});

// ---------------------------------------------------------------------------
// 4. resetStation
// ---------------------------------------------------------------------------

describe('resetStation', () => {
  test('체크된 항목 초기화', () => {
    const { toggleItem, resetStation } = useOsceProgressStore.getState();
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    toggleItem(FIRST_STATION_ID, SECOND_ITEM_ID);
    resetStation(FIRST_STATION_ID);
    const score = useOsceProgressStore.getState().getScore(FIRST_STATION_ID, FIRST_STATION);
    expect(score.checked).toBe(0);
  });

  test('다른 스테이션 상태는 유지', () => {
    const { toggleItem, resetStation } = useOsceProgressStore.getState();
    toggleItem(FIRST_STATION_ID, FIRST_ITEM_ID);
    toggleItem(SECOND_STATION_ID, SECOND_STATION.checklist[0].id);
    resetStation(FIRST_STATION_ID);
    const state = useOsceProgressStore.getState();
    expect(state.getScore(FIRST_STATION_ID, FIRST_STATION).checked).toBe(0);
    expect(state.getScore(SECOND_STATION_ID, SECOND_STATION).checked).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 5. 즐겨찾기 CRUD
// ---------------------------------------------------------------------------

describe('즐겨찾기 CRUD', () => {
  test('addFavorite 추가 후 isFavorite true', () => {
    useOsceProgressStore.getState().addFavorite(FIRST_STATION_ID);
    expect(useOsceProgressStore.getState().isFavorite(FIRST_STATION_ID)).toBe(true);
  });

  test('중복 addFavorite 무시 (1개만 유지)', () => {
    const { addFavorite } = useOsceProgressStore.getState();
    addFavorite(FIRST_STATION_ID);
    addFavorite(FIRST_STATION_ID);
    expect(useOsceProgressStore.getState().favoriteStations).toEqual([FIRST_STATION_ID]);
  });

  test('removeFavorite 제거 후 isFavorite false', () => {
    const { addFavorite, removeFavorite } = useOsceProgressStore.getState();
    addFavorite(FIRST_STATION_ID);
    removeFavorite(FIRST_STATION_ID);
    expect(useOsceProgressStore.getState().isFavorite(FIRST_STATION_ID)).toBe(false);
  });

  test('여러 즐겨찾기 독립적으로 관리', () => {
    const { addFavorite, removeFavorite } = useOsceProgressStore.getState();
    addFavorite(FIRST_STATION_ID);
    addFavorite(SECOND_STATION_ID);
    removeFavorite(FIRST_STATION_ID);
    const state = useOsceProgressStore.getState();
    expect(state.isFavorite(FIRST_STATION_ID)).toBe(false);
    expect(state.isFavorite(SECOND_STATION_ID)).toBe(true);
  });
});
