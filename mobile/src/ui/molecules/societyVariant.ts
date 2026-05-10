/**
 * societyVariant — resolves society icon square colors + abbreviation.
 *
 * Design spec (card-guideline-row.html):
 *   40×40 rounded-lg square, brand-50 bg + brand-600 text for cardiology;
 *   specialty-specific palette for other domains.
 *
 * Color palette mirrors Tailwind config (tailwind.config.ts):
 *   brand teal: #E6F4F4 / #0B5C5C
 *   blue (infectious): #EFF6FF / #2563EB
 *   sky (nephrology): #E0F2FE / #0369A1
 *   amber (endocrine): #FEF3C7 / #B45309
 *   violet (pulmonology): #EDE9FE / #7C3AED
 *   bg-secondary (global/other): #F2F4F6 / #8B95A1
 *
 * Round 116: initial implementation for type-filter + row redesign.
 */

export interface SocietyVariant {
  /** Background hex — 40×40 icon square */
  bg: string;
  /** Foreground/text hex */
  fg: string;
  /** 2–5 char abbreviation rendered inside the icon square */
  abbrev: string;
}

type SocietyInput = {
  name_ko: string;
  name_en: string;
  /** society code from backend, e.g. "KSC", "KSID", "AHA" */
  code?: string;
};

// ── Korean abbreviation prefix → specialty bucket ────────────────────────────
// Ordered longest-match first so "심혈관" doesn't match on "심" alone.
const KO_PREFIX_MAP: Array<[string, 'cardio' | 'infectious' | 'nephro' | 'endo' | 'pulm']> = [
  ['심혈관', 'cardio'],
  ['심장', 'cardio'],
  ['순환기', 'cardio'],
  ['감염', 'infectious'],
  ['신장', 'nephro'],
  ['신장학', 'nephro'],
  ['내분비', 'endo'],
  ['당뇨', 'endo'],
  ['갑상선', 'endo'],
  ['비만', 'endo'],
  ['호흡기', 'pulm'],
  ['결핵', 'pulm'],
];

// ── English code prefix → specialty bucket ────────────────────────────────────
const CODE_PREFIX_MAP: Array<[string, 'cardio' | 'infectious' | 'nephro' | 'endo' | 'pulm']> = [
  ['KSC', 'cardio'],
  ['KAC', 'cardio'],
  ['KHS', 'cardio'],
  ['AHA', 'cardio'],
  ['ESC', 'cardio'],
  ['ACC', 'cardio'],
  ['KSID', 'infectious'],
  ['IDSA', 'infectious'],
  ['ESCMID', 'infectious'],
  ['KSN', 'nephro'],
  ['ASN', 'nephro'],
  ['ERA', 'nephro'],
  ['KSE', 'endo'],
  ['ENDO', 'endo'],
  ['AACE', 'endo'],
  ['KSDM', 'endo'],
  ['KTS', 'endo'],
  ['KAETO', 'endo'],
  ['KRS', 'pulm'],
  ['ERS', 'pulm'],
  ['ATS', 'pulm'],
  ['GINA', 'pulm'],
  ['GOLD', 'pulm'],
  ['KMTS', 'pulm'],
];

type Bucket = 'cardio' | 'infectious' | 'nephro' | 'endo' | 'pulm' | 'other';

const BUCKET_COLORS: Record<Bucket, { bg: string; fg: string }> = {
  cardio:     { bg: '#E6F4F4', fg: '#0B5C5C' }, // brand-50 / brand-600
  infectious: { bg: '#EFF6FF', fg: '#2563EB' }, // blue-50 / blue-600
  nephro:     { bg: '#E0F2FE', fg: '#0369A1' }, // sky-50 / sky-600
  endo:       { bg: '#FEF3C7', fg: '#B45309' }, // amber-50 / amber-700
  pulm:       { bg: '#EDE9FE', fg: '#7C3AED' }, // violet-50 / violet-600
  other:      { bg: '#F2F4F6', fg: '#8B95A1' }, // bg-secondary / fg-tertiary
};

function detectBucket(society: SocietyInput): Bucket {
  const code = (society.code ?? '').toUpperCase().trim();
  const nameKo = society.name_ko ?? '';

  // Code-based lookup first (O(n) but n ≤ 20, no perf concern)
  for (const [prefix, bucket] of CODE_PREFIX_MAP) {
    if (code.startsWith(prefix)) return bucket;
  }

  // Korean name prefix fallback
  for (const [prefix, bucket] of KO_PREFIX_MAP) {
    if (nameKo.includes(prefix)) return bucket;
  }

  return 'other';
}

/**
 * Derives the abbreviation shown inside the 40×40 icon square.
 *
 * Priority:
 *  1. society.code if ≤ 5 chars (already an abbreviation)
 *  2. First word of name_en split by space, truncated to 5 chars
 *  3. First 3 chars of name_ko
 */
function deriveAbbrev(society: SocietyInput): string {
  const code = (society.code ?? '').trim();
  if (code.length >= 2 && code.length <= 5) return code.toUpperCase();

  const nameEn = (society.name_en ?? '').trim();
  if (nameEn) {
    const firstWord = nameEn.split(/\s+/)[0];
    if (firstWord && firstWord.length <= 5) return firstWord.toUpperCase();
    if (firstWord) return firstWord.slice(0, 4).toUpperCase();
  }

  const nameKo = (society.name_ko ?? '').trim();
  if (nameKo) return nameKo.slice(0, 3);

  return '?';
}

/**
 * Main export — call once per row, memoize with useMemo if needed.
 *
 * @example
 *   const v = getSocietyVariant({ name_ko: '대한심장학회', name_en: 'Korean Society of Cardiology', code: 'KSC' });
 *   // → { bg: '#E6F4F4', fg: '#0B5C5C', abbrev: 'KSC' }
 */
export function getSocietyVariant(society: SocietyInput): SocietyVariant {
  const bucket = detectBucket(society);
  const { bg, fg } = BUCKET_COLORS[bucket];
  const abbrev = deriveAbbrev(society);
  return { bg, fg, abbrev };
}
