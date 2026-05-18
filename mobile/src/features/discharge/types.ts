/**
 * F500 — Discharge Summary Organizer types (R188)
 *
 * Structured discharge summary for intern + R1 ward-based workflows.
 * 8 sections covering the full inpatient episode.
 *
 * F250 compliance:
 *   All section labels use 정보/관찰/평가 nouns. No 처방/시행/투여.
 *   Patient instructions: "이상 증상 시 의료진 상담" (info), NOT "응급실 가세요".
 *
 * PHI guard:
 *   patientAlias is validated via isPhiSafeAlias before store writes.
 *   All free-text fields are redactPhi'd before storage.
 */

// ---------------------------------------------------------------------------
// Section IDs (ordered — 8 sections)
// ---------------------------------------------------------------------------

export type DischargeSectionId =
  | 'admission_reason'
  | 'hospital_course'
  | 'lab_findings'
  | 'diagnosis_list'
  | 'procedure_list'
  | 'medication_list'
  | 'followup_plan'
  | 'patient_instructions';

// ---------------------------------------------------------------------------
// Section content
// ---------------------------------------------------------------------------

export interface DischargeSectionContent {
  /** Free-text body for this section. May be empty. */
  text: string;
  /** Whether the section is collapsed in the UI. */
  collapsed: boolean;
}

// ---------------------------------------------------------------------------
// Discharge summary draft
// ---------------------------------------------------------------------------

export interface DischargeSummaryDraft {
  /** Unique ID — prefix "ds_" + timestamp. */
  id: string;
  /** PHI-safe alias (validated before store write). */
  patientAlias: string;
  /** Admission date — ISO 8601 date string (YYYY-MM-DD). */
  admissionDate: string;
  /** Discharge date — ISO 8601 date string (YYYY-MM-DD). Empty string if not set. */
  dischargeDate: string;
  /** Primary ward / department string (free text). */
  ward: string;
  /** Section content keyed by section ID. */
  sections: Record<DischargeSectionId, DischargeSectionContent>;
  /** ISO 8601 timestamp — when this draft was created. */
  createdAt: string;
  /** ISO 8601 timestamp — when this draft was last modified. */
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Store state shape
// ---------------------------------------------------------------------------

export interface DischargeState {
  /** Up to MAX_DRAFTS drafts — keyed by draft ID. */
  byId: Record<string, DischargeSummaryDraft>;
  /** Ordered list of IDs (most recent first). */
  orderedIds: string[];
}

export interface DischargeActions {
  /** Create or update a draft. Enforces MAX_DRAFTS cap. */
  upsert: (draft: DischargeSummaryDraft) => void;
  /** Delete a draft by ID. No-op if not found. */
  deleteDraft: (id: string) => void;
  /** Update a single section's text. Immutable — returns nothing; store updated. */
  updateSection: (id: string, sectionId: DischargeSectionId, text: string) => void;
  /** Toggle section collapsed state. */
  toggleSection: (id: string, sectionId: DischargeSectionId) => void;
  /** Export a draft as Markdown string for copy-paste to EMR. */
  exportMarkdown: (id: string) => string;
}
