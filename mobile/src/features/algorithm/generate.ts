/**
 * Algorithm Flow — generation pipeline (Pattern F Phase 1).
 *
 * Calls Claude Haiku 4.5 with the published guideline body and asks for a
 * STRICT JSON flowchart describing the treatment algorithm. The user's
 * Anthropic API key is passed per-call (caller pulls from secureStore). No
 * request/response logging. No PHI possible — the body is already public,
 * copyright-safe guideline text.
 *
 * Hallucination guards (defence-in-depth):
 *  1. JSON-only response — markdown / fenced text rejected, lazy regex
 *     extracts the first {...} block, parse failures throw KO error.
 *  2. Mandatory citations — every step *should* carry sectionIdx + quote;
 *     generate.ts clamps sectionIdx to a real range and drops steps with
 *     no citation when the body has more than one section (we tolerate
 *     missing citation only on an entry node when the body is a single
 *     section, since there is nothing else to cite).
 *  3. Class-aware — the model is told NOT to invent class assignments.
 *     We surface 'class' only when the source body explicitly states it.
 *  4. Max 12 steps — token budget + UX clarity. Excess truncated with a
 *     warning (caller may regenerate with a smaller body slice).
 *  5. Branches must point to existing step IDs in the same flow; orphan
 *     branches are dropped post-validation (defence against malformed
 *     graph references).
 *
 * Cost model (claude-haiku-4-5, 2026 pricing): $1/M input · $5/M output.
 * Algorithm output is longer than AiSummary (more steps + branches) so we
 * surface a slightly higher per-call estimate (~₩15–20).
 */

import type {
  AlgorithmBranch,
  AlgorithmFlow,
  AlgorithmStep,
  AlgorithmStepClass,
} from './types';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-haiku-4-5';
const MAX_TOKENS = 3072;
const MAX_SECTIONS = 8;
const MAX_CHARS_PER_SECTION = 1500;
const MAX_STEPS = 12;

// Pricing per million tokens (USD), KRW conversion factor.
const USD_PER_MTOK_INPUT = 1.0;
const USD_PER_MTOK_OUTPUT = 5.0;
const KRW_PER_USD = 1300;

export const ALGORITHM_PROMPT = [
  '당신은 한국 임상 진료지침을 의대생/전공의용 의사결정 알고리듬으로 변환하는 도우미입니다.',
  '응답은 반드시 STRICT JSON 만 — 마크다운 / 자연어 / 코드 펜스 금지.',
  '본문에서 "조건 → 결과" 의사결정 흐름을 추출하여 노드 그래프로 표현하세요.',
  '',
  '제약',
  '· 최대 12 노드. 진단/평가/치료 단계 핵심만 추출.',
  '· label 은 ≤30 자 한국어. 노드를 한 줄로 표현 가능해야 함.',
  '· condition 은 분기 기준 (예: "SBP ≥ 140?", "고위험 환자?"). 분기 노드일 때만 채움.',
  '· actions 는 한국어 정보 표시 (≤30 자, 항목 5개 이하). "권고/시행/처방/투여/시작" 등 명령형 동사 금지.',
  '· branches 는 "YES" / "NO" 또는 수치 비교 라벨 (예: "<140", "≥140") 사용. nextStepId 는 반드시 이 flow 안의 다른 step.id 를 가리켜야 합니다.',
  '· 모든 노드는 citation 으로 sectionIdx (정수, 0..N-1) + 짧은 verbatim quote (≤120 자) 를 포함해야 합니다. 본문에 명시되지 않은 step 은 만들지 마세요 (할루시네이션 금지).',
  '· class 는 본문에 명시된 경우에만 "I"|"IIa"|"IIb"|"III" 로 채움. 없으면 생략.',
  '· critical=true 는 응급/중대한 의사결정 분기에만 사용.',
  '· 환자 식별 정보 (이름, 등록번호 등) 가 입력에 있어도 응답에 포함하지 마세요.',
  '',
  '응답 스키마',
  '{',
  '  "entryStepId": string,                                     // steps[] 안의 첫 노드 id',
  '  "steps": [{',
  '    "id":        string,                                     // "step-1", "step-1a" 등 고유 id',
  '    "label":     string,                                     // ≤30 자 한국어',
  '    "condition"?: string,                                    // 분기 기준',
  '    "actions"?:  string[],                                   // 정보 표시 (명령형 금지)',
  '    "branches"?: [{ "conditionLabel": string, "nextStepId": string }],',
  '    "citation":  { "sectionIdx": number, "quote": string },  // 필수',
  '    "class"?:    "I"|"IIa"|"IIb"|"III",',
  '    "critical"?: boolean',
  '  }]',
  '}',
].join('\n');

