/**
 * 캐디 카드 (Caddie Card) — Anticipatory tool pre-stage.
 *
 * Like a golf caddie handing the right club before you ask: given the diagnosis
 * the clinician is currently viewing, surface the 1-2 calculators / scores /
 * dosing tools they most commonly OPEN next — zero search, zero config.
 *
 * ─── Legal / compliance boundary (do not cross) ──────────────────────────────
 * This is NAVIGATION, not clinical advice. The map encodes *which tool clinicians
 * commonly open for a diagnosis* — it never recommends a diagnosis, drug, dose,
 * or action. 의료기기법(SaMD) 비접촉. F250: returned labels are 명사형 only and
 * sourced from the existing tool registries (no authored action verbs here).
 * PHI 0: this module keys ONLY on a diagnosis label string (non-PHI clinical
 * term) — never patient identifiers.
 *
 * Pure module — no React / store / navigation imports. Unit-testable in isolation.
 * Every returned `route` is a real route and every `code` exists in a registry,
 * because labels are resolved live from the registries (dead links impossible).
 */

import { getCalc } from '@/features/calc/registry';
import { getDrug } from '@/features/dosing/registry';
import {
  getGuidelinesForDiagnosis,
  type GuidelineMeta,
} from '@/features/rounds/diagnosisGuidelineMap';
import { ALL_SCORE_DEFS, getScore } from '@/features/score/registry';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

export type ToolKind = 'score' | 'calc' | 'dosing';

export interface ToolSuggestion {
  kind: ToolKind;
  /** Registry code/id — guaranteed to resolve in its registry. */
  code: string;
  /** Korean display name (명사형, sourced from registry). */
  labelKo: string;
  /** Korean category label, when the registry provides one. */
  categoryKo?: string;
  /** Real in-app route, e.g. '/scores/curb-65' / '/calc/egfr-ckd-epi' / '/calc/drug/warfarin'. */
  route: string;
}

/** Internal pointer into a registry, resolved to a ToolSuggestion lazily. */
interface ToolRef {
  kind: ToolKind;
  code: string;
}

// ---------------------------------------------------------------------------
// Curated diagnosis → tool map
//
// Each keyword group lists ToolRefs in *open-order* (most commonly opened first).
// Codes are verified against the real registries; resolution below drops any
// that ever go missing, so the curated list can never produce a dead link.
//
// Order matters: the first keyword group whose keyword appears (case-insensitive
// substring) in the diagnosis wins. Place more specific groups before broader.
// ---------------------------------------------------------------------------

interface CuratedEntry {
  keywords: string[];
  tools: ToolRef[];
}

