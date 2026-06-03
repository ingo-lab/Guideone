/**
 * Pure client-side filters for the calculator / score LIST screens (Round 213).
 *
 * 바쁜 임상 상황에서 ~70 calc + ~28 score 를 빠르게 찾기 위한 검색 로직.
 * UI 와 분리된 순수 함수 — 단위 테스트 가능. 한국어/영문/약어/공식 매칭.
 *
 * F250: 검색은 명사형 도메인. 액션 동사 없음. PHI 없음.
 */

import type { ScoreDef } from '../score/types';
import type { CalcDef } from './types';

/** 검색에 사용할 후보 필드. null/undefined 는 무시. */
type Searchable = ReadonlyArray<string | null | undefined>;

/**
 * 후보 필드 배열을 단일 소문자 haystack 으로 합침.
 * trim + join(' ') + toLowerCase. 빈 값은 제거.
 */
export function buildHaystack(fields: Searchable): string {
  return fields
    .filter((f): f is string => typeof f === 'string' && f.length > 0)
    .join(' ')
    .toLowerCase();
}

/**
 * 검색어 정규화 — trim + 소문자. 다중 공백을 단일 공백으로.
 * 빈 검색어는 빈 문자열 반환(= 필터 미적용 신호).
 */
export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

/**
 * 토큰 AND 매칭 — 검색어를 공백으로 쪼갠 모든 토큰이 haystack 에 포함되어야 함.
 * 예: "wells pe" → "wells" AND "pe" 둘 다 포함된 항목만.
 * 빈 토큰은 무시.
 */
export function matchesQuery(haystack: string, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const tokens = normalizedQuery.split(' ').filter(Boolean);
  return tokens.every((t) => haystack.includes(t));
}

/**
 * 계산기 목록을 검색어로 필터링. 한국어명/영문명/설명/공식/code 매칭.
 * 빈 검색어 → 원본 복사본. 입력 배열은 변경하지 않음(immutable).
 */
export function filterCalculators(
  list: readonly CalcDef[],
  query: string,
): CalcDef[] {
  const q = normalizeQuery(query);
  if (!q) return [...list];
  return list.filter((def) => {
    const hay = buildHaystack([
      def.nameKo,
      def.nameEn,
      def.description,
      def.formulaKo,
      def.code,
      def.categoryKo,
    ]);
    return matchesQuery(hay, q);
  });
}

/**
 * 점수 목록을 검색어로 필터링. 한국어명/영문명/설명/code/카테고리 매칭.
 * 빈 검색어 → 원본 복사본. 입력 배열은 변경하지 않음(immutable).
 */
export function filterScores(
  list: readonly ScoreDef[],
  query: string,
): ScoreDef[] {
  const q = normalizeQuery(query);
  if (!q) return [...list];
  return list.filter((def) => {
    const hay = buildHaystack([
      def.nameKo,
      def.nameEn,
      def.description,
      def.code,
      def.categoryKo,
    ]);
    return matchesQuery(hay, q);
  });
}
