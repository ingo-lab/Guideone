/**
 * F230 — Content validation tests for follow-up-checklists.json
 *
 * Validates:
 * 1. All 5 disease entries exist with required fields
 * 2. ZERO PHI input fields (no patient name/DOB/MRN fields)
 * 3. All item text uses noun/reminder form (no action verbs)
 * 4. Each disease has categories with items
 * 5. Society source has required citation fields
 */

import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// Load the JSON
// ---------------------------------------------------------------------------

const JSON_PATH = path.resolve(
  __dirname,
  '../../../content/samples/follow-up-checklists.json',
);

interface CheckItem {
  text_ko: string;
  frequency_hint: string;
  note_ko: string | null;
}

interface Category {
  name_ko: string;
  items: CheckItem[];
}

interface SocietySource {
  name_ko: string;
  name_en: string;
  guideline_ko: string;
  url: string;
  year: number;
}

interface DiseaseChecklist {
  id: string;
  disease_ko: string;
  disease_en: string;
  icd10_codes: string[];
  society_source: SocietySource;
  categories: Category[];
}

interface ChecklistsJSON {
  checklists: DiseaseChecklist[];
}

let data: ChecklistsJSON;

beforeAll(() => {
  expect(fs.existsSync(JSON_PATH)).toBe(true);
  const raw = fs.readFileSync(JSON_PATH, 'utf-8');
  data = JSON.parse(raw) as ChecklistsJSON;
});

// ---------------------------------------------------------------------------
// F350 lint equivalent: forbidden action verbs
// (matches no-medical-action-verbs ESLint rule)
// ---------------------------------------------------------------------------

const FORBIDDEN_VERBS = ['처방', '권고', '시행', '투여', '처치'];

function checkNoForbiddenVerbs(text: string): string | null {
  // Negation patterns that make the verb OK (same as the ESLint rule)
  const NEGATION_PATTERNS = [
    /제공하지\s*않/,
    /아닙니다/,
    /않습니다/,
    /없습니다/,
    /하지\s*않/,
    /의료인\s*책임/,
    /의료진의\s*책임/,
    /판단해야/,
    /판단에\s*따라/,
    /책임입니다/,
  ];
  const isNegated = NEGATION_PATTERNS.some((re) => re.test(text));
  if (isNegated) return null;

  for (const verb of FORBIDDEN_VERBS) {
    if (text.includes(verb)) return verb;
  }
  return null;
}

// PHI field indicators — these patterns in text_ko would indicate patient-specific input
const PHI_PATTERNS = [
  /환자\s*이름/,
  /환자명/,
  /성명/,
  /생년월일/,
  /주민등록번호/,
  /등록번호/,
  /MRN/i,
  /patient\s*name/i,
  /date\s*of\s*birth/i,
];

// ---------------------------------------------------------------------------
// Test: file structure
// ---------------------------------------------------------------------------

describe('follow-up-checklists.json — file structure', () => {
  it('has a checklists array', () => {
    expect(data).toHaveProperty('checklists');
    expect(Array.isArray(data.checklists)).toBe(true);
  });

  it('contains exactly 5 disease checklists', () => {
    expect(data.checklists).toHaveLength(5);
  });
});

// ---------------------------------------------------------------------------
// Test: required disease IDs exist
// ---------------------------------------------------------------------------

const EXPECTED_IDS = [
  'htn-followup',
  'dm2-followup',
  'dyslipidemia-followup',
  'copd-followup',
  'ckd-followup',
];

