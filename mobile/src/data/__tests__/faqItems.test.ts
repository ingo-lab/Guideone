/**
 * faqItems — unit tests (Round 160A).
 *
 * Covers:
 *   1. Total item count is 15.
 *   2. Schema integrity — every item has non-empty id, category, question, answer.
 *   3. Every item category is a valid FaqCategory value.
 *   4. Each FaqCategory has at least 1 item.
 *   5. Items with personas field have a non-empty array of valid PersonaGroup values.
 *   6. Each PersonaGroup appears in at least 5 items.
 *   7. PERSONA_GROUP_META has exactly 5 keys with non-empty labels.
 *   8. FAQ_CATEGORY_META covers all FaqCategory values.
 *   9. All item ids are unique.
 *  10. rounds items do not include student or researcher personas.
 */

import {
  FAQ_CATEGORY_META,
  FAQ_ITEMS,
  PERSONA_GROUP_META,
  type FaqCategory,
  type PersonaGroup,
} from '../faqItems';

const VALID_CATEGORIES: FaqCategory[] = ['intro', 'clinical', 'rounds', 'notes', 'privacy'];
const VALID_PERSONA_GROUPS: PersonaGroup[] = [
  'student',
  'intern',
  'resident',
  'attending',
  'researcher',
];

// ── Test 1: total item count ──────────────────────────────────────────────────

it('FAQ_ITEMS has at least 15 entries', () => {
  expect(FAQ_ITEMS.length).toBeGreaterThanOrEqual(15);
});

// ── Test 2: schema integrity — required string fields ────────────────────────

it('every FAQ item has non-empty id, category, question, and answer', () => {
  for (const item of FAQ_ITEMS) {
    expect(typeof item.id).toBe('string');
    expect(item.id.length).toBeGreaterThan(0);
    expect(typeof item.category).toBe('string');
    expect(item.category.length).toBeGreaterThan(0);
    expect(typeof item.question).toBe('string');
    expect(item.question.length).toBeGreaterThan(0);
    expect(typeof item.answer).toBe('string');
    expect(item.answer.length).toBeGreaterThan(0);
  }
});

// ── Test 3: every item category is a valid FaqCategory ───────────────────────

it('every FAQ item category is a valid FaqCategory value', () => {
  for (const item of FAQ_ITEMS) {
    expect(VALID_CATEGORIES).toContain(item.category);
  }
});

// ── Test 4: every category has at least 1 item ───────────────────────────────

it('each FaqCategory has at least 1 item', () => {
  for (const cat of VALID_CATEGORIES) {
    const count = FAQ_ITEMS.filter((i) => i.category === cat).length;
    expect(count).toBeGreaterThanOrEqual(1);
  }
});

// ── Test 5: personas field — when present, non-empty with valid values ────────

it('items with personas field have at least 1 valid PersonaGroup value', () => {
  for (const item of FAQ_ITEMS) {
    if (item.personas !== undefined) {
      expect(item.personas.length).toBeGreaterThan(0);
      for (const pg of item.personas) {
        expect(VALID_PERSONA_GROUPS).toContain(pg);
      }
    }
  }
});

// ── Test 6: each PersonaGroup appears in at least 5 items ────────────────────

it('each PersonaGroup appears in at least 5 FAQ items', () => {
  for (const group of VALID_PERSONA_GROUPS) {
    const count = FAQ_ITEMS.filter(
      (item) => item.personas !== undefined && item.personas.includes(group),
    ).length;
    expect(count).toBeGreaterThanOrEqual(5);
  }
});

// ── Test 7: PERSONA_GROUP_META covers all 5 groups ───────────────────────────

it('PERSONA_GROUP_META has exactly the 5 PersonaGroup keys with non-empty labels', () => {
  const keys = Object.keys(PERSONA_GROUP_META) as PersonaGroup[];
  expect(keys).toHaveLength(5);
  for (const group of VALID_PERSONA_GROUPS) {
    expect(PERSONA_GROUP_META[group]).toBeDefined();
    expect(PERSONA_GROUP_META[group].label.length).toBeGreaterThan(0);
  }
});

// ── Test 8: FAQ_CATEGORY_META covers all 5 categories ────────────────────────

it('FAQ_CATEGORY_META has entries for all FaqCategory values', () => {
  for (const cat of VALID_CATEGORIES) {
    expect(FAQ_CATEGORY_META[cat]).toBeDefined();
    expect(typeof FAQ_CATEGORY_META[cat].label).toBe('string');
    expect(FAQ_CATEGORY_META[cat].label.length).toBeGreaterThan(0);
  }
});

// ── Test 9: no duplicate ids ─────────────────────────────────────────────────

it('all FAQ item ids are unique', () => {
  const ids = FAQ_ITEMS.map((i) => i.id);
  const uniqueIds = new Set(ids);
  expect(uniqueIds.size).toBe(ids.length);
});

// ── Test 10: rounds items do not include student or researcher ────────────────

it('rounds category items do not include student or researcher personas', () => {
  const roundsItems = FAQ_ITEMS.filter((i) => i.category === 'rounds');
  for (const item of roundsItems) {
    if (item.personas !== undefined) {
      expect(item.personas).not.toContain('student');
      expect(item.personas).not.toContain('researcher');
    }
  }
});
