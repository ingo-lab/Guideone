/**
 * Drug / formula calculator definition. Distinct from `ScoreDef` because
 * inputs are numeric or choice (not boolean tiers). Pure functions —
 * no medical-device action verbs (per ingo_clinical spec §2.2).
 */

export type Severity = 'low' | 'normal' | 'medium' | 'high';

export interface CalcInputNumber {
  kind: 'number';
  key: string;
  labelKo: string;
  labelEn?: string;
  unit: string;
  min?: number;
  max?: number;
  /** Placeholder hint, e.g. "170" */
  example?: string;
}

export interface CalcInputChoice {
  kind: 'choice';
  key: string;
  labelKo: string;
  labelEn?: string;
  options: { value: string; labelKo: string; labelEn?: string }[];
  /** Default option value */
  defaultValue?: string;
}

export type CalcInput = CalcInputNumber | CalcInputChoice;

export type CalcInputs = Record<string, string | number>;

export interface CalcResult {
  value: number;
  /** Pre-formatted display value (e.g. "1.85") — keeps unit separate. */
  formatted: string;
  unit: string;
  /** Optional tier interpretation (BMI 분류, CKD stage 등). */
  tierLabelKo?: string;
  tierSeverity?: Severity;
  /** Detail line under the result for non-tier facts (e.g. CKD G3a). */
  tierSubtitle?: string;
}

export interface CalcDef {
  code: string;
  nameKo: string;
  nameEn: string;
  /** Internal category key (e.g. 'drug_dosing'). */
  category: string;
  /** Korean display label (e.g. '약물·공식'). */
  categoryKo: string;
  description: string;
  /** Human-readable formula (rendered as a code-styled note). */
  formulaKo: string;
  source: string;
  reviewedAt: string | null;
  references: readonly string[];
  inputs: readonly CalcInput[];
  /**
   * Pure compute. Returns null if any required input is missing or
   * out-of-range. Callers re-run on every input change.
   */
  compute: (inputs: CalcInputs) => CalcResult | null;
  /** Optional URL to a related guideline that interprets the result. */
  relatedGuidelineUrl?: string;
  /**
   * R196 Fix 4 — NICU v2 carry-over note.
   * Displayed below the calc result as a small gray callout.
   * e.g. 'NICU v2 준비 중' (i18n key: calc.nicu.comingSoon).
   */
  betaNote?: string;
}
