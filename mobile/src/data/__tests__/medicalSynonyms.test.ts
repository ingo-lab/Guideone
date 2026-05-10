/**
 * medicalSynonyms — unit tests.
 *
 * Covers:
 *   1. Schema integrity — every group has ≥ 2 terms.
 *   2. expandQuery('당뇨') returns ≥ 4 terms.
 *   3. expandQuery('preeclampsia') returns 전자간증 + 임신중독증.
 *   4. expandQuery('DKA') returns 당뇨병성 케토산증.
 *   5. expandQuery('xxxxx') (unknown) returns only ['xxxxx'] — no crash.
 *   6. Case-insensitive matching — 'PREECLAMPSIA' matches same as 'preeclampsia'.
 *   7. Original query always appears as first element.
 *   8. Partial-match — 'AF' matches 심방세동 group.
 *   9. Duplicate terms not introduced — result is deduplicated.
 *  10. expandQuery('') returns [''] — empty string guard.
 *  11. Korean query '전자간증' returns 'preeclampsia'.
 *  12. Acronym 'DM' returns '당뇨병'.
 */

import { MEDICAL_SYNONYMS, expandQuery } from '../medicalSynonyms';

// ---------------------------------------------------------------------------
// Test 1: Schema — every group has ≥ 2 terms
// ---------------------------------------------------------------------------

it('every MEDICAL_SYNONYMS group has ≥ 2 terms', () => {
  for (const group of MEDICAL_SYNONYMS) {
    expect(group.length).toBeGreaterThanOrEqual(2);
  }
});

// ---------------------------------------------------------------------------
// Test 2: expandQuery('당뇨') returns ≥ 4 terms
// ---------------------------------------------------------------------------

it("expandQuery('당뇨') returns ≥ 4 terms including diabetes / DM / 당뇨병", () => {
  const result = expandQuery('당뇨');
  expect(result.length).toBeGreaterThanOrEqual(4);
  // Must include common cross-lingual synonyms
  const lower = result.map((t) => t.toLowerCase());
  expect(lower).toContain('diabetes');
  expect(lower).toContain('dm');
  expect(lower).toContain('당뇨병');
});

// ---------------------------------------------------------------------------
// Test 3: expandQuery('preeclampsia') returns 전자간증 + 임신중독증
// ---------------------------------------------------------------------------

it("expandQuery('preeclampsia') returns 전자간증 and 임신중독증", () => {
  const result = expandQuery('preeclampsia');
  expect(result).toContain('전자간증');
  expect(result).toContain('임신중독증');
});

// ---------------------------------------------------------------------------
// Test 4: expandQuery('DKA') returns 당뇨병성 케토산증
// ---------------------------------------------------------------------------

it("expandQuery('DKA') returns 당뇨병성 케토산증", () => {
  const result = expandQuery('DKA');
  expect(result).toContain('당뇨병성 케토산증');
  expect(result).toContain('diabetic ketoacidosis');
});

// ---------------------------------------------------------------------------
// Test 5: Unknown term returns only the original query — no crash
// ---------------------------------------------------------------------------

it("expandQuery('xxxxx') returns only ['xxxxx'] for an unknown term", () => {
  const result = expandQuery('xxxxx');
  expect(result).toEqual(['xxxxx']);
});

// ---------------------------------------------------------------------------
// Test 6: Case-insensitive — 'PREECLAMPSIA' matches same group as 'preeclampsia'
// ---------------------------------------------------------------------------

it('case-insensitive matching — PREECLAMPSIA matches the same group as preeclampsia', () => {
  const upper = expandQuery('PREECLAMPSIA');
  const lower = expandQuery('preeclampsia');
  // Both should expand to the same synonym set (sets are equal ignoring first element casing)
  expect(new Set(upper.map((t) => t.toLowerCase()))).toEqual(
    new Set(lower.map((t) => t.toLowerCase())),
  );
  expect(upper).toContain('전자간증');
});

// ---------------------------------------------------------------------------
// Test 7: Original query always appears in result (position 0)
// ---------------------------------------------------------------------------

it('original query is always the first element of the result', () => {
  const queries = ['preeclampsia', '당뇨', 'DKA', 'xxxxx', 'AF'];
  for (const q of queries) {
    const result = expandQuery(q);
    expect(result[0]).toBe(q);
  }
});

// ---------------------------------------------------------------------------
// Test 8: Partial match — 'AF' matches 심방세동 atrial fibrillation group
// ---------------------------------------------------------------------------

it("expandQuery('AF') returns 심방세동 / atrial fibrillation via the cardiology group", () => {
  const result = expandQuery('AF');
  expect(result).toContain('심방세동');
  expect(result).toContain('atrial fibrillation');
});

// ---------------------------------------------------------------------------
// Test 9: No duplicate terms in result
// ---------------------------------------------------------------------------

it('expandQuery result contains no duplicate terms', () => {
  const queries = ['당뇨', 'preeclampsia', 'DKA', 'STEMI', 'sepsis'];
  for (const q of queries) {
    const result = expandQuery(q);
    const seen = new Set<string>();
    for (const term of result) {
      expect(seen.has(term)).toBe(false);
      seen.add(term);
    }
  }
});

// ---------------------------------------------------------------------------
// Test 10: Empty string guard — returns [''] without crashing
// ---------------------------------------------------------------------------

it("expandQuery('') returns [''] without throwing", () => {
  expect(expandQuery('')).toEqual(['']);
});

// ---------------------------------------------------------------------------
// Test 11: Korean → English — '전자간증' returns 'preeclampsia'
// ---------------------------------------------------------------------------

it("expandQuery('전자간증') returns 'preeclampsia' (KO → EN direction)", () => {
  const result = expandQuery('전자간증');
  expect(result).toContain('preeclampsia');
  expect(result).toContain('임신중독증');
});

// ---------------------------------------------------------------------------
// Test 12: Acronym 'DM' expands to 당뇨병
// ---------------------------------------------------------------------------

it("expandQuery('DM') expands to 당뇨병 and diabetes mellitus", () => {
  const result = expandQuery('DM');
  const lower = result.map((t) => t.toLowerCase());
  expect(lower).toContain('당뇨병');
  expect(lower).toContain('diabetes mellitus');
});
