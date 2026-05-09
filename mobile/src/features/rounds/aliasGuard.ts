/**
 * Round 114 — Rounds Mode: PHI alias guard
 *
 * isPhiSafeAlias(input) → true  = safe to store (침대번호 + 초성 + hashtag form)
 *                        → false = likely PHI — reject and warn user
 *
 * redactPhi(input) — last-resort safety net before any storage write.
 *
 * Allowed alias format (examples):
 *   "침대7 ㅎ #pneumonia"
 *   "23 ㄱ #심부전"
 *   "A12 ㅂ #CKD"
 *   "침대7"              ← bed number alone is fine
 *   "#폐렴"              ← diagnosis tag alone is fine
 *
 * Rejected patterns:
 *   Full Korean names (2–4 chars, first char Korean surname)
 *   Resident registration numbers  (######-#######)
 *   Korean phone numbers           (010-####-####, 031-...)
 *   7+ consecutive non-tag Korean characters (likely free-text name/address)
 *   Korean full name pattern (성 + 이름 2-3자)
 *
 * F350 compliant — no action verbs.
 */

// ---------------------------------------------------------------------------
// PHI detection patterns
// ---------------------------------------------------------------------------

/**
 * Korean name pattern: the 30 most common Korean surnames followed by
 * exactly 1–2 Korean syllables (given name), forming a 2–3 char Korean name.
 * Uses word-boundary equivalent: start of string OR space/punctuation before surname.
 *
 * MATCHES: 홍길동, 김민준, 박철수, 강지은 #심부전, 이수지
 * DOES NOT MATCH: 폐렴, 심부전, 당뇨병, 뇌졸중 (medical terms)
 *
 * The character class covers all 30 top Korean surnames.
 */
const KOREAN_NAME_RE =
  /(?:^|[\s,;·–—])(김|이|박|최|정|강|조|윤|장|임|한|오|서|신|권|황|안|송|류|전|홍|고|문|양|손|배|백|허|유|노)[가-힣]{1,2}(?=\s|[,;·#]|$)/;

/** Resident registration number: 6 digits, dash, 7 digits */
const RRN_RE = /\d{6}-\d{7}/;

/** Korean phone numbers */
const PHONE_RE = /0\d{1,2}-\d{3,4}-\d{4}/;

/**
 * 7+ consecutive Hangul chars that are NOT preceded by # (not a hashtag value).
 * Designed to catch free-text sentences, names embedded in longer text.
 */
const LONG_HANGUL_RE = /(?<![#\w])[가-힣]{7,}/;

/** MRN pattern: hospital number often 7-10 digits standalone */
const MRN_RE = /(?<!\d)\d{7,10}(?!\d)/;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns true only when the string is PHI-safe for storage.
 *
 * A string passes when it contains NONE of the PHI patterns above.
 * Empty strings are considered safe (no input = nothing to store).
 */
export function isPhiSafeAlias(input: string): boolean {
  if (!input || input.trim().length === 0) return true;

  if (RRN_RE.test(input)) return false;
  if (PHONE_RE.test(input)) return false;
  if (KOREAN_NAME_RE.test(input)) return false;
  if (LONG_HANGUL_RE.test(input)) return false;
  if (MRN_RE.test(input)) return false;

  return true;
}

/**
 * Returns a human-readable reason why the alias was rejected.
 * Used in the PHI warning banner.
 */
export function phiRejectionReason(input: string): string {
  if (RRN_RE.test(input)) return '주민등록번호가 포함된 것 같습니다';
  if (PHONE_RE.test(input)) return '전화번호가 포함된 것 같습니다';
  if (KOREAN_NAME_RE.test(input)) return '환자 이름이 포함된 것 같습니다';
  if (LONG_HANGUL_RE.test(input)) return '개인정보가 포함될 수 있는 긴 한글 문자열입니다';
  if (MRN_RE.test(input)) return '병원 번호(MRN)처럼 보이는 숫자가 포함되어 있습니다';
  return '개인정보가 포함된 것 같습니다';
}

/**
 * Last-resort redaction applied before any write.
 * Replaces PHI patterns with placeholders.
 * isPhiSafeAlias should be called first; this is the safety-net fallback.
 */
export function redactPhi(input: string): string {
  let out = input;
  out = out.replace(RRN_RE, '[생년월일-삭제]');
  out = out.replace(PHONE_RE, '[연락처-삭제]');
  out = out.replace(MRN_RE, '[번호-삭제]');
  // Korean name pattern — replace with placeholder
  out = out.replace(KOREAN_NAME_RE, '[이름-삭제]');
  // Long Hangul runs — truncate or replace
  out = out.replace(LONG_HANGUL_RE, '[텍스트-삭제]');
  return out;
}
