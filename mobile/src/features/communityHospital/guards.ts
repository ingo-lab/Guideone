/**
 * Community Hospital — runtime guards and validation helpers.
 *
 * Covers:
 *  - F250 action-verb detection (ko + en)
 *  - PHI pattern detection
 *  - Label / prose / compose-body validation
 *  - Quote / paste ceiling (LEGAL §1.1 #3, 15-word limit)
 *  - Caveat structure validation (CM03)
 *  - CM02 tier write matrix
 *
 * Round 334 — initial implementation.
 * All strings are informational only; no action verbs in outputs.
 */

import type { HospitalAdaptation, DivergenceKind, AdaptationStatus } from './types';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

type OkResult = { ok: true };
type ErrResult<Code extends string> = { ok: false; code: Code; message: string };

function ok(): OkResult {
  return { ok: true };
}

function err<Code extends string>(code: Code, message: string): ErrResult<Code> {
  return { ok: false, code, message };
}

// ---------------------------------------------------------------------------
// F250 — banned action verbs
// ---------------------------------------------------------------------------

const KO_BANNED_VERBS = [
  '처방',
  '권고',
  '시행',
  '투여',
  '처치',
  '하세요',
  '권장',
  '추천',
  '권장합니다',
  '추천합니다',
] as const;

const EN_BANNED_VERBS = [
  'prescribe',
  'administer',
  'we recommend',
  'we suggest',
  'please take',
  'you should',
  'diagnose',
] as const;

/**
 * Returns the first matched banned verb in `text`, or null if clean.
 * Case-insensitive for English; exact substring for Korean.
 */
export function findActionVerb(text: string): string | null {
  for (const verb of KO_BANNED_VERBS) {
    if (text.includes(verb)) return verb;
  }
  const lower = text.toLowerCase();
  for (const verb of EN_BANNED_VERBS) {
    if (lower.includes(verb)) return verb;
  }
  return null;
}

/** Returns true when text contains a banned action verb. */
export function hasActionVerb(text: string): boolean {
  return findActionVerb(text) !== null;
}

// ---------------------------------------------------------------------------
// PHI patterns (client-side advisory check; server is authoritative)
// ---------------------------------------------------------------------------

const PHI_PATTERNS = [
  // Korean resident number (RRN): YYMMDD-NNNNNNN
  /\b\d{6}-\d{7}\b/,
  // Phone numbers: 010-NNNN-NNNN or 010NNNNNNNN
  /\b01[016789]-?\d{3,4}-?\d{4}\b/,
  // Name + "환자" or "님" heuristic: two Korean chars followed by 환자/님
  /[가-힣]{2,3}\s*(환자|님)\b/,
];

function hasPhiPattern(text: string): boolean {
  return PHI_PATTERNS.some((re) => re.test(text));
}

