/**
 * HO01 — PHI anonymization helpers for referral form.
 *
 * anonymizeName: replaces Korean fullname consonants (초성) after the first char.
 *   "홍길동" → "홍ㄱㄷ"
 *   "김민수" → "김ㅁㅅ"
 *
 * DESIGN: Only consonant-level anonymization so the form is still usable for
 * clinical coordination while reducing re-identification risk. Not a HIPAA
 * de-identification standard — educate users accordingly.
 *
 * Device-only: these helpers never touch the network.
 */

// Korean Unicode: 가 = 0xAC00, 각 syllable block = 0xAC00 + 28*21*initial + 28*vowel + final
// Cho-sung (initial consonants) array, index matches the high bits of syllable offset.
const CHOSUNG: readonly string[] = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ',
  'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

/**
 * Extract the initial consonant (초성) from a Korean syllable character.
 * Returns the original character if it is not a composed Korean syllable.
 */
export function extractChosung(char: string): string {
  const code = char.charCodeAt(0);
  if (code < 0xAC00 || code > 0xD7A3) return char; // not a Korean syllable block
  const offset = code - 0xAC00;
  const chosungIdx = Math.floor(offset / (21 * 28));
  return CHOSUNG[chosungIdx] ?? char;
}

/**
 * Anonymize a Korean name by keeping the first character and replacing the rest
 * with their initial consonants (초성).
 *
 * Rules:
 *   - Empty string → empty string
 *   - 1-char → returned as-is (already minimal)
 *   - 2+ chars → first char kept, rest → consonants
 *   - Non-Korean chars are passed through as-is (supports mixed names)
 *
 * Examples:
 *   "홍길동" → "홍ㄱㄷ"
 *   "김민수" → "김ㅁㅅ"
 *   "John"   → "John" (no change — no Korean syllables after first)
 */
export function anonymizeName(name: string): string {
  if (name.length === 0) return '';
  if (name.length === 1) return name;

  const first = name[0];
  const rest = name
    .slice(1)
    .split('')
    .map((ch) => extractChosung(ch))
    .join('');

  return first + rest;
}

/**
 * Count total PHI characters currently visible in form values.
 * Used for the PHI audit count shown at form bottom.
 *
 * @param values - key-value map of form fields
 * @param phiFieldIds - set of field ids marked phi:true
 */
export function countPhiChars(
  values: Record<string, string>,
  phiFieldIds: ReadonlySet<string>,
): number {
  let count = 0;
  for (const [id, val] of Object.entries(values)) {
    if (phiFieldIds.has(id) && typeof val === 'string') {
      count += val.length;
    }
  }
  return count;
}

/**
 * Apply anonymization to all PHI fields in a values map.
 * Only "name" field gets consonant treatment; other PHI fields are cleared.
 */
export function anonymizeFormValues(
  values: Record<string, string>,
  phiFieldIds: ReadonlySet<string>,
): Record<string, string> {
  const result: Record<string, string> = { ...values };
  for (const id of phiFieldIds) {
    if (!(id in result)) continue;
    if (id === 'name') {
      result[id] = anonymizeName(result[id] ?? '');
    } else if (id === 'birth_date') {
      // Keep year only: "1980-01-01" → "1980-**-**"
      const v = result[id] ?? '';
      const year = v.split('-')[0];
      result[id] = year ? `${year}-**-**` : v;
    } else if (id === 'rrn_partial') {
      result[id] = result[id] ? '******' : '';
    } else {
      // Generic: replace with empty to hide
      result[id] = '';
    }
  }
  return result;
}
