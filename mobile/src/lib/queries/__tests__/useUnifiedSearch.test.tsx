/**
 * useUnifiedSearch — hook tests.
 *
 * Tests: network success, offline fallback, empty-query guard, type filter
 * URL pass-through, disclaimer F120, source field discrimination.
 */

import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useUnifiedSearch, DEFAULT_DISCLAIMER, type ContentType } from '../useUnifiedSearch';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let queryClient: QueryClient;

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 0, gcTime: 0 } },
  });
  global.fetch = jest.fn();
});

afterEach(() => {
  queryClient.getMutationCache().clear();
  queryClient.clear();
  jest.restoreAllMocks();
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

/** Minimal backend response matching UnifiedSearchResponse. */
function makeNetworkResponse(overrides?: Partial<{
  results: unknown[];
  total: number;
  source: string;
  disclaimer: string;
}>) {
  return {
    results: [
      {
        id: 'KSC_STEMI_2023',
        type: 'guideline',
        title_ko: 'STEMI 진료지침',
        title_en: 'STEMI Guideline',
        subtitle: '심혈관',
        society: 'KSC',
        year: 2023,
        tags: ['stemi', '심근경색'],
        score_tier: null,
        href: 'https://ksc.or.kr/',
      },
      {
        id: 'chads_vasc',
        type: 'score',
        title_ko: 'CHA₂DS₂-VASc',
        title_en: 'CHA2DS2-VASc Score',
        subtitle: '심방세동 뇌졸중 위험도',
        score_tier: 'chads_vasc',
        href: '/api/v1/calculators/chads_vasc/compute',
      },
    ],
    total: 2,
    source: 'local',
    query: '심근경색',
    type_filter: 'all',
    disclaimer: '교육 참고용입니다.',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Test 1: Network success → source='network' + correct result count
// ---------------------------------------------------------------------------

it('returns source=network with correct result count when backend succeeds', async () => {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => makeNetworkResponse(),
  });

  const { result } = renderHook(
    () => useUnifiedSearch('심근경색', '전체'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.source).toBe('network');
  expect(result.current.data?.results.length).toBe(2);
  expect(result.current.data?.results[0].type).toBe('guideline');
  expect(result.current.data?.results[1].type).toBe('score');
  expect(result.current.data?.total).toBe(2);
});

// ---------------------------------------------------------------------------
// Test 2: Network failure → fallback path returns local data (source='fallback')
// ---------------------------------------------------------------------------

it('falls back to local data when network request fails', async () => {
  (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

  const { result } = renderHook(
    () => useUnifiedSearch('당뇨병', '가이드라인'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.source).toBe('fallback');
  // Bundled guidelines include diabetes entries — at least one result expected.
  expect(result.current.data?.results.length).toBeGreaterThan(0);
  expect(result.current.data?.results.every((r) => r.type === 'guideline')).toBe(true);
  // F120: disclaimer always present even in fallback
  expect(result.current.data?.disclaimer).toBeTruthy();
});

// ---------------------------------------------------------------------------
// Test 3: Empty query → query disabled (never fires fetch)
// ---------------------------------------------------------------------------

it('disables query when query string is empty', async () => {
  const { result } = renderHook(
    () => useUnifiedSearch('', '전체'),
    { wrapper },
  );

  // isPending because enabled=false means no data
  expect(result.current.fetchStatus).toBe('idle');
  expect(result.current.data).toBeUndefined();
  expect(global.fetch).not.toHaveBeenCalled();
});

// ---------------------------------------------------------------------------
// Test 4: Type filter passes through to URL correctly
// ---------------------------------------------------------------------------

const TYPE_CASES: Array<[ContentType, string]> = [
  ['가이드라인', 'guideline'],
  ['점수', 'score'],
  ['보험', 'insurance'],
  ['약물', 'drug'],
  ['학습', 'learning'],
  ['전체', 'all'],
];

it.each(TYPE_CASES)(
  'type "%s" passes backend param "%s" in the request URL',
  async (koreanType, backendParam) => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => makeNetworkResponse({ results: [], total: 0 }),
    });

    const { result } = renderHook(
      () => useUnifiedSearch('test', koreanType),
      { wrapper },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const calledUrl = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    expect(calledUrl).toContain(`type=${backendParam}`);
    expect(calledUrl).toContain('/search/unified');
    expect(calledUrl).toContain('q=test');
  },
);

// ---------------------------------------------------------------------------
// Test 5: F120 — DEFAULT_DISCLAIMER injected when backend omits it
// ---------------------------------------------------------------------------

it('injects DEFAULT_DISCLAIMER when backend response omits disclaimer', async () => {
  const responseWithoutDisclaimer = {
    results: [],
    total: 0,
    source: 'local',
    query: '고혈압',
    type_filter: 'all',
    // disclaimer intentionally omitted
  };

  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: true,
    json: async () => responseWithoutDisclaimer,
  });

  const { result } = renderHook(
    () => useUnifiedSearch('고혈압', '전체'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.disclaimer).toBe(DEFAULT_DISCLAIMER);
});

// ---------------------------------------------------------------------------
// Test 6: HTTP 500 → falls back to local data (never throws)
// ---------------------------------------------------------------------------

it('falls back gracefully when backend returns HTTP 500', async () => {
  (global.fetch as jest.Mock).mockResolvedValueOnce({
    ok: false,
    status: 500,
    json: async () => ({}),
  });

  const { result } = renderHook(
    () => useUnifiedSearch('qsofa', '점수'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.source).toBe('fallback');
  // SCORE_REGISTRY includes qSOFA — should appear in fallback
  expect(result.current.data?.results.some((r) => r.type === 'score')).toBe(true);
});

// ---------------------------------------------------------------------------
// Test 7: Cross-lingual expansion — "preeclampsia" matches guidelines tagged 전자간증
// ---------------------------------------------------------------------------

it('fallback matches 전자간증 guideline when user queries "preeclampsia" (cross-lingual expansion)', async () => {
  (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('offline'));

  const { result } = renderHook(
    () => useUnifiedSearch('preeclampsia', '가이드라인'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.source).toBe('fallback');
  // bundledGuidelines includes 임신성 고혈압/전자간증 — synonym expansion must surface it
  expect(result.current.data?.results.length).toBeGreaterThan(0);
  const titles = result.current.data?.results.map((r) => r.title_ko).join(' ') ?? '';
  expect(titles).toMatch(/전자간증|임신성 고혈압|gestational/i);
});

// ---------------------------------------------------------------------------
// Test 8: Cross-lingual expansion — "DKA" matches guidelines tagged 당뇨병성 케토산증
// ---------------------------------------------------------------------------

it('fallback matches 당뇨 guideline when user queries "DKA" (cross-lingual expansion)', async () => {
  (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('offline'));

  const { result } = renderHook(
    () => useUnifiedSearch('DKA', '가이드라인'),
    { wrapper },
  );

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data?.source).toBe('fallback');
  // synonym expansion for DKA includes '당뇨병성 케토산증', 'diabetic ketoacidosis', '당뇨'
  // bundledGuidelines includes diabetes/당뇨 entries — at least one must surface
  expect(result.current.data?.results.length).toBeGreaterThan(0);
});
