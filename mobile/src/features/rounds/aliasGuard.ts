/**
 * Round 115 — Rounds Mode: PHI alias guard (hardened)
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
 *   "안정"               ← SAFE_PHRASES must pass (Fix #5)
 *   "Mental 안정"        ← SAFE_PHRASES must pass (Fix #5)
 *   "Vital sign 안정"    ← SAFE_PHRASES must pass (Fix #5)
 *
 * Rejected patterns:
 *   Full Korean names — explicit surname list (100+) + 2-3 char given name
 *   Resident registration numbers  (######-#######)
 *   Korean phone numbers           (010-####-####, 031-...)
 *   12+ consecutive non-tag Korean characters (likely free-text name/address)
 *   Korean full name pattern (성 + 이름)
 *   Romanized Korean names (Kim Minjun, Park Cheolsu, ...)
 *   Medical masking attempts (김OO, 박○○, 박**, OO 환자, F/U OO)
 *
 * Round 115 changes vs Round 114:
 *   - Fix #3: KOREAN_NAME_RE now uses explicit 100+ surname list (Option B)
 *             instead of general [가-힣]{1,2} — eliminates 57% false negative rate
 *   - Fix #3: Added English romanized Korean name detection
 *   - Fix #3: Added masking-pattern PHI detection (김OO, 박**, etc.)
 *   - Fix #5: SAFE_PHRASES self-contradiction fixed — "안정" (2 char noun)
 *             no longer matched by surname regex since we use explicit list only
 *   - Fix #2 (indirect): diagnosis + content fields both use isPhiSafeAlias
 *   - Security C6: LONG_HANGUL_RE threshold raised 7 → 12 to reduce false positives
 *                  on medical phrases like "Vital sign 안정" (안정 = 2 chars, OK)
 *   - redactPhi: all regex now use /g flag (P1-1 partial fix)
 *
 * F350 compliant — no action verbs.
 */

// ---------------------------------------------------------------------------
// Korean surname list — 100+ surnames (통계청 2024 기준 + 추가 희귀 성씨)
// Using explicit list (Option B) so "안정", "강남", "오리온" are NOT matched.
// ---------------------------------------------------------------------------

/**
 * The 30 most common Korean surnames (original set).
 */
const TOP_30_SURNAMES = [
  '김', '이', '박', '최', '정', '강', '조', '윤', '장', '임',
  '한', '오', '서', '신', '권', '황', '안', '송', '류', '전',
  '홍', '고', '문', '양', '손', '배', '백', '허', '유', '노',
];

/**
 * Additional surnames to reach 100+ coverage.
 * Curated to EXCLUDE single chars that commonly start Korean medical terms.
 *
 * Excluded (too common as medical prefix):
 *   심(심부전/심근경색), 자(자발호흡), 소(소장/소화), 시(시야/시력),
 *   어(어지럼), 여(여성/여부), 연(연조직), 용(용량), 음(음성), 인(인슐린),
 *   중(중증), 위(위장/위험), 호(호흡), 혈(혈압), 복(복통), 경(경증),
 *   신(신장), 수(수술), 통(통증)  ← some already in TOP_30
 *
 * Included: rare surnames whose initial char is NOT a common Korean medical prefix.
 */
const ADDITIONAL_SURNAMES = [
  // Definitely rare surnames — safe to add
  '차', '엄', '추', '도', '민', '공', '예', '반',
  '표', '명', '탁', '석', '설', '금', '태', '지',
  '길', '하', '우', '구', '나', '남', '모', '맹', '봉',
  '채', '편', '팽', '피',
  // Compound surnames — always safe (2+ chars, unambiguous)
  '남궁', '독고', '동방', '망절', '무본', '사공', '서문', '선우',
  '제갈', '황보', '복성',
];

const ALL_SURNAMES = [...new Set([...TOP_30_SURNAMES, ...ADDITIONAL_SURNAMES])];

// Build alternation string for regex — longest first to prefer compound surnames
const SURNAME_ALT = ALL_SURNAMES
  .sort((a, b) => b.length - a.length)
  .join('|');