// ---------------------------------------------------------------------------
// Quote / paste ceiling (LEGAL §1.1 #3 — 15-word limit)
// ---------------------------------------------------------------------------

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Validates a pasted or quoted run of text.
 * Blocks when the run exceeds 15 words (LEGAL §1.1 #3).
 */
export function validateQuoteOrPaste(
  text: string,
): OkResult | ErrResult<'quote_too_long'> {
  if (wordCount(text) > 15) {
    return err(
      'quote_too_long',
      '학회 지침 본문은 저장되지 않습니다. 요약 대신 원문 링크가 함께 표시됩니다.',
    );
  }
  return ok();
}

// ---------------------------------------------------------------------------
// Label validation (≤15 words, no action verbs, no PHI)
// ---------------------------------------------------------------------------

/**
 * Validates a short label (GuideOne-authored descriptor, ≤15 words).
 */
export function validateLabel(
  label: string,
): OkResult | ErrResult<'label_too_long' | 'f250_action_verb' | 'phi_detected'> {
  if (wordCount(label) > 15) {
    return err('label_too_long', '라벨은 15단어 이하여야 합니다.');
  }
  const verb = findActionVerb(label);
  if (verb) {
    return err('f250_action_verb', `라벨에 금지 표현이 포함되어 있습니다: "${verb}"`);
  }
  if (hasPhiPattern(label)) {
    return err('phi_detected', '개인정보가 포함될 수 있는 표현을 확인해 주세요.');
  }
  return ok();
}

// ---------------------------------------------------------------------------
// User prose validation (bodyMd, reply body)
// ---------------------------------------------------------------------------

/**
 * Validates user-authored prose (adaptation bodyMd, thread bodyMd, reply bodyMd).
 * Blocks on F250 action verbs and PHI patterns.
 * Does NOT enforce length here (length limits are API-side).
 */
export function validateUserProse(
  prose: string,
): OkResult | ErrResult<'f250_action_verb' | 'phi_detected'> {
  if (hasPhiPattern(prose)) {
    return err('phi_detected', '개인정보가 포함될 수 있는 표현을 확인해 주세요.');
  }
  const verb = findActionVerb(prose);
  if (verb) {
    return err('f250_action_verb', `금지 표현이 포함되어 있습니다: "${verb}"`);
  }
  return ok();
}

// ---------------------------------------------------------------------------
// Compose body validation (single-line paste detection)
// ---------------------------------------------------------------------------

/**
 * Validates a compose body for long single-line paste runs.
 * A run of >15 words on a single line is treated as a potential society paste.
 */
export function validateComposeBody(
  body: string,
): OkResult | ErrResult<'f250_action_verb' | 'phi_detected' | 'quote_too_long'> {
  // Check each line for quote ceiling
  for (const line of body.split('\n')) {
    if (wordCount(line) > 15) {
      return err(
        'quote_too_long',
        '학회 지침 본문은 저장되지 않습니다. 요약 대신 원문 링크가 함께 표시됩니다.',
      );
    }
  }
  return validateUserProse(body) as
    | OkResult
    | ErrResult<'f250_action_verb' | 'phi_detected' | 'quote_too_long'>;
}

// ---------------------------------------------------------------------------
// Caveat structure validation (CM03)
// ---------------------------------------------------------------------------

interface CaveatInput {
  contextAxes: string[];
  confidence: 'personal' | 'department_practice' | 'literature_backed';
  evidenceLinks: string[];
}

/**
 * Validates a caveat structure (kind='caveat' threads, CM03).
 * Rules: ≥1 context axis, ≤3 evidence links (external URLs only).
 */
export function validateCaveat(
  caveat: CaveatInput,
  body: string,
): OkResult | ErrResult<'caveat_axes_required' | 'caveat_links_too_many' | 'f250_action_verb' | 'phi_detected'> {
  if (caveat.contextAxes.length === 0) {
    return err('caveat_axes_required', '환자 맥락 축을 하나 이상 선택해 주세요.');
  }
  if (caveat.evidenceLinks.length > 3) {
    return err('caveat_links_too_many', '근거 링크는 3개 이하여야 합니다.');
  }
  return validateUserProse(body) as
    | OkResult
    | ErrResult<'caveat_axes_required' | 'caveat_links_too_many' | 'f250_action_verb' | 'phi_detected'>;
}

// ---------------------------------------------------------------------------
// Case summary validation (CM04)
// ---------------------------------------------------------------------------

const CASE_SUMMARY_MAX_WORDS = 30;

/**
 * Validates a case summary (kind='case' close action, CM04).
 * Must be non-empty, ≤30 words, alias-only (PHI + F250 clean).
 */
export function validateCaseSummary(
  summary: string,
): OkResult | ErrResult<'summary_empty' | 'summary_too_long' | 'f250_action_verb' | 'phi_detected'> {
  if (!summary.trim()) {
    return err('summary_empty', '케이스 요약을 입력해 주세요.');
  }
  if (wordCount(summary) > CASE_SUMMARY_MAX_WORDS) {
    return err('summary_too_long', `케이스 요약은 ${CASE_SUMMARY_MAX_WORDS}단어 이하여야 합니다.`);
  }
  return validateUserProse(summary) as
    | OkResult
    | ErrResult<'summary_empty' | 'summary_too_long' | 'f250_action_verb' | 'phi_detected'>;
}

// ---------------------------------------------------------------------------
// CM02 tier write matrix
// ---------------------------------------------------------------------------

type Tier = 'visitor' | 'student' | 'physician';
type WriteAction =
  | 'discussion'
  | 'reply'
  | 'caveat'
  | 'case'
  | 'adaptation'
  | 'focus';

/** Read-only tier capability matrix — matches CM02 SoT. */
const WRITE_MATRIX: Record<Tier, WriteAction[]> = {
  visitor: [],
  student: ['discussion', 'reply', 'focus'],
  physician: ['discussion', 'reply', 'focus', 'caveat', 'case', 'adaptation'],
};

/**
 * Returns true when `tier` is allowed to perform `action`.
 * Client-side advisory only; server enforces independently (§7.6 SoT).
 */
export function canWrite(tier: Tier, action: WriteAction): boolean {
  return WRITE_MATRIX[tier].includes(action);
}

/**
 * Returns an ok result when `tier` is allowed, an err result otherwise.
 */
export function assertCanWrite(
  tier: Tier,
  action: WriteAction,
): OkResult | ErrResult<'insufficient_tier'> {
  if (canWrite(tier, action)) return ok();
  return err(
    'insufficient_tier',
    `이 기능은 ${tier === 'visitor' ? '로그인 후' : '의사 인증 후'} 이용하실 수 있습니다.`,
  );
}

// ---------------------------------------------------------------------------
// Type guards
// ---------------------------------------------------------------------------

const DIVERGENCE_KINDS: DivergenceKind[] = [
  'aligned',
  'narrower',
  'broader',
  'differs',
  'unspecified',
];

const ADAPTATION_STATUSES: AdaptationStatus[] = ['draft', 'published', 'archived'];

export function isHospitalAdaptation(value: unknown): value is HospitalAdaptation {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v['id'] === 'string' &&
    typeof v['hospitalCode'] === 'string' &&
    typeof v['baseGuidelineId'] === 'string' &&
    typeof v['title'] === 'string' &&
    typeof v['bodyMd'] === 'string' &&
    DIVERGENCE_KINDS.includes(v['divergence'] as DivergenceKind) &&
    ADAPTATION_STATUSES.includes(v['status'] as AdaptationStatus)
  );
}

export function isDivergenceKind(value: unknown): value is DivergenceKind {
  return typeof value === 'string' && DIVERGENCE_KINDS.includes(value as DivergenceKind);
}
