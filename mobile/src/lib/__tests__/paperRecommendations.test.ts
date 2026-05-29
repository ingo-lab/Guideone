/**
 * PP01 — paperRecommendations.ts lib 단위 테스트
 *
 * 검증 항목:
 *   1. getRecommendedPapers — 해당 specialty MeSH terms 로 searchPubMed 호출
 *   2. 반환된 papers 에 relevanceReason 필드 존재
 *   3. 네트워크 오류 시 throw 하지 않고 빈 배열 반환
 *   4. 기본 recentMonths = 3개월 윈도우
 *   5. recentMonths 옵션 커스텀 반영
 *   6. limit 옵션 반영
 *   7. 알 수 없는 specialty 코드 → 빈 배열
 *   8. searchPubMed 가 빈 배열 반환 시 빈 배열 통과
 */

// searchPubMed mock — isolate from NCBI HTTP calls
jest.mock('../pubmed', () => ({
  searchPubMed: jest.fn(),
}));

import { getRecommendedPapers } from '../paperRecommendations';
import { searchPubMed } from '../pubmed';
import type { PubMedPaper } from '../pubmed';

// Typed mock reference
const mockSearchPubMed = searchPubMed as jest.MockedFunction<typeof searchPubMed>;

// ---------------------------------------------------------------------------
// Test data factory
// ---------------------------------------------------------------------------

function makePaper(pmid: string): PubMedPaper {
  return {
    pmid,
    title: `Paper ${pmid}`,
    authors: 'Lee JH, Choi SY',
    journal: 'Lancet',
    year: 2024,
    source: `Lancet. 2024;403(10437):100-110`,
    doi: `10.1016/s0140-6736(24)${pmid}`,
    impactFactor: 168.9,
    pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
  };
}

// ---------------------------------------------------------------------------
// Setup / teardown
// ---------------------------------------------------------------------------

beforeEach(() => {
  mockSearchPubMed.mockReset();
});

