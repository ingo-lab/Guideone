/**
 * DR08 — roundPrep Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — completedItems 빈 객체, favoriteTemplates 빈 배열
 *   2. toggleItem — 항목 체크/해제
 *   3. isItemCompleted — 완료 여부 반환
 *   4. getProgress — 진행률 반환
 *   5. addFavorite / removeFavorite / isFavorite — 즐겨찾기 CRUD
 *   6. resetTemplate — 특정 템플릿 체크 초기화
 *   7. 존재하지 않는 templateId 처리
 *   8. addFavorite 중복 추가 방지
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { useRoundPrepStore } from '../roundPrep';
import { ROUND_PREP_TEMPLATES } from '../../data/roundPrep';

// ---------------------------------------------------------------------------
// Store reset helper
// ---------------------------------------------------------------------------

function resetStore() {
  useRoundPrepStore.setState({
    completedItems: {},
    favoriteTemplates: [],
  });
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const FIRST_TEMPLATE = ROUND_PREP_TEMPLATES[0];
const FIRST_TEMPLATE_ID = FIRST_TEMPLATE.id;
const FIRST_ITEM_ID = FIRST_TEMPLATE.prepItems[0].id;
const SECOND_ITEM_ID = FIRST_TEMPLATE.prepItems[1].id;

const SECOND_TEMPLATE = ROUND_PREP_TEMPLATES[1];
const SECOND_TEMPLATE_ID = SECOND_TEMPLATE.id;

// ---------------------------------------------------------------------------
// 1. 초기 상태
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('completedItems 초기값은 빈 객체', () => {
    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems).toEqual({});
  });

  test('favoriteTemplates 초기값은 빈 배열', () => {
    const { favoriteTemplates } = useRoundPrepStore.getState();
    expect(favoriteTemplates).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. toggleItem
// ---------------------------------------------------------------------------

describe('toggleItem — 항목 체크/해제', () => {
  test('toggleItem 호출 후 해당 항목이 completedItems 에 추가된다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems[FIRST_TEMPLATE_ID]).toContain(FIRST_ITEM_ID);
  });

  test('두 번째 toggleItem 호출 시 항목이 제거된다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems[FIRST_TEMPLATE_ID] ?? []).not.toContain(FIRST_ITEM_ID);
  });

  test('두 항목을 독립적으로 toggle 할 수 있다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, SECOND_ITEM_ID);
    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems[FIRST_TEMPLATE_ID]).toContain(FIRST_ITEM_ID);
    expect(completedItems[FIRST_TEMPLATE_ID]).toContain(SECOND_ITEM_ID);
  });

  test('다른 템플릿의 항목 toggle 이 현재 템플릿에 영향을 주지 않는다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const secondItemId = SECOND_TEMPLATE.prepItems[0].id;
    useRoundPrepStore.getState().toggleItem(SECOND_TEMPLATE_ID, secondItemId);

    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems[FIRST_TEMPLATE_ID]).toContain(FIRST_ITEM_ID);
    expect(completedItems[SECOND_TEMPLATE_ID]).toContain(secondItemId);
  });
});

// ---------------------------------------------------------------------------
// 3. isItemCompleted
// ---------------------------------------------------------------------------

describe('isItemCompleted — 완료 여부 반환', () => {
  test('toggle 전 isItemCompleted 는 false', () => {
    const result = useRoundPrepStore.getState().isItemCompleted(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    expect(result).toBe(false);
  });

  test('toggleItem 후 isItemCompleted 는 true', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const result = useRoundPrepStore.getState().isItemCompleted(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    expect(result).toBe(true);
  });

  test('두 번 toggle 후 isItemCompleted 는 false', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const result = useRoundPrepStore.getState().isItemCompleted(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    expect(result).toBe(false);
  });

  test('존재하지 않는 templateId 에 대해 false 반환', () => {
    const result = useRoundPrepStore.getState().isItemCompleted('nonexistent', FIRST_ITEM_ID);
    expect(result).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 4. getProgress
// ---------------------------------------------------------------------------

describe('getProgress — 진행률 반환', () => {
  test('초기 상태에서 completed 는 0이다', () => {
    const progress = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    expect(progress.completed).toBe(0);
  });

  test('초기 상태에서 total 은 prepItems 수와 같다', () => {
    const progress = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    expect(progress.total).toBe(FIRST_TEMPLATE.prepItems.length);
  });

  test('1개 항목 toggle 후 completed 가 1 증가한다', () => {
    const before = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const after = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    expect(after.completed).toBe(before.completed + 1);
  });

  test('2개 항목 toggle 후 completed 가 2이다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, SECOND_ITEM_ID);
    const progress = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    expect(progress.completed).toBe(2);
  });

  test('항목 toggle 후 untoggle 하면 completed 가 원래 값으로 복원된다', () => {
    const initial = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID).completed;
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    const after = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID).completed;
    expect(after).toBe(initial);
  });

  test('존재하지 않는 templateId 에 대해 { completed: 0, total: 0 } 반환', () => {
    const progress = useRoundPrepStore.getState().getProgress('nonexistent');
    expect(progress).toEqual({ completed: 0, total: 0 });
  });
});

// ---------------------------------------------------------------------------
// 5. 즐겨찾기 CRUD
// ---------------------------------------------------------------------------

describe('addFavorite', () => {
  test('addFavorite 호출 후 isFavorite 가 true', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    expect(useRoundPrepStore.getState().isFavorite(FIRST_TEMPLATE_ID)).toBe(true);
  });

  test('favoriteTemplates 에 templateId 가 포함된다', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    expect(useRoundPrepStore.getState().favoriteTemplates).toContain(FIRST_TEMPLATE_ID);
  });
});

describe('removeFavorite', () => {
  test('removeFavorite 호출 후 isFavorite 가 false', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    useRoundPrepStore.getState().removeFavorite(FIRST_TEMPLATE_ID);
    expect(useRoundPrepStore.getState().isFavorite(FIRST_TEMPLATE_ID)).toBe(false);
  });

  test('favoriteTemplates 에서 templateId 가 제거된다', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    useRoundPrepStore.getState().removeFavorite(FIRST_TEMPLATE_ID);
    expect(useRoundPrepStore.getState().favoriteTemplates).not.toContain(FIRST_TEMPLATE_ID);
  });

  test('존재하지 않는 ID 제거 시 에러 없이 동작한다', () => {
    expect(() => {
      useRoundPrepStore.getState().removeFavorite('nonexistent');
    }).not.toThrow();
  });
});

describe('isFavorite', () => {
  test('초기 상태에서 isFavorite 는 false', () => {
    expect(useRoundPrepStore.getState().isFavorite(FIRST_TEMPLATE_ID)).toBe(false);
  });

  test('두 개의 다른 템플릿을 독립적으로 즐겨찾기 가능', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    useRoundPrepStore.getState().addFavorite(SECOND_TEMPLATE_ID);
    expect(useRoundPrepStore.getState().isFavorite(FIRST_TEMPLATE_ID)).toBe(true);
    expect(useRoundPrepStore.getState().isFavorite(SECOND_TEMPLATE_ID)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 6. resetTemplate
// ---------------------------------------------------------------------------

describe('resetTemplate', () => {
  test('resetTemplate 호출 후 해당 템플릿의 completedItems 가 빈 배열로 초기화된다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, SECOND_ITEM_ID);
    useRoundPrepStore.getState().resetTemplate(FIRST_TEMPLATE_ID);

    const { completedItems } = useRoundPrepStore.getState();
    expect(completedItems[FIRST_TEMPLATE_ID]).toEqual([]);
  });

  test('resetTemplate 호출 후 getProgress.completed 가 0이 된다', () => {
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().resetTemplate(FIRST_TEMPLATE_ID);
    const progress = useRoundPrepStore.getState().getProgress(FIRST_TEMPLATE_ID);
    expect(progress.completed).toBe(0);
  });

  test('resetTemplate 은 다른 템플릿에 영향을 주지 않는다', () => {
    const secondItemId = SECOND_TEMPLATE.prepItems[0].id;
    useRoundPrepStore.getState().toggleItem(FIRST_TEMPLATE_ID, FIRST_ITEM_ID);
    useRoundPrepStore.getState().toggleItem(SECOND_TEMPLATE_ID, secondItemId);
    useRoundPrepStore.getState().resetTemplate(FIRST_TEMPLATE_ID);

    expect(
      useRoundPrepStore.getState().isItemCompleted(SECOND_TEMPLATE_ID, secondItemId),
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 7. 존재하지 않는 templateId 처리
// ---------------------------------------------------------------------------

describe('존재하지 않는 templateId 처리', () => {
  test('toggleItem 존재하지 않는 templateId — 에러 없이 동작', () => {
    expect(() => {
      useRoundPrepStore.getState().toggleItem('nonexistent', 'some-item');
    }).not.toThrow();
  });

  test('resetTemplate 존재하지 않는 templateId — 에러 없이 동작', () => {
    expect(() => {
      useRoundPrepStore.getState().resetTemplate('nonexistent');
    }).not.toThrow();
  });
});

// ---------------------------------------------------------------------------
// 8. addFavorite 중복 추가 방지
// ---------------------------------------------------------------------------

describe('addFavorite 중복 방지', () => {
  test('동일한 ID를 두 번 addFavorite 해도 배열에 한 번만 포함된다', () => {
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    useRoundPrepStore.getState().addFavorite(FIRST_TEMPLATE_ID);
    const count = useRoundPrepStore
      .getState()
      .favoriteTemplates.filter((id) => id === FIRST_TEMPLATE_ID).length;
    expect(count).toBe(1);
  });
});
