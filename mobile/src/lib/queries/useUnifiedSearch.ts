/**
 * useUnifiedSearch — TanStack Query hook for the unified search endpoint.
 *
 * Network: GET /api/v1/search/unified?q=&type=&limit=20
 * Offline fallback: searches local bundled data by type.
 *
 * Query is disabled until query.length > 0. staleTime = 5 min so that
 * rapid keystrokes don't re-hit the network for identical results.
 *
 * F120: disclaimer always present — backend field preserved verbatim,
 * DEFAULT_DISCLAIMER injected when backend omits it or on fallback.
 *
 * Fallback per type:
 *   가이드라인 → BUNDLED_GUIDELINES (Round 121)
 *   점수       → SCORE_REGISTRY (mobile/src/features/score/registry.ts)
 *   보험       → fetchInsuranceList() best-effort, else empty
 *   약물       → DOSING_REGISTRY (mobile/src/features/dosing/registry.ts)
 *   학습       → MOCK_CASES + TEXTBOOK_CHAPTERS (mobile/src/data/)
 *   전체       → union of above
 */

import { useQuery } from '@tanstack/react-query';

import { API_URL } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { BUNDLED_GUIDELINES } from '@/data/bundledGuidelines';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import { DOSING_REGISTRY } from '@/features/dosing/registry';
import { ALL_MOCK_CASES } from '@/data/mockCases';
import { ALL_TEXTBOOK_CHAPTERS } from '@/data/textbookIndex';
import { expandQuery } from '@/data/medicalSynonyms';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

/** Korean content-type labels (matches TypeFilterBar). */
export type ContentType = '전체' | '가이드라인' | '점수' | '보험' | '약물' | '학습';

export interface UnifiedSearchItem {
  id: string;
  type: 'guideline' | 'score' | 'insurance' | 'drug' | 'learning';
  title_ko: string;
  title_en?: string | null;
  subtitle?: string | null;
  society?: string | null;
  year?: number | null;
  tags?: string[];
  score_tier?: string | null;
  href?: string | null;
}

