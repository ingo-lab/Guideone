/**
 * phiMask — pure, side-effect-free PHI redactor.
 *
 * MUST be run on every string before logging, telemetry, or network egress.
 * Pattern set is intentionally conservative; false positives are preferred
 * over leaks. Extend with reviewer sign-off only.
 *
 * [Layer 5 additions — Round N]:
 *   - PT- prefix 환자번호 (PT-12345678)
 *   - KCD 차트 일련번호 (I63-001234)
 *   - No-dash 한국 전화번호 (0212345678, 01012345678)
 *   - 단위 보존: mmHg, mg/dL, CHA2DS2-VASc 등은 마스킹 금지
 *   - 의료진 이름: context='case_note'(default) 시만 마스킹.
 *     context='guideline' 시 skip (published authorship 보존).
 */

import type { MaskedField, MaskedFieldKind } from './types';

interface Pattern {
  kind: MaskedFieldKind;
  regex: RegExp;
  replacement: string;
  /** 'all' = both contexts. 'case_note_only' = skip when context='guideline'. */
  context?: 'all' | 'case_note_only';
}

/** Medical unit tokens to protect from digit patterns. */
const UNIT_RE = /(?:mmHg|mg\/dL|mg\/dl|mEq\/L|mmol\/L|IU\/L|CHA2DS2[-–]VASc|HbA1c|eGFR|CrCl|BSA|BMI|BPM|bpm|rpm|°C|°F|%|SpO2|SPO2|cmH2O|L\/min|[μu]g\/dL|pg\/mL|ng\/dL|pmol\/L)/g;

