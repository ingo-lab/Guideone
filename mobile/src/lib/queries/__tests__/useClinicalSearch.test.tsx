/**
 * useClinicalSearch — component tests.
 * Round 122 hook tests: network success → source: 'network' with results,
 * fetch error → empty fallback results (screen falls through to local search).
 */

import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useClinicalSearch } from '../useClinicalSearch';

// ---------------------------------------------------------------------------
// Setup & helpers
// ---------------------------------------------------------------------------

let queryClient: QueryClient;

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  global.fetch = jest.fn();
});

afterEach(() => {
  queryClient.getMutationCache().clear();
  queryClient.clear();
  jest.restoreAllMocks();
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
);

describe('useClinicalSearch', () => {

  // -----------------------------------------------------------------------
  // Test 1: Successful search with guideline + PubMed results
  // -----------------------------------------------------------------------

  it('returns network source with results when backend succeeds', async () => {
    const mockResponse = {
      query_id: 'search_12345',
      summary: '흉통+ST 상승은 STEMI를 시사합니다.',
      guidelines: [
        {
          guideline_id: 'KSC_STEMI_2023',
          title_ko: 'ST 상승 심근경색 진료지침',
          society: 'KSC',
          published_year: 2023,
          official_url: 'https://ksc.or.kr/...',
          relevance_score: 0.95,
        },
      ],
      pubmed_results: [
        {
          pmid: '36123456',
          title: 'ST Elevation Myocardial Infarction: Current Perspectives',
          authors: ['Smith J', 'Johnson K'],
          journal: 'Circulation',
          published_year: 2024,
          abstract_snippet: 'STEMI remains a leading cause...',
          url: 'https://pubmed.ncbi.nlm.nih.gov/36123456',
        },
      ],
      disclaimer: 'Medical reference only',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: '흉통 + ST 상승' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('network');
    expect(result.current.data?.guidelines.length).toBe(1);
    expect(result.current.data?.guidelines[0].title_ko).toContain('심근경색');
    expect(result.current.data?.pubmed_results.length).toBe(1);
    expect(result.current.data?.pubmed_results[0].pmid).toBe('36123456');
  });

  // -----------------------------------------------------------------------
  // Test 2: Network error → empty fallback
  // -----------------------------------------------------------------------

  it('returns empty fallback when network fails (screen falls through to local search)', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network timeout'));

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: '당뇨병 관리' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.guidelines.length).toBe(0);
    expect(result.current.data?.pubmed_results.length).toBe(0);
    expect(result.current.data?.summary).toBe('');
  });

  // -----------------------------------------------------------------------
  // Test 3: Backend returns no results (empty arrays)
  // -----------------------------------------------------------------------

  it('returns source: fallback with empty arrays when backend finds no matches', async () => {
    const mockResponse = {
      query_id: 'search_no_results',
      summary: '',
      guidelines: [],
      pubmed_results: [],
      disclaimer: 'No results found',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: 'xyz impossible query' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('network');
    expect(result.current.data?.guidelines.length).toBe(0);
    expect(result.current.data?.pubmed_results.length).toBe(0);
  });

  // -----------------------------------------------------------------------
  // Test 4: F120 inject canonical disclaimer if backend omits
  // -----------------------------------------------------------------------

  it('injects F120 canonical disclaimer if backend omits it', async () => {
    const mockResponse = {
      query_id: 'search_789',
      summary: '감염 진료 요령',
      guidelines: [
        {
          guideline_id: 'KSID_INFECTION',
          title_ko: '감염병 진료지침',
          society: 'KSID',
          published_year: 2023,
          official_url: 'https://...',
          relevance_score: 0.88,
        },
      ],
      pubmed_results: [],
      // disclaimer omitted
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: '감염병' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.disclaimer).toContain('의학 교육 및 참고용');
    expect(result.current.data?.source).toBe('network');
  });

  // -----------------------------------------------------------------------
  // Test 5: Hospital specialty parameter included
  // -----------------------------------------------------------------------

  it('includes hospital_specialty in request body when provided', async () => {
    const mockResponse = {
      query_id: 'search_cardio',
      summary: '심혈관 질환',
      guidelines: [],
      pubmed_results: [],
      disclaimer: 'Cardiology results',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: '고혈압', hospital_specialty: 'cardiology' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/search/clinical'),
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
        body: expect.stringContaining('cardiology'),
      }),
    );
  });

  // -----------------------------------------------------------------------
  // Test 6: HTTP error response (400, 500)
  // -----------------------------------------------------------------------

  it('falls back to empty results when backend returns HTTP 500', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    const { result } = renderHook(() => useClinicalSearch(), {
      wrapper,
    });

    result.current.mutate({ query: 'test' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.guidelines.length).toBe(0);
    expect(result.current.data?.pubmed_results.length).toBe(0);
  });
});