describe('follow-up-checklists.json — disease IDs', () => {
  it.each(EXPECTED_IDS)('disease "%s" exists', (id) => {
    const found = data.checklists.find((c) => c.id === id);
    expect(found).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// Test: required fields per disease
// ---------------------------------------------------------------------------

describe('follow-up-checklists.json — required fields', () => {
  it.each(EXPECTED_IDS)('%s has required top-level fields', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    expect(typeof d.disease_ko).toBe('string');
    expect(d.disease_ko.length).toBeGreaterThan(0);
    expect(typeof d.disease_en).toBe('string');
    expect(d.disease_en.length).toBeGreaterThan(0);
    expect(Array.isArray(d.icd10_codes)).toBe(true);
    expect(d.icd10_codes.length).toBeGreaterThan(0);
  });

  it.each(EXPECTED_IDS)('%s has society_source with required citation fields', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    const src = d.society_source;
    expect(typeof src.name_ko).toBe('string');
    expect(typeof src.name_en).toBe('string');
    expect(typeof src.guideline_ko).toBe('string');
    expect(typeof src.url).toBe('string');
    expect(src.url).toMatch(/^https?:\/\//);
    expect(typeof src.year).toBe('number');
    expect(src.year).toBeGreaterThan(2000);
  });

  it.each(EXPECTED_IDS)('%s has at least 3 categories', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    expect(d.categories.length).toBeGreaterThanOrEqual(3);
  });

  it.each(EXPECTED_IDS)('%s has at least 10 total items', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    const total = d.categories.reduce((s, c) => s + c.items.length, 0);
    expect(total).toBeGreaterThanOrEqual(10);
  });

  it.each(EXPECTED_IDS)('%s — each category has name_ko and at least 2 items', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    d.categories.forEach((cat) => {
      expect(typeof cat.name_ko).toBe('string');
      expect(cat.name_ko.length).toBeGreaterThan(0);
      expect(Array.isArray(cat.items)).toBe(true);
      expect(cat.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  it.each(EXPECTED_IDS)('%s — each item has text_ko and frequency_hint', (id) => {
    const d = data.checklists.find((c) => c.id === id)!;
    d.categories.forEach((cat) => {
      cat.items.forEach((item) => {
        expect(typeof item.text_ko).toBe('string');
        expect(item.text_ko.length).toBeGreaterThan(0);
        expect(typeof item.frequency_hint).toBe('string');
        expect(item.frequency_hint.length).toBeGreaterThan(0);
      });
    });
  });
});

// ---------------------------------------------------------------------------
// Test: ZERO PHI — F230 requirement
// ---------------------------------------------------------------------------

describe('follow-up-checklists.json — ZERO PHI fields', () => {
  it('no item text_ko contains patient identifier patterns', () => {
    const violations: string[] = [];
    data.checklists.forEach((disease) => {
      disease.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          for (const pattern of PHI_PATTERNS) {
            if (pattern.test(item.text_ko)) {
              violations.push(`[${disease.id}] "${item.text_ko}" matches PHI pattern ${pattern}`);
            }
          }
        });
      });
    });
    expect(violations).toHaveLength(0);
  });

  it('no category name_ko contains patient identifier patterns', () => {
    const violations: string[] = [];
    data.checklists.forEach((disease) => {
      disease.categories.forEach((cat) => {
        for (const pattern of PHI_PATTERNS) {
          if (pattern.test(cat.name_ko)) {
            violations.push(`[${disease.id}] category "${cat.name_ko}" matches PHI pattern`);
          }
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Test: F350 — no forbidden action verbs in item text
// ---------------------------------------------------------------------------

describe('follow-up-checklists.json — F350 no-action-verbs compliance', () => {
  it('no item text_ko contains forbidden action verbs', () => {
    const violations: string[] = [];
    data.checklists.forEach((disease) => {
      disease.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          const verb = checkNoForbiddenVerbs(item.text_ko);
          if (verb) {
            violations.push(`[${disease.id}] "${item.text_ko}" contains forbidden verb: "${verb}"`);
          }
          if (item.note_ko) {
            const noteVerb = checkNoForbiddenVerbs(item.note_ko);
            if (noteVerb) {
              violations.push(`[${disease.id}] note "${item.note_ko}" contains forbidden verb: "${noteVerb}"`);
            }
          }
        });
      });
    });
    expect(violations).toHaveLength(0);
  });

  it('no category name_ko contains forbidden action verbs', () => {
    const violations: string[] = [];
    data.checklists.forEach((disease) => {
      disease.categories.forEach((cat) => {
        const verb = checkNoForbiddenVerbs(cat.name_ko);
        if (verb) {
          violations.push(`[${disease.id}] category "${cat.name_ko}" contains forbidden verb: "${verb}"`);
        }
      });
    });
    expect(violations).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// Test: item text uses reminder/checking form (not imperative patient instructions)
// ---------------------------------------------------------------------------

describe('follow-up-checklists.json — reminder phrasing form', () => {
  const REMINDER_VERBS = ['확인', '검토', '점검', '추이', '결과', '여부'];

  it('all items contain at least one checking/reminder keyword', () => {
    const violations: string[] = [];
    data.checklists.forEach((disease) => {
      disease.categories.forEach((cat) => {
        cat.items.forEach((item) => {
          const hasReminderVerb = REMINDER_VERBS.some((v) => item.text_ko.includes(v));
          if (!hasReminderVerb) {
            violations.push(`[${disease.id}] item lacks reminder phrasing: "${item.text_ko}"`);
          }
        });
      });
    });
    expect(violations).toHaveLength(0);
  });
});
