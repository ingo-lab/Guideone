/**
 * Round 180 — API offline fallback tests (F040/F041/F060).
 *
 * Verifies that:
 *   1. fetchInsurance(code) returns a bundled entry on network failure (EDI code match)
 *   2. fetchInsurance(code) returns a bundled entry on network failure (KDC code match)
 *   3. fetchInsurance(code) re-throws when code is not in bundled catalog
 *   4. fetchGuidelinesIndex() returns BUNDLED_GUIDELINES on network failure
 *   5. fetchInsuranceList() returns bundled seed on network failure (pre-existing behaviour)
 *   6. fetchInsurance(code) succeeds via network when fetch resolves (fallback not triggered)
 */

import { fetchInsurance, fetchGuidelinesIndex, fetchInsuranceList } from '../../src/lib/api';
import { BUNDLED_INSURANCE } from '../../src/data/bundledInsurance';
import { BUNDLED_GUIDELINES } from '../../src/data/bundledGuidelines';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeNetworkError(): Error {
  return new TypeError('Network request failed');
}

function makeOkResponse(body: unknown): Response {
  return {
    ok: true,
    json: async () => body,
  } as unknown as Response;
}

// ---------------------------------------------------------------------------
// Setup: reset fetch mock between tests
// ---------------------------------------------------------------------------

let fetchMock: jest.SpyInstance;

beforeEach(() => {
  fetchMock = jest.spyOn(global, 'fetch');
});

afterEach(() => {
  fetchMock.mockRestore();
});

// ---------------------------------------------------------------------------
// 1. fetchInsurance falls back to bundled entry — EDI code match
// ---------------------------------------------------------------------------

describe('fetchInsurance() offline fallback — EDI code', () => {
  it('returns the bundled entry matching the EDI code when fetch rejects', async () => {
    fetchMock.mockRejectedValue(makeNetworkError());

    // B2541 exists in insurance-multi.json (138-entry catalog)
    const result = await fetchInsurance('B2541');

    expect(result.insurance_card).toBeDefined();
    expect(
      result.insurance_card.edi_code === 'B2541' ||
      result.insurance_card.kdc_code === 'B2541',
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 2. fetchInsurance falls back to bundled entry — KDC code match
// ---------------------------------------------------------------------------

describe('fetchInsurance() offline fallback — KDC code', () => {
  it('returns the bundled entry matching the KDC code when fetch rejects', async () => {
    fetchMock.mockRejectedValue(makeNetworkError());

    // KDC_AMOX exists in insurance-multi.json
    const result = await fetchInsurance('KDC_AMOX');

    expect(result.insurance_card).toBeDefined();
    expect(
      result.insurance_card.edi_code === 'KDC_AMOX' ||
      result.insurance_card.kdc_code === 'KDC_AMOX',
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. fetchInsurance re-throws when code is not in bundled catalog
// ---------------------------------------------------------------------------

describe('fetchInsurance() offline fallback — unknown code', () => {
  it('re-throws the network error when code is absent from the bundled catalog', async () => {
    const networkErr = makeNetworkError();
    fetchMock.mockRejectedValue(networkErr);

    await expect(fetchInsurance('__NONEXISTENT_CODE__')).rejects.toThrow(
      'Network request failed',
    );
  });
});

// ---------------------------------------------------------------------------
// 4. fetchGuidelinesIndex falls back to BUNDLED_GUIDELINES on network failure
// ---------------------------------------------------------------------------

describe('fetchGuidelinesIndex() offline fallback', () => {
  it('returns BUNDLED_GUIDELINES when fetch rejects', async () => {
    fetchMock.mockRejectedValue(makeNetworkError());

    const result = await fetchGuidelinesIndex();

    expect(result.guidelines).toBeDefined();
    expect(result.guidelines.length).toBe(BUNDLED_GUIDELINES.length);
    expect(result.guidelines[0]).toEqual(BUNDLED_GUIDELINES[0]);
  });

  it('returns at least 600 entries from the bundled catalog', async () => {
    fetchMock.mockRejectedValue(makeNetworkError());

    const result = await fetchGuidelinesIndex();

    expect(result.guidelines.length).toBeGreaterThanOrEqual(600);
  });
});

// ---------------------------------------------------------------------------
// 5. fetchInsuranceList falls back to bundled seed on network failure (pre-existing)
// ---------------------------------------------------------------------------

describe('fetchInsuranceList() offline fallback (pre-existing R156)', () => {
  it('returns insurance_cards array when fetch rejects', async () => {
    fetchMock.mockRejectedValue(makeNetworkError());

    const result = await fetchInsuranceList();

    expect(Array.isArray(result.insurance_cards)).toBe(true);
    expect(result.insurance_cards.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// 6. fetchInsurance succeeds via network when online (fallback not triggered)
// ---------------------------------------------------------------------------

describe('fetchInsurance() network success path', () => {
  it('returns the network response without hitting the bundled fallback', async () => {
    const networkCard = {
      id: 'net-001',
      edi_code: 'B2541',
      kdc_code: null,
      item_type: 'test',
      name_ko: '네트워크 응답',
      coverage_class: '급여',
      patient_share_pct: { 외래: 20 },
      notice_id: 'NET-NOTICE',
      notice_date: '2026-01-01',
    };
    fetchMock.mockResolvedValue(
      makeOkResponse({ insurance_card: networkCard }),
    );

    const result = await fetchInsurance('B2541');

    expect(result.insurance_card.id).toBe('net-001');
    expect(result.insurance_card.name_ko).toBe('네트워크 응답');
    // Confirm the bundled entry was NOT returned
    const bundledMatch = BUNDLED_INSURANCE.find((c) => c.edi_code === 'B2541');
    expect(result.insurance_card.id).not.toBe(bundledMatch?.id);
  });
});
