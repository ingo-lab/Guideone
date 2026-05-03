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
  | 'rrn'            // 주민등록번호
  | 'phone'          // 전화번호
  | 'email'
  | 'patient_id'     // 환자번호 / 병록번호 / 차트번호
  | 'name'           // 한국어 환자명 / 의료진 이름 (Dr./Prof.)
  | 'address'        // 주소
  | 'ward'           // 병동/병실 번호
  | 'prescription_id'// 처방 일련번호
  | 'institution_code' // 의료기관 코드
  | 'physician'      // 의사 이름 (Dr./Prof. prefix 포함)
  | 'datetime';      // 검사 일자/시간 (선택적)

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

/**
 * Result of anonymizeAndExtract — the contract that flows from capture →
 * memoTemplate → notes/from-emr/[id].
 *
 * hashId is a stable, non-reversible case identifier so the user can
 * correlate sessions without exposing PHI.
 */
export interface AnonymizedMemo {
  /** Fully masked plain text (no PHI). */
  maskedText: string;
  /** Structured EMR fields (vitals, labs, meds, dx). */
  fields: EMRField[];
  /** Catalogue of what was redacted (kind + position). */
  redactedFields: MaskedField[];
  /**
   * SHA-256(original raw text + device salt) encoded as 16-char hex prefix.
   * Never re-identifies; used as stable case reference.
   */
  hashId: string;
  /** Suggested note title derived from diagnosis codes or specialty. */
  suggestedTitle: string;
  /** Extraction latency for telemetry. */
  durationMs: number;
  /** Source: 'mock' | 'claude-vision' | 'on-device'. */
  source: OCRResult['source'];
}
