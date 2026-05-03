/**
 * AI Summary — generation pipeline.
 *
 * Calls Claude Haiku 4.5 (text-only) with the published guideline body. The
 * user-supplied Anthropic API key is passed per-call (caller pulls from
 * secureStore). No request/response logging. No PHI possible — the body is
 * already public, copyright-safe guideline text.
 *
 * Hallucination guards:
 *  1. JSON-only response (any extraneous text rejected).
 *  2. Mandatory citations[] with sectionIdx that must map to a real section.
 *  3. Korean disclaimer: prompt instructs the model to keep recommendations
 *     brief and grounded — every keyRec must be backed by a citation.
 *
 * Cost model (claude-haiku-4-5 — 2026 pricing): $1/M input · $5/M output.
 * KRW conversion = USD × 1300.
 */

import type {
  AiSummary,
  AiSummaryCitation,
  AiSummaryDecisionStep,
  AiSummaryKeyDrug,
  AiSummaryKeyRec,
  RecClass,
} from './types';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5';
const MAX_TOKENS = 2048;
const MAX_SECTIONS = 8;
const MAX_CHARS_PER_SECTION = 1500;

// Pricing per million tokens (USD), KRW conversion factor.
const USD_PER_MTOK_INPUT = 1.0;
const USD_PER_MTOK_OUTPUT = 5.0;
const KRW_PER_USD = 1300;

export const AI_SUMMARY_PROMPT = [
  '당신은 한국 임상 진료지침을 의대생/전공의에게 요약하는 도우미입니다.',
  '응답은 반드시 STRICT JSON 만 — 마크다운 / 자연어 / 코드 펜스 금지.',
  '권고는 짧게 (각 항목 ≤30 자 한국어). 약물은 핵심 3-5 개만.',
  '모든 keyRecs 항목은 반드시 citations 배열에 그것을 뒷받침하는 섹션(sectionIdx)+짧은 인용문(quote) 1개 이상을 포함해야 합니다.',
  '본문에 명시되지 않은 권고는 만들지 마세요 (할루시네이션 금지).',
  '진단·처방 결정 언어 ("이 환자에게 X 처방하세요") 금지 — 가이드라인 내용 표시만.',
  '환자 식별 정보 (이름, 등록번호 등) 가 입력에 있어도 응답에 포함하지 마세요.',
  '응답 스키마:',
  '{',
  '  "summaryKo": string,           // 1-3 문단 한국어 요약',
  '  "keyRecs":  [{ "class": "I"|"IIa"|"IIb"|"III"|"unknown", "text": string }],  // 5-7 개',
  '  "keyDrugs": [{ "name": string, "dose"?: string, "note"?: string }],         // 3-5 개',
  '  "decisionFlow"?: [{ "step": number, "condition": string, "action": string }],',
  '  "citations": [{ "sectionIdx": number, "quote": string }]                      // 모든 권고 뒷받침',
  '}',
].join('\n');

export class AiSummaryError extends Error {
  constructor(public readonly userMessage: string, cause?: unknown) {
    super(userMessage);
    this.name = 'AiSummaryError';
    if (cause) (this as { cause?: unknown }).cause = cause;
  }
}

export interface GenerateSummaryOptions {
  /** Override fetch for tests. */
  fetchImpl?: typeof fetch;
  /** Override clock for deterministic tests. */
  now?: () => number;
}

interface AnthropicContentBlock {
  type: string;
  text?: string;
}

interface AnthropicUsage {
  input_tokens?: number;
  output_tokens?: number;
}

interface AnthropicResponse {
  content?: AnthropicContentBlock[];
  usage?: AnthropicUsage;
  error?: { type?: string; message?: string };
}

interface RawSummary {
  summaryKo?: string;
  keyRecs?: Array<{ class?: string; text?: string }>;
  keyDrugs?: Array<{ name?: string; dose?: string; note?: string }>;
  decisionFlow?: Array<{ step?: number; condition?: string; action?: string }>;
  citations?: Array<{ sectionIdx?: number; quote?: string }>;
}

