/**
 * MN01 — searchMnemonics / listMnemonicCategories 단위 테스트.
 *
 * 검증:
 *   - 대소문자 무시 매칭 (mnemonic / topicKo / items.meaningKo / items.key)
 *   - category 필터
 *   - exact-mnemonic-match 우선 stable sort
 *   - 빈 검색어 → 전체 반환 (alpha 정렬)
 *   - 빈/공백 검색어 + 매칭 없음 경계
 *   - 불변성 (입력 배열 미변경)
 *   - listMnemonicCategories 순서/존재 카테고리만
 */

import { listMnemonicCategories, searchMnemonics } from '../searchMnemonics';
import type { MedicalMnemonic } from '@/data/medicalMnemonics';

// 결정적 테스트용 소형 픽스처.
const FIXTURE: readonly MedicalMnemonic[] = [
  {
    id: 'mudpiles',
    mnemonic: 'MUDPILES',
    topicKo: '음이온차 증가 대사산증의 원인',
    category: 'differential',
    items: [
      { key: 'M', meaningKo: '메탄올' },
      { key: 'U', meaningKo: '요독증' },
    ],
  },
  {
    id: 'mudpiles-x',
    mnemonic: 'MUDPILESX',
    topicKo: '테스트용 부분 일치 가짜 항목',
    category: 'differential',
    items: [{ key: 'X', meaningKo: '가짜' }],
  },
  {
    id: 'socrates',
    mnemonic: 'SOCRATES',
    topicKo: '통증 병력청취 항목',
    category: 'history',
    items: [{ key: 'S', meaningKo: '부위' }],
  },
  {
    id: 'sits',
    mnemonic: 'SITS',
    topicKo: '회전근개 4개 근육',
    category: 'anatomy',
    items: [{ key: 'S', meaningKo: '극상근' }],
  },
];

describe('searchMnemonics — 매칭', () => {
  test('mnemonic 부분 일치 (대문자 입력)', () => {
    const r = searchMnemonics('SOCRATES', { source: FIXTURE });
    expect(r.map((e) => e.mnemonic)).toContain('SOCRATES');
  });

  test('대소문자 무시 — 소문자 입력도 동일 매칭', () => {
    const r = searchMnemonics('socrates', { source: FIXTURE });
    expect(r.map((e) => e.mnemonic)).toContain('SOCRATES');
  });

  test('topicKo(한국어 주제) 로 매칭', () => {
    const r = searchMnemonics('회전근개', { source: FIXTURE });
    expect(r.map((e) => e.mnemonic)).toEqual(['SITS']);
  });

  test('items.meaningKo (항목 의미) 로 매칭', () => {
    const r = searchMnemonics('메탄올', { source: FIXTURE });
    expect(r.map((e) => e.mnemonic)).toEqual(['MUDPILES']);
  });

  test('items.key (항목 키) 로 매칭', () => {
    const r = searchMnemonics('X', { source: FIXTURE });
    expect(r.map((e) => e.mnemonic)).toContain('MUDPILESX');
  });

  test('매칭 없으면 빈 배열', () => {
    const r = searchMnemonics('zzzz-no-match', { source: FIXTURE });
    expect(r).toEqual([]);
  });
});

describe('searchMnemonics — category 필터', () => {
  test('category 로 결과 제한', () => {
    const r = searchMnemonics('', { source: FIXTURE, category: 'differential' });
    expect(r.every((e) => e.category === 'differential')).toBe(true);
    expect(r.map((e) => e.mnemonic).sort()).toEqual(['MUDPILES', 'MUDPILESX']);
  });

  test('category + query 동시 적용', () => {
    const r = searchMnemonics('통증', { source: FIXTURE, category: 'history' });
    expect(r.map((e) => e.mnemonic)).toEqual(['SOCRATES']);
  });

  test('category 가 query 범위를 좁힘', () => {
    const all = searchMnemonics('MUD', { source: FIXTURE });
    expect(all.map((e) => e.mnemonic)).toEqual(
      expect.arrayContaining(['MUDPILES', 'MUDPILESX']),
    );
    const scoped = searchMnemonics('MUD', { source: FIXTURE, category: 'differential' });
    expect(scoped.map((e) => e.mnemonic).sort()).toEqual(['MUDPILES', 'MUDPILESX']);
  });
});

describe('searchMnemonics — 정렬', () => {
  test('exact-mnemonic-match 가 부분 일치보다 먼저', () => {
    const r = searchMnemonics('MUDPILES', { source: FIXTURE });
    expect(r[0].mnemonic).toBe('MUDPILES');
    const idxExact = r.findIndex((e) => e.mnemonic === 'MUDPILES');
    const idxPartial = r.findIndex((e) => e.mnemonic === 'MUDPILESX');
    expect(idxPartial).toBeGreaterThan(-1);
    expect(idxExact).toBeLessThan(idxPartial);
  });

  test('빈 검색어 → 전체를 mnemonic 알파벳 순으로 반환', () => {
    const r = searchMnemonics('', { source: FIXTURE });
    expect(r).toHaveLength(FIXTURE.length);
    const names = r.map((e) => e.mnemonic.toLowerCase());
    const sorted = [...names].sort();
    expect(names).toEqual(sorted);
  });

  test('공백만 있는 검색어도 빈 검색어로 취급', () => {
    const r = searchMnemonics('   ', { source: FIXTURE });
    expect(r).toHaveLength(FIXTURE.length);
  });
});

describe('searchMnemonics — 불변성', () => {
  test('입력 source 배열을 변경하지 않음', () => {
    const snapshot = FIXTURE.map((e) => ({ ...e, items: e.items.map((it) => ({ ...it })) }));
    searchMnemonics('MUD', { source: FIXTURE });
    searchMnemonics('', { source: FIXTURE });
    expect(FIXTURE).toEqual(snapshot);
  });

  test('반환 배열은 새 참조', () => {
    const r1 = searchMnemonics('', { source: FIXTURE });
    const r2 = searchMnemonics('', { source: FIXTURE });
    expect(r1).not.toBe(r2);
  });
});

describe('searchMnemonics — 번들 데이터 동작', () => {
  test('source 미지정 시 번들 데이터로 검색', () => {
    const r = searchMnemonics('mudpiles');
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].mnemonic.toLowerCase()).toContain('mudpiles');
  });
});

describe('listMnemonicCategories', () => {
  test('데이터에 존재하는 카테고리만, ORDER 순서로 반환', () => {
    const cats = listMnemonicCategories(FIXTURE);
    expect(cats).toEqual(['differential', 'anatomy', 'history']);
  });

  test('번들 데이터에 대해 비어있지 않음', () => {
    const cats = listMnemonicCategories();
    expect(cats.length).toBeGreaterThan(0);
  });
});
