/**
 * GuideOne API client (Phase 0).
 *
 * 시험 후엔 RepoProvider 의 Http* 구현이 이 모듈을 사용. 지금은 Home 의
 * backend health pill 만 의존.
 */

const DEFAULT_API_URL = 'http://localhost:8000/api/v1';

export const API_URL =
  (process.env.EXPO_PUBLIC_API_URL as string | undefined) ?? DEFAULT_API_URL;

export interface HealthResponse {
  status: 'ok';
  version: string;
  phase: string;
  seed: { guideline: string; cards: number; insurance_cards: number };
}

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    throw new ApiError(res.status, `${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function fetchHealth(timeoutMs = 3000): Promise<HealthResponse> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await request<HealthResponse>('/health', { signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

export type CardSection =
  | { type: 'criteria_list'; heading?: string; items: string[] }
  | { type: 'note'; heading?: string; text: string }
  | {
      type: 'algorithm';
      steps: { step: number; label: string; detail: string; rec?: string }[];
    }
  | {
      type: 'decision_tree';
      branches: { condition: string; action: string; rec?: string; note?: string }[];
    }
  | {
      type: 'drug_list';
      items: { drug: string; duration?: string; indication?: string; rec?: string }[];
    }
  | { type: 'warning_list'; items: string[] };

export interface CardDto {
  id: string;
  card_type: 'diagnosis' | 'treatment' | 'drug' | 'score' | 'caution';
  order_idx: number;
  recommendation: string | null;
  evidence_level?: string | null;
  title_ko: string;
  title_en?: string;
  body_ko: { sections: CardSection[] };
  body_en?: { sections: CardSection[] };
  linked_scores?: string[];
  linked_drugs?: string[];
  linked_insurance_codes?: string[];
}

export interface GuidelineDto {
  id: string;
  society: { code: string; name_ko: string; name_en: string; region: string };
  title_ko: string;
  title_en?: string;
  topic_code: string;
  version: string;
  published_at: string;
  source_url?: string;
  language_primary?: string;
}

export interface CardResponse {
  card: CardDto;
  guideline: GuidelineDto;
}

export interface CardsResponse {
  guideline: GuidelineDto;
  cards: CardDto[];
}

export interface InsuranceDto {
  id: string;
  edi_code?: string | null;
  kdc_code?: string | null;
  item_type: 'procedure' | 'drug' | 'test' | 'device';
  name_ko: string;
  name_en?: string;
  coverage_class: string;
  patient_share_pct: Record<string, number>;
  indications: { approved: string[]; exclusions?: string[] };
  notice_id: string;
  notice_date: string;
  warnings?: string[];
  linked_card_ids?: string[];
}

export async function fetchCard(cardId: string): Promise<CardResponse> {
  return request<CardResponse>(`/cards/${encodeURIComponent(cardId)}`);
}

export async function fetchCards(): Promise<CardsResponse> {
  return request<CardsResponse>('/cards');
}

export async function fetchInsurance(code: string): Promise<{ insurance_card: InsuranceDto }> {
  return request<{ insurance_card: InsuranceDto }>(`/insurance/${encodeURIComponent(code)}`);
}

export async function fetchInsuranceList(): Promise<{ insurance_cards: InsuranceDto[] }> {
  return request<{ insurance_cards: InsuranceDto[] }>('/insurance');
}