export interface UnifiedSearchResult {
  results: UnifiedSearchItem[];
  total: number;
  /** 'network' — live backend, 'fallback' — local data (offline). */
  source: 'network' | 'fallback';
  disclaimer: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const TYPE_TO_BACKEND: Record<ContentType, string> = {
  '전체': 'all',
  '가이드라인': 'guideline',
  '점수': 'score',
  '보험': 'insurance',
  '약물': 'drug',
  '학습': 'learning',
};

export const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

const FALLBACK_DISCLAIMER = DEFAULT_DISCLAIMER;

// ---------------------------------------------------------------------------
// Offline fallback builders
// ---------------------------------------------------------------------------

function _matchesQuery(haystack: string, q: string): boolean {
  return haystack.toLowerCase().includes(q.toLowerCase());
}

/**
 * Returns true if the haystack contains ANY synonym term derived from the
 * user's original query. This enables cross-lingual matching:
 *   "preeclampsia" → also tests "전자간증", "임신중독증", etc.
 *   "DKA"          → also tests "당뇨병성 케토산증", etc.
 */
function _matchesExpanded(haystack: string, queryTerms: string[]): boolean {
  const lower = haystack.toLowerCase();
  return queryTerms.some((term) => lower.includes(term.toLowerCase()));
}

function _buildGuidelineFallback(q: string): UnifiedSearchItem[] {
  const needle = q.trim().toLowerCase();
  const queryTerms = expandQuery(needle);
  const all = BUNDLED_GUIDELINES;
  const filtered = needle
    ? all.filter((g) => {
        const text = [
          g.title_ko,
          g.title_en,
          g.society?.name_ko,
          g.society?.name_en,
          g.specialty,
          g.specialty_ko,
          ...(g.keywords_ko ?? []),
        ]
          .filter(Boolean)
          .join(' ');
        return _matchesExpanded(text, queryTerms);
      })
    : all.slice(0, 20);

  return filtered.slice(0, 20).map((g) => ({
    id: g.id,
    type: 'guideline' as const,
    title_ko: g.title_ko,
    title_en: g.title_en ?? null,
    subtitle: g.specialty_ko ?? null,
    society:
      typeof g.society === 'object' && g.society !== null
        ? (g.society as { name_ko?: string }).name_ko ?? null
        : null,
    year: g.publication_year ?? null,
    tags: (g.keywords_ko ?? []).slice(0, 5),
    href: g.official_url ?? null,
  }));
}

function _buildScoreFallback(q: string): UnifiedSearchItem[] {
  const needle = q.trim().toLowerCase();
  const queryTerms = expandQuery(needle);
  const all = ALL_SCORE_DEFS;
  const filtered = needle
    ? all.filter((s) =>
        _matchesExpanded(`${s.nameKo} ${s.nameEn} ${s.description} ${s.categoryKo}`, queryTerms),
      )
    : all.slice(0, 10);

  return filtered.slice(0, 10).map((s) => ({
    id: s.code,
    type: 'score' as const,
    title_ko: s.nameKo,
    title_en: s.nameEn,
    subtitle: s.description,
    tags: [s.categoryKo],
    score_tier: s.code,
    href: `/(tabs)/scores/${s.code}`,
  }));
}

function _buildDrugFallback(q: string): UnifiedSearchItem[] {
  const needle = q.trim().toLowerCase();
  const queryTerms = expandQuery(needle);
  const all = DOSING_REGISTRY;
  const filtered = needle
    ? all.filter((d) =>
        _matchesExpanded(
          `${d.nameKo} ${d.nameEn} ${d.drugClass} ${d.indications.join(' ')}`,
          queryTerms,
        ),
      )
    : all.slice(0, 10);

  return filtered.slice(0, 10).map((d) => ({
    id: d.id,
    type: 'drug' as const,
    title_ko: d.nameKo,
    title_en: d.nameEn,
    subtitle: d.indications[0] ?? null,
    href: `/(tabs)/drugs/${d.id}`,
  }));
}

function _buildLearningFallback(q: string): UnifiedSearchItem[] {
  const needle = q.trim().toLowerCase();
  const queryTerms = expandQuery(needle);
  const caseItems: UnifiedSearchItem[] = [];

  const filteredCases = needle
    ? ALL_MOCK_CASES.filter((c) =>
        _matchesExpanded(`${c.titleKo} ${c.titleEn} ${c.specialty}`, queryTerms),
      )
    : ALL_MOCK_CASES.slice(0, 5);

  for (const c of filteredCases.slice(0, 5)) {
    caseItems.push({
      id: c.id,
      type: 'learning' as const,
      title_ko: c.titleKo,
      title_en: c.titleEn,
      subtitle: c.specialty,
      tags: [c.difficulty],
      href: `/(tabs)/learn/${c.id}`,
    });
  }

  const filteredChapters = needle
    ? ALL_TEXTBOOK_CHAPTERS.filter((ch) =>
        _matchesExpanded(`${ch.titleKo} ${ch.titleEn} ${ch.topics.join(' ')}`, queryTerms),
      )
    : ALL_TEXTBOOK_CHAPTERS.slice(0, 5);

  const chapterItems: UnifiedSearchItem[] = filteredChapters.slice(0, 5).map((ch) => ({
    id: `textbook_${ch.textbookId}_${String(ch.chapterNumber)}`,
    type: 'learning' as const,
    title_ko: ch.titleKo,
    title_en: ch.titleEn,
    subtitle: ch.pageRange ? `p. ${ch.pageRange}` : null,
    tags: ch.topics.slice(0, 3),
    href: null,
  }));

  return [...caseItems, ...chapterItems].slice(0, 10);
}

function _buildFallback(q: string, type: ContentType): UnifiedSearchResult {
  let results: UnifiedSearchItem[];

  if (type === '가이드라인') {
    results = _buildGuidelineFallback(q);
  } else if (type === '점수') {
    results = _buildScoreFallback(q);
  } else if (type === '약물') {
    results = _buildDrugFallback(q);
  } else if (type === '학습') {
    results = _buildLearningFallback(q);
  } else if (type === '보험') {
    // Insurance has no bundled local data — return empty
    results = [];
  } else {
    // '전체': merge, diversity-capped at max 60% from one type
    const guidelines = _buildGuidelineFallback(q);
    const scores = _buildScoreFallback(q);
    const drugs = _buildDrugFallback(q);
    const learning = _buildLearningFallback(q);
    const combined = [...guidelines, ...scores, ...drugs, ...learning];
    const limit = 20;
    const maxPerType = Math.max(1, Math.floor(limit * 0.6));
    const typeCounts: Record<string, number> = {};
    const out: UnifiedSearchItem[] = [];
    for (const item of combined) {
      const cnt = typeCounts[item.type] ?? 0;
      if (cnt >= maxPerType) continue;
      out.push(item);
      typeCounts[item.type] = cnt + 1;
      if (out.length >= limit) break;
    }
    results = out;
  }

  return {
    results,
    total: results.length,
    source: 'fallback',
    disclaimer: FALLBACK_DISCLAIMER,
  };
}

// ---------------------------------------------------------------------------
// Network fetch
// ---------------------------------------------------------------------------

async function fetchUnified(
  query: string,
  backendType: string,
  type: ContentType,
  segment?: string | null,
): Promise<UnifiedSearchResult> {
  try {
    // R220: role-aware re-ranking. segment is optional — when absent the
    // backend returns the standard relevance ordering (byte-identical).
    const segmentParam = segment ? `&segment=${encodeURIComponent(segment)}` : '';
    const url = `${API_URL}/search/unified?q=${encodeURIComponent(query)}&type=${encodeURIComponent(backendType)}&limit=20${segmentParam}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data = await res.json() as Record<string, any>;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rawResults: UnifiedSearchItem[] = Array.isArray(data.results)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ? (data.results as any[]).map((r): UnifiedSearchItem => ({
          id: typeof r.id === 'string' ? r.id : '',
          type: typeof r.type === 'string' ? r.type as UnifiedSearchItem['type'] : 'guideline',
          title_ko: typeof r.title_ko === 'string' ? r.title_ko : '',
          title_en: typeof r.title_en === 'string' ? r.title_en : null,
          subtitle: typeof r.subtitle === 'string' ? r.subtitle : null,
          society: typeof r.society === 'string' ? r.society : null,
          year: typeof r.year === 'number' ? r.year : null,
          tags: Array.isArray(r.tags) ? (r.tags as string[]) : [],
          score_tier: typeof r.score_tier === 'string' ? r.score_tier : null,
          href: typeof r.href === 'string' ? r.href : null,
        }))
      : [];

    return {
      results: rawResults,
      total: typeof data.total === 'number' ? data.total : rawResults.length,
      source: 'network',
      disclaimer:
        typeof data.disclaimer === 'string' && data.disclaimer.length > 0
          ? data.disclaimer
          : DEFAULT_DISCLAIMER,
    };
  } catch {
    // Any network failure — serve local fallback
    return _buildFallback(query, type);
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

/**
 * Unified search across all content types.
 *
 * - Network-first: calls GET /api/v1/search/unified when online.
 * - Offline-graceful: falls back to bundled local data per type.
 * - Empty query guard: query is disabled when `query.length === 0`.
 * - staleTime 5 min: typing the same term again within 5 min uses cache.
 *
 * Usage:
 * ```tsx
 * const { data, isFetching } = useUnifiedSearch(query, '가이드라인');
 * const results = data?.results ?? [];
 * const isOffline = data?.source === 'fallback';
 * ```
 */
export function useUnifiedSearch(
  query: string,
  type: ContentType,
  enabled = true,
) {
  const backendType = TYPE_TO_BACKEND[type];
  // R220: role-aware re-ranking — pass the signed-in user's segment so the
  // backend orders results for their role. Primitive selector (loop-safe).
  // When no user/segment, segment is undefined and ordering is unchanged.
  const segment = useAuthStore((s) => s.user?.segment);
  return useQuery({
    queryKey: ['unified-search', query.trim(), backendType, segment ?? ''] as const,
    queryFn: () => fetchUnified(query.trim(), backendType, type, segment),
    enabled: enabled && query.trim().length > 0,
    staleTime: 5 * 60_000, // 5 min — search results stable
    gcTime: 10 * 60_000,   // 10 min — keep in memory across re-renders
    retry: 0,              // fallback handles retries itself; don't double-try
  });
}
