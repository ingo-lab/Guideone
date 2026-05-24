/**
 * Round 196 Phase E — Neonatal GA-corrected age helpers.
 *
 * Safety-critical: 23주 600g NICU context.
 * All computations are pure, boundary-checked, and exported for test coverage.
 *
 * Sources:
 *   - AAP Developmental Surveillance 2020 (corrected age until 2 years)
 *   - Nelson Textbook of Pediatrics 21st ed.
 */

/** Post-menstrual age in weeks (fractional). */
export function postMenstrualAge(gaWeeks: number, postnatalDays: number): number {
  if (gaWeeks < 22 || gaWeeks > 43) {
    throw new RangeError(`GA out of range: ${gaWeeks} weeks (expected 22–43)`);
  }
  if (postnatalDays < 0 || postnatalDays > 365) {
    throw new RangeError(`postnatalDays out of range: ${postnatalDays} (expected 0–365)`);
  }
  return gaWeeks + postnatalDays / 7;
}

/**
 * Corrected (adjusted) age in weeks, used until 24 months chronological age.
 *
 * correctedAge = chronologicalAge - (40 - GA)
 * Returns negative values when the infant is pre-term corrected-age (normal).
 */
export function correctedAgeWeeks(gaWeeks: number, chronologicalAgeWeeks: number): number {
  if (gaWeeks < 22 || gaWeeks > 43) {
    throw new RangeError(`GA out of range: ${gaWeeks} weeks (expected 22–43)`);
  }
  if (chronologicalAgeWeeks < 0) {
    throw new RangeError(`chronologicalAgeWeeks must be >=0`);
  }
  const prematurityWeeks = 40 - gaWeeks;
  return chronologicalAgeWeeks - prematurityWeeks;
}

/**
 * Classify PMA into a clinical tier for drug-dosing lookup.
 *
 * Returns one of: 'extreme_preterm' | 'very_preterm' | 'moderate_preterm' |
 *                 'late_preterm' | 'term_and_beyond'
 */
export type PmaTier =
  | 'extreme_preterm'   // PMA < 28 weeks
  | 'very_preterm'      // PMA 28–<32 weeks
  | 'moderate_preterm'  // PMA 32–<36 weeks
  | 'late_preterm'      // PMA 36–<38 weeks
  | 'term_and_beyond';  // PMA >= 38 weeks

export function pmaTier(pmaWeeks: number): PmaTier {
  if (pmaWeeks < 28) return 'extreme_preterm';
  if (pmaWeeks < 32) return 'very_preterm';
  if (pmaWeeks < 36) return 'moderate_preterm';
  if (pmaWeeks < 38) return 'late_preterm';
  return 'term_and_beyond';
}
