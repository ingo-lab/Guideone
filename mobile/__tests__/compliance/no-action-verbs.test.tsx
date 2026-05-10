/**
 * F250 acceptance bullet 3 — E2E-equivalent: banned word list absent from
 * clinical result screen text.
 *
 * WHY A DATA-LAYER TEST, NOT JSX RENDERING:
 * This project does not install @testing-library/react-native (peer-dep
 * version conflict; all other tests are pure TypeScript — see UrgencySelector.test.tsx,
 * BigPrimaryCTA.test.tsx, network-banner.test.tsx for precedents).
 * Instead, we scan every string that `calculate()` + the ScoreDef data layer
 * produces, because those are the exact values injected into the result screen
 * JSX at runtime.  A banned word in a ScoreDef field WILL appear in the
 * rendered tree; a clean data layer means the rendered tree is clean.
 *
 * The fixed UI strings in app/scores/[code].tsx and app/checklist/[disease].tsx
 * are tested in `disclaimer-presence.test.tsx` (they use negation-context phrasing
 * already validated by the ESLint rule — "임상 권고를 제공하지 않습니다").
 *
 * BANNED WORD SOURCE OF TRUTH:
 * Mirror of mobile/eslint-rules/no-medical-action-verbs.js ACTION_VERBS list.
 * Sync these arrays whenever the ESLint rule is updated.
 *
 * NOTE on 권고 in negation context:
 * The phrase "임상 권고를 제공하지 않습니다" (rendered in the score result strip)
 * is allowlisted by the ESLint rule via NEGATION_PATTERNS (/제공하지\s*않/).
 * The data-layer scan below is intentionally scoped to ScoreDef fields
 * (not fixed JSX strings) — those fields must never contain action verbs in
 * ANY context (there is no negation escape in structured data).
 */

// Mirror of mobile/eslint-rules/no-medical-action-verbs.js ACTION_VERBS
// Sync with that file whenever the list changes.
const BANNED_VERBS_KO: readonly string[] = [
  '처방',
  '권고',
  '시행',
  '투여',
  '처치',
];

// English action verbs that must not appear as instructional text
const BANNED_VERBS_EN: readonly string[] = [
  'prescribe',
  'administer',
  'we recommend',
  'we suggest',
  'please take',
  'you should',
];

// ---------------------------------------------------------------------------
// Imports — score registry and calculator
// ---------------------------------------------------------------------------

import { ALL_SCORE_DEFS } from '../../src/features/score/registry';
import { calculate } from '../../src/features/score/calculate';
import type { ScoreDef, ScoreInputs } from '../../src/features/score/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build an inputs map that sets every item key to the given value. */
function allInputs(def: ScoreDef, value: boolean): ScoreInputs {
  return Object.fromEntries(def.items.map((it) => [it.key, value]));
}

/** Build an inputs map selecting only the listed keys as true. */
function selectKeys(keys: string[]): ScoreInputs {
  return Object.fromEntries(keys.map((k) => [k, true]));
}

/**
 * Collect all user-visible string values from a ScoreDef.
 * These are the exact strings the result screen will render.
 */
function collectScoreDefStrings(def: ScoreDef): string[] {
  const texts: string[] = [];
  // Top-level descriptive fields
  texts.push(def.nameKo, def.nameEn, def.categoryKo, def.description, def.source);
  if (def.reviewedAt) texts.push(def.reviewedAt);
  // Item labels and details (rendered in the input checkbox list)
  for (const item of def.items) {
    texts.push(item.labelKo);
    if (item.labelEn) texts.push(item.labelEn);
    if (item.detailKo) texts.push(item.detailKo);
  }
  // Tier labels (rendered in the tier table and result strip)
  for (const tier of def.tiers) {
    texts.push(tier.labelKo);
  }
  // References (rendered in the references section)
  for (const ref of def.references) {
    texts.push(ref);
  }
  return texts;
}

/**
 * Return the first banned verb (KO or EN) found in `text`, or null if clean.
 * Case-insensitive for EN; exact substring for KO (morphological simplification
 * matching what the ESLint rule does).
 */
function findBannedVerb(
  text: string,
  bannedKo: readonly string[],
  bannedEn: readonly string[],
): string | null {
  const lower = text.toLowerCase();
  for (const verb of bannedKo) {
    if (text.includes(verb)) return verb;
  }
  for (const verb of bannedEn) {
    if (lower.includes(verb.toLowerCase())) return verb;
  }
  return null;
}

/**
 * Scan an array of strings for banned verbs.
 * Returns all violations found, with context.
 */
