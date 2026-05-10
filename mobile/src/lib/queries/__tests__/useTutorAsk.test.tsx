/**
 * useTutorAsk — component tests.
 * Round 122 hook tests: network success → source: 'network',
 * fetch error → fallback stub matching, unmatched query → generic fallback.
 */

import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { useTutorAsk } from '../useTutorAsk';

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

describe('useTutorAsk', () => {

  // -----------------------------------------------------------------------
  // Test 1: Successful network call
  // -----------------------------------------------------------------------

  it('returns network source when backend responds successfully', async () => {
    const mockResponse = {
      answer: 'CURB-65는 폐렴 중증도 지수입니다.',
      chapter_references: ['Harrison Ch.121'],
      disclaimer: 'Custom disclaimer from backend',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('CURB-65 설명해주세요');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('network');
    expect(result.current.data?.answer).toBe('CURB-65는 폐렴 중증도 지수입니다.');
    expect(result.current.data?.disclaimer).toBe('Custom disclaimer from backend');
  });

  // -----------------------------------------------------------------------
  // Test 2: Network error → fallback with stub matching
  // -----------------------------------------------------------------------

  it('falls back to stub when network fails and question matches keyword', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('curb-65 폐렴 점수 계산');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.answer).toContain('CURB-65');
    expect(result.current.data?.answer).toContain('지역사회 획득 폐렴');
    expect(result.current.data?.chapter_references.length).toBeGreaterThan(0);
  });

  // -----------------------------------------------------------------------
  // Test 3: Network error + unmatched keyword → generic fallback
  // -----------------------------------------------------------------------

  it('returns generic fallback when network fails and no keyword match', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network timeout'));

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('무작위 의학 질문 xyz abc');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    // Round 127: generic fallback copy changed from "오프라인 모드" → "캐시 모드"
    expect(result.current.data?.answer).toContain('캐시 모드');
    expect(result.current.data?.answer).toContain('CURB-65');
    expect(result.current.data?.disclaimer).toContain('의학 교육');
  });

  // -----------------------------------------------------------------------
  // Test 4: Backend omits disclaimer → F120 inject canonical text
  // -----------------------------------------------------------------------

  it('injects F120 canonical disclaimer if backend omits it', async () => {
    const mockResponse = {
      answer: '심방세동은 부정맥입니다.',
      chapter_references: ['Braunwald Ch.37'],
      // disclaimer intentionally omitted
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('심방세동 설명');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.disclaimer).toContain('의학 교육 및 참고용');
    expect(result.current.data?.source).toBe('network');
  });

  // -----------------------------------------------------------------------
  // Test 5: Multiple keyword match → first matched stub
  // -----------------------------------------------------------------------

  it('matches qSOFA stub when query includes sepsis keyword', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Offline'));

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('패혈증 위험 환자 screening');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.answer).toContain('qSOFA');
    expect(result.current.data?.answer).toContain('패혈증');
  });

  // -----------------------------------------------------------------------
  // Test 6a: Round 127 — new stub: COPD keyword match
  // -----------------------------------------------------------------------

  it('matches COPD stub when query includes copd keyword', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Offline'));

    const { result } = renderHook(() => useTutorAsk(), { wrapper });
    result.current.mutate('COPD 악화 치료 GOLD');

    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.answer).toContain('COPD');
    expect(result.current.data?.chapter_references.length).toBeGreaterThan(0);
  });

  // -----------------------------------------------------------------------
  // Test 6b: Round 127 — new stub: AKI keyword match
  // -----------------------------------------------------------------------

  it('matches AKI stub when query includes aki keyword', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Offline'));

    const { result } = renderHook(() => useTutorAsk(), { wrapper });
    result.current.mutate('급성신손상 AKI KDIGO 기준');

    await waitFor(() => expect(result.current.data).toBeDefined());

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.answer).toContain('AKI');
    expect(result.current.data?.chapter_references.length).toBeGreaterThan(0);
  });

  // -----------------------------------------------------------------------
  // Test 8: HTTP error response
  // -----------------------------------------------------------------------

  it('falls back when backend returns HTTP error (500)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({}),
    });

    const { result } = renderHook(() => useTutorAsk(), {
      wrapper,
    });

    result.current.mutate('당뇨 관리');

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('fallback');
    expect(result.current.data?.answer).toContain('당뇨');
  });
});
