/**
 * MS01 — physicalExam Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — checkedSteps 빈 객체, favoriteGuides 빈 배열
 *   2. toggleStep — 단계 체크/해제
 *   3. isStepChecked — 체크 여부 반환
 *   4. getProgress — 진행률 반환
 *   5. resetGuide — 특정 가이드 체크 초기화
 *   6. addFavorite / removeFavorite / isFavorite — 즐겨찾기 CRUD
 *   7. 존재하지 않는 guideId 처리
 *   8. addFavorite 중복 추가 방지
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { usePhysicalExamStore } from '../physicalExam';
import { PHYSICAL_EXAM_GUIDES } from '../../data/physicalExam';

// ---------------------------------------------------------------------------
// Store reset helper
// ---------------------------------------------------------------------------

function resetStore() {
  usePhysicalExamStore.setState({
    checkedSteps: {},
    favoriteGuides: [],
  });
}

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const FIRST_GUIDE = PHYSICAL_EXAM_GUIDES[0];
const FIRST_GUIDE_ID = FIRST_GUIDE.id;
const FIRST_STEP_ID = FIRST_GUIDE.steps[0].id;
const SECOND_STEP_ID = FIRST_GUIDE.steps[1].id;

const SECOND_GUIDE = PHYSICAL_EXAM_GUIDES[1];
const SECOND_GUIDE_ID = SECOND_GUIDE.id;

// ---------------------------------------------------------------------------
// 1. 초기 상태
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('checkedSteps 초기값은 빈 객체', () => {
    expect(usePhysicalExamStore.getState().checkedSteps).toEqual({});
  });

  test('favoriteGuides 초기값은 빈 배열', () => {
    expect(usePhysicalExamStore.getState().favoriteGuides).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. toggleStep / isStepChecked
// ---------------------------------------------------------------------------

describe('toggleStep / isStepChecked', () => {
  test('단계 체크 시 isStepChecked true', () => {
    const { toggleStep, isStepChecked } = usePhysicalExamStore.getState();
    expect(isStepChecked(FIRST_GUIDE_ID, FIRST_STEP_ID)).toBe(false);
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    expect(usePhysicalExamStore.getState().isStepChecked(FIRST_GUIDE_ID, FIRST_STEP_ID)).toBe(true);
  });

  test('동일 단계 재토글 시 해제', () => {
    const { toggleStep } = usePhysicalExamStore.getState();
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    expect(usePhysicalExamStore.getState().isStepChecked(FIRST_GUIDE_ID, FIRST_STEP_ID)).toBe(false);
  });

  test('다른 가이드 체크 상태는 독립적', () => {
    const { toggleStep } = usePhysicalExamStore.getState();
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    const state = usePhysicalExamStore.getState();
    expect(state.isStepChecked(FIRST_GUIDE_ID, FIRST_STEP_ID)).toBe(true);
    expect(state.isStepChecked(SECOND_GUIDE_ID, FIRST_STEP_ID)).toBe(false);
  });

  test('상태 업데이트는 불변 — 새 객체 반환', () => {
    const before = usePhysicalExamStore.getState().checkedSteps;
    usePhysicalExamStore.getState().toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    const after = usePhysicalExamStore.getState().checkedSteps;
    expect(after).not.toBe(before);
  });
});

// ---------------------------------------------------------------------------
// 3. getProgress
// ---------------------------------------------------------------------------

describe('getProgress', () => {
  test('초기 진행률 checked=0, total=단계 수', () => {
    const progress = usePhysicalExamStore.getState().getProgress(FIRST_GUIDE_ID);
    expect(progress.checked).toBe(0);
    expect(progress.total).toBe(FIRST_GUIDE.steps.length);
  });

  test('2개 체크 후 checked=2', () => {
    const { toggleStep } = usePhysicalExamStore.getState();
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    toggleStep(FIRST_GUIDE_ID, SECOND_STEP_ID);
    const progress = usePhysicalExamStore.getState().getProgress(FIRST_GUIDE_ID);
    expect(progress.checked).toBe(2);
    expect(progress.total).toBe(FIRST_GUIDE.steps.length);
  });

  test('존재하지 않는 guideId 는 checked=0, total=0', () => {
    const progress = usePhysicalExamStore.getState().getProgress('does-not-exist');
    expect(progress).toEqual({ checked: 0, total: 0 });
  });
});

// ---------------------------------------------------------------------------
// 4. resetGuide
// ---------------------------------------------------------------------------

describe('resetGuide', () => {
  test('체크된 단계 초기화', () => {
    const { toggleStep, resetGuide } = usePhysicalExamStore.getState();
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    toggleStep(FIRST_GUIDE_ID, SECOND_STEP_ID);
    resetGuide(FIRST_GUIDE_ID);
    expect(usePhysicalExamStore.getState().getProgress(FIRST_GUIDE_ID).checked).toBe(0);
  });

  test('다른 가이드 상태는 유지', () => {
    const { toggleStep, resetGuide } = usePhysicalExamStore.getState();
    toggleStep(FIRST_GUIDE_ID, FIRST_STEP_ID);
    toggleStep(SECOND_GUIDE_ID, SECOND_GUIDE.steps[0].id);
    resetGuide(FIRST_GUIDE_ID);
    const state = usePhysicalExamStore.getState();
    expect(state.getProgress(FIRST_GUIDE_ID).checked).toBe(0);
    expect(state.getProgress(SECOND_GUIDE_ID).checked).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// 5. 즐겨찾기 CRUD
// ---------------------------------------------------------------------------

describe('즐겨찾기 CRUD', () => {
  test('addFavorite 추가 후 isFavorite true', () => {
    usePhysicalExamStore.getState().addFavorite(FIRST_GUIDE_ID);
    expect(usePhysicalExamStore.getState().isFavorite(FIRST_GUIDE_ID)).toBe(true);
  });

  test('중복 addFavorite 무시 (1개만 유지)', () => {
    const { addFavorite } = usePhysicalExamStore.getState();
    addFavorite(FIRST_GUIDE_ID);
    addFavorite(FIRST_GUIDE_ID);
    expect(usePhysicalExamStore.getState().favoriteGuides).toEqual([FIRST_GUIDE_ID]);
  });

  test('removeFavorite 제거 후 isFavorite false', () => {
    const { addFavorite, removeFavorite } = usePhysicalExamStore.getState();
    addFavorite(FIRST_GUIDE_ID);
    removeFavorite(FIRST_GUIDE_ID);
    expect(usePhysicalExamStore.getState().isFavorite(FIRST_GUIDE_ID)).toBe(false);
  });

  test('여러 즐겨찾기 독립적으로 관리', () => {
    const { addFavorite, removeFavorite } = usePhysicalExamStore.getState();
    addFavorite(FIRST_GUIDE_ID);
    addFavorite(SECOND_GUIDE_ID);
    removeFavorite(FIRST_GUIDE_ID);
    const state = usePhysicalExamStore.getState();
    expect(state.isFavorite(FIRST_GUIDE_ID)).toBe(false);
    expect(state.isFavorite(SECOND_GUIDE_ID)).toBe(true);
  });
});
