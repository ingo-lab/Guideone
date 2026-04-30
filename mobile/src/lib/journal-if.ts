/**
 * Approximate impact factor snapshot for ~120 clinical journals.
 *
 * Source: aggregated from publicly-cited 2024 IF figures (Clarivate JCR
 * is paywalled). These are rounded approximations meant for ordering
 * and rough quality cues — NOT for any official metric reporting.
 *
 * Refresh annually via `scripts/refresh-journal-if.mjs` (TODO Round 14).
 *
 * Keys are PubMed `source` field values lowercased.
 */
export const JOURNAL_IF: Record<string, number> = {
  // Tier 1 — flagship general medicine
  'n engl j med': 96.2,
  'lancet': 98.4,
  'jama': 63.1,
  'bmj': 93.6,
  'nat med': 82.9,
  'ann intern med': 39.2,

  // Cardiology — top
  'circulation': 35.5,
  'eur heart j': 39.3,
  'j am coll cardiol': 24.0,
  'jacc cardiovasc interv': 11.7,
  'jacc heart fail': 12.8,
  'jama cardiol': 24.0,
  'eur heart j cardiovasc imaging': 6.8,
  'circ res': 16.5,
  'circ heart fail': 7.8,
  'circ arrhythm electrophysiol': 6.7,
  'heart rhythm': 5.6,
  'europace': 7.9,
  'j cardiovasc magn reson': 5.8,
  'cardiovasc res': 10.8,
  'am j cardiol': 2.3,
  'int j cardiol': 3.5,

  // Endocrinology / diabetes
  'diabetes care': 16.2,
  'lancet diabetes endocrinol': 44.0,
  'diabetes': 7.7,
  'diabetologia': 8.4,
  'j clin endocrinol metab': 5.8,
  'thyroid': 5.6,
  'eur j endocrinol': 5.3,
  'clin endocrinol (oxf)': 3.0,
  'endocr rev': 23.6,

  // Nephrology
  'kidney int': 19.6,
  'j am soc nephrol': 14.6,
  'am j kidney dis': 13.2,
  'clin j am soc nephrol': 9.6,
  'nephrol dial transplant': 6.2,
  'am j nephrol': 4.7,

  // Pulmonology / critical care
  'lancet respir med': 76.2,
  'am j respir crit care med': 24.7,
  'eur respir j': 24.3,
  'thorax': 9.0,
  'chest': 9.6,
  'crit care med': 8.8,
  'intensive care med': 38.9,
  'crit care': 15.1,
  'j thorac oncol': 21.0,

  // Infectious disease
  'lancet infect dis': 36.4,
  'clin infect dis': 11.8,
  'j infect dis': 5.0,
  'j antimicrob chemother': 3.9,
  'antimicrob agents chemother': 4.1,
  'open forum infect dis': 3.8,
  'emerg infect dis': 7.2,

  // Hematology / oncology
  'blood': 21.0,
  'j clin oncol': 45.3,
  'lancet oncol': 41.6,
  'jama oncol': 28.4,
  'cancer cell': 50.3,
  'haematologica': 8.2,
  'leukemia': 12.8,
  'br j haematol': 5.1,
  'ann oncol': 50.5,

  // Gastroenterology / hepatology
  'gastroenterology': 25.7,
  'gut': 23.0,
  'hepatology': 12.9,
  'j hepatol': 26.8,
  'am j gastroenterol': 8.0,
  'clin gastroenterol hepatol': 11.6,
  'aliment pharmacol ther': 6.6,
  'inflamm bowel dis': 4.5,
  'gastrointest endosc': 6.7,

  // Neurology / stroke / psychiatry
  'lancet neurol': 48.0,
  'neurology': 9.9,
  'jama neurol': 20.4,
  'stroke': 8.4,
  'ann neurol': 10.1,
  'brain': 14.5,
  'mov disord': 7.4,
  'epilepsia': 5.6,
  'lancet psychiatry': 30.8,
  'jama psychiatry': 25.8,
  'am j psychiatry': 17.7,

  // Surgery
  'ann surg': 13.3,
  'jama surg': 16.9,
  'br j surg': 9.6,
  'lancet': 98.4, // dup safe
  'world j surg': 2.4,
  'surg endosc': 3.1,
  'j am coll surg': 3.8,

  // Ob-gyn / pediatrics / radiology
  'obstet gynecol': 7.2,
  'am j obstet gynecol': 9.8,
  'lancet child adolesc health': 36.4,
  'jama pediatr': 24.7,
  'pediatrics': 8.0,
  'j pediatr': 4.1,
  'radiology': 12.1,
  'ajnr am j neuroradiol': 3.5,
  'eur radiol': 4.7,

  // Allergy / dermatology / rheumatology
  'j allergy clin immunol': 14.2,
  'allergy': 12.4,
  'br j dermatol': 11.0,
  'jama dermatol': 11.5,
  'arthritis rheumatol': 11.4,
  'ann rheum dis': 19.3,
  'lancet rheumatol': 27.0,

  // Public health / general
  'plos med': 15.8,
  'plos one': 3.7,
  'sci transl med': 15.8,
  'cell': 45.5,
  'nature': 50.5,
  'science': 44.7,

  // Korean journals (rough approximations from Korean Citation Index)
  'korean j intern med': 2.4,
  'j korean med sci': 3.0,
  'yonsei med j': 2.1,
  'gut liver': 3.4,
  'intest res': 3.0,
  'allergy asthma immunol res': 4.6,
  'diabetes metab j': 4.7,
  'endocrinol metab (seoul)': 4.0,
  'j stroke': 8.2,
  'acute crit care': 1.8,
  'infect chemother': 2.3,
  'j korean neurosurg soc': 1.7,
  'j korean med assoc': 0.6,
  'j liver cancer': 2.1,
  'clin mol hepatol': 14.0,
};
