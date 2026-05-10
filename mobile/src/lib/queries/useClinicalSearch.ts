/**
 * useClinicalSearch — TanStack Query mutation for the Claude-parsed clinical
 * scenario search endpoint.
 *
 * Network-first: POST /api/v1/search/clinical
 * Offline fallback: returns empty results so the screen falls through to its
 * existing local index search (see search.tsx).
 *
 * Backend shape (ClinicalSearchResponse):
 *   { query_id: string; summary: string;
 *     guidelines: GuidelineResult[]; pubmed_results: PubMedResult[];
 *     parsed_intent?: ParsedClinicalIntent; citations: Citation[];
 *     disclaimer: string }
 *
 * F120: disclaimer always present — injected if backend omits it.
 * SaMD: server enforces "considerations" key for differentials; search results
 * are guideline links + summaries, not diagnoses. No client-side filtering
 * needed beyond what the backend already returns.
 */

import { useMutation } from '@tanstack/react-query';

import { API_URL, getHospitalHeader } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types — aligned with backend ClinicalSearchResponse
// ---------------------------------------------------------------------------

export interface ClinicalGuidelineResult {
  guideline_id: string;
  title_ko: string;
  society: string;
  published_year: number | null;
  official_url: string;
  relevance_score: number;
}

export interface ClinicalPubMedResult {
  pmid: string;
  title: string;
  authors: string[];
  journal: string | null;
  published_year: number | null;
  abstract_snippet: string | null;
  url: string;
}

export interface ClinicalSearchResult {
  query_id: string;
  summary: string;
  guidelines: ClinicalGuidelineResult[];
  pubmed_results: ClinicalPubMedResult[];
  disclaimer: string;
  source: 'network' | 'fallback';
}

export interface ClinicalSearchParams {
  query: string;
  hospital_specialty?: string;
  max_results?: number;
}

// ---------------------------------------------------------------------------
// F120 fallback disclaimer
// ---------------------------------------------------------------------------

const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

// ---------------------------------------------------------------------------
// Empty fallback — screen falls through to local index search
// ---------------------------------------------------------------------------

function buildFallback(): ClinicalSearchResult {
  return {
    query_id: '',
    summary: '',
    guidelines: [],
    pubmed_results: [],
    disclaimer: DEFAULT_DISCLAIMER,
    source: 'fallback',
  };
}

// ---------------------------------------------------------------------------
// Network call
// ---------------------------------------------------------------------------

async function callClinicalSearch(params: ClinicalSearchParams): Promise<ClinicalSearchResult> {
  try {
    const body: Record<string, unknown> = {
      query: params.query,
      max_results: params.max_results ?? 5,
    };
    if (params.hospital_specialty) {
      body.hospital_specialty = params.hospital_specialty;
    }

    const res = await fetch(`${API_URL}/search/clinical`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getHospitalHeader(),
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await res.json() as Record<string, any>;

    const guidelines: ClinicalGuidelineResult[] = Array.isArray(data.guidelines)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (data.guidelines as any[]).map((g): ClinicalGuidelineResult => ({
          guideline_id: typeof g.guideline_id === 'string' ? g.guideline_id : '',
          title_ko: typeof g.title_ko === 'string' ? g.title_ko : '',
          society: typeof g.society === 'string' ? g.society : '',
          published_year: typeof g.published_year === 'number' ? g.published_year : null,
          official_url: typeof g.official_url === 'string' ? g.official_url : '',
          relevance_score: typeof g.relevance_score === 'number' ? g.relevance_score : 0,
        }))
      : [];

    const pubmed_results: ClinicalPubMedResult[] = Array.isArray(data.pubmed_results)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (data.pubmed_results as any[]).map((p): ClinicalPubMedResult => ({
          pmid: typeof p.pmid === 'string' ? p.pmid : '',
          title: typeof p.title === 'string' ? p.title : '',
          authors: Array.isArray(p.authors) ? (p.authors as string[]) : [],
          journal: typeof p.journal === 'string' ? p.journal : null,
          published_year: typeof p.published_year === 'number' ? p.published_year : null,
          abstract_snippet: typeof p.abstract_snippet === 'string' ? p.abstract_snippet : null,
          url: typeof p.url === 'string' ? p.url : '',
        }))
      : [];

    return {
      query_id: typeof data.query_id === 'string' ? data.query_id : '',
      summary: typeof data.summary === 'string' ? data.summary : '',
      guidelines,
      pubmed_results,
      disclaimer:
        typeof data.disclaimer === 'string' && data.disclaimer.length > 0
          ? data.disclaimer
          : DEFAULT_DISCLAIMER,
      source: 'network',
    };
  } catch {
    return buildFallback();
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Mutation hook for the Claude-parsed clinical search.
 *
 * Returns `source: 'fallback'` with empty results when offline/error —
 * callers should fall through to local search when `guidelines.length === 0`.
 *
 * Usage:
 * ```tsx
 * const clinSearch = useClinicalSearch();
 * clinSearch.mutate({ query: '흉통 + ST 상승' });
 * const { data, isPending } = clinSearch;
 * if (data?.source === 'fallback' || data?.guidelines.length === 0) {
 *   // show local results
 * }
 * ```
 */
export function useClinicalSearch() {
  return useMutation<ClinicalSearchResult, Error, ClinicalSearchParams>({
    mutationFn: callClinicalSearch,
  });
}