const PATTERNS: Pattern[] = [
  // Korean RRN: YYMMDD-NNNNNNN
  {
    kind: 'rrn',
    regex: /\b\d{6}-\d{7}\b/g,
    replacement: '[RRN]',
    context: 'all',
  },
  // Prescription serial numbers (before phone pattern to avoid overlap)
  {
    kind: 'prescription_id',
    regex: /(?:처방번호|처방일련번호|처방\s*번호|Rx#?|RX#?)[\s:]*\d{6,12}/gi,
    replacement: '[RX_ID]',
    context: 'all',
  },
  // PT- prefixed patient numbers
  {
    kind: 'patient_id',
    regex: /\bPT-\d{6,10}\b/gi,
    replacement: '[PATIENT_ID]',
    context: 'all',
  },
  // Korean patient/record-number prefixes
  {
    kind: 'patient_id',
    regex: /(?:PT|MR|HN|등록번호|병록번호|환자번호|차트번호|chart)[-:\s]?[A-Z]?\d{6,10}/gi,
    replacement: '[PATIENT_ID]',
    context: 'all',
  },
  // KCD-style chart serial: e.g., I63-001234, J45.0-9876
  {
    kind: 'patient_id',
    regex: /\b[A-Z]\d{2}(?:\.\d{1,2})?-\d{4,8}\b/g,
    replacement: '[CHART_NO]',
    context: 'all',
  },
  // Standalone 8-digit numeric patient number
  {
    kind: 'patient_id',
    regex: /(?<![0-9A-Za-z/])\d{8}(?![0-9A-Za-z/])/g,
    replacement: '[PATIENT_ID]',
    context: 'all',
  },
  // Phone with separators: +82 optional, mobile + landline
  {
    kind: 'phone',
    regex: /(?:\+?82[-\s]?)?0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{4}(?!\d)/g,
    replacement: '[PHONE]',
    context: 'all',
  },
  // No-dash Korean phone: 0212345678 / 01012345678
  {
    kind: 'phone',
    regex: /(?<![0-9A-Za-z/])\b0(?:2|3[1-3]|[456][1-4]|1[016789])\d{7,8}\b(?![0-9A-Za-z/])/g,
    replacement: '[PHONE]',
    context: 'all',
  },
  // Email
  {
    kind: 'email',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: '[EMAIL]',
    context: 'all',
  },
  // Ward/room patterns
  {
    kind: 'ward',
    regex: /(?<![가-힣])\d{1,3}[A-Z]?(?:병동|병실)(?![가-힣])/g,
    replacement: '[WARD]',
    context: 'all',
  },
  {
    kind: 'ward',
    regex: /(?<![가-힣\d])\d{1,3}-\d{2,4}호(?![가-힣])/g,
    replacement: '[WARD]',
    context: 'all',
  },
  // Institution code (labelled)
  {
    kind: 'institution_code',
    regex: /(?:요양기관번호|기관코드|기관번호|요양기관\s*번호)[\s:]*\d{5,10}/gi,
    replacement: '[INST_CODE]',
    context: 'all',
  },
  // Physician name — case notes ONLY (auditor caveat: published authorship preserved)
  {
    kind: 'physician',
    regex: /(?:Dr\.|Prof\.)[\s:]*[가-힣]{2,4}/g,
    replacement: '[PHYSICIAN]',
    context: 'case_note_only',
  },
  {
    kind: 'physician',
    regex: /(?:담당의|주치의)[\s:]*[가-힣]{2,4}/g,
    replacement: '[PHYSICIAN]',
    context: 'case_note_only',
  },
  // Korean patient name heuristic
  {
    kind: 'name',
    regex: /(?:환자명?|성명|이름|보호자|성함)[\s:]*[가-힣]{2,4}/g,
    replacement: '[NAME]',
    context: 'all',
  },
  // 씨 suffix form
  {
    kind: 'name',
    regex: /[가-힣]{2,4}씨(?=[\s,.\n]|$)/g,
    replacement: '[NAME]씨',
    context: 'all',
  },
];

export type MaskContext = 'case_note' | 'guideline' | 'all';

export interface MaskResult {
  masked: string;
  redactedFields: MaskedField[];
}

/**
 * Mask PHI in `text`.
 *
 * @param text    - Input string.
 * @param context - 'case_note' (default): mask everything incl. physician names.
 *                  'guideline': skip physician/name patterns (published authorship preserved).
 *                  'all': alias for 'case_note'.
 */
export function maskPHI(text: string, context: MaskContext = 'case_note'): MaskResult {
  if (!text) return { masked: text ?? '', redactedFields: [] };

  // Protect unit tokens: substitute null-byte placeholders so digit patterns skip them.
  type UnitSlot = { placeholder: string; original: string };
  const unitSlots: UnitSlot[] = [];
  UNIT_RE.lastIndex = 0;
  const processed = text.replace(UNIT_RE, (match) => {
    const placeholder = `\x00U${unitSlots.length}\x00`;
    unitSlots.push({ placeholder, original: match });
    return placeholder;
  });

  function restoreUnits(s: string): string {
    let out = s;
    for (const slot of unitSlots) {
      out = out.split(slot.placeholder).join(slot.original);
    }
    return out;
  }

  type Span = MaskedField;
  const spans: Span[] = [];

  for (const p of PATTERNS) {
    if (p.context === 'case_note_only' && context === 'guideline') continue;

    p.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = p.regex.exec(processed)) !== null) {
      spans.push({
        kind: p.kind,
        start: m.index,
        end: m.index + m[0].length,
        replacement: p.replacement,
      });
      if (m.index === p.regex.lastIndex) p.regex.lastIndex++;
    }
  }

  if (spans.length === 0) {
    return { masked: restoreUnits(processed), redactedFields: [] };
  }

  // Sort by start asc, prefer longer matches; drop overlaps.
  spans.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const kept: Span[] = [];
  let cursor = -1;
  for (const s of spans) {
    if (s.start >= cursor) {
      kept.push(s);
      cursor = s.end;
    }
  }

  let out = '';
  let i = 0;
  for (const s of kept) {
    out += processed.slice(i, s.start) + s.replacement;
    i = s.end;
  }
  out += processed.slice(i);
  out = restoreUnits(out);

  return { masked: out, redactedFields: kept };
}
