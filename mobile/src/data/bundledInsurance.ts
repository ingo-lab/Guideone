/**
 * Bundled insurance catalog — local-first data accessor.
 *
 * Source: content/samples/insurance-multi.json (138 entries, Round 25 확장).
 * Shape matches InsuranceDto from @/lib/api with an added `category_ko` field
 * that exists in the JSON but not in the API DTO (API returns it as a top-level
 * field only in the extended cards endpoint).
 *
 * Data is DRAFT status. HIRA verification pending.
 * 90일 이상 미갱신 항목은 경고 배지 적용 (Round 21 policy).
 *
 * Metro: content/ directory is declared in metro.config.js watchFolders.
 * Jest: uses direct relative import — no alias mapping needed.
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const bundledData = require('../../../content/samples/insurance-multi.json') as {
  _comment?: string;
  _status?: string;
  insurance_cards?: BundledInsuranceCard[];
};

/**
 * Insurance card shape as it appears in insurance-multi.json.
 * Extends the API InsuranceDto with `category_ko` which is present in the
 * bundled JSON but not in every API response variant.
 */
export interface BundledInsuranceCard {
  id: string;
  edi_code?: string | null;
  kdc_code?: string | null;
  item_type: 'procedure' | 'drug' | 'test' | 'device' | string;
  category_ko: string;
  name_ko: string;
  name_en?: string;
  coverage_class: string;
  patient_share_pct: Record<string, number>;
  notice_id: string;
  notice_date: string;
  _reviewed_at?: string | null;
  source_url?: string;
  linked_card_ids?: string[];
}

/**
 * All 138 bundled insurance cards.
 *
 * Use this for the 보험 type-filter list. Same shape as backend returns
 * (for items that have category_ko populated).
 */
export const BUNDLED_INSURANCE: BundledInsuranceCard[] =
  Array.isArray(bundledData.insurance_cards) ? bundledData.insurance_cards : [];

export const BUNDLED_INSURANCE_COUNT = BUNDLED_INSURANCE.length;

/**
 * Filter insurance cards by Korean name, English name, or category.
 * Case-insensitive, partial match.
 */
export function filterInsurance(query: string): BundledInsuranceCard[] {
  if (!query.trim()) return BUNDLED_INSURANCE;
  const q = query.toLowerCase().trim();
  return BUNDLED_INSURANCE.filter(
    (c) =>
      c.name_ko.toLowerCase().includes(q) ||
      (c.name_en?.toLowerCase() ?? '').includes(q) ||
      c.category_ko.toLowerCase().includes(q),
  );
}

/**
 * Group insurance cards by category_ko.
 * Returns an ordered array of [category, cards] pairs sorted alphabetically.
 */
export function groupInsuranceByCategory(
  cards: BundledInsuranceCard[],
): Array<{ category: string; items: BundledInsuranceCard[] }> {
  const map = new Map<string, BundledInsuranceCard[]>();
  for (const card of cards) {
    const cat = card.category_ko || '기타';
    if (!map.has(cat)) map.set(cat, []);
    map.get(cat)!.push(card);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'ko'))
    .map(([category, items]) => ({ category, items }));
}
