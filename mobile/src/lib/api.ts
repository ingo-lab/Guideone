/**
 * GuideOne API client (Phase 0).
 *
 * 시험 후엔 RepoProvider 의 Http* 구현이 이 모듈을 사용. 지금은 Home 의
 * backend health pill 만 의존.
 *
 * HM04 (round-90): every request now includes X-Hospital-Code so the backend
 * can resolve the correct tenant. The header is populated from the persisted
 * hospitalConfig Zustand store at call time (not at import time) so that store
 * hydration from AsyncStorage is respected.
 */

import { useHospitalConfigStore } from '../stores/hospitalConfig';
// Round 156 — Bundled demo seeds (static import → Metro bundle-time resolution).
// 이전 R151b 의 require('@/data/...') 는 동적 path-alias 라 production 번들에서
// 미해결 가능성 있었음 → 사용자가 여전히 "불러오지 못함" 보고. 정적 import 로 교체.
import insuranceSeed from '../data/insuranceSeed.json';
import cardsSeed from '../data/cardsSeed.json';
// Round 180 — 3-level offline fallback wiring (F040/F041/F042/F060).
// fetchInsurance(code): network → BUNDLED_INSURANCE code-match → re-throw
// fetchGuidelinesIndex(): network → BUNDLED_GUIDELINES
import { BUNDLED_INSURANCE } from '../data/bundledInsurance';
import { BUNDLED_GUIDELINES } from '../data/bundledGuidelines';

const DEFAULT_API_URL = 'http://localhost:8000/api/v1';

export const API_URL =
  (process.env.EXPO_PUBLIC_API_URL as string | undefined) ?? DEFAULT_API_URL;

/**
 * HM04 — Returns the X-Hospital-Code header object for the currently
 * selected hospital tenant.
 *
 * Reading from the store at call time (not module initialisation) ensures
 * the value reflects the latest AsyncStorage hydration.
 *
 * Usage:
 *   const headers = getHospitalHeader();
 *   // → { 'X-Hospital-Code': 'amc' }
 */
export function getHospitalHeader(): Record<string, string> {
  const code = useHospitalConfigStore.getState().selected;
  return { 'X-Hospital-Code': code };
}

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
  // Round 38 — GET 요청에는 Content-Type 헤더를 붙이지 않는다.
  // GET + Content-Type:application/json 은 simple-request 가 아니라
  // CORS preflight (OPTIONS) 를 trigger 함. backend OPTIONS 처리가
  // 잠깐 405 를 돌려준 적이 있어 일부 브라우저가 preflight failure 를
  // 캐시 → 실제 GET 이 차단됨. POST/PUT 등 body 가 있는 요청에서만 명시.
  //
  // Round 90 (HM04) — X-Hospital-Code is injected from the persisted
  // hospitalConfig store. Caller-supplied headers take precedence, allowing
  // tests to override the value without touching the store.
  const method = (init?.method ?? 'GET').toUpperCase();
  const hasBody = init?.body != null;
  const headers: Record<string, string> = {
    ...getHospitalHeader(),
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (hasBody && method !== 'GET' && method !== 'HEAD' && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...init, headers });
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

/**
 * Round 151b → R156 — 임상 카드 demo fallback (static import).
 *
 * 사용자 보고: "임상 카드도 아직 아무것도 안뜨고" → "이 보험 문제는 아직도 해결이
 *      왜 안됐지" (R156). R151b 의 require('@/...') 가 production 번들에서
 *      미해결되어 catch 가 throw 됨 → React Query isError → 빈 화면.
 * 수정: 정적 import (top of file) → bundle-time resolved. API 성공 + 비어있을
 *      때도 seed 로 fallback (defensive).
 */
export async function fetchCards(): Promise<CardsResponse> {
  try {
    const result = await request<CardsResponse>('/cards');
    // API 성공했지만 비어 있으면 seed (backend 시드 미주입 케이스 방어)
    if (!result.cards || result.cards.length === 0) {
      return cardsSeed as unknown as CardsResponse;
    }
    return result;
  } catch {
    return cardsSeed as unknown as CardsResponse;
  }
}

