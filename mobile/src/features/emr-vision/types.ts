/**
 * EMR Vision — types
 *
 * Image NEVER leaves device unmasked. Only structured fields are returned
 * from the OCR/Vision pipeline; raw bytes are discarded after extraction.
 */

export interface CapturedImage {
  /** Local URI (file://...) — never persisted, never uploaded raw. */
  uri: string;
  width: number;
  height: number;
  /** Bytes only kept in memory while processing. */
  base64?: string;
  capturedAt: number;
}

export type EMRFieldKind =
  | 'lab'
  | 'vital'
  | 'medication'
  | 'diagnosis'
  | 'unknown';

export interface EMRField {
  kind: EMRFieldKind;
  /** e.g. "Cr", "BP", "metformin" */
  key: string;
  value: string;
  unit?: string;
  /** Optional flag set by extractor: H/L/abnormal. */
  flag?: 'H' | 'L' | 'A' | null;
  /** 0..1 — vision model self-reported confidence. */
  confidence?: number;
}

export type MaskedFieldKind =
  | 'rrn'        // 주민등록번호
  | 'phone'      // 전화번호
  | 'email'
  | 'patient_id' // 환자번호 / 병록번호
  | 'name'       // (heuristic, future)
  | 'address';   // (heuristic, future)

export interface MaskedField {
  kind: MaskedFieldKind;
  /** Char offset in the original input string. */
  start: number;
  end: number;
  /** What we replaced it with (e.g. "[RRN]"). */
  replacement: string;
}

export interface OCRResult {
  /** Already-masked plain text. The unmasked form must never be persisted. */
  maskedText: string;
  fields: EMRField[];
  redactedFields: MaskedField[];
  /** ms wall-clock for the extraction call (telemetry). */
  durationMs: number;
  /** Origin of the data — 'mock' until Claude Vision wired. */
  source: 'mock' | 'claude-vision' | 'on-device';
}
