/**
 * F240 — AsyncStorage cache layer tests.
 *
 * Verifies: getCachedJSON, invalidate, getCacheStats behaviour.
 * AsyncStorage is mocked in jest.setup.ts (in-memory Map).
 */

import { getCachedJSON, getCacheStats, invalidate } from '@/data/cache';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A simple fetcher that records call counts via a jest.fn() wrapper. */
function makeFetcher<T>(returnValue: T): { fetcher: jest.Mock<Promise<T>>; callCount: () => number } {
  const fn = jest.fn(async (): Promise<T> => returnValue);
  return { fetcher: fn, callCount: () => fn.mock.calls.length };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('getCachedJSON', () => {
  beforeEach(async () => {
    // Clear cache between tests
    await invalidate('');
  });

  it('calls fetcher on first request and returns value', async () => {
    const { fetcher, callCount } = makeFetcher([{ pmid: '12345', title: 'Test' }]);

    const result = await getCachedJSON('pubmed:test:key', fetcher);

    expect(callCount()).toBe(1);
    expect(result).toEqual([{ pmid: '12345', title: 'Test' }]);
  });

  it('returns cached value on second call within TTL (fetcher NOT called again)', async () => {
    const { fetcher, callCount } = makeFetcher({ value: 42 });

    // First call — populates cache
    const first = await getCachedJSON('dedupe:key', fetcher);
    // Second call — should hit cache
    const second = await getCachedJSON('dedupe:key', fetcher);

    expect(callCount()).toBe(1);
    expect(first).toEqual({ value: 42 });
    expect(second).toEqual({ value: 42 });
  });

  it('calls fetcher again after TTL expires', async () => {
    const { fetcher, callCount } = makeFetcher('fresh');

    // Use a real date manipulation approach — spy on Date.now
    const realNow = Date.now;
    let fakeNow = realNow();
    jest.spyOn(Date, 'now').mockImplementation(() => fakeNow);

    // First call — caches result
    await getCachedJSON('ttl:key', fetcher, { ttlMs: 10 });

    // Advance fake time past TTL
    fakeNow += 50;

    // Second call — TTL expired; should re-fetch
    await getCachedJSON('ttl:key', fetcher, { ttlMs: 10 });

    jest.spyOn(Date, 'now').mockRestore();

    expect(callCount()).toBe(2);
  });

  it('returns cached value for complex object', async () => {
    const data = {
      papers: [
        { pmid: '1', title: 'Paper A', authors: 'Kim DY', journal: 'NEJM', year: 2024 },
        { pmid: '2', title: 'Paper B', authors: 'Lee JH', journal: 'Lancet', year: 2023 },
      ],
    };
    const { fetcher } = makeFetcher(data);

    await getCachedJSON('complex:obj', fetcher);
    const cached = await getCachedJSON('complex:obj', fetcher);

    expect(cached).toEqual(data);
  });

  it('propagates fetcher errors to caller', async () => {
    const errFetcher = jest.fn(async () => {
      throw new Error('Network request failed');
    });

    await expect(getCachedJSON('error:key', errFetcher)).rejects.toThrow('Network request failed');
  });

  it('different keys are cached independently', async () => {
    const { fetcher: f1, callCount: cc1 } = makeFetcher('value-one');
    const { fetcher: f2, callCount: cc2 } = makeFetcher('value-two');

    const r1a = await getCachedJSON('key:one', f1);
    const r2a = await getCachedJSON('key:two', f2);
    const r1b = await getCachedJSON('key:one', f1);
    const r2b = await getCachedJSON('key:two', f2);

    // Each fetcher called exactly once
    expect(cc1()).toBe(1);
    expect(cc2()).toBe(1);
    expect(r1a).toBe('value-one');
    expect(r2a).toBe('value-two');
    expect(r1b).toBe('value-one');
    expect(r2b).toBe('value-two');
  });
});

describe('invalidate', () => {
  beforeEach(async () => {
    await invalidate('');
  });

  it('removes matching cache keys', async () => {
    const { fetcher: fA } = makeFetcher('A');
    const { fetcher: fB } = makeFetcher('B');

    await getCachedJSON('pubmed:query-A', fA);
    await getCachedJSON('pubmed:query-B', fB);

    // Invalidate all pubmed entries
    await invalidate('pubmed:');

    // Re-check stats — should have 0 keys
    const stats = await getCacheStats();
    expect(stats.keys).toBe(0);
  });

  it('empty pattern clears all cache entries', async () => {
    const { fetcher } = makeFetcher([1, 2, 3]);
    await getCachedJSON('alpha:key', fetcher);
    await getCachedJSON('beta:key', fetcher);

    await invalidate('');

    const stats = await getCacheStats();
    expect(stats.keys).toBe(0);
  });

  it('selective pattern only removes matching keys', async () => {
    const { fetcher: fA } = makeFetcher('A');
    const { fetcher: fB } = makeFetcher('B');

    await getCachedJSON('pubmed:cardiac', fA);
    await getCachedJSON('guidelines:stemi', fB);

    // Only invalidate pubmed
    await invalidate('pubmed:');

    const stats = await getCacheStats();
    // Only guidelines:stemi remains
    expect(stats.keys).toBe(1);
  });
});

describe('getCacheStats', () => {
  beforeEach(async () => {
    await invalidate('');
  });

  it('reports 0 keys and 0 bytes when cache is empty', async () => {
    const stats = await getCacheStats();
    expect(stats.keys).toBe(0);
    expect(stats.bytes).toBe(0);
  });

  it('reports correct key count after caching', async () => {
    const { fetcher } = makeFetcher({ data: 'hello' });

    await getCachedJSON('stats:one', fetcher);
    await getCachedJSON('stats:two', fetcher);

    const stats = await getCacheStats();
    expect(stats.keys).toBe(2);
  });

  it('reports non-zero byte count after caching', async () => {
    const { fetcher } = makeFetcher({ large: 'a'.repeat(1000) });

    await getCachedJSON('bytes:check', fetcher);

    const stats = await getCacheStats();
    expect(stats.bytes).toBeGreaterThan(0);
  });
});
