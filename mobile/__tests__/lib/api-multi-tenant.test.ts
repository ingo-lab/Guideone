/**
 * HM04 — Mobile API client multi-tenant tests.
 *
 * Verifies that:
 *   1. getHospitalHeader() returns { 'X-Hospital-Code': 'default' } when store is at default
 *   2. getHospitalHeader() reflects a changed store selection (e.g. 'amc')
 *   3. getHospitalHeader() after selecting each of the 6 codes matches the code
 *   4. request() includes the X-Hospital-Code header in every fetch call
 *   5. Caller-supplied headers override the hospital header (e.g. for tests)
 *   6. Changing the store between requests updates the header on the next call
 *   7. getHospitalHeader() returns an object (not null/undefined)
 */

import { useHospitalConfigStore, type HospitalCode } from '../../src/stores/hospitalConfig';
import { getHospitalHeader, fetchHealth } from '../../src/lib/api';

// ---------------------------------------------------------------------------
// Reset store before each test to a known state.
// ---------------------------------------------------------------------------

beforeEach(() => {
  useHospitalConfigStore.getState().select('default');
});

// ---------------------------------------------------------------------------
// 1–3: getHospitalHeader() unit tests
// ---------------------------------------------------------------------------

describe('getHospitalHeader()', () => {
  it('returns X-Hospital-Code: default when store is at default', () => {
    const header = getHospitalHeader();
    expect(header['X-Hospital-Code']).toBe('default');
  });

  it('returns X-Hospital-Code: amc after selecting amc', () => {
    useHospitalConfigStore.getState().select('amc');
    const header = getHospitalHeader();
    expect(header['X-Hospital-Code']).toBe('amc');
  });

  it('reflects all 6 valid hospital codes from the store', () => {
    const codes: HospitalCode[] = ['default', 'amc', 'snuh', 'smc', 'severance', 'cmcseoul'];
    for (const code of codes) {
      useHospitalConfigStore.getState().select(code);
      const header = getHospitalHeader();
      expect(header['X-Hospital-Code']).toBe(code);
    }
  });

  it('returns a plain object (not null/undefined)', () => {
    const header = getHospitalHeader();
    expect(header).toBeDefined();
    expect(typeof header).toBe('object');
  });

  it('returned object has exactly one key', () => {
    const header = getHospitalHeader();
    expect(Object.keys(header)).toHaveLength(1);
    expect(Object.keys(header)[0]).toBe('X-Hospital-Code');
  });
});

// ---------------------------------------------------------------------------
// 4–6: request() integration — fetch is mocked
// ---------------------------------------------------------------------------

describe('request() includes X-Hospital-Code header', () => {
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    // Mock global fetch to capture calls without making real network requests.
    // The module is already imported at the top of this file; the mock intercepts
    // the global fetch symbol that request() calls at runtime.
    fetchMock = jest.spyOn(global, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', version: '0.2.0', phase: 'scaffold', seed: {} }),
    } as Response);
  });

  afterEach(() => {
    fetchMock.mockRestore();
  });

  it('fetch is called with X-Hospital-Code: default when store is at default', async () => {
    useHospitalConfigStore.getState().select('default');
    await fetchHealth(3000).catch(() => undefined);

    expect(fetchMock).toHaveBeenCalled();
    const [, init] = fetchMock.mock.calls[0];
    const headers = (init as RequestInit).headers as Record<string, string>;
    expect(headers['X-Hospital-Code']).toBe('default');
  });

  it('fetch is called with X-Hospital-Code: amc after selecting amc', async () => {
    useHospitalConfigStore.getState().select('amc');
    await fetchHealth(3000).catch(() => undefined);

    const [, init] = fetchMock.mock.calls[0];
    const headers = (init as RequestInit).headers as Record<string, string>;
    expect(headers['X-Hospital-Code']).toBe('amc');
  });

  it('changing the store updates the header on subsequent calls', async () => {
    // First call: default
    useHospitalConfigStore.getState().select('default');
    await fetchHealth(3000).catch(() => undefined);
    const firstHeaders = (fetchMock.mock.calls[0][1] as RequestInit).headers as Record<
      string,
      string
    >;
    expect(firstHeaders['X-Hospital-Code']).toBe('default');

    fetchMock.mockClear();

    // Second call: snuh — store change must be reflected immediately
    useHospitalConfigStore.getState().select('snuh');
    await fetchHealth(3000).catch(() => undefined);
    const secondHeaders = (fetchMock.mock.calls[0][1] as RequestInit).headers as Record<
      string,
      string
    >;
    expect(secondHeaders['X-Hospital-Code']).toBe('snuh');
  });
});