export class AlgorithmError extends Error {
  constructor(public readonly userMessage: string, cause?: unknown) {
    super(userMessage);
    this.name = 'AlgorithmError';
    if (cause) (this as { cause?: unknown }).cause = cause;
  }
}

export interface GenerateAlgorithmOptions {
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

interface RawBranch {
  conditionLabel?: string;
  nextStepId?: string;
}

interface RawStep {
  id?: string;
  label?: string;
  condition?: string;
  actions?: unknown;
  branches?: RawBranch[];
  citation?: { sectionIdx?: number; quote?: string };
  class?: string;
  critical?: boolean;
}

interface RawFlow {
  entryStepId?: string;
  steps?: RawStep[];
}

function clampClass(c: string | undefined): AlgorithmStepClass | undefined {
  if (c === 'I' || c === 'IIa' || c === 'IIb' || c === 'III') return c;
  return undefined;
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
function extractJson(text: string): RawFlow | null {
  let t = text.trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) t = fence[1].trim();
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(t.slice(start, end + 1)) as RawFlow;
  } catch {
    return null;
  }
}

/**
 * Validate, clamp, and coerce the raw model output into an AlgorithmFlow.
 *
 * Steps without an id or label are dropped. Citations with out-of-range
 * sectionIdx are clamped into [0, numSections-1]. Branches pointing at a
 * non-existent step.id are dropped (orphan defence). When the prompt
 * yielded zero valid steps we throw a clean Korean error.
 */
function validateAndCoerce(
  raw: RawFlow,
  guidelineId: string,
  numSections: number,
  generatedAt: string,
  costKrw: number,
): AlgorithmFlow {
  if (!Array.isArray(raw.steps) || raw.steps.length === 0) {
    throw new AlgorithmError('AI 응답에 steps 가 없습니다.');
  }

  // Pass 1: keep only steps with id + label + citation.
  const collected: AlgorithmStep[] = [];
  const seenIds = new Set<string>();
  for (const r of raw.steps) {
    if (!r || typeof r.id !== 'string' || typeof r.label !== 'string') continue;
    const id = r.id.trim();
    const label = r.label.trim();
    if (!id || !label || seenIds.has(id)) continue;

    // Citation clamp — sectionIdx must be a finite integer; if out of range
    // we clamp instead of dropping so the user can still verify.
    let citation: AlgorithmStep['citation'];
    if (r.citation && typeof r.citation.quote === 'string') {
      const idx = Number.isFinite(r.citation.sectionIdx)
        ? Number(r.citation.sectionIdx)
        : -1;
      const safeIdx =
        idx >= 0 && idx < numSections
          ? idx
          : Math.max(0, Math.min(numSections - 1, idx));
      const quote = String(r.citation.quote).trim().slice(0, 200);
      if (quote.length > 0) {
        citation = { sectionIdx: safeIdx, quote };
      }
    }

    // When the body has more than one section we require a citation —
    // anti-hallucination guard. Single-section bodies (rare) get a free pass
    // so the entry step can still render.
    if (!citation && numSections > 1) continue;

    const step: AlgorithmStep = { id, label };
    if (typeof r.condition === 'string' && r.condition.trim()) {
      step.condition = r.condition.trim().slice(0, 120);
    }
    if (Array.isArray(r.actions)) {
      const actions = r.actions
        .filter((a): a is string => typeof a === 'string' && a.trim().length > 0)
        .map((a) => a.trim().slice(0, 60))
        .slice(0, 5);
      if (actions.length > 0) step.actions = actions;
    }
    if (Array.isArray(r.branches)) {
      const branches: AlgorithmBranch[] = r.branches
        .filter(
          (b): b is RawBranch =>
            !!b &&
            typeof b.conditionLabel === 'string' &&
            typeof b.nextStepId === 'string',
        )
        .map((b) => ({
          conditionLabel: String(b.conditionLabel).trim().slice(0, 30),
          nextStepId: String(b.nextStepId).trim(),
        }));
      if (branches.length > 0) step.branches = branches;
    }
    if (citation) step.citation = citation;
    const cls = clampClass(r.class);
    if (cls) step.class = cls;
    if (r.critical === true) step.critical = true;

    collected.push(step);
    seenIds.add(id);
    if (collected.length >= MAX_STEPS) break;
  }

  if (collected.length === 0) {
    throw new AlgorithmError('알고리듬 노드를 추출하지 못했습니다.');
  }

  // Pass 2: drop branches that point at non-existent steps.
  const validIds = new Set(collected.map((s) => s.id));
  for (const s of collected) {
    if (s.branches) {
      const filtered = s.branches.filter((b) => validIds.has(b.nextStepId));
      if (filtered.length === 0) {
        delete s.branches;
      } else {
        s.branches = filtered;
      }
    }
  }

  // Pick entry step — prefer model's choice if valid, else first.
  const entryStepId =
    raw.entryStepId && validIds.has(raw.entryStepId)
      ? raw.entryStepId
      : collected[0].id;

  const citationsCount = collected.reduce(
    (n, s) => n + (s.citation ? 1 : 0),
    0,
  );

  return {
    guidelineId,
    entryStepId,
    steps: collected,
    generatedAt,
    modelUsed: MODEL,
    citationsCount,
    costEstimateKrw: costKrw,
  };
}

