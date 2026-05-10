/**
 * Specialty Taxonomy — parent-child mapping for the 24-specialty picker.
 *
 * The canonical specialty system (app/profile/specialty.tsx) has 24 fine-grained
 * codes. The case library (mockCases.ts) was written against 9 broad parent codes.
 * This module bridges the gap without re-tagging the 27 existing cases.
 *
 * Parent codes (9 broad, from mockCases.ts):
 *   internal_medicine, general_surgery, pediatrics, obstetrics_gynecology,
 *   psychiatry, emergency, neurology, orthopedics, family_medicine
 *
 * Child codes (24 fine-grained, from specialtyModes.ts / specialty.tsx):
 *   cardiology, pulmonology, gastroenterology, nephrology, endocrinology,
 *   infectious_disease, hematology_oncology, rheumatology, neurology,
 *   psychiatry, dermatology, ophthalmology, ent, urology,
 *   obstetrics_gynecology, pediatrics, general_surgery, orthopedics,
 *   cardiac_surgery, neurosurgery, critical_care, emergency,
 *   family_medicine, preventive_medicine
 */

// ---------------------------------------------------------------------------
// Parent mapping
// ---------------------------------------------------------------------------

/**
 * Maps every fine-grained specialty code → its broad parent grouping.
 * Codes that are already a broad parent map to themselves.
 *
 * Priority rationale:
 *   - Subspecialties of internal medicine → internal_medicine
 *   - Procedural/surgical subspecialties → general_surgery (closest broad parent)
 *   - critical_care → emergency (closest broad parent in the 9-code set)
 *   - preventive_medicine → family_medicine (closest primary-care parent)
 *   - dermatology, ophthalmology → internal_medicine (non-surgical outpatient)
 *   - ent, urology → general_surgery (procedural/surgical)
 */
export const SPECIALTY_PARENT: Record<string, string> = {
  // Internal medicine subspecialties
  cardiology: 'internal_medicine',
  pulmonology: 'internal_medicine',
  gastroenterology: 'internal_medicine',
  nephrology: 'internal_medicine',
  endocrinology: 'internal_medicine',
  infectious_disease: 'internal_medicine',
  hematology_oncology: 'internal_medicine',
  rheumatology: 'internal_medicine',
  dermatology: 'internal_medicine',
  ophthalmology: 'internal_medicine',

  // Neurology — already a broad parent; maps to self
  neurology: 'neurology',

  // Psychiatry — already a broad parent; maps to self
  psychiatry: 'psychiatry',

  // Surgical subspecialties
  ent: 'general_surgery',
  urology: 'general_surgery',
  general_surgery: 'general_surgery',
  cardiac_surgery: 'general_surgery',
  neurosurgery: 'general_surgery',

  // OB/GYN — already in mockCases
  obstetrics_gynecology: 'obstetrics_gynecology',

  // Pediatrics — already in mockCases
  pediatrics: 'pediatrics',

  // Orthopedics — already in mockCases
  orthopedics: 'orthopedics',

  // Critical care → emergency (closest broad parent)
  critical_care: 'emergency',

  // Emergency — already a broad parent; maps to self
  emergency: 'emergency',

  // Primary care
  family_medicine: 'family_medicine',
  preventive_medicine: 'family_medicine',
};

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

/**
 * Returns the broad parent code for a given specialty.
 * If the specialty is already a parent (or is unknown), returns the input unchanged.
 */
export function getParentSpecialty(specialty: string): string {
  return SPECIALTY_PARENT[specialty] ?? specialty;
}

/**
 * Returns an ordered list of codes to try when resolving content for a specialty.
 * First entry is the specific code (highest priority).
 * Second entry is the broad parent code (fallback), if different from the specific code.
 *
 * Examples:
 *   cardiology  → ['cardiology', 'internal_medicine']
 *   emergency   → ['emergency']
 *   neurology   → ['neurology']
 *   critical_care → ['critical_care', 'emergency']
 */
export function expandSpecialtyForContent(specialty: string): string[] {
  const parent = getParentSpecialty(specialty);
  return parent === specialty ? [specialty] : [specialty, parent];
}