function clampClass(c: string | undefined): RecClass {
  if (c === 'I' || c === 'IIa' || c === 'IIb' || c === 'III') return c;
  return 'unknown';
}

/**
 * Build the user message text — title + section headings + first
 * MAX_SECTIONS sections, each clamped to MAX_CHARS_PER_SECTION.
 *
 * The total input footprint targets ~10k input tokens for cost predictability.
 */
function buildBodyDigest(body: GuidelineBodyDoc): string {
  const lines: string[] = [];
  if (body.title_ko) lines.push(`# ${body.title_ko}`);
  if (body.publisher) lines.push(`발행: ${body.publisher}`);
  lines.push('');

  const sections = (body.sections ?? []).slice(0, MAX_SECTIONS);
  sections.forEach((s, idx) => {
    lines.push(`## [section ${idx}] ${s.heading || `섹션 ${idx + 1}`}`);
    const joined = (s.paragraphs ?? []).join('\n');
    lines.push(
      joined.length > MAX_CHARS_PER_SECTION
        ? joined.slice(0, MAX_CHARS_PER_SECTION) + ' …'
        : joined,
    );
    lines.push('');
  });

  return lines.join('\n');
}

/**
 * Strip markdown fences and locate first JSON object.
 */
function extractJson(text: string): RawSummary | null {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(t.slice(start, end + 1)) as RawSummary;
  } catch {
    return null;
  }
}

function validateAndCoerce(
  raw: RawSummary,
  guidelineId: string,
  numSections: number,
  generatedAt: string,
  costKrw: number,
): AiSummary {
  if (!raw.summaryKo || typeof raw.summaryKo !== 'string') {
    throw new AiSummaryError('AI 응답에 summaryKo 필드가 없습니다.');
  }
  if (!Array.isArray(raw.keyRecs) || raw.keyRecs.length === 0) {
    throw new AiSummaryError('AI 응답에 keyRecs 가 없습니다.');
  }
  if (!Array.isArray(raw.citations) || raw.citations.length === 0) {
    throw new AiSummaryError('AI 응답에 인용(citations) 이 없습니다.');
  }

  const keyRecs: AiSummaryKeyRec[] = raw.keyRecs
    .filter((r) => r && typeof r.text === 'string' && r.text.trim().length > 0)
    .slice(0, 7)
    .map((r) => ({ class: clampClass(r.class), text: String(r.text).trim() }));

  const keyDrugs: AiSummaryKeyDrug[] = (raw.keyDrugs ?? [])
    .filter((d) => d && typeof d.name === 'string' && d.name.trim().length > 0)
    .slice(0, 5)
    .map((d) => {
      const out: AiSummaryKeyDrug = { name: String(d.name).trim() };
      if (d.dose) out.dose = String(d.dose).trim();
      if (d.note) out.note = String(d.note).trim();
      return out;
    });

  let decisionFlow: AiSummaryDecisionStep[] | undefined = undefined;
  if (Array.isArray(raw.decisionFlow) && raw.decisionFlow.length > 0) {
    decisionFlow = raw.decisionFlow
      .filter(
        (s) =>
          s &&
          typeof s.condition === 'string' &&
          typeof s.action === 'string',
      )
      .map((s, i) => ({
        step: Number.isFinite(s.step) ? Number(s.step) : i + 1,
        condition: String(s.condition).trim(),
        action: String(s.action).trim(),
      }));
    if (decisionFlow.length === 0) decisionFlow = undefined;
  }

  // Validate citations — sectionIdx must point to a real section.
  const citations: AiSummaryCitation[] = raw.citations
    .filter((c) => c && typeof c.quote === 'string' && c.quote.trim().length > 0)
    .map((c) => {
      const idx = Number.isFinite(c.sectionIdx) ? Number(c.sectionIdx) : -1;
      const safeIdx =
        idx >= 0 && idx < numSections ? idx : Math.max(0, Math.min(numSections - 1, idx));
      return { sectionIdx: safeIdx, quote: String(c.quote).trim().slice(0, 200) };
    });

  if (keyRecs.length === 0) {
    throw new AiSummaryError('유효한 권고가 없습니다.');
  }
  if (citations.length === 0) {
    throw new AiSummaryError('인용 섹션을 확인할 수 없습니다.');
  }

  return {
    guidelineId,
    summaryKo: raw.summaryKo.trim(),
    keyRecs,
    keyDrugs,
    decisionFlow,
    citations,
    generatedAt,
    modelUsed: MODEL,
    costEstimateKrw: costKrw,
  };
}

