/**
 * PP01 — Specialty → PubMed MeSH Term mappings
 *
 * Maps the 9 broad clinical departments to PubMed search expressions used for
 * auto-curated paper recommendations. MeSH terms are paired with representative
 * journal abbreviations to surface high-signal literature.
 *
 * Department codes mirror the 9-code set in specialtyTaxonomy.ts:
 *   im, sx, peds, obgy, er, psych, neuro, ortho, anes
 *
 * Note: 'anes' is used here for the PP01 screen specialtyCode; the
 * DepartmentCode 'anesth' from departmentPresets.ts is mapped via
 * segmentToSpecialtyCode() in paperRecommendations.ts.
 */

export interface SpecialtyMeshMapping {
  /** PP01 specialty code — 2–5 character key */
  code: string;
  /** Korean department label */
  nameKo: string;
  /** PubMed MeSH / keyword expressions for the specialty */
  meshTerms: string[];
  /** Journal abbreviations (as used by PubMed source field) to boost display */
  journalFilters: string[];
}

export const SPECIALTY_MESH_MAPPINGS: SpecialtyMeshMapping[] = [
  {
    code: 'im',
    nameKo: '내과',
    meshTerms: [
      'internal medicine',
      'cardiology',
      'endocrinology',
      'gastroenterology',
      'nephrology',
      'pulmonology',
      'infectious disease',
      'hematology',
    ],
    journalFilters: [
      'N Engl J Med',
      'Lancet',
      'JAMA',
      'Ann Intern Med',
      'BMJ',
      'JAMA Intern Med',
    ],
  },
  {
    code: 'sx',
    nameKo: '외과',
    meshTerms: [
      'surgery',
      'surgical procedures operative',
      'laparoscopy',
      'general surgery',
      'abdominal surgery',
      'minimally invasive surgical procedures',
    ],
    journalFilters: [
      'Ann Surg',
      'Br J Surg',
      'JAMA Surg',
      'Surgery',
      'World J Surg',
    ],
  },
  {
    code: 'peds',
    nameKo: '소아과',
    meshTerms: [
      'pediatrics',
      'child health',
      'neonatology',
      'infant',
      'childhood disease',
      'pediatric emergency medicine',
    ],
    journalFilters: [
      'Pediatrics',
      'J Pediatr',
      'JAMA Pediatr',
      'Arch Dis Child',
      'Pediatr Infect Dis J',
    ],
  },
  {
    code: 'obgy',
    nameKo: '산부인과',
    meshTerms: [
      'obstetrics',
      'gynecology',
      'pregnancy',
      'maternal health',
      'reproductive medicine',
      'perinatology',
    ],
    journalFilters: [
      'Obstet Gynecol',
      'Am J Obstet Gynecol',
      'BJOG',
      'Fertil Steril',
    ],
  },
  {
    code: 'er',
    nameKo: '응급의학과',
    meshTerms: [
      'emergency medicine',
      'critical care',
      'resuscitation',
      'trauma',
      'acute disease',
      'emergency treatment',
    ],
    journalFilters: [
      'Ann Emerg Med',
      'Resuscitation',
      'Acad Emerg Med',
      'Emerg Med J',
      'J Emerg Med',
    ],
  },
  {
    code: 'psych',
    nameKo: '정신건강의학과',
    meshTerms: [
      'psychiatry',
      'mental disorders',
      'psychopharmacology',
      'psychotherapy',
      'bipolar disorder',
      'schizophrenia',
      'depressive disorder',
    ],
    journalFilters: [
      'Am J Psychiatry',
      'JAMA Psychiatry',
      'Lancet Psychiatry',
      'Br J Psychiatry',
      'Psychol Med',
    ],
  },
  {
    code: 'neuro',
    nameKo: '신경과',
    meshTerms: [
      'neurology',
      'stroke',
      'epilepsy',
      'neuroscience',
      'dementia',
      'multiple sclerosis',
      'Parkinson disease',
    ],
    journalFilters: [
      'Neurology',
      'Lancet Neurol',
      'JAMA Neurol',
      'Brain',
      'Ann Neurol',
    ],
  },
  {
    code: 'ortho',
    nameKo: '정형외과',
    meshTerms: [
      'orthopedics',
      'fractures bone',
      'arthroplasty',
      'joint replacement',
      'musculoskeletal diseases',
      'spine surgery',
    ],
    journalFilters: [
      'J Bone Joint Surg Am',
      'Clin Orthop Relat Res',
      'Bone Joint J',
      'Spine',
      'J Arthroplasty',
    ],
  },
  {
    code: 'anes',
    nameKo: '마취통증의학과',
    meshTerms: [
      'anesthesiology',
      'anesthesia',
      'pain management',
      'perioperative care',
      'regional anesthesia',
      'sedation',
    ],
    journalFilters: [
      'Anesthesiology',
      'Br J Anaesth',
      'Anesth Analg',
      'Eur J Anaesthesiol',
      'Pain',
    ],
  },
];

/** Lookup a mapping by specialty code. Returns undefined if not found. */
export function getMeshMapping(code: string): SpecialtyMeshMapping | undefined {
  return SPECIALTY_MESH_MAPPINGS.find((m) => m.code === code);
}
