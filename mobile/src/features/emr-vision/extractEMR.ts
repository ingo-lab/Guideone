/**
 * extractEMR — vision pipeline entry point.
 *
 * Phase 0 (current): returns mock data so screens can be wired end-to-end.
 * Phase 1: replace mock block with Claude Vision call. Required steps:
 *   1. Run on-device OCR (react-native-mlkit-text-recognition) → raw text.
 *   2. Run maskPHI() on raw text BEFORE sending anything off-device.
 *   3. Render masked overlay on the image, re-encode, then send the masked
 *      image + masked text to Claude Sonnet w/ Vision.
 *   4. Parse structured JSON response; map to EMRField[].
 *   5. Discard image bytes (`image.base64 = undefined`) before returning.
 *
 * Image bytes MUST NOT be persisted to disk, AsyncStorage, SQLite, or sent
 * to Sentry. Only the structured `OCRResult` is allowed downstream.
 */

import { maskPHI } from './phiMask';
import type { CapturedImage, EMRField, OCRResult } from './types';

const MOCK_FIELDS: EMRField[] = [
  { kind: 'vital', key: 'BP', value: '142/91', unit: 'mmHg', flag: 'H', confidence: 0.93 },
  { kind: 'vital', key: 'HR', value: '88', unit: 'bpm', confidence: 0.96 },
  { kind: 'vital', key: 'SpO2', value: '97', unit: '%', confidence: 0.98 },
  { kind: 'lab', key: 'Cr', value: '1.5', unit: 'mg/dL', flag: 'H', confidence: 0.91 },
  { kind: 'lab', key: 'eGFR', value: '52', unit: 'mL/min/1.73m²', flag: 'L', confidence: 0.9 },
  { kind: 'lab', key: 'K', value: '4.8', unit: 'mmol/L', confidence: 0.94 },
  { kind: 'medication', key: 'metformin', value: '500mg bid', confidence: 0.88 },
  { kind: 'diagnosis', key: 'HTN', value: 'I10', confidence: 0.85 },
];

export interface ExtractOptions {
  /** Allow caller to override for tests. */
  now?: () => number;
}

export async function extractEMR(
  image: CapturedImage,
  opts: ExtractOptions = {},
): Promise<OCRResult> {
  const now = opts.now ?? Date.now;
  const t0 = now();

  // TODO(phase-1): replace with on-device OCR + Claude Vision call.
  // Sample wiring:
  //   const rawText = await runMlKitOCR(image.uri);
  //   const { masked, redactedFields } = maskPHI(rawText);
  //   const maskedImageUri = await drawOverlays(image.uri, redactedFields);
  //   const fields = await callClaudeVision({ imageUri: maskedImageUri, text: masked });
  //   return { maskedText: masked, fields, redactedFields, durationMs, source: 'claude-vision' };

  // Phase 0 mock — exercise the masker against a synthetic raw blob so the
  // redactedFields field is non-empty during dev.
  const fakeRaw =
    '환자: 김OO 010-1234-5678 RRN 900101-1234567 ' +
    'BP 142/91 HR 88 Cr 1.5 metformin 500mg bid contact@hospital.kr 등록번호 M12345678';
  const { masked, redactedFields } = maskPHI(fakeRaw);

  // Simulate network latency.
  await new Promise((r) => setTimeout(r, 400));

  // Defensive: drop any base64 we might have been handed.
  if (image.base64) image.base64 = undefined;

  return {
    maskedText: masked,
    fields: MOCK_FIELDS,
    redactedFields,
    durationMs: now() - t0,
    source: 'mock',
  };
}