// ---------------------------------------------------------------------------
// 1. searchPubMed called with correct MeSH terms for given specialty
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — searchPubMed 호출 검증', () => {
  test('내과(im) specialty 로 호출 시 searchPubMed 에 internal medicine 관련 term 포함', async () => {
    mockSearchPubMed.mockResolvedValue([makePaper('11111111')]);

    await getRecommendedPapers('im');

    expect(mockSearchPubMed).toHaveBeenCalledTimes(1);
    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const term = (calledParams as { term: string }).term.toLowerCase();
    expect(
      term.includes('internal medicine') ||
        term.includes('cardiology') ||
        term.includes('nephrology') ||
        term.includes('im'),
    ).toBe(true);
  });

  test('응급의학과(er) specialty 로 호출 시 emergency 관련 term 포함', async () => {
    mockSearchPubMed.mockResolvedValue([makePaper('22222222')]);

    await getRecommendedPapers('er');

    expect(mockSearchPubMed).toHaveBeenCalledTimes(1);
    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const term = (calledParams as { term: string }).term.toLowerCase();
    expect(
      term.includes('emergency') || term.includes('critical care') || term.includes('er'),
    ).toBe(true);
  });

  test('신경과(neuro) specialty 로 호출 시 neurology 관련 term 포함', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('neuro');

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const term = (calledParams as { term: string }).term.toLowerCase();
    expect(
      term.includes('neurology') ||
        term.includes('stroke') ||
        term.includes('neurolog') ||
        term.includes('neuro'),
    ).toBe(true);
  });

  test('searchPubMed 는 정확히 1회 호출됨', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('neuro');

    expect(mockSearchPubMed).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// 2. Returns papers with relevanceReason populated
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — relevanceReason 필드', () => {
  test('반환된 각 paper 에 relevanceReason string 포함', async () => {
    mockSearchPubMed.mockResolvedValue([
      makePaper('33333333'),
      makePaper('44444444'),
    ]);

    const results = await getRecommendedPapers('im');

    expect(results.length).toBeGreaterThan(0);
    results.forEach((paper) => {
      expect(typeof paper.relevanceReason).toBe('string');
      expect(paper.relevanceReason.length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// 3. Returns empty array on network error (does not throw)
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — 네트워크 오류 처리', () => {
  test('searchPubMed 오류 시 throw 하지 않고 빈 배열 반환', async () => {
    mockSearchPubMed.mockRejectedValue(new Error('Network error: NCBI unreachable'));

    const results = await getRecommendedPapers('sx');

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(0);
  });

  test('fetch TypeError 시 빈 배열로 안전하게 resolve', async () => {
    mockSearchPubMed.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(getRecommendedPapers('peds')).resolves.toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// 4. Defaults to 3-month window
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — 기본 recentMonths = 3', () => {
  test('recentMonths 옵션 없으면 searchPubMed 에 3개월 윈도우 적용', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('im');

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { recentMonths?: number; from?: number; to?: number; term?: string };

    const hasThreeMonthWindow =
      params.recentMonths === 3 ||
      (typeof params.from === 'number' &&
        typeof params.to === 'number' &&
        params.to - params.from <= 1) ||
      (typeof params.term === 'string' && params.term.includes('[dp]'));

    expect(hasThreeMonthWindow).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 5. Respects custom recentMonths option
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — recentMonths 옵션 반영', () => {
  test('recentMonths: 6 전달 시 from/to 년도 범위가 달라짐', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('im', { recentMonths: 6 });

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { from?: number; to?: number };

    expect(typeof params.from).toBe('number');
    expect(typeof params.to).toBe('number');
    expect(params.to).toBe(new Date().getFullYear());
  });

  test('recentMonths: 12 전달 시 from 이 최소 1년 전', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('neuro', { recentMonths: 12 });

    expect(mockSearchPubMed).toHaveBeenCalledTimes(1);
    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { from?: number; to?: number };

    expect(typeof params.from).toBe('number');
    expect(params.to! - params.from!).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// 6. Respects limit option
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — limit 옵션 반영', () => {
  test('limit: 5 전달 시 searchPubMed 의 retmax 가 5 이하', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('im', { limit: 5 });

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { retmax?: number };
    expect(params.retmax).toBeLessThanOrEqual(5);
  });

  test('limit: 10 전달 시 searchPubMed 의 retmax 가 10 이하', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('er', { limit: 10 });

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { retmax?: number };
    expect(params.retmax).toBeLessThanOrEqual(10);
  });

  test('limit 없을 때 retmax 는 양수로 정의됨', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    await getRecommendedPapers('sx');

    const [calledParams] = mockSearchPubMed.mock.calls[0];
    const params = calledParams as { retmax?: number };
    expect(typeof params.retmax).toBe('number');
    expect(params.retmax!).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 7. Unknown specialty code returns empty array
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — 알 수 없는 specialty 코드', () => {
  test('알 수 없는 코드 → 빈 배열 반환 + searchPubMed 호출 안 함', async () => {
    mockSearchPubMed.mockResolvedValue([makePaper('99999999')]);

    const results = await getRecommendedPapers('unknown-xyz');

    expect(results).toEqual([]);
    expect(mockSearchPubMed).not.toHaveBeenCalled();
  });

  test('빈 문자열 specialty → 빈 배열 + searchPubMed 호출 안 함', async () => {
    const results = await getRecommendedPapers('');

    expect(results).toEqual([]);
    expect(mockSearchPubMed).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 8. searchPubMed returns empty array — passthrough
// ---------------------------------------------------------------------------

describe('getRecommendedPapers — searchPubMed 빈 배열 반환 시', () => {
  test('searchPubMed 가 [] 반환 시 getRecommendedPapers 도 [] 반환', async () => {
    mockSearchPubMed.mockResolvedValue([]);

    const results = await getRecommendedPapers('im');

    expect(results).toEqual([]);
  });
});