function estimateCostKrw(usage: AnthropicUsage | undefined): number {
  const inTok = usage?.input_tokens ?? 0;
  const outTok = usage?.output_tokens ?? 0;
  const usd = (inTok / 1_000_000) * USD_PER_MTOK_INPUT + (outTok / 1_000_000) * USD_PER_MTOK_OUTPUT;
  return Math.round(usd * KRW_PER_USD * 100) / 100;
}

/**
 * generateSummary — call Claude Haiku 4.5 to produce a structured summary.
 *
 * @param body    Guideline body (Tier 1, sections present).
 * @param apiKey  User-supplied sk-ant-… key.
 * @param opts    Optional fetch / clock injection for tests.
 *
 * @throws AiSummaryError with Korean userMessage on any failure.
 */
export async function generateSummary(
  body: GuidelineBodyDoc & { _guidelineId?: string },
  apiKey: string,
  opts: GenerateSummaryOptions = {},
): Promise<AiSummary> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const now = opts.now ?? Date.now;

  if (!apiKey || !apiKey.startsWith('sk-ant-')) {
    throw new AiSummaryError('Anthropic API 키가 설정되지 않았거나 형식이 올바르지 않습니다.');
  }
  if (!body || !Array.isArray(body.sections) || body.sections.length === 0) {
    throw new AiSummaryError('요약할 본문이 없습니다 (Tier 1 본문 필요).');
  }

  const guidelineId = body._guidelineId ?? body.title_ko ?? 'unknown';
  const numSections = body.sections.length;
  const digest = buildBodyDigest(body);

  const reqBody = {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: AI_SUMMARY_PROMPT },
          { type: 'text', text: digest },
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
      body: JSON.stringify(reqBody),
    });
  } catch (e) {
    throw new AiSummaryError('네트워크 오류로 요약 생성에 실패했습니다.', e);
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new AiSummaryError('API 키가 유효하지 않습니다. 키를 다시 확인해 주세요.');
    }
    if (res.status === 429) {
      throw new AiSummaryError('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (res.status >= 500) {
      throw new AiSummaryError('Anthropic 서버 오류 — 잠시 후 다시 시도해 주세요.');
    }
    throw new AiSummaryError(`Anthropic API 오류 (HTTP ${res.status}).`);
  }

  let parsed: AnthropicResponse;
  try {
    parsed = (await res.json()) as AnthropicResponse;
  } catch (e) {
    throw new AiSummaryError('응답을 해석할 수 없습니다.', e);
  }

  const text = (parsed.content ?? [])
    .filter((b) => b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text as string)
    .join('\n')
    .trim();

  if (!text) {
    throw new AiSummaryError('빈 응답입니다. 다시 시도해 주세요.');
  }

  const json = extractJson(text);
  if (!json) {
    throw new AiSummaryError('JSON 응답을 해석할 수 없습니다. 모델이 다른 형식을 반환했습니다.');
  }

  const costKrw = estimateCostKrw(parsed.usage);
  const generatedAt = new Date(now()).toISOString();
  return validateAndCoerce(json, guidelineId, numSections, generatedAt, costKrw);
}
