/**
 * LB01 — labValues.ts 데이터 단위 테스트
 */

import {
  LAB_VALUES,
  LAB_CATEGORY_META,
  LAB_CATEGORY_ORDER,
  getLabsByCategory,
  searchLabs,
  type LabCategory,
} from '../labValues';

const BANNED_F250 = ['처방', '투여', '권고', '시행', '처치', '진단'];

describe('LAB_VALUES — 구조 + 커버리지', () => {
  test('최소 30개 검사 존재', () => {
    expect(LAB_VALUES.length).toBeGreaterThanOrEqual(30);
  });

  test('10개 카테고리 각 3개 이상', () => {
    for (const cat of LAB_CATEGORY_ORDER) {
      const count = LAB_VALUES.filter((l) => l.category === cat).length;
      expect(count).toBeGreaterThanOrEqual(3);
    }
  });

  test('ID 유일성', () => {
    const ids = LAB_VALUES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('필수 필드 비어있지 않음', () => {
    for (const l of LAB_VALUES) {
      expect(l.nameKo.length).toBeGreaterThan(0);
      expect(l.nameEn.length).toBeGreaterThan(0);
      expect(l.abbr.length).toBeGreaterThan(0);
      expect(l.refRange.text.length).toBeGreaterThan(0);
    }
  });

  test('각 검사 highAssoc/lowAssoc ≥1', () => {
    for (const l of LAB_VALUES) {
      expect(l.highAssocKo.length).toBeGreaterThanOrEqual(1);
      expect(l.lowAssocKo.length).toBeGreaterThanOrEqual(1);
    }
  });

  test('category 값이 유효한 enum', () => {
    const valid = new Set<LabCategory>(LAB_CATEGORY_ORDER);
    for (const l of LAB_VALUES) {
      expect(valid.has(l.category)).toBe(true);
    }
  });
});

describe('LAB_VALUES — F250 (액션 동사 없음)', () => {
  test('모든 텍스트 필드에 금지어 없음', () => {
    for (const l of LAB_VALUES) {
      const texts = [
        l.nameKo,
        l.criticalText ?? '',
        l.noteKo ?? '',
        ...l.highAssocKo,
        ...l.lowAssocKo,
      ];
      for (const text of texts) {
        for (const banned of BANNED_F250) {
          expect(text).not.toContain(banned);
        }
      }
    }
  });
});

describe('LAB_CATEGORY_META', () => {
  test('모든 카테고리에 한글 라벨 존재', () => {
    for (const cat of LAB_CATEGORY_ORDER) {
      expect(LAB_CATEGORY_META[cat].labelKo.length).toBeGreaterThan(0);
    }
  });
});

describe('getLabsByCategory', () => {
  test("'all'은 전체 반환", () => {
    expect(getLabsByCategory('all').length).toBe(LAB_VALUES.length);
  });

  test('특정 카테고리만 반환', () => {
    const cbc = getLabsByCategory('cbc');
    expect(cbc.length).toBeGreaterThanOrEqual(3);
    expect(cbc.every((l) => l.category === 'cbc')).toBe(true);
  });
});

describe('searchLabs', () => {
  test('약어로 검색 (Hb)', () => {
    const r = searchLabs('Hb');
    expect(r.some((l) => l.abbr === 'Hb')).toBe(true);
  });

  test('영문명으로 검색 (Potassium)', () => {
    const r = searchLabs('Potassium');
    expect(r.some((l) => l.id === 'lab-k')).toBe(true);
  });

  test('한글명으로 검색 (크레아티닌)', () => {
    const r = searchLabs('크레아티닌');
    expect(r.some((l) => l.id === 'lab-cr')).toBe(true);
  });

  test('대소문자 무시', () => {
    expect(searchLabs('crp').some((l) => l.abbr === 'CRP')).toBe(true);
  });

  test('빈 쿼리는 전체 반환', () => {
    expect(searchLabs('').length).toBe(LAB_VALUES.length);
  });

  test('매칭 없으면 빈 배열', () => {
    expect(searchLabs('zzzz-nonexistent').length).toBe(0);
  });
});
