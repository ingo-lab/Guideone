/**
 * AB01 — searchAbbreviations / listCategories 단위 테스트.
 *
 * 검증:
 *   - 대소문자 무시 매칭 (abbr / meaningKo / expansionEn)
 *   - category 필터
 *   - exact-abbr-match 우선 stable sort
 *   - 빈 검색어 → 전체 반환 (alpha 정렬)
 *   - 불변성 (입력 배열 미변경)
 *   - listCategories 순서/존재 카테고리만
 */

import {
  listCategories,
  searchAbbreviations,
} from '../searchAbbrev';
import type { MedicalAbbreviation } from '@/data/medicalAbbreviations';

// 결정적 테스트용 소형 픽스처.
const FIXTURE: readonly MedicalAbbreviation[] = [
  { abbr: 'BID', expansionEn: 'bis in die', meaningKo: '1일 2회', category: 'orders' },
  { abbr: 'TID', expansionEn: 'ter in die', meaningKo: '1일 3회', category: 'orders' },
  { abbr: 'NPO', expansionEn: 'nil per os', meaningKo: '금식', category: 'orders' },
  { abbr: 'DM', expansionEn: 'diabetes mellitus', meaningKo: '당뇨병', category: 'im' },
  { abbr: 'BIDx', expansionEn: 'fake longer token', meaningKo: '테스트용 가짜', category: 'im' },
];

describe('searchAbbreviations — 매칭', () => {
  test('abbr 부분 일치 (대문자 입력)', () => {
    const r = searchAbbreviations('NPO', { source: FIXTURE });
    expect(r.map((e) => e.abbr)).toContain('NPO');
  });

  test('대소문자 무시 — 소문자 입력도 동일 매칭', () => {
    const r = searchAbbreviations('npo', { source: FIXTURE });
    expect(r.map((e) => e.abbr)).toContain('NPO');
  });

  test('meaningKo(한국어) 로 매칭', () => {
    const r = searchAbbreviations('금식', { source: FIXTURE });
    expect(r.map((e) => e.abbr)).toEqual(['NPO']);
  });

  test('expansionEn(영문 원어) 로 매칭', () => {
    const r = searchAbbreviations('diabetes', { source: FIXTURE });
    expect(r.map((e) => e.abbr)).toEqual(['DM']);
  });

  test('매칭 없으면 빈 배열', () => {
    const r = searchAbbreviations('zzzz-no-match', { source: FIXTURE });
    expect(r).toEqual([]);
  });
});

describe('searchAbbreviations — category 필터', () => {
  test('category 로 결과 제한', () => {
    const r = searchAbbreviations('', { source: FIXTURE, category: 'orders' });
    expect(r.every((e) => e.category === 'orders')).toBe(true);
    expect(r.map((e) => e.abbr).sort()).toEqual(['BID', 'NPO', 'TID']);
  });

  test('category + query 동시 적용', () => {
    const r = searchAbbreviations('1일', { source: FIXTURE, category: 'orders' });
    expect(r.map((e) => e.abbr).sort()).toEqual(['BID', 'TID']);
  });

  test('category 가 query 범위를 좁힘 — im 의 가짜 항목 제외', () => {
    const all = searchAbbreviations('BID', { source: FIXTURE });
    expect(all.map((e) => e.abbr)).toEqual(expect.arrayContaining(['BID', 'BIDx']));
    const scoped = searchAbbreviations('BID', { source: FIXTURE, category: 'orders' });
    expect(scoped.map((e) => e.abbr)).toEqual(['BID']);
  });
});

describe('searchAbbreviations — 정렬', () => {
  test('exact-abbr-match 가 부분 일치보다 먼저', () => {
    // "BID" 검색 → "BID"(exact) 가 "BIDx"(부분) 보다 앞에 와야 함.
    const r = searchAbbreviations('BID', { source: FIXTURE });
    expect(r[0].abbr).toBe('BID');
    const idxExact = r.findIndex((e) => e.abbr === 'BID');
    const idxPartial = r.findIndex((e) => e.abbr === 'BIDx');
    expect(idxPartial).toBeGreaterThan(-1);
    expect(idxExact).toBeLessThan(idxPartial);
  });

  test('빈 검색어 → 전체를 abbr 알파벳 순으로 반환', () => {
    const r = searchAbbreviations('', { source: FIXTURE });
    expect(r).toHaveLength(FIXTURE.length);
    const abbrs = r.map((e) => e.abbr.toLowerCase());
    const sorted = [...abbrs].sort();
    expect(abbrs).toEqual(sorted);
  });

  test('공백만 있는 검색어도 빈 검색어로 취급', () => {
    const r = searchAbbreviations('   ', { source: FIXTURE });
    expect(r).toHaveLength(FIXTURE.length);
  });
});

describe('searchAbbreviations — 불변성', () => {
  test('입력 source 배열을 변경하지 않음', () => {
    const snapshot = FIXTURE.map((e) => ({ ...e }));
    searchAbbreviations('BID', { source: FIXTURE });
    searchAbbreviations('', { source: FIXTURE });
    expect(FIXTURE).toEqual(snapshot);
  });

  test('반환 배열은 새 참조', () => {
    const r1 = searchAbbreviations('', { source: FIXTURE });
    const r2 = searchAbbreviations('', { source: FIXTURE });
    expect(r1).not.toBe(r2);
  });
});

describe('listCategories', () => {
  test('데이터에 존재하는 카테고리만 반환', () => {
    const cats = listCategories(FIXTURE);
    expect(cats).toEqual(['orders', 'im']);
  });

  test('번들 데이터에 대해 비어있지 않음', () => {
    const cats = listCategories();
    expect(cats.length).toBeGreaterThan(0);
  });
});
