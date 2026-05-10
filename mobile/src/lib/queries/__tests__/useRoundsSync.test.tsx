/**
 * useRoundsSync — component tests.
 * Round 116: Verifies network-first + Zustand fallback behaviour for all
 * rounds hooks.
 *
 * Pattern matches useTutorAsk.test.tsx exactly — mutations use
 *   result.current.mutate() + waitFor(() => result.current.data).
 * Queries use useRoundsListSessions with waitFor.
 *
 * Coverage (12 tests):
 *   1. useRoundsCreateSession — success → returns BackendSession with id
 *   2. useRoundsCreateSession — network fail → returns null (offline graceful)
 *   3. useRoundsAddPatient — success → returns BackendPatient with id
 *   4. useRoundsAddPatient — network fail → returns null
 *   5. useRoundsUpdatePatient — success → returns updated patient (status=done)
 *   6. useRoundsUpdatePatient — 4xx → returns null (no throw)
 *   7. useRoundsEndSession — success → returns session with status=ended
 *   8. useRoundsEndSession — network fail → returns null (local already ended)
 *   9. useRoundsRemovePatient — 204 → returns true
 *  10. useRoundsRemovePatient — network fail → returns false (not thrown)
 *  11. useRoundsListSessions — success → source: 'network', sessions populated
 *  12. useRoundsListSessions — network fail → source: 'local', empty array
 */

import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import {
  useRoundsCreateSession,
  useRoundsAddPatient,
  useRoundsUpdatePatient,
  useRoundsEndSession,
  useRoundsRemovePatient,
  useRoundsListSessions,
} from '../useRoundsSync';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

/** Canonical F120 disclaimer. */
const DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

const MOCK_SESSION = {
  id: 'backend-session-uuid-1',
  user_id: 'test_user',
  department_code: 'IM',
  role_mode: 'r1',
  ward: null,
  status: 'active',
  started_at: '2026-05-10T08:00:00Z',
  ended_at: null,
  patients: [],
  disclaimer: DISCLAIMER,
};

const MOCK_PATIENT = {
  id: 'backend-patient-uuid-1',
  session_id: 'backend-session-uuid-1',
  alias: '침대7 ㅎ',
  diagnosis: '#폐렴',
  status: 'pending',
  room: null,
  tasks: [],
  plan: null,
  created_at: '2026-05-10T08:01:00Z',
  updated_at: '2026-05-10T08:01:00Z',
  disclaimer: DISCLAIMER,
};

// ---------------------------------------------------------------------------
// 1 & 2. useRoundsCreateSession
// ---------------------------------------------------------------------------

describe('useRoundsCreateSession', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns BackendSession on network success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_SESSION,
    });

    const { result } = renderHook(() => useRoundsCreateSession(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      userId: 'test_user',
      departmentCode: 'IM',
      roleMode: 'r1',
    });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    // data is BackendSession (non-null) on success
    expect(result.current.data).not.toBeNull();
    expect(result.current.data?.id).toBe('backend-session-uuid-1');
    expect(result.current.data?.status).toBe('active');
    expect(result.current.data?.disclaimer).toBe(DISCLAIMER);
  });

  it('returns null on network failure — offline graceful, no throw', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network unavailable'));

    const { result } = renderHook(() => useRoundsCreateSession(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      userId: 'guest',
      departmentCode: null,
      roleMode: 'intern',
    });

    await waitFor(() => {
      // isSuccess means the mutation resolved (to null), not errored
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.isError).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 3 & 4. useRoundsAddPatient
// ---------------------------------------------------------------------------

describe('useRoundsAddPatient', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns BackendPatient with id on network success', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => MOCK_PATIENT,
    });

    const { result } = renderHook(() => useRoundsAddPatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'backend-session-uuid-1',
      alias: '침대7 ㅎ',
      diagnosis: '#폐렴',
      status: 'pending',
    });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data).not.toBeNull();
    expect(result.current.data?.id).toBe('backend-patient-uuid-1');
    expect(result.current.data?.alias).toBe('침대7 ㅎ');
    expect(result.current.data?.disclaimer).toBe(DISCLAIMER);
  });

  it('returns null on network failure — local state unchanged', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Timeout'));

    const { result } = renderHook(() => useRoundsAddPatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'backend-session-uuid-1',
      alias: '침대3 ㄴ',
      diagnosis: '#심부전',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.isError).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 5 & 6. useRoundsUpdatePatient
// ---------------------------------------------------------------------------

describe('useRoundsUpdatePatient', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns updated patient on success (status: done)', async () => {
    const updated = { ...MOCK_PATIENT, status: 'done', updated_at: '2026-05-10T09:00:00Z' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => updated,
    });

    const { result } = renderHook(() => useRoundsUpdatePatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'backend-session-uuid-1',
      backendPatientId: 'backend-patient-uuid-1',
      status: 'done',
    });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.status).toBe('done');
    expect(result.current.isError).toBe(false);
  });

  it('returns null on 4xx (session ended) — no rollback, no throw', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({ error: 'session_ended' }),
    });

    const { result } = renderHook(() => useRoundsUpdatePatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'ended-session-id',
      backendPatientId: 'some-patient-id',
      status: 'active',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.isError).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 7 & 8. useRoundsEndSession
