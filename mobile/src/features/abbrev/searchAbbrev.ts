/**
 * AB01 — 의학 약어 사전 검색 (pure search logic)
 *
 * UI / store 와 완전히 분리된 순수 함수. React/Zustand import 없음 → 단위 테스트 가능.
 *
 * 매칭 규칙:
 *   - 대소문자 무시 (case-insensitive).
 *   - abbr OR meaningKo OR expansionEn, 그리고 동음이의 대체 의미
 *     (alsoMeans[].meaningKo / expansionEn) 중 하나라도 검색어를 포함하면 매칭.
 *     → 예: "다발성 경화증" 으로 MS, "장음" 으로 BS(대체 의미) 가 검색됨.
 *   - 선택적 category 필터 (opts.category).
 *
 * 정렬 규칙 (stable):
 *   1. 검색어와 정확히 일치하는 abbr (exact-abbr-match) 우선.
 *   2. 그다음 abbr 알파벳(로컬 무시) 오름차순.
 *
 * 빈 검색어 동작:
 *   - query 가 공백/빈 문자열이면 "전체 목록"을 반환한다(필터 미적용 신호).
 *     사전 화면은 검색 전에도 카테고리 브라우징이 가능해야 하므로 [] 가 아니라
 *     전체를 돌려주는 편이 사용자에게 자연스럽다. category 필터만 있고 query 가
 *     비어 있으면 해당 카테고리 전체를 반환한다.
 *
 * 불변성: 입력 배열을 변경하지 않는다. 항상 새 배열을 반환.
 */

import {
  ABBREV_CATEGORY_ORDER,
  MEDICAL_ABBREVIATIONS,
  type MedicalAbbreviation,
} from '@/data/medicalAbbreviations';

export interface SearchAbbrevOptions {
  /** 카테고리 코드로 결과를 제한 (예: 'orders'). 미지정 시 전체 카테고리. */
  category?: string;
  /** 검색 대상 데이터셋 오버라이드 (테스트용). 기본값은 번들 데이터. */
  source?: readonly MedicalAbbreviation[];
}

/** 검색어 정규화 — trim + 소문자 + 다중 공백 단일화. */
function normalize(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** abbr 알파벳(locale 무시) 오름차순 비교. */
function byAbbrAlpha(a: MedicalAbbreviation, b: MedicalAbbreviation): number {
  const aa = a.abbr.toLowerCase();
  const ba = b.abbr.toLowerCase();
  if (aa < ba) return -1;
  if (aa > ba) return 1;
  return 0;
}

/**
 * 약어 목록을 검색. abbr / meaningKo / expansionEn 부분 일치(대소문자 무시).
 * 선택적 category 필터. exact-abbr-match 우선 + abbr 알파벳 stable sort.
 *
 * @param query - 검색어. 빈 문자열이면 (category 필터 적용 후) 전체 반환.
 * @param opts  - category 필터 / source 오버라이드.
 * @returns 매칭된 약어들의 새 배열(immutable).
 */
export function searchAbbreviations(
  query: string,
  opts: SearchAbbrevOptions = {},
): MedicalAbbreviation[] {
  const source = opts.source ?? MEDICAL_ABBREVIATIONS;

  // 1) 카테고리 선필터.
  const scoped =
    opts.category != null && opts.category.length > 0
      ? source.filter((e) => e.category === opts.category)
      : [...source];

  const q = normalize(query);

  // 2) 빈 검색어 → 카테고리 스코프 전체를 alpha 정렬해 반환.
  if (!q) {
    return scoped.slice().sort(byAbbrAlpha);
  }

  // 3) 부분 일치 필터 (abbr OR meaningKo OR expansionEn OR 동음이의 대체 의미).
  const matched = scoped.filter((e) => {
    if (
      e.abbr.toLowerCase().includes(q) ||
      e.meaningKo.toLowerCase().includes(q) ||
      e.expansionEn.toLowerCase().includes(q)
    ) {
      return true;
    }
    // 동음이의 대체 의미(alsoMeans)도 검색 대상에 포함.
    return (e.alsoMeans ?? []).some(
      (alt) =>
        alt.meaningKo.toLowerCase().includes(q) ||
        alt.expansionEn.toLowerCase().includes(q),
    );
  });

  // 4) stable sort: exact abbr match 우선 → abbr 알파벳.
  return matched.slice().sort((a, b) => {
    const aExact = a.abbr.toLowerCase() === q ? 0 : 1;
    const bExact = b.abbr.toLowerCase() === q ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    return byAbbrAlpha(a, b);
  });
}

/**
 * 데이터에 실제로 등장하는 카테고리 코드 목록을 ABBREV_CATEGORY_ORDER 순서로 반환.
 * (정의는 있으나 항목이 0개인 카테고리는 제외.)
 */
export function listCategories(
  source: readonly MedicalAbbreviation[] = MEDICAL_ABBREVIATIONS,
): string[] {
  const present = new Set(source.map((e) => e.category));
  const ordered = ABBREV_CATEGORY_ORDER.filter((c) => present.has(c));
  // ORDER 에 없는 카테고리가 데이터에 있다면 뒤에 알파벳 순으로 덧붙임(방어적).
  const extras = [...present]
    .filter((c) => !ABBREV_CATEGORY_ORDER.includes(c as AbbrevCategoryCode))
    .sort();
  return [...ordered, ...extras];
}

/** ABBREV_CATEGORY_ORDER 의 요소 타입(방어적 비교용). */
type AbbrevCategoryCode = (typeof ABBREV_CATEGORY_ORDER)[number];