const CURATED_MAP: CuratedEntry[] = [
  // 폐렴 (CAP) → 중증도 점수 CURB-65, qSOFA
  {
    keywords: ['폐렴', 'pneumonia', 'cap', 'pna'],
    tools: [
      { kind: 'score', code: 'curb-65' },
      { kind: 'score', code: 'qsofa' },
    ],
  },
  // 심방세동 (AF) → 뇌졸중 위험 CHA₂DS₂-VASc + 출혈 위험 HAS-BLED
  {
    keywords: ['심방세동', 'atrial fibrillation', 'a-fib', 'afib', 'a fib', 'paf', '심방조동'],
    tools: [
      { kind: 'score', code: 'chads-vasc' },
      { kind: 'score', code: 'has-bled' },
    ],
  },
  // 패혈증 (sepsis) → qSOFA, SOFA
  {
    keywords: ['패혈증', 'sepsis', 'septic', '균혈증', 'bacteremia'],
    tools: [
      { kind: 'score', code: 'qsofa' },
      { kind: 'score', code: 'sofa' },
    ],
  },
  // 심부전 (HF) → 루프 이뇨제 용량 참조, NEWS2 활력 추적
  {
    keywords: ['심부전', 'heart failure', 'chf', 'hfref', 'hfpef', 'ahf', '울혈성'],
    tools: [
      { kind: 'dosing', code: 'furosemide' },
      { kind: 'score', code: 'news2' },
    ],
  },
  // 심근경색 / ACS → GRACE, HEART
  {
    keywords: [
      '심근경색',
      'acs',
      'stemi',
      'nstemi',
      'myocardial infarction',
      '관상동맥',
      'acute coronary',
      '협심증',
    ],
    tools: [
      { kind: 'score', code: 'grace' },
      { kind: 'score', code: 'heart' },
    ],
  },
  // DVT (심부정맥혈전증) → Wells (DVT), 에녹사파린 용량 참조
  {
    keywords: ['dvt', '심부정맥', '심부 정맥', 'deep vein', '하지정맥혈전'],
    tools: [
      { kind: 'score', code: 'wells-dvt' },
      { kind: 'dosing', code: 'enoxaparin' },
    ],
  },
  // 폐색전증 (PE) → Wells (PE), PESI
  {
    keywords: ['폐색전', 'pulmonary embolism', '폐동맥색전', 'pe '],
    tools: [
      { kind: 'calc', code: 'wells_pe' },
      { kind: 'score', code: 'pesi' },
    ],
  },
  // 뇌졸중 (stroke) → NIHSS, (TIA) ABCD²
  {
    keywords: ['뇌졸중', 'stroke', 'cerebrovascular', 'cva', '뇌경색', 'ischemic stroke'],
    tools: [
      { kind: 'score', code: 'nihss' },
      { kind: 'calc', code: 'abcd2' },
    ],
  },
  // TIA (일과성 허혈발작) → ABCD², NIHSS
  {
    keywords: ['tia', '일과성', 'transient ischemic'],
    tools: [
      { kind: 'calc', code: 'abcd2' },
      { kind: 'score', code: 'nihss' },
    ],
  },
  // AKI / CKD (신부전) → eGFR (CKD-EPI), Cockcroft-Gault CrCl
  {
    keywords: [
      'aki',
      'ckd',
      '신부전',
      '급성 신손상',
      '급성신손상',
      'chronic kidney',
      'acute kidney',
      '만성 콩팥',
      '만성콩팥',
      '신손상',
    ],
    tools: [
      { kind: 'calc', code: 'egfr-ckd-epi' },
      { kind: 'calc', code: 'crcl_cg' },
    ],
  },
  // 간경변 / 간부전 (cirrhosis) → MELD, Child-Pugh
  {
    keywords: ['간경변', 'cirrhosis', '간부전', 'liver failure', 'hepatic', '간경화'],
    tools: [
      { kind: 'score', code: 'meld' },
      { kind: 'score', code: 'child-pugh' },
    ],
  },
  // 당뇨병 (diabetes) → 메트포르민 용량 참조, eGFR (용량조절 맥락)
  {
    keywords: ['당뇨', 'diabetes', 'dm2', 't2dm', 'diabetic'],
    tools: [
      { kind: 'dosing', code: 'metformin' },
      { kind: 'calc', code: 'egfr-ckd-epi' },
    ],
  },
];

// ---------------------------------------------------------------------------
// Resolution — turn a ToolRef into a ToolSuggestion (or null if it doesn't exist)
// ---------------------------------------------------------------------------

function resolveRef(ref: ToolRef): ToolSuggestion | null {
  if (ref.kind === 'score') {
    const def = getScore(ref.code);
    if (!def) return null;
    return {
      kind: 'score',
      code: def.code,
      labelKo: def.nameKo,
      categoryKo: def.categoryKo,
      route: `/scores/${def.code}`,
    };
  }
  if (ref.kind === 'calc') {
    const def = getCalc(ref.code);
    if (!def) return null;
    return {
      kind: 'calc',
      code: def.code,
      labelKo: def.nameKo,
      categoryKo: def.categoryKo,
      route: `/calc/${def.code}`,
    };
  }
  // dosing
  const drug = getDrug(ref.code);
  if (!drug) return null;
  return {
    kind: 'dosing',
    code: drug.id,
    labelKo: drug.nameKo,
    categoryKo: drug.drugClass,
    route: `/calc/drug/${drug.id}`,
  };
}

// ---------------------------------------------------------------------------
// Strategy (b): fallback heuristic — tokenize diagnosis, match ScoreDef fields
// ---------------------------------------------------------------------------

