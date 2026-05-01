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

/**
 * Card body sections — DEPRECATED per ingo_clinical spec §2.1.
 * Cards no longer carry body content; this type stays only for legacy
 * code paths until they're fully ripped out.
 *
 * @deprecated Will be removed once all readers migrate to metadata-only.
 */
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

export type LicenseType =
  | 'PUBLIC_NURI'
  | 'PUBLIC_NURI_CANDIDATE'
  | 'CC_BY'
  | 'CC_BY_ND'
  | 'CC_BY_NC'
  | 'CC_BY_NC_ND'
  | 'PROPRIETARY'
  | 'UNKNOWN';

export interface CardDto {
  id: string;
  /** Backend supplies this for multi-guideline cards (Round 21+). */
  guideline_id?: string;
  card_type: 'diagnosis' | 'treatment' | 'drug' | 'score' | 'caution';
  order_idx: number;
  recommendation: string | null;
  evidence_level?: string | null;
  title_ko: string;
  title_en?: string;
  /** @deprecated body content removed per spec §2.1 — kept optional for legacy seed compat */
  body_ko?: { sections: CardSection[] };
  /** @deprecated as above */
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
  license_type?: LicenseType;
  license_verified_date?: string | null;
  license_notes?: string;
}

export interface CardResponse {
  card: CardDto;
  guideline: GuidelineDto;
}

export interface CardsResponse {
  /** Legacy: kept for backwards compat — first guideline (STEMI). */
  guideline: GuidelineDto;
  /** All guidelines that have cards. New in Round 21. */
  guidelines?: GuidelineDto[];
  /** Cards across all guidelines. Each carries `guideline_id` since R21. */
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
  /** @deprecated indication body removed per spec §2.1; users follow source_url to HIRA */
  indications?: { approved: string[]; exclusions?: string[] };
  notice_id: string;
  notice_date: string;
  /** @deprecated DUR warning text removed; users check 식약처 / HIRA */
  warnings?: string[];
  linked_card_ids?: string[];
  source_url?: string;
  license_type?: LicenseType;
  license_notes?: string;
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

// ─── Round 23: guideline assets (PDF / fact sheet / drive links) ──────

export interface GuidelineAssetItem {
  url: string;
  text: string;
  category: 'pdf' | 'drive' | 'factsheet' | 'algorithm';
  downloaded: boolean;
  filename?: string;
  size_bytes?: number;
  status?: string;
  local_url?: string;
}

export interface GuidelineAssetsResponse {
  guideline_id: string;
  official_url?: string;
  fetched_at?: string;
  html_status: 'ok' | 'fetch-failed' | 'no-url' | 'not-crawled' | 'skipped';
  items: GuidelineAssetItem[];
}

export async function fetchGuidelineAssets(
  guidelineId: string,
): Promise<GuidelineAssetsResponse> {
  return request<GuidelineAssetsResponse>(
    `/guidelines/${encodeURIComponent(guidelineId)}/assets`,
  );
}

/** Returns absolute URL for a downloaded asset's local_url */
export function assetAbsoluteUrl(localUrl: string): string {
  // strip /api/v1 from API_URL since assets are at root /static/assets/...
  const base = API_URL.replace(/\/api\/v1\/?$/, '');
  return `${base}${localUrl}`;
}

export async function fetchInsuranceList(): Promise<{ insurance_cards: InsuranceDto[] }> {
  return request<{ insurance_cards: InsuranceDto[] }>('/insurance');
}

/**
 * Compact metadata describing a guideline catalog entry. Spec §1.1 link-only —
 * no body content, the user follows official_url for full text.
 *
 * `region` distinguishes Korean (`kr`) vs international (`intl`) entries so
 * the catalog UI can offer a 한국 / 해외 axis on top of specialty filtering.
 * `region_label_ko` is a free-form sub-region tag for intl entries (e.g. 미국,
 * 유럽, 국제) shown in the row chip — purely cosmetic, not used for filtering.
 */
export interface GuidelineIndexEntry {
  id: string;
  title_ko: string;
  title_en?: string;
  society: { code: string; name_ko: string; name_en: string };
  region?: 'kr' | 'intl';
  region_label_ko?: string;
  specialty: string;
  specialty_ko: string;
  publication_year: number;
  version: string;
  official_url: string;
  license_type?: LicenseType;
  license_notes?: string;
  priority?: number;
  icd10_codes?: string[];
  keywords_ko?: string[];
}

export async function fetchGuidelinesIndex(): Promise<{ guidelines: GuidelineIndexEntry[] }> {
  return request<{ guidelines: GuidelineIndexEntry[] }>('/guidelines');
}