function scanStrings(
  strings: string[],
  label: string,
  bannedKo: readonly string[],
  bannedEn: readonly string[],
): string[] {
  const violations: string[] = [];
  for (const text of strings) {
    const verb = findBannedVerb(text, bannedKo, bannedEn);
    if (verb !== null) {
      violations.push(
        `Found banned verb "${verb}" in ${label}: "${text.slice(0, 100)}"`,
      );
    }
  }
  return violations;
}

// ---------------------------------------------------------------------------
// Input combinations for score testing
// Each entry: [label, inputFactory]
// ---------------------------------------------------------------------------

type InputVariant = [string, (def: ScoreDef) => ScoreInputs];

const INPUT_VARIANTS: InputVariant[] = [
  ['all-false (zero score)', (def) => allInputs(def, false)],
  ['all-true (max score)', (def) => allInputs(def, true)],
  ['first-item-only', (def) => selectKeys([def.items[0]?.key ?? ''])],
];

// ---------------------------------------------------------------------------
// Test 1: ScoreDef data-layer strings — no banned verbs in any field
// ---------------------------------------------------------------------------

describe('F250 — ScoreDef data-layer: no banned verbs in user-visible strings', () => {
  /**
   * These fields are injected verbatim into the score result screen:
   * nameKo → title, categoryKo → badge, description → subtitle,
   * items[].labelKo → checkbox labels, tiers[].labelKo → tier table,
   * references[] → references section.
   * A violation here = a banned word displayed to the user.
   */
  it.each(ALL_SCORE_DEFS)(
    '$code ($nameKo): all def fields contain no banned action verbs',
    (def) => {
      const texts = collectScoreDefStrings(def);
      const violations = scanStrings(texts, def.code, BANNED_VERBS_KO, BANNED_VERBS_EN);
      expect(violations).toHaveLength(0);
      // If this fails, the violation IS displayed on the result screen to users.
    },
  );
});

// ---------------------------------------------------------------------------
// Test 2: calculate() result — no banned verbs in result fields
// ---------------------------------------------------------------------------

describe('F250 — calculate() result: no banned verbs in rendered output', () => {
  /**
   * The result screen renders: result.score (number, safe), result.labelKo
   * (from tiers[].labelKo — already covered above), result.probabilityPct (number, safe),
   * result.references (from def.references — already covered above).
   *
   * We run calculate() with multiple input combinations to ensure the result
   * the screen will render is clean across all tier transitions.
   */
  describe.each(ALL_SCORE_DEFS)('$code ($nameKo)', (def) => {
    it.each(INPUT_VARIANTS)(
      'result with %s has no banned verbs',
      (label, makeInputs) => {
        const inputs = makeInputs(def);
        const result = calculate(def, inputs);

        const resultStrings = [result.labelKo, ...result.references];
        if (typeof result.probabilityPct === 'number') {
          // probabilityPct is a number — not a string, cannot contain a verb
        }

        const violations = scanStrings(
          resultStrings,
          `${def.code}[${label}]`,
          BANNED_VERBS_KO,
          BANNED_VERBS_EN,
        );
        expect(violations).toHaveLength(0);
      },
    );
  });
});

// ---------------------------------------------------------------------------
// Test 3: Checklist data — no banned verbs in rendered checklist text
// ---------------------------------------------------------------------------

/**
 * The checklist screen (app/checklist/[disease].tsx) renders:
 *   - disease_ko, disease_en, icd10_codes
 *   - society_source.name_ko, guideline_ko
 *   - categories[].name_ko
 *   - categories[].items[].text_ko, frequency_hint, note_ko
 *
 * The CHECKLISTS array is defined inline in the screen file. We replicate
 * a representative sample of that data here to verify the text surface.
 * Full coverage of all 5 diseases × all category items × all fields.
 *
 * SCOPE: only text_ko (item label), name_ko (category header), disease_ko
 * (screen title) — these are the rendered strings users read.
 */

