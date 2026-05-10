/**
 * useHospitalProtocols — unit tests (Round 132)
 *
 * Coverage (6 tests):
 *   1. useHospitalProtocols — network success → source: 'network', protocols populated
 *   2. useHospitalProtocols — network fail → source: 'local', returns Zustand cache
 *   3. useCreateProtocol — creates protocol, stores locally with is_local_draft=true
 *   4. create then list — created protocol appears in listForHospital
 *   5. useUpdateProtocol — update increments version, marks is_local_draft (local path)
 *   6. canAccessProtocols — gate logic Phase 0/1
 *
 * Pattern matches useRoundsSync.test.tsx exactly.
 * Mutations use result.current.mutate() + waitFor.
 * Queries use renderHook + waitFor.
 */

import { renderHook, waitFor, act } from '@testing-library/react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import {
  useHospitalProtocols,
  useCreateProtocol,
  useUpdateProtocol,
  canAccessProtocols,
} from '../useHospitalProtocols';
import { useHospitalProtocolsStore } from '@/stores/hospitalProtocols';
import type { HospitalProtocol } from '@/stores/hospitalProtocols';
import type { HospitalSelection } from '@/stores/hospitalConfig';
import type { DemoUser } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Test helpers
// ---------------------------------------------------------------------------

let queryClient: QueryClient;

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  // Reset protocol store state between tests
  useHospitalProtocolsStore.setState({ protocols: [] });
});

afterEach(() => {
  queryClient.getMutationCache().clear();
  queryClient.clear();
  useHospitalProtocolsStore.setState({ protocols: [] });
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
);

// ---------------------------------------------------------------------------
// Mock fetch
// ---------------------------------------------------------------------------

const MOCK_PROTOCOL: HospitalProtocol = {
  id: 'prot_test_001',
  hospital_code: 'amc',
  hospital_mode: '대학병원',
  department_code: 'im',
  title: 'AMC 내과 패혈증 프로토콜',
  body_md: '## 패혈증 초기 대응\n\n- 혈액배양 2세트\n- 항생제 1시간 내 투여',
  visibility: 'hospital',
  uploaded_by_user_id: 'test@example.com',
  current_version: 1,
  created_at: '2026-05-10T08:00:00Z',
  updated_at: '2026-05-10T08:00:00Z',
  is_local_draft: false,
};

const DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

// ---------------------------------------------------------------------------
// Test 1: network success
// ---------------------------------------------------------------------------

test('useHospitalProtocols: network success returns source=network', async () => {
  global.fetch = jest.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => ({
      protocols: [MOCK_PROTOCOL],
      disclaimer: DISCLAIMER,
    }),
  } as Response);

  const { result } = renderHook(
    () => useHospitalProtocols('amc'),
    { wrapper },
  );

  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });

  expect(result.current.source).toBe('network');
  expect(result.current.protocols).toHaveLength(1);
  expect(result.current.protocols[0].id).toBe('prot_test_001');
  expect(result.current.disclaimer).toBe(DISCLAIMER);
});

// ---------------------------------------------------------------------------
// Test 2: network fail → fallback to local
// ---------------------------------------------------------------------------

test('useHospitalProtocols: network fail falls back to local Zustand cache', async () => {
  // Pre-populate local store
  useHospitalProtocolsStore.getState().add({
    hospital_code: 'amc',
    hospital_mode: '대학병원',
    department_code: 'im',
    title: '로컬 프로토콜',
    body_md: '로컬 내용',
    visibility: 'draft',
    uploaded_by_user_id: 'local_user',
    is_local_draft: true,
  });

  global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error'));

  const { result } = renderHook(
    () => useHospitalProtocols('amc'),
    { wrapper },
  );

  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });

  expect(result.current.source).toBe('local');
  expect(result.current.protocols).toHaveLength(1);
  expect(result.current.protocols[0].title).toBe('로컬 프로토콜');
});

// ---------------------------------------------------------------------------
// Test 3: create stores locally with is_local_draft = true on network fail
// ---------------------------------------------------------------------------

