/**
 * Round 106 — Note Templates Library types.
 *
 * Unified data model for 4 Darren-requested features:
 *   1. 회진 (Rounds) checklist — 5 입원 시나리오
 *   2. 문진 (History-taking) — SAMPLE / SOAP / HPI patterns
 *   3. 동의서 (Consent forms) — 수술 / 시술 / 마취
 *   4. 노트 (Notes) — quick-fill progress note
 *
 * Why unified? Each is "fill a structured form with quick phrase
 * helpers + status checklist of required fields." Different categories,
 * same pattern.
 *
 * Round 107 will add voice input + live checklist binding (speech
 * keyword match → field auto-fill + auto-tick).
 *
 * Privacy contract:
 *   - PHI fields marked `phi: true` (auto-anonymize hint shown)
 *   - Drafts stored device-local only (AsyncStorage)
 *   - Server PHI count = 0 (PIPA 23조 compliant)
 *   - 30-day auto-purge of completed notes (configurable)
 *
 * SaMD avoidance (F250 / F350):
 *   - Field labels are noun-form (현재 vital sign, 항생제 현황)
 *   - Phrase library has zero action verbs (처방·권고·시행·투여·진단)
 *   - Templates describe DOCUMENTATION FRAMEWORKS, not clinical decisions
 */

/** Template top-level category. Drives UI filtering + iconography. */
export type TemplateCategory =
  | 'rounds' // 회진 (입원 환자 일일 회진)
  | 'history' // 문진 (환자 면담 기록 framework)
  | 'consent' // 동의서 (수술 / 시술 / 마취 / 임상연구)
  | 'note'; // 일반 노트 (progress / consult / discharge summary)

/** Field input kind. Drives the form widget. */
export type FieldKind =
  | 'text' // single-line free text
  | 'textarea' // multi-line free text
  | 'choice' // single select from options
  | 'multichoice' // multi-select checkboxes
  | 'checkbox' // single boolean
  | 'date' // date picker (YYYY-MM-DD)
  | 'number' // numeric input with unit
  | 'phi-text'; // PHI-sensitive text — UI shows anonymize warning

/** A single field in a template. */
export interface TemplateField {
  /** Unique within the template. */
  key: string;
  labelKo: string;
  labelEn?: string;
  kind: FieldKind;
  /** Placeholder hint. */
  hint?: string;
  /** For 'choice' / 'multichoice'. */
  options?: { value: string; labelKo: string }[];
  /** For 'number'. */
  unit?: string;
  /** Required field — counts toward "things-to-do" checklist. */
  required?: boolean;
  /** PHI flag — UI shows anonymize warning. */
  phi?: boolean;
  /**
   * Suggested phrases for free-text fields. Tap to insert.
   * Curated to be SaMD-safe (no action verbs).
   */
  phrases?: string[];
}

/** A complete template. */
export interface NoteTemplate {
  /** Unique global id (e.g., 'rounds-pneumonia'). */
  id: string;
  category: TemplateCategory;
  nameKo: string;
  nameEn?: string;
  /** One-line summary shown in picker. */
  description: string;
  /** Emoji shown in picker tile. */
  icon: string;
  /** Estimated time to complete (minutes). */
  estimatedMin: number;
  /** Fields in display order. */
  fields: TemplateField[];
  /**
   * Society source citation (학회 / SOAP framework origin).
   * Stays as metadata reference — body stays at source link.
   */
  source?: string;
  /** Optional URL to a guideline or framework reference. */
  referenceUrl?: string;
}

/** A user's draft of a filled-in template. */
export interface DraftNote {
  /** UUID. */
  id: string;
  templateId: string;
  /** When draft was created (unix ms). */
  createdAt: number;
  /** Last edit (unix ms). */
  updatedAt: number;
  /** Map field.key → string value (or 'true' / 'false' for checkboxes). */
  values: Record<string, string>;
  /** Status: in-progress vs completed. */
  status: 'draft' | 'completed';
  /** When marked complete (0 if still draft). */
  completedAt: number;
}

/**
 * Status snapshot — used by the "things-to-do" checklist sidebar.
 * Computed from draft.values + template.fields.required.
 */
export interface DraftStatus {
  totalRequired: number;
  filledRequired: number;
  totalOptional: number;
  filledOptional: number;
  /** Percent complete based on required fields. */
  percentComplete: number;
  missingRequiredKeys: string[];
}

/** Compute status for a draft against its template. */
export function computeDraftStatus(
  draft: Pick<DraftNote, 'values'>,
  template: Pick<NoteTemplate, 'fields'>,
): DraftStatus {
  let totalRequired = 0;
  let filledRequired = 0;
  let totalOptional = 0;
  let filledOptional = 0;
  const missingRequiredKeys: string[] = [];

  for (const field of template.fields) {
    const value = draft.values[field.key];
    const isFilled =
      value !== undefined &&
      value !== '' &&
      // For multichoice stored as comma-separated, empty string is "not filled"
      !(field.kind === 'multichoice' && value === '');
    if (field.required) {
      totalRequired++;
      if (isFilled) {
        filledRequired++;
      } else {
        missingRequiredKeys.push(field.key);
      }
    } else {
      totalOptional++;
      if (isFilled) filledOptional++;
    }
  }

  const percentComplete =
    totalRequired === 0 ? 100 : Math.round((filledRequired / totalRequired) * 100);

  return {
    totalRequired,
    filledRequired,
    totalOptional,
    filledOptional,
    percentComplete,
    missingRequiredKeys,
  };
}

/** Display labels for UI consistency. */
export const CATEGORY_LABEL_KO: Record<TemplateCategory, string> = {
  rounds: '회진',
  history: '문진',
  consent: '동의서',
  note: '노트',
};

export const CATEGORY_ICON: Record<TemplateCategory, string> = {
  rounds: '🏥',
  history: '🩺',
  consent: '✍️',
  note: '📝',
};

export const CATEGORY_COLOR: Record<TemplateCategory, string> = {
  rounds: 'bg-emerald-500',
  history: 'bg-blue-500',
  consent: 'bg-purple-500',
  note: 'bg-amber-500',
};