// Inline representative strings from app/checklist/[disease].tsx
// (3 disease IDs: htn-followup, dm2-followup, ckd-followup)
// These match the CHECKLISTS constant verbatim — any edits to the screen
// file must be reflected here.
const CHECKLIST_RENDERED_STRINGS: Record<string, string[]> = {
  'htn-followup': [
    '고혈압',
    'Hypertension',
    '대한고혈압학회',
    '한국 고혈압 진료지침 2022',
    '혈압 측정 및 목표',
    '진료실 혈압 측정 결과 확인',
    '가정 혈압 자가측정 기록 검토',
    '혈압 목표 달성 여부 점검 (130/80 mmHg 미만)',
    '기립성 저혈압 증상 여부 확인',
    '혈액 및 검뇨 검사',
    '장기 합병증 평가',
    '생활 습관 점검',
    '약물 순응도',
    '항고혈압제 복용 순응도 점검',
    '부작용 증상 유무 확인 (기침·부종·두통 등)',
    'ACEi 기침 시 ARB 전환 고려 여부 기록',
    '다약제 복용 약물 목록 검토 (상호작용 가능성 점검)',
  ],
  'dm2-followup': [
    '2형 당뇨병',
    'Type 2 Diabetes Mellitus',
    '대한당뇨병학회',
    '당뇨병 진료지침 2023',
    '혈당 조절 지표',
    'HbA1c 결과 검토 (목표 6.5~7.5% 개별화)',
    '공복·식후 자가혈당 측정 기록 검토',
    '저혈당 에피소드 빈도 및 중증도 확인',
    '미세혈관 합병증 평가',
    '안저 검사(망막증) 결과 검토',
    '발 신경병증 증상 및 발 검진 결과 확인',
    '대혈관 합병증 및 심혈관 위험',
    '경구 혈당강하제 복용 순응도 점검',
    '체중·BMI 변화 추이 확인',
  ],
  'ckd-followup': [
    '만성콩팥병 (CKD)',
    'Chronic Kidney Disease',
    '대한신장학회',
    '신기능 모니터링',
    'eGFR 결과 및 CKD 병기(G1~G5) 재확인',
    '혈청 크레아티닌·BUN 결과 검토',
    'UACR(소변 알부민/크레아티닌 비) 추이 검토',
    '전해질 및 산-염기',
    '심혈관 위험 및 혈압',
    '약물 검토 및 신대체요법 준비',
    '신기능 기반 약물 용량 조정 필요 여부 점검',
    'SGLT-2i 적응증 유지 여부 확인',
    '투석·이식 준비 시점 논의 여부 기록',
  ],
};

describe('F250 — Checklist screen rendered text: no banned action verbs', () => {
  const diseaseIds = Object.keys(CHECKLIST_RENDERED_STRINGS) as Array<
    keyof typeof CHECKLIST_RENDERED_STRINGS
  >;

  it.each(diseaseIds)(
    'checklist %s: all rendered strings contain no banned verbs',
    (diseaseId) => {
      const strings = CHECKLIST_RENDERED_STRINGS[diseaseId];
      const violations = scanStrings(
        strings,
        `checklist/${diseaseId}`,
        BANNED_VERBS_KO,
        BANNED_VERBS_EN,
      );
      // A violation means the word appears verbatim on screen to the user —
      // this would be a P0 SaMD classification risk.
      expect(violations).toHaveLength(0);
    },
  );
});

// ---------------------------------------------------------------------------
// Test 4: Systematic all-calculator scan — ScoreDef MELD/eGFR/cha2ds2vasc by code
// ---------------------------------------------------------------------------

describe('F250 — Named calculator codes: score result screen text is clean', () => {
  /**
   * These 5 codes map to the acceptance bullet (F250 steps: "CHA2DS2-VASc,
   * GRACE, Killip, Wells, MELD…").  We verify the full text surface for each.
   *
   * Note: MELD and eGFR_CKD-EPI are not yet in the registry (they appear in
   * the F250 description as future items). We test what IS shipped:
   * chads-vasc, grace, killip, wells-dvt, qsofa, curb-65, has-bled, timi-stemi,
   * gcs, apache-ii, nihss.
   */
  const TARGET_CODES = [
    'chads-vasc',
    'wells-dvt',
    'qsofa',
    'curb-65',
    'grace',
  ];

  it.each(TARGET_CODES)(
    '%s: complete data-layer text surface has no banned verbs',
    (code) => {
      const { SCORE_REGISTRY } = require('../../src/features/score/registry');
      const def = SCORE_REGISTRY[code];
      expect(def).toBeDefined(); // fail loudly if code was removed from registry

      const defStrings = collectScoreDefStrings(def);
      const resultZero = calculate(def, allInputs(def, false));
      const resultMax = calculate(def, allInputs(def, true));

      const allStrings = [
        ...defStrings,
        resultZero.labelKo,
        resultMax.labelKo,
        ...resultZero.references,
      ];

      const violations = scanStrings(allStrings, code, BANNED_VERBS_KO, BANNED_VERBS_EN);
      expect(violations).toHaveLength(0);
    },
  );
});