test('useCreateProtocol: creates protocol locally with is_local_draft on network fail', async () => {
  global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error'));

  const { result } = renderHook(() => useCreateProtocol(), { wrapper });

  await act(async () => {
    result.current.mutate({
      input: {
        hospital_code: 'snuh',
        hospital_mode: '대학병원',
        department_code: 'sx',
        title: '외과 체크리스트',
        body_md: '## 술전 체크리스트',
        visibility: 'department',
        uploaded_by_user_id: 'surgeon@snuh.ac.kr',
        is_local_draft: true,
      },
    });
  });

  await waitFor(() => {
    expect(result.current.isSuccess).toBe(true);
  });

  const mutResult = result.current.data;
  expect(mutResult?.source).toBe('local');
  expect(mutResult?.protocol.title).toBe('외과 체크리스트');
  expect(mutResult?.protocol.is_local_draft).toBe(true);
});

// ---------------------------------------------------------------------------
// Test 4: create then list
// ---------------------------------------------------------------------------

test('create then listForHospital returns the created protocol', async () => {
  global.fetch = jest.fn().mockRejectedValue(new Error('offline'));

  const store = useHospitalProtocolsStore.getState();

  // Directly create in store (simulating what useCreateProtocol does)
  const created = store.add({
    hospital_code: 'smc',
    hospital_mode: '대학병원',
    department_code: null,
    title: 'SMC 전체 프로토콜',
    body_md: '## 내용',
    visibility: 'hospital',
    uploaded_by_user_id: 'user@smc.ac.kr',
    is_local_draft: true,
  });

  const list = useHospitalProtocolsStore.getState().listForHospital('smc');
  expect(list).toHaveLength(1);
  expect(list[0].id).toBe(created.id);
  expect(list[0].title).toBe('SMC 전체 프로토콜');
});

// ---------------------------------------------------------------------------
// Test 5: update increments version
// ---------------------------------------------------------------------------

test('useUpdateProtocol: local update increments current_version', async () => {
  // Seed store with a protocol
  const store = useHospitalProtocolsStore.getState();
  const proto = store.add({
    hospital_code: 'severance',
    hospital_mode: '대학병원',
    department_code: 'im',
    title: '원본 제목',
    body_md: '원본 내용',
    visibility: 'draft',
    uploaded_by_user_id: 'resident@severance.ac.kr',
    is_local_draft: false,
  });

  expect(proto.current_version).toBe(1);

  // Call update directly on store (mirrors what useUpdateProtocol does optimistically)
  store.update(proto.id, { title: '수정된 제목', is_local_draft: true });

  const updated = useHospitalProtocolsStore
    .getState()
    .protocols.find((p) => p.id === proto.id);

  expect(updated?.title).toBe('수정된 제목');
  expect(updated?.current_version).toBe(2);
  expect(updated?.is_local_draft).toBe(true);
});

// ---------------------------------------------------------------------------
// Test 6: canAccessProtocols gate logic
// ---------------------------------------------------------------------------

test('canAccessProtocols gate: Phase 0 / Phase 1 logic', () => {
  const noHospital: HospitalSelection = { mode: '대학병원', hospitalCode: undefined };
  const wrongMode: HospitalSelection = { mode: '종합병원', hospitalCode: 'some' };
  const validSelection: HospitalSelection = { mode: '대학병원', hospitalCode: 'amc' };

  const noUser = null;
  const visitorUser = { kind: 'demo', email: 'v@test.com', segment: 'student', licenseTier: 'visitor' } as DemoUser;
  const studentUser = { kind: 'demo', email: 's@test.com', segment: 'student', licenseTier: 'student' } as DemoUser;
  const physicianUser = { kind: 'demo', email: 'p@test.com', segment: 'attending', licenseTier: 'physician' } as DemoUser;

  // DEMO_MODE not set in test env → uses license check
  // But since EXPO_PUBLIC_DEMO_MODE is undefined, demo bypass is off.

  // mode not 대학병원 → always false
  expect(canAccessProtocols(physicianUser, wrongMode)).toBe(false);

  // 대학병원 but no hospitalCode → false
  expect(canAccessProtocols(physicianUser, noHospital)).toBe(false);

  // valid selection, no user → visitor tier → false (when demo mode off)
  // In test environment, EXPO_PUBLIC_DEMO_MODE is undefined (not 'true') → license check
  expect(canAccessProtocols(noUser, validSelection)).toBe(false);

  // visitor tier → false
  expect(canAccessProtocols(visitorUser, validSelection)).toBe(false);

  // student tier → true (Phase 1 access)
  expect(canAccessProtocols(studentUser, validSelection)).toBe(true);

  // physician tier → true
  expect(canAccessProtocols(physicianUser, validSelection)).toBe(true);
});