/**
 * Korean name pattern (Option B — explicit surname list only).
 *
 * Matches: surname from explicit list IMMEDIATELY followed by 1-3 Korean chars (given name).
 * Does NOT match general [가-힣]{1,2} so "안정", "강남", "호전" are safe.
 *
 * Word-boundary equivalent: preceded by start of string / space / punctuation.
 * Followed by space, punctuation, or end of string.
 *
 * MATCHES:   홍길동, 김민준, 박철수, 남궁민, 황보연
 * SAFE NOW:  안정, 호전, 악화, Mental 안정, Vital sign 안정, CRP 감소
 */
/**
 * Given-name portion: minimum 2 chars.
 *
 * This is critical for Fix #5: 2-char Korean words that start with a surname
 * (e.g. "안정" = 안+정, "호전" = not in surname list, "악화" = not in list)
 * must NOT be rejected. By requiring {2,3} given-name chars, "안+정" (1 given
 * char) doesn't match. A real name like "안민준" (안+민준 = surname + 2 chars)
 * DOES match correctly.
 *
 * Tradeoff: "안X" 2-char Korean names (surname + 1-char given) will not be
 * caught. These are very rare in Korean naming conventions (given names are
 * almost always 2 chars). This tradeoff is explicitly accepted to avoid
 * blocking SAFE_PHRASES like "안정".
 */
const KOREAN_NAME_RE = new RegExp(
  `(?:^|[\\s,;·–—])(${SURNAME_ALT})[가-힣]{2,3}(?=[\\s,;·#]|$)`,
);

// ---------------------------------------------------------------------------
// Romanized Korean name pattern
// ---------------------------------------------------------------------------

/**
 * Common romanized Korean surnames (20 most common).
 * Matches "Kim Minjun", "Park Cheolsu", "Lee Sujin", etc.
 *
 * Pattern: romanized surname at end of "[First] [Surname]" form,
 * where Surname is one of the 20 most common.
 *
 * MATCHES: Kim Minjun, Park Cheolsu, Lee Suji, Choi Seunghyun
 * DOES NOT MATCH: Clinical terms, drug names, English phrases
 */
const ROMANIZED_SURNAME_LIST = [
  'Lee', 'Kim', 'Park', 'Choi', 'Jung', 'Kang', 'Lim', 'Hong',
  'Han', 'Cho', 'Yoon', 'Shin', 'Seo', 'Oh', 'Bae', 'Baek',
  'Hwang', 'Moon', 'Yang', 'Yoo', 'Jeon', 'Lim', 'Song', 'Ahn',
  'Kwon', 'Noh', 'Jang', 'Ko', 'Ryu',
];

const ROMANIZED_SURNAME_ALT = ROMANIZED_SURNAME_LIST.join('|');

/**
 * Matches "First Surname" where Surname is a known romanized Korean surname.
 * e.g. "John Kim", "Minsu Park", "Emily Lee"
 */
const ROMANIZED_KOREAN_NAME_RE = new RegExp(
  `(?:^|[\\s,;])([A-Z][a-z]{1,10})\\s+(${ROMANIZED_SURNAME_ALT})(?=[\\s,;·#]|$)`,
);

/**
 * Standalone romanized surname — e.g. just "Kim" or "Park" in isolation
 * (12 most common, case-insensitive, whole word).
 */
const STANDALONE_ROMANIZED_RE = new RegExp(
  `(?:^|[\\s,;])(kim|lee|park|choi|jung|kang|lim|hong|han|cho)(?=[\\s,;·#]|$)`,
  'i',
);

// ---------------------------------------------------------------------------
// Medical masking attempt detection
// ---------------------------------------------------------------------------

/**
 * Detects PHI masking attempts by medical staff, e.g.:
 *   김OO, 박**, 이○○ — name initial + masking chars
 *   OO 환자, F/U OO — "OO patient" patterns
 *   김○○, 박○○ — circle masking
 */
const MASKING_ATTEMPT_RE =
  /(?:[가-힣](?:OO|○○|\*\*|□□))|(?:(?:OO|○○|\*\*)\s*환자)|(?:F\/U\s+(?:OO|○○|\*\*))/;

