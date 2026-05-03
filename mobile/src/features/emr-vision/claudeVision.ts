/**
 * claudeVision — Phase 1 Anthropic Claude Vision wiring.
 *
 * Sends a captured EMR image (base64 JPEG) to the Anthropic Messages API and
 * parses the structured JSON response into `EMRField[]`. PHI mask is applied
 * BEFORE returning to the caller. Image bytes are NEVER persisted; the
 * caller's `image.base64` is dropped on success and on error.
 *
 * Security:
 *  - API key is supplied per-call (caller pulls from secureStore / AsyncStorage).
 *  - No request/response logging — error messages are localized and scrubbed.
 *  - We pass `anthropic-version` header. Zero-retention is set on the
 *    Anthropic org/account level, not per request.
 */

import { maskPHI } from './phiMask';
import type { CapturedImage, EMRField, EMRFieldKind, OCRResult } from './types';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5';
const MAX_TOKENS = 1024;

export const EMR_EXTRACT_PROMPT = [
  '당신은 한국 임상 EMR 화면에서 정보를 추출하는 도우미입니다.',
  '다음 화면에서 vital signs (BP, HR, RR, Temp, SpO2), 최근 lab 값, 현재 medication 만 추출하세요.',
  '환자 식별 정보 (이름, 주민번호, 전화번호, 환자번호, 주소) 는 절대 출력하지 마세요.',
  '해석, 진단, 권고, 처방 의견을 절대 포함하지 마세요. 오직 데이터만.',
  '아래 JSON 스키마로만 응답하세요. 그 외 텍스트 출력 금지.',
  '{',
  '  "vitals": [{ "key": "BP", "value": "142/91", "unit": "mmHg", "flag": "H"|"L"|"A"|null }],',
  '  "labs":   [{ "key": "Cr", "value": "1.5",    "unit": "mg/dL", "flag": "H"|"L"|"A"|null }],',
  '  "meds":   [{ "key": "metformin", "value": "500mg bid" }]',
  '}',
  '값을 읽을 수 없으면 해당 필드를 생략하세요. 추측 금지.',
].join('\n');

interface RawVital { key?: string; value?: string; unit?: string; flag?: 'H' | 'L' | 'A' | null }
interface RawMed { key?: string; value?: string }
interface RawJson {
  vitals?: RawVital[];
  labs?: RawVital[];
  meds?: RawMed[];
}

interface AnthropicContentBlock {
  type: string;
  text?: string;
}
interface AnthropicResponse {
  content?: AnthropicContentBlock[];
  error?: { type?: string; message?: string };
}

export class ClaudeVisionError extends Error {
  constructor(public readonly userMessage: string, cause?: unknown) {
    super(userMessage);
    this.name = 'ClaudeVisionError';
    if (cause) (this as { cause?: unknown }).cause = cause;
  }
}

export interface ExtractViaClaudeOptions {
  /** Override fetch for tests. */
  fetchImpl?: typeof fetch;
  /** Override clock for deterministic tests. */
  now?: () => number;
}

export async function extractEmrViaClaude(
  image: CapturedImage,
  apiKey: string,
  opts: ExtractViaClaudeOptions = {},
): Promise<OCRResult> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const now = opts.now ?? Date.now;
  const t0 = now();

  if (!apiKey || !apiKey.startsWith('sk-ant-')) {
    throw new ClaudeVisionError('Anthropic API 키가 설정되지 않았거나 형식이 올바르지 않습니다.');
  }
  if (!image.base64) {
    throw new ClaudeVisionError('이미지 데이터(base64)가 없습니다. 다시 촬영해 주세요.');
  }

  const body = {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: {
              type: 'base64',
              media_type: 'image/jpeg',
              data: image.base64,
            },
          },
          { type: 'text', text: EMR_EXTRACT_PROMPT },
        ],
      },
    ],
  };

  let res: Response;
  try {
    res = await fetchImpl(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });
  } catch (e) {
    // Defensive: drop bytes on network failure.
    if (image.base64) image.base64 = undefined;
    throw new ClaudeVisionError('네트워크 오류로 분석에 실패했습니다.', e);
  }

  if (!res.ok) {
    if (image.base64) image.base64 = undefined;
    if (res.status === 401) {
      throw new ClaudeVisionError('API 키가 유효하지 않습니다. 키를 다시 확인해 주세요.');
    }
    if (res.status === 429) {
      throw new ClaudeVisionError('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
    }
    throw new ClaudeVisionError(`Anthropic API 오류 (HTTP ${res.status}).`);
  }

  let parsed: AnthropicResponse;
  try {
    parsed = (await res.json()) as AnthropicResponse;
  } catch (e) {
    if (image.base64) image.base64 = undefined;
    throw new ClaudeVisionError('응답을 해석할 수 없습니다.', e);
  }

  const text = (parsed.content ?? [])
    .filter((b) => b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text as string)
    .join('\n')
    .trim();

  if (!text) {
    if (image.base64) image.base64 = undefined;
    throw new ClaudeVisionError('빈 응답입니다. 다시 시도해 주세요.');
  }

  const json = extractJson(text);
  if (!json) {
    if (image.base64) image.base64 = undefined;
    throw new ClaudeVisionError('JSON 응답을 해석할 수 없습니다.');
  }

  const fields = toFields(json);

  // Build a textual representation, then mask before returning.
  const rawText = fields
    .map((f) => `${f.key} ${f.value}${f.unit ? ' ' + f.unit : ''}`)
    .join(' / ');
  const { masked, redactedFields } = maskPHI(rawText);

  // Also mask each field's value defensively (in case Claude leaked PHI inline).
  const maskedFields: EMRField[] = fields.map((f) => ({
    ...f,
    value: maskPHI(f.value).masked,
    key: maskPHI(f.key).masked,
  }));

  // Drop image bytes — never returned to caller.
  if (image.base64) image.base64 = undefined;

  return {
    maskedText: masked,
    fields: maskedFields,
    redactedFields,
    durationMs: now() - t0,
    source: 'claude-vision',
  };
}

function extractJson(text: string): RawJson | null {
  // Strip markdown fences if present.
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  // Find first { ... } block.
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  const slice = t.slice(start, end + 1);
  try {
    return JSON.parse(slice) as RawJson;
  } catch {
    return null;
  }
}

function toFields(j: RawJson): EMRField[] {
  const out: EMRField[] = [];
  const push = (kind: EMRFieldKind, arr?: RawVital[] | RawMed[]) => {
    if (!Array.isArray(arr)) return;
    for (const r of arr) {
      if (!r || !r.key || !r.value) continue;
      const v: EMRField = {
        kind,
        key: String(r.key),
        value: String(r.value),
      };
      if ('unit' in r && r.unit) v.unit = String(r.unit);
      if ('flag' in r && (r.flag === 'H' || r.flag === 'L' || r.flag === 'A')) v.flag = r.flag;
      out.push(v);
    }
  };
  push('vital', j.vitals);
  push('lab', j.labs);
  push('medication', j.meds);
  return out;
}
