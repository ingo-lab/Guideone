/**
 * MN01 — 의학 니모닉 검색 (pure search logic)
 *
 * UI / store 와 완전히 분리된 순수 함수. React/Zustand import 없음 → 단위 테스트 가능.
 *
 * 매칭 규칙:
 *   - 대소문자 무시 (case-insensitive).
 *   - mnemonic OR topicKo OR (items 의 meaningKo / key) 중 하나라도 검색어를
 *     포함하면 매칭.
 *   - 선택적 category 필터 (opts.category).
 *
 * 정렬 규칙 (stable):
 *   1. 검색어와 정확히 일치하는 mnemonic (exact-mnemonic-match) 우선.
 *   2. 그다음 mnemonic 알파벳(locale 무시) 오름차순.
 *
 * 빈 검색어 동작:
 *   - query 가 공백/빈 문자열이면 "전체 목록"을 반환한다(필터 미적용 신호).
 *     화면은 검색 전에도 카테고리 브라우징이 가능해야 하므로 [] 가 아니라
 *     전체를 돌려준다. category 필터만 있고 query 가 비어 있으면 해당 카테고리
 *     전체를 반환한다.
 *
 * 불변성: 입력 배열을 변경하지 않는다. 항상 새 배열을 반환.
 */

import {
  MEDICAL_MNEMONICS,
  MNEMONIC_CATEGORY_ORDER,
  type MedicalMnemonic,
} from '@/data/medicalMnemonics';

export interface SearchMnemonicsOptions {
  /** 카테고리 코드로 결과를 제한 (예: 'anatomy'). 미지정 시 전체 카테고리. */
  category?: string;
  /** 검색 대상 데이터셋 오버라이드 (테스트용). 기본값은 번들 데이터. */
  source?: readonly MedicalMnemonic[];
}

/** 검색어 정규화 — trim + 소문자 + 다중 공백 단일화. */
function normalize(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** mnemonic 알파벳(locale 무시) 오름차순 비교. */
function byMnemonicAlpha(a: MedicalMnemonic, b: MedicalMnemonic): number {
  const aa = a.mnemonic.toLowerCase();
  const ba = b.mnemonic.toLowerCase();
  if (aa < ba) return -1;
  if (aa > ba) return 1;
  return 0;
}

/** 한 니모닉이 검색어(q)를 어느 필드에서든 포함하는지 — 방어적 옵셔널 체크. */
function matches(entry: MedicalMnemonic, q: string): boolean {
  if (entry.mnemonic.toLowerCase().includes(q)) return true;
  if (entry.topicKo.toLowerCase().includes(q)) return true;
  const items = Array.isArray(entry.items) ? entry.items : [];
  return items.some(
    (it) =>
      (it.meaningKo?.toLowerCase().includes(q) ?? false) ||
      (it.key?.toLowerCase().includes(q) ?? false),
  );
}

/**
 * 니모닉 목록을 검색. mnemonic / topicKo / items(meaningKo·key) 부분 일치(대소문자 무시).
 * 선택적 category 필터. exact-mnemonic-match 우선 + mnemonic 알파벳 stable sort.
 *
 * @param query - 검색어. 빈 문자열이면 (category 필터 적용 후) 전체 반환.
 * @param opts  - category 필터 / source 오버라이드.
 * @returns 매칭된 니모닉들의 새 배열(immutable).
 */
export function searchMnemonics(
  query: string,
  opts: SearchMnemonicsOptions = {},
): MedicalMnemonic[] {
  const source = opts.source ?? MEDICAL_MNEMONICS;

  // 1) 카테고리 선필터.
  const scoped =
    opts.category != null && opts.category.length > 0
      ? source.filter((e) => e.category === opts.category)
      : [...source];

  const q = normalize(query);

  // 2) 빈 검색어 → 카테고리 스코프 전체를 alpha 정렬해 반환.
  if (!q) {
    return scoped.slice().sort(byMnemonicAlpha);
  }

  // 3) 부분 일치 필터 (mnemonic OR topicKo OR items).
  const matched = scoped.filter((e) => matches(e, q));

  // 4) stable sort: exact mnemonic match 우선 → mnemonic 알파벳.
  return matched.slice().sort((a, b) => {
    const aExact = a.mnemonic.toLowerCase() === q ? 0 : 1;
    const bExact = b.mnemonic.toLowerCase() === q ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    return byMnemonicAlpha(a, b);
  });
}

/** MNEMONIC_CATEGORY_ORDER 의 요소 타입(방어적 비교용). */
type MnemonicCategoryCode = (typeof MNEMONIC_CATEGORY_ORDER)[number];

/**
 * 데이터에 실제로 등장하는 카테고리 코드 목록을 MNEMONIC_CATEGORY_ORDER 순서로 반환.
 * (정의는 있으나 항목이 0개인 카테고리는 제외.)
 */
export function listMnemonicCategories(
  source: readonly MedicalMnemonic[] = MEDICAL_MNEMONICS,
): string[] {
  const present = new Set(source.map((e) => e.category));
  const ordered = MNEMONIC_CATEGORY_ORDER.filter((c) => present.has(c));
  // ORDER 에 없는 카테고리가 데이터에 있다면 뒤에 알파벳 순으로 덧붙임(방어적).
  const extras = [...present]
    .filter((c) => !MNEMONIC_CATEGORY_ORDER.includes(c as MnemonicCategoryCode))
    .sort();
  return [...ordered, ...extras];
}