// ---------------------------------------------------------------------------

describe('useRoundsEndSession', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns ended session (status: ended) on success', async () => {
    const ended = {
      ...MOCK_SESSION,
      status: 'ended',
      ended_at: '2026-05-10T12:00:00Z',
    };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ended,
    });

    const { result } = renderHook(() => useRoundsEndSession(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ backendSessionId: 'backend-session-uuid-1' });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.status).toBe('ended');
    expect(result.current.data?.ended_at).toBeTruthy();
  });

  it('returns null on network failure — local session already ended', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Server down'));

    const { result } = renderHook(() => useRoundsEndSession(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({ backendSessionId: 'backend-session-uuid-1' });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBeNull();
    expect(result.current.isError).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 9 & 10. useRoundsRemovePatient
// ---------------------------------------------------------------------------

describe('useRoundsRemovePatient', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns true when backend responds 204', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({ status: 204, ok: true });

    const { result } = renderHook(() => useRoundsRemovePatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'backend-session-uuid-1',
      backendPatientId: 'backend-patient-uuid-1',
    });

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data).toBe(true);
  });

  it('returns false on network failure — no throw, offline tolerant', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Offline'));

    const { result } = renderHook(() => useRoundsRemovePatient(), {
      wrapper: createWrapper(),
    });

    result.current.mutate({
      backendSessionId: 'backend-session-uuid-1',
      backendPatientId: 'backend-patient-uuid-1',
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(result.current.data).toBe(false);
    expect(result.current.isError).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 11 & 12. useRoundsListSessions (query hook)
// ---------------------------------------------------------------------------

describe('useRoundsListSessions', () => {
  beforeEach(() => { global.fetch = jest.fn(); });
  afterEach(() => { jest.restoreAllMocks(); });

  it('returns source: network with sessions on success', async () => {
    const mockList = {
      total: 2,
      sessions: [
        {
          id: 's1',
          status: 'active',
          role_mode: 'r1',
          department_code: 'IM',
          ward: null,
          started_at: '2026-05-10T08:00:00Z',
          ended_at: null,
          patient_count: 3,
        },
        {
          id: 's2',
          status: 'ended',
          role_mode: 'r2',
          department_code: 'EM',
          ward: '3W',
          started_at: '2026-05-09T08:00:00Z',
          ended_at: '2026-05-09T18:00:00Z',
          patient_count: 5,
        },
      ],
      disclaimer: DISCLAIMER,
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockList,
    });

    const { result } = renderHook(
      () => useRoundsListSessions('test_user', false),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('network');
    expect(result.current.data?.total).toBe(2);
    expect(result.current.data?.sessions).toHaveLength(2);
    expect(result.current.data?.sessions[0].id).toBe('s1');
  });

  it('returns source: local with empty array on network failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Backend unreachable'));

    const { result } = renderHook(
      () => useRoundsListSessions('offline_user', true),
      { wrapper: createWrapper() },
    );

    await waitFor(() => {
      expect(result.current.data).toBeDefined();
    });

    expect(result.current.data?.source).toBe('local');
    expect(result.current.data?.total).toBe(0);
    expect(result.current.data?.sessions).toHaveLength(0);
    expect(result.current.isError).toBe(false);
  });
});
