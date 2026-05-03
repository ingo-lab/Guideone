/**
 * saveAsMemo — bridge from OCRResult (already masked) to a Korean memo
 * string + hints ready for the caseNotes store. Pure function, no I/O.
 *
 * The OCR pipeline produces structured fields (vitals, labs, meds, dx).
 * We render them as a compact, human-readable Korean memo and surface
 * specialty + ICD-10 hints separately so matchGuidelines can use them.
 */

import type { EMRField, OCRResult } from './types';

export interface SaveAsMemoResult {
  /** Korean memo body, ready for CaseNote.body. */
  body: string;
  /** Best-guess specialty (e.g. 'cardiology') for matcher hint. */
  specialtyHint?: string;
  /** Explicit ICD-10 codes lifted from diagnosis fields. */
  icd10Hints: string[];
}

const ICD_PREFIX_TO_SPECIALTY: Array<[RegExp, string]> = [
  [/^I/, 'cardiology'],          // I00-I99 circulatory
  [/^E(0[0-7]|1[0-4]|2[0-9]|3[0-5])/, 'endocrinology'], // E10/E11/E78 etc
  [/^J/, 'pulmonology'],         // J00-J99 respiratory
  [/^N/, 'nephrology'],          // N00-N39 kidney/genitourinary
  [/^K/, 'gastroenterology'],    // K00-K93 digestive
  [/^C/, 'oncology'],            // C00-C97 neoplasms
  [/^[AB]/, 'infectious_disease'], // A00-B99 infections
  [/^G/, 'neurology'],           // G00-G99 nervous
  [/^F/, 'psychiatry'],          // F00-F99 mental
  [/^M/, 'rheumatology'],        // M00-M99 musculoskeletal
];

function guessSpecialty(fields: EMRField[]): string | undefined {
  for (const f of fields) {
    if (f.kind !== 'diagnosis') continue;
    const code = (f.value || '').toUpperCase().trim();
    for (const [re, sp] of ICD_PREFIX_TO_SPECIALTY) {
      if (re.test(code)) return sp;
    }
  }
  return undefined;
}

function renderField(f: EMRField): string {
  const v = f.unit ? `${f.value} ${f.unit}` : f.value;
  const flag = f.flag ? ` (${f.flag})` : '';
  return `${f.key} ${v}${flag}`;
}

/**
 * Render OCRResult → Korean memo + matcher hints.
 *
 * Output format example:
 *
 *   [V/S] BP 142/91 mmHg (H), HR 88 bpm, SpO2 97 %
 *   [Labs] Cr 1.5 mg/dL (H), eGFR 52 mL/min/1.73m² (L), K 4.8 mmol/L
 *   [Meds] metformin 500mg bid
 *   [Dx] HTN I10
 *   ---
 *   (마스킹 원문) 환자: ... [PHONE] ...
 */
export function saveAsMemo(ocr: OCRResult): SaveAsMemoResult {
  const groups: Record<string, string[]> = {
    vital: [],
    lab: [],
    medication: [],
    diagnosis: [],
    unknown: [],
  };
  const icd10Hints: string[] = [];

  for (const f of ocr.fields) {
    const bucket = groups[f.kind] ?? groups.unknown;
    bucket.push(renderField(f));
    if (f.kind === 'diagnosis') {
      const code = (f.value || '').toUpperCase().trim();
      if (/^[A-Z]\d{2}/.test(code)) icd10Hints.push(code);
    }
  }

  const lines: string[] = [];
  if (groups.vital.length) lines.push(`[V/S] ${groups.vital.join(', ')}`);
  if (groups.lab.length) lines.push(`[Labs] ${groups.lab.join(', ')}`);
  if (groups.medication.length) lines.push(`[Meds] ${groups.medication.join(', ')}`);
  if (groups.diagnosis.length) lines.push(`[Dx] ${groups.diagnosis.join(', ')}`);
  if (groups.unknown.length) lines.push(`[기타] ${groups.unknown.join(', ')}`);

  if (ocr.maskedText) {
    lines.push('---');
    lines.push(`(마스킹 원문) ${ocr.maskedText}`);
  }

  return {
    body: lines.join('\n'),
    specialtyHint: guessSpecialty(ocr.fields),
    icd10Hints,
  };
}
