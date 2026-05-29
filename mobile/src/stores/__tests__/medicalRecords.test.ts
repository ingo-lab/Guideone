/**
 * MS02 — medicalRecords Zustand store 단위 테스트
 *
 * 검증 항목:
 *   1. 초기 상태 — 빈 favoriteTemplates / favoriteAbbrevs
 *   2. addFavoriteTemplate — 추가 + isTemplateFavorite 반영
 *   3. addFavoriteTemplate — 중복 추가 방지
 *   4. removeFavoriteTemplate — 제거
 *   5. toggleAbbrevFavorite — 토글 on/off
 *   6. isAbbrevFavorite — 상태 반영
 *   7. 템플릿/약어 즐겨찾기 독립성
 */

// Side-effect import mock — must be before any store imports
jest.mock('react-native-url-polyfill/auto', () => {});

import { useMedicalRecordsStore } from '../medicalRecords';

// ---------------------------------------------------------------------------
// Store reset helper — reset persistent state, keep methods
// ---------------------------------------------------------------------------

function resetStore() {
  useMedicalRecordsStore.setState((state) => ({
    ...state,
    favoriteTemplates: [],
    favoriteAbbrevs: [],
  }));
}

beforeEach(() => {
  resetStore();
});

// ---------------------------------------------------------------------------
// 1. Initial state
// ---------------------------------------------------------------------------

describe('초기 상태', () => {
  test('favoriteTemplates / favoriteAbbrevs 빈 배열', () => {
    const s = useMedicalRecordsStore.getState();
    expect(s.favoriteTemplates).toEqual([]);
    expect(s.favoriteAbbrevs).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 2. Template favorites CRUD
// ---------------------------------------------------------------------------

describe('템플릿 즐겨찾기', () => {
  test('addFavoriteTemplate — 추가 후 isTemplateFavorite true', () => {
    const { addFavoriteTemplate } = useMedicalRecordsStore.getState();
    addFavoriteTemplate('rec-soap');
    expect(useMedicalRecordsStore.getState().isTemplateFavorite('rec-soap')).toBe(true);
    expect(useMedicalRecordsStore.getState().favoriteTemplates).toContain('rec-soap');
  });

  test('addFavoriteTemplate — 중복 추가 방지', () => {
    const { addFavoriteTemplate } = useMedicalRecordsStore.getState();
    addFavoriteTemplate('rec-hp');
    addFavoriteTemplate('rec-hp');
    const favs = useMedicalRecordsStore.getState().favoriteTemplates;
    expect(favs.filter((id) => id === 'rec-hp')).toHaveLength(1);
  });

  test('removeFavoriteTemplate — 제거 후 isTemplateFavorite false', () => {
    const { addFavoriteTemplate, removeFavoriteTemplate } =
      useMedicalRecordsStore.getState();
    addFavoriteTemplate('rec-progress');
    removeFavoriteTemplate('rec-progress');
    expect(useMedicalRecordsStore.getState().isTemplateFavorite('rec-progress')).toBe(
      false,
    );
    expect(useMedicalRecordsStore.getState().favoriteTemplates).not.toContain(
      'rec-progress',
    );
  });

  test('isTemplateFavorite — 미등록 항목은 false', () => {
    expect(useMedicalRecordsStore.getState().isTemplateFavorite('rec-discharge')).toBe(
      false,
    );
  });

  test('여러 템플릿 동시 즐겨찾기 유지', () => {
    const { addFavoriteTemplate } = useMedicalRecordsStore.getState();
    addFavoriteTemplate('rec-soap');
    addFavoriteTemplate('rec-admission');
    const favs = useMedicalRecordsStore.getState().favoriteTemplates;
    expect(favs).toContain('rec-soap');
    expect(favs).toContain('rec-admission');
    expect(favs).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// 3. Abbreviation favorites toggle
// ---------------------------------------------------------------------------

describe('약어 즐겨찾기', () => {
  test('toggleAbbrevFavorite — 토글 on', () => {
    const { toggleAbbrevFavorite } = useMedicalRecordsStore.getState();
    toggleAbbrevFavorite('c/o');
    expect(useMedicalRecordsStore.getState().isAbbrevFavorite('c/o')).toBe(true);
    expect(useMedicalRecordsStore.getState().favoriteAbbrevs).toContain('c/o');
  });

  test('toggleAbbrevFavorite — 두 번 호출 시 off', () => {
    const { toggleAbbrevFavorite } = useMedicalRecordsStore.getState();
    toggleAbbrevFavorite('NPO');
    toggleAbbrevFavorite('NPO');
    expect(useMedicalRecordsStore.getState().isAbbrevFavorite('NPO')).toBe(false);
    expect(useMedicalRecordsStore.getState().favoriteAbbrevs).not.toContain('NPO');
  });

  test('isAbbrevFavorite — 미등록 항목은 false', () => {
    expect(useMedicalRecordsStore.getState().isAbbrevFavorite('PRN')).toBe(false);
  });

  test('여러 약어 동시 즐겨찾기 유지', () => {
    const { toggleAbbrevFavorite } = useMedicalRecordsStore.getState();
    toggleAbbrevFavorite('r/o');
    toggleAbbrevFavorite('s/p');
    const favs = useMedicalRecordsStore.getState().favoriteAbbrevs;
    expect(favs).toContain('r/o');
    expect(favs).toContain('s/p');
    expect(favs).toHaveLength(2);
  });
});

// ---------------------------------------------------------------------------
// 4. 독립성
// ---------------------------------------------------------------------------

describe('템플릿/약어 즐겨찾기 독립성', () => {
  test('템플릿 즐겨찾기는 약어 즐겨찾기에 영향 없음', () => {
    const { addFavoriteTemplate, toggleAbbrevFavorite } =
      useMedicalRecordsStore.getState();
    addFavoriteTemplate('rec-soap');
    toggleAbbrevFavorite('c/o');
    const s = useMedicalRecordsStore.getState();
    expect(s.favoriteTemplates).toEqual(['rec-soap']);
    expect(s.favoriteAbbrevs).toEqual(['c/o']);
  });
});