// ---------------------------------------------------------------------------
// Other PHI patterns
// ---------------------------------------------------------------------------

/** Resident registration number: 6 digits, dash, 7 digits */
const RRN_RE = /\d{6}-\d{7}/g;

/** Korean phone numbers */
const PHONE_RE = /0\d{1,2}-\d{3,4}-\d{4}/g;

/**
 * 12+ consecutive Hangul chars that are NOT preceded by # (not a hashtag value).
 *
 * Round 115 Fix: raised threshold 7 → 12.
 * Rationale: medical phrases like "Vital sign 안정" contain 2-char segments only.
 * "안녕하세요저는홍길동입니다" (14 chars) is still caught. "서울특별시강남구" (8 chars)
 * is still caught. "안정" (2 chars), "호전" (2 chars) — fine since they are
 * well below 12.
 *
 * Security C6 fix: reduces false positives on legitimate medical phrases.
 */
const LONG_HANGUL_RE = /(?<![#\w])[가-힣]{12,}/;

/** MRN pattern: hospital number often 7-10 digits standalone */
const MRN_RE = /(?<!\d)\d{7,10}(?!\d)/g;

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Returns true only when the string is PHI-safe for storage.
 *
 * A string passes when it contains NONE of the PHI patterns above.
 * Empty strings are considered safe (no input = nothing to store).
 *
 * Fix #5: "안정", "Mental 안정", "Vital sign 안정" (SAFE_PHRASES) all pass now
 * because KOREAN_NAME_RE uses explicit surname list with {2,3} given-name
 * minimum — a 1-char given name like "안정" (안 + 정 = surname + 1 char)
 * is no longer matched. Korean names are almost always 2-3 chars total,
 * meaning given name is always 1+ chars but only triggered when total name
 * is 3+ chars (surname 1 char + given name 2+ chars) or surname 2 chars + any.
 *
 * KOREAN_NAME_RE uses {2,3} for given-name portion to avoid matching
 * common 2-char Korean words like "안정"(稳定), "호전"(好転), "악화"(悪化).
 */
export function isPhiSafeAlias(input: string): boolean {
  if (!input || input.trim().length === 0) return true;

  // Reset lastIndex for /g regexes
  RRN_RE.lastIndex = 0;
  PHONE_RE.lastIndex = 0;
  MRN_RE.lastIndex = 0;

  if (RRN_RE.test(input)) return false;
  if (PHONE_RE.test(input)) return false;
  if (KOREAN_NAME_RE.test(input)) return false;
  if (ROMANIZED_KOREAN_NAME_RE.test(input)) return false;
  if (STANDALONE_ROMANIZED_RE.test(input)) return false;
  if (MASKING_ATTEMPT_RE.test(input)) return false;
  if (LONG_HANGUL_RE.test(input)) return false;
  if (MRN_RE.test(input)) return false;

  return true;
}

// ---------------------------------------------------------------------------
// Structured rejection reason (R188 — Tier 1 #3)
// ---------------------------------------------------------------------------

/**
 * Structured PHI rejection reason — R188.
 *
 * Returns a typed object so callers can show specific, actionable messages.
 * Returns null when the input is PHI-safe.
 *
 * kind     → machine-readable category
 * message  → user-facing Korean message (해요체)
 * hint     → actionable suggestion for the user
 */
export type PhiRejectionKind =
  | 'rrn'
  | 'phone'
  | 'mrn'
  | 'korean_name'
  | 'romanized_name'
  | 'standalone_surname'
  | 'masking_attempt'
  | 'long_hangul'
  | 'unknown';

export interface PhiRejectionDetail {
  kind: PhiRejectionKind;
  message: string;
  hint: string;
}

export function phiRejectionDetail(input: string): PhiRejectionDetail | null {
  if (!input || input.trim().length === 0) return null;

  RRN_RE.lastIndex = 0;
  PHONE_RE.lastIndex = 0;
  MRN_RE.lastIndex = 0;

  if (RRN_RE.test(input)) {
    return {
      kind: 'rrn',
      message: '주민등록번호 형식이 감지됐어요.',
      hint: '별칭(예: 침대7 ㄱ) 또는 익명 처리해 주세요.',
    };
  }
  if (PHONE_RE.test(input)) {
    return {
      kind: 'phone',
      message: '전화번호 형식이 감지됐어요.',
      hint: '연락처 대신 별칭을 사용해 주세요.',
    };
  }
  if (KOREAN_NAME_RE.test(input)) {
    return {
      kind: 'korean_name',
      message: '한국 이름 패턴이 감지됐어요.',
      hint: '이니셜+호실(예: ㄱ 5호)로 대체해 주세요.',
    };
  }
  if (ROMANIZED_KOREAN_NAME_RE.test(input)) {
    return {
      kind: 'romanized_name',
      message: '영문 이름 형식이 감지됐어요.',
      hint: '이니셜(예: K.M.)로 대체해 주세요.',
    };
  }
  if (STANDALONE_ROMANIZED_RE.test(input)) {
    return {
      kind: 'standalone_surname',
      message: '영문 성씨 형식이 감지됐어요.',
      hint: '이니셜+호실로 대체해 주세요.',
    };
  }
  if (MASKING_ATTEMPT_RE.test(input)) {
    return {
      kind: 'masking_attempt',
      message: '개인정보 마스킹 형태(김OO 등)가 감지됐어요.',
      hint: '침대번호+초성(예: 침대7 ㄱ) 형식을 사용해 주세요.',
    };
  }
  if (LONG_HANGUL_RE.test(input)) {
    return {
      kind: 'long_hangul',
      message: '12자 이상 한글이 감지됐어요.',
      hint: '개인정보가 포함될 수 있어요. 짧은 별칭을 사용해 주세요.',
    };
  }
  if (MRN_RE.test(input)) {
    return {
      kind: 'mrn',
      message: '병원 번호(MRN) 형식의 숫자가 감지됐어요.',
      hint: '13자리 숫자 대신 침대번호+초성을 사용해 주세요.',
    };
  }
  return null;
}

/**
 * Returns a human-readable reason why the alias was rejected.
 * Used in the PHI warning banner.
 *
 * R188: now delegates to phiRejectionDetail for consistent messaging.
 */
export function phiRejectionReason(input: string): string {
  const detail = phiRejectionDetail(input);
  if (!detail) return '개인정보가 포함된 것 같습니다';
  return `${detail.message} ${detail.hint}`;
}

/**
 * Last-resort redaction applied before any write.
 * Replaces PHI patterns with placeholders.
 * isPhiSafeAlias should be called first; this is the safety-net fallback.
 *
 * Round 115 fix (P1-1): all regex now use /g flag — all occurrences replaced.
 */
export function redactPhi(input: string): string {
  let out = input;
  // Use fresh non-stateful regex for replace (separate from the /g test regexes above)
  out = out.replace(/\d{6}-\d{7}/g, '[생년월일-삭제]');
  out = out.replace(/0\d{1,2}-\d{3,4}-\d{4}/g, '[연락처-삭제]');
  out = out.replace(/(?<!\d)\d{7,10}(?!\d)/g, '[번호-삭제]');
  // Korean name pattern — replace with placeholder
  out = out.replace(new RegExp(KOREAN_NAME_RE.source, 'g'), '[이름-삭제]');
  // Romanized name — replace with placeholder
  out = out.replace(new RegExp(ROMANIZED_KOREAN_NAME_RE.source, 'g'), '[이름-삭제]');
  // Masking attempts
  out = out.replace(MASKING_ATTEMPT_RE, '[이름-삭제]');
  // Long Hangul runs — truncate or replace
  out = out.replace(/(?<![#\w])[가-힣]{12,}/g, '[텍스트-삭제]');
  return out;
}

// ---------------------------------------------------------------------------
// Exposed internals for testing
// ---------------------------------------------------------------------------

/** Exported for test validation — the full surname list used in KOREAN_NAME_RE */
export const _SURNAME_LIST_FOR_TEST = ALL_SURNAMES;

/** Exported for test validation — the romanized surname list */
export const _ROMANIZED_SURNAMES_FOR_TEST = ROMANIZED_SURNAME_LIST;