/** Split a diagnosis into lowercase tokens of length >= 2 (drops noise). */
function tokenize(diagnosis: string): string[] {
  return diagnosis
    .toLowerCase()
    .split(/[^a-z0-9가-힣₂²]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * Heuristic match against the score registry. A score is a candidate when one
 * of the diagnosis tokens appears in its nameKo / nameEn / description /
 * categoryKo. Returns score refs in registry order (stable, deterministic).
 */
function fallbackScoreRefs(diagnosis: string): ToolRef[] {
  const tokens = tokenize(diagnosis);
  if (tokens.length === 0) return [];

  const refs: ToolRef[] = [];
  for (const def of ALL_SCORE_DEFS) {
    const haystack = [def.nameKo, def.nameEn, def.description, def.categoryKo]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (tokens.some((tok) => haystack.includes(tok))) {
      refs.push({ kind: 'score', code: def.code });
    }
  }
  return refs;
}

// ---------------------------------------------------------------------------
// Strategy (c): fold in GUIDELINE_REGISTRY score-calc shortcuts
//
// Some guideline entries carry `isScoreCalc` + `calcRoute` (e.g. '/scores/CURB65').
// Those routes use legacy uppercase codes that DON'T resolve in today's score
// registry, so we re-map the calcRoute tail to a real registry code rather than
// trusting the raw route (avoids dead links). Unknown → skipped.
// ---------------------------------------------------------------------------

/** Map a GUIDELINE_REGISTRY calcRoute tail to a real registry ToolRef, if known. */
const GUIDELINE_CALCROUTE_TO_REF: Record<string, ToolRef> = {
  CURB65: { kind: 'score', code: 'curb-65' },
  GRACE: { kind: 'score', code: 'grace' },
  NIHSS: { kind: 'score', code: 'nihss' },
  CKDEPI: { kind: 'calc', code: 'egfr-ckd-epi' },
  // HBA1C has no live tool in any registry → intentionally omitted (no dead link).
};

function guidelineScoreRefs(diagnosis: string): ToolRef[] {
  const metas: GuidelineMeta[] = getGuidelinesForDiagnosis(diagnosis, 5);
  const refs: ToolRef[] = [];
  for (const meta of metas) {
    if (!meta.isScoreCalc || !meta.calcRoute) continue;
    const tail = meta.calcRoute.split('/').filter(Boolean).pop() ?? '';
    const ref = GUIDELINE_CALCROUTE_TO_REF[tail.toUpperCase()];
    if (ref) refs.push(ref);
  }
  return refs;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

function dedupeKey(s: ToolSuggestion): string {
  return `${s.kind}:${s.code}`;
}

/**
 * Suggest the 1-`limit` tools a clinician most commonly OPENS next for a
 * diagnosis. Pure, defensive, immutable.
 *
 * Strategy, in priority order:
 *   (a) curated keyword → tool map (common diagnoses, hand-verified)
 *   (b) fallback heuristic: tokenize diagnosis, match score registry fields
 *   (c) fold in GUIDELINE_REGISTRY isScoreCalc shortcuts (re-mapped to real codes)
 *
 * Results are deduped (by kind+code) and capped at `limit`. Every returned
 * suggestion is resolved live from a registry, so `route` and `code` are always
 * real. Unknown / empty diagnosis → [] (caller renders nothing).
 *
 * @param diagnosis Non-PHI clinical diagnosis label (e.g. '폐렴', 'STEMI').
 * @param limit     Max suggestions to return (default 2).
 */
export function suggestToolsForDiagnosis(
  diagnosis: string,
  limit = 2,
): ToolSuggestion[] {
  if (!diagnosis || diagnosis.trim().length === 0) return [];
  if (limit <= 0) return [];

  const lower = diagnosis.toLowerCase();

  // Gather candidate refs in priority order: curated → guideline → fallback.
  const candidateRefs: ToolRef[] = [];

  // (a) curated — first matching keyword group wins.
  for (const entry of CURATED_MAP) {
    if (entry.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      candidateRefs.push(...entry.tools);
      break;
    }
  }

  // (c) guideline score-calc shortcuts (re-mapped to real registry codes).
  candidateRefs.push(...guidelineScoreRefs(diagnosis));

  // (b) heuristic fallback over the score registry.
  candidateRefs.push(...fallbackScoreRefs(diagnosis));

  // Resolve + dedupe + cap. Immutable: build a fresh array.
  const seen = new Set<string>();
  const out: ToolSuggestion[] = [];
  for (const ref of candidateRefs) {
    if (out.length >= limit) break;
    const resolved = resolveRef(ref);
    if (!resolved) continue;
    const key = dedupeKey(resolved);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(resolved);
  }

  return out;
}