export async function fetchInsurance(code: string): Promise<{ insurance_card: InsuranceDto }> {
  try {
    return await request<{ insurance_card: InsuranceDto }>(`/insurance/${encodeURIComponent(code)}`);
  } catch (err) {
    // Round 180 — offline fallback: search bundled catalog by EDI or KDC code.
    const match = BUNDLED_INSURANCE.find(
      (c) => c.edi_code === code || c.kdc_code === code,
    );
    if (match) {
      return { insurance_card: match as unknown as InsuranceDto };
    }
    throw err;
  }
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

/**
 * Round 151b → R156 — 보험 급여 demo fallback (static import).
 *
 * 사용자 보고: "발견-보험 급여 탭을 들어가면 왜 사진처럼 아무것도 안뜰까" →
 *      "이 보험 문제는 아직도 해결이 왜 안됐지" (R156). R151b 의
 *      require('@/...') 가 production 번들에서 미해결되어 catch 가 throw 됨 →
 *      React Query isError → "불러오지 못함" 표시.
 * 수정: 정적 import (top of file) → bundle-time resolved. API 성공 + 비어있을
 *      때도 seed 로 fallback (defensive). Phase 1 진입 시 분기 X.
 */
export async function fetchInsuranceList(): Promise<{ insurance_cards: InsuranceDto[] }> {
  try {
    const result = await request<{ insurance_cards: InsuranceDto[] }>('/insurance');
    if (!result.insurance_cards || result.insurance_cards.length === 0) {
      return insuranceSeed as unknown as { insurance_cards: InsuranceDto[] };
    }
    return result;
  } catch {
    return insuranceSeed as unknown as { insurance_cards: InsuranceDto[] };
  }
}

// ─── Round 44: PDF URL endpoint ───────────────────────────────────

export interface PdfUrlResponse {
  guideline_id: string;
  pdf_url: string;
  filename: string;
  /** Round 46 — license metadata returned by the gate */
  license_type?: string;
  /** 0 = personal-use, 1 = production strict gate */
  phase?: number;
  /** true when the gate ran AND allowed; false when Phase 0 short-circuit */
  gated?: boolean;
}

/**
 * Round 46 — backend returns 403 with this shape when the license gate
 * blocks access. Mobile renders the empty state in PdfViewer.
 */
export interface PdfUrlBlockedResponse {
  reason: 'license-unknown' | 'license-proprietary';
  message: string;
  official_url?: string;
  license_type?: string;
  phase?: number;
}

/**
 * 3-state result for the PDF URL fetch:
 *   - kind: 'ok'      — gate passed, pdf_url usable
 *   - kind: 'blocked' — license gate said no (403)
 *   - kind: 'missing' — no asset on disk (404)
 */
export type PdfUrlResult =
  | { kind: 'ok'; data: PdfUrlResponse }
  | { kind: 'blocked'; data: PdfUrlBlockedResponse }
  | { kind: 'missing' };

/**
 * Fetch the absolute PDF URL for a guideline.
 *
 * Returns a discriminated union — callers should branch on `kind`.
 * 404 → 'missing' (no PDF on disk).
 * 403 → 'blocked' (license gate fired in Phase 1).
 * Other errors propagate.
 */
export async function fetchGuidelinePdfUrl(
  guidelineId: string,
): Promise<PdfUrlResult> {
  const url = `${API_URL}/guidelines/${encodeURIComponent(guidelineId)}/pdf-url`;
  const res = await fetch(url);
  if (res.status === 404) return { kind: 'missing' };
  if (res.status === 403) {
    let body: PdfUrlBlockedResponse;
    try {
      body = (await res.json()) as PdfUrlBlockedResponse;
    } catch {
      body = {
        reason: 'license-unknown',
        message: '본 PDF 의 재배포 라이선스 검토 중입니다.',
      };
    }
    return { kind: 'blocked', data: body };
  }
  if (!res.ok) {
    throw new ApiError(res.status, `${res.status} ${res.statusText}`);
  }
  const data = (await res.json()) as PdfUrlResponse;
  return { kind: 'ok', data };
}

/**
 * Compact metadata describing a guideline catalog entry. Spec §1.1 link-only —
 * no body content, the user follows official_url for full text.
 *
 * Round 34: 5-region split — `kr` (한국) / `us` (미국) / `eu` (유럽) /
 * `jp` (일본) / `global` (WHO·KDIGO·GOLD 등 다국적 협의). `intl` 은 폐기.
 * region_label_ko 는 호환 위해 남겨두지만 신규 entries 에서는 사용하지
 * 않음 (region 자체가 구조화 값이므로 직접 라벨 lookup).
 */
/**
 * Round 39 — version history & ancillary references.
 *
 * Catalog rows always represent the LATEST edition. Older editions ride
 * along under `previous_versions` (most recent first). When a society
 * publishes a new version, current row's metadata gets pushed onto
 * `previous_versions`, the new edition replaces the top-level fields,
 * and `version_status` stays 'latest'.
 *
 * `ancillary_refs` are non-CPG materials from the same society for the
 * same topic — handbooks, pocket cards, position statements, special
 * reports, treatment protocols.
 */
export type AncillaryKind =
  | 'handbook'
  | 'protocol'
  | 'position'
  | 'special_report'
  | 'pocket_card';

export interface PreviousVersion {
  version: string;
  year: number;
  url: string;
  archived_at: string;
}

export interface AncillaryRef {
  kind: AncillaryKind;
  title_ko: string;
  title_en?: string;
  url: string;
  year?: number;
}

export interface GuidelineIndexEntry {
  id: string;
  title_ko: string;
  title_en?: string;
  society: { code: string; name_ko: string; name_en: string };
  region?: 'kr' | 'us' | 'eu' | 'jp' | 'global';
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
  /** Round 39 — defaults to 'latest' when unset. */
  version_status?: 'latest' | 'archived';
  /** Round 39 — older editions, most recent first. */
  previous_versions?: PreviousVersion[];
  /** Round 39 — handbooks/pocket-cards/position papers from same society. */
  ancillary_refs?: AncillaryRef[];
  /**
   * R195 — F080: date this edition was first published (ISO YYYY-MM-DD).
   * Used by guidelineRevision.ts to compute "최근 개정" badge.
   * Optional — entries without this field will not show the badge.
   */
  published_date?: string;
  /**
   * R195 — F080: date of the most recent revision / errata (ISO YYYY-MM-DD).
   * Takes precedence over published_date when more recent.
   */
  last_revised_date?: string;
}

export async function fetchGuidelinesIndex(): Promise<{ guidelines: GuidelineIndexEntry[] }> {
  try {
    return await request<{ guidelines: GuidelineIndexEntry[] }>('/guidelines');
  } catch {
    // Round 180 — offline fallback: 665-entry bundled catalog.
    return { guidelines: BUNDLED_GUIDELINES };
  }
}

/**
 * Round 39 — pure helper. Returns archived versions for the given guideline
 * id from the in-memory catalog query result, or [] if none.
 */
export function getArchivedFor(
  entries: GuidelineIndexEntry[] | undefined,
  id: string,
): PreviousVersion[] {
  if (!entries) return [];
  const e = entries.find((g) => g.id === id);
  return e?.previous_versions ?? [];
}