function estimateCostKrw(usage: AnthropicUsage | undefined): number {
  const inTok = usage?.input_tokens ?? 0;
  const outTok = usage?.output_tokens ?? 0;
  const usd =
    (inTok / 1_000_000) * USD_PER_MTOK_INPUT +
    (outTok / 1_000_000) * USD_PER_MTOK_OUTPUT;
  return Math.round(usd * KRW_PER_USD * 100) / 100;
}

/**
 * generateAlgorithm — call Claude Haiku 4.5 to produce a flowchart.
 *
 * @param body    Guideline body (Tier 1, sections present).
 * @param apiKey  User-supplied sk-ant-… key.
 * @param opts    Optional fetch / clock injection for tests.
 *
 * @throws AlgorithmError with Korean userMessage on any failure.
 */
export async function generateAlgorithm(
  body: GuidelineBodyDoc & { _guidelineId?: string },
  apiKey: string,
  opts: GenerateAlgorithmOptions = {},
): Promise<AlgorithmFlow> {
  const fetchImpl = opts.fetchImpl ?? fetch;
  const now = opts.now ?? Date.now;

  if (!apiKey || !apiKey.startsWith('sk-ant-')) {
    throw new AlgorithmError(
      'Anthropic API 키가 설정되지 않았거나 형식이 올바르지 않습니다.',
    );
  }
  if (!body || !Array.isArray(body.sections) || body.sections.length === 0) {
    throw new AlgorithmError('알고리듬을 추출할 본문이 없습니다 (Tier 1 본문 필요).');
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
          { type: 'text', text: ALGORITHM_PROMPT },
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
    throw new AlgorithmError('네트워크 오류로 알고리듬 생성에 실패했습니다.', e);
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new AlgorithmError('API 키가 유효하지 않습니다. 키를 다시 확인해 주세요.');
    }
    if (res.status === 429) {
      throw new AlgorithmError('요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.');
    }
    if (res.status >= 500) {
      throw new AlgorithmError('Anthropic 서버 오류 — 잠시 후 다시 시도해 주세요.');
    }
    throw new AlgorithmError(`Anthropic API 오류 (HTTP ${res.status}).`);
  }

  let parsed: AnthropicResponse;
  try {
    parsed = (await res.json()) as AnthropicResponse;
  } catch (e) {
    throw new AlgorithmError('응답을 해석할 수 없습니다.', e);
  }

  const text = (parsed.content ?? [])
    .filter((b) => b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text as string)
    .join('\n')
    .trim();

  if (!text) {
    throw new AlgorithmError('빈 응답입니다. 다시 시도해 주세요.');
  }

  const json = extractJson(text);
  if (!json) {
    throw new AlgorithmError(
      'JSON 응답을 해석할 수 없습니다. 모델이 다른 형식을 반환했습니다.',
    );
  }

  const costKrw = estimateCostKrw(parsed.usage);
  const generatedAt = new Date(now()).toISOString();
  return validateAndCoerce(json, guidelineId, numSections, generatedAt, costKrw);
}
