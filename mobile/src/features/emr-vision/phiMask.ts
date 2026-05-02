/**
 * phiMask — pure, side-effect-free PHI redactor.
 *
 * MUST be run on every string before logging, telemetry, or network egress.
 * Pattern set is intentionally conservative; false positives are preferred
 * over leaks. Extend with reviewer sign-off only.
 */

import type { MaskedField, MaskedFieldKind } from './types';

interface Pattern {
  kind: MaskedFieldKind;
  regex: RegExp;
  replacement: string;
}

// Order matters - more specific patterns first so they win over generic ones.
const PATTERNS: Pattern[] = [
  // Korean RRN: 6 digits dash 7 digits (YYMMDD-NNNNNNN)
  {
    kind: 'rrn',
    regex: /\b\d{6}-\d{7}\b/g,
    replacement: '[RRN]',
  },
  // Phone numbers: mobile and landline, optional +82 prefix.
  {
    kind: 'phone',
    regex: /(?:\+?82[-\s]?)?0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{4}\b/g,
    replacement: '[PHONE]',
  },
  // Email addresses (RFC-lite, sufficient for redaction).
  {
    kind: 'email',
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: '[EMAIL]',
  },
  // Korean patient/record-number prefixes followed by 6-10 digits.
  {
    kind: 'patient_id',
    regex: /\b(?:M|P|MR|HN|등록번호|병록번호|환자번호)[-:\s]?\d{6,10}\b/gi,
    replacement: '[PATIENT_ID]',
  },
];

export interface MaskResult {
  masked: string;
  redactedFields: MaskedField[];
}

/**
 * Mask PHI in `text`. Returns the masked string plus offset metadata so the
 * caller can log "we redacted 2 RRNs and 1 phone" without leaking values.
 */
export function maskPHI(text: string): MaskResult {
  if (!text) return { masked: text ?? '', redactedFields: [] };

  type Span = MaskedField;
  const spans: Span[] = [];

  for (const p of PATTERNS) {
    p.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = p.regex.exec(text)) !== null) {
      spans.push({
        kind: p.kind,
        start: m.index,
        end: m.index + m[0].length,
        replacement: p.replacement,
      });
      if (m.index === p.regex.lastIndex) p.regex.lastIndex++;
    }
  }

  if (spans.length === 0) return { masked: text, redactedFields: [] };

  // Sort by start asc, then prefer longer matches; drop overlaps.
  spans.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const kept: Span[] = [];
  let cursor = -1;
  for (const s of spans) {
    if (s.start >= cursor) {
      kept.push(s);
      cursor = s.end;
    }
  }

  // Build masked string by splicing in replacements left-to-right.
  let out = '';
  let i = 0;
  for (const s of kept) {
    out += text.slice(i, s.start) + s.replacement;
    i = s.end;
  }
  out += text.slice(i);

  return { masked: out, redactedFields: kept };
}
