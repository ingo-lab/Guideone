/**
 * useHospitalProtocols — TanStack Query hooks for hospital-scoped protocol API.
 *
 * Round 132: Network-first with local Zustand fallback.
 *
 * Pattern mirrors useRoundsSync (Round 116):
 *   - Network attempted first with a 10 s timeout.
 *   - On failure: falls back to Zustand local cache.
 *   - Returns `source: 'network' | 'local'` for screen badge.
 *
 * F120: disclaimer injected on every response when the backend omits it.
 * F250: no action verbs in this file.
 * PHI: title + body are validated by the PHI guard at screen level before
 *      any call here. Backend runs a second guard layer.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { API_URL, getHospitalHeader } from '@/lib/api';
import {
  useHospitalProtocolsStore,
  type HospitalProtocol,
  type NewProtocolInput,
  type ProtocolVisibility,
} from '@/stores/hospitalProtocols';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** F120 canonical disclaimer — injected if backend omits it. */
const DEFAULT_DISCLAIMER =
  '본 정보는 의학 교육 및 참고용입니다. 진단·치료 결정은 반드시 담당 의료진의 임상 판단을 따르세요.';

const TIMEOUT_MS = 10_000;

// ---------------------------------------------------------------------------
// Fetch result types
// ---------------------------------------------------------------------------

export type ProtocolSource = 'network' | 'local';

export interface ProtocolListResult {
  protocols: HospitalProtocol[];
  source: ProtocolSource;
  disclaimer: string;
}

export interface ProtocolMutationResult {
  protocol: HospitalProtocol;
  source: ProtocolSource;
}

// ---------------------------------------------------------------------------
// Low-level fetch helper
// ---------------------------------------------------------------------------

async function protocolsRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${API_URL}/protocols${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...getHospitalHeader(),
        ...(init?.headers as Record<string, string> | undefined),
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

// ---------------------------------------------------------------------------
// 1. useHospitalProtocols — list query
// ---------------------------------------------------------------------------

/**
 * Fetches hospital protocols from network, falls back to local cache.
 *
 * @param hospital_code - The hospital identifier (null = disabled; query skipped)
 * @param dept - Optional department filter
 */
export function useHospitalProtocols(
  hospital_code: string | null,
  dept?: string,
): ProtocolListResult & { isLoading: boolean; isError: boolean } {
  const store = useHospitalProtocolsStore();
  const syncFromNetwork = useHospitalProtocolsStore((s) => s.syncFromNetwork);

  const localList = hospital_code
    ? dept !== undefined
      ? store.listForDepartment(hospital_code, dept ?? null)
      : store.listForHospital(hospital_code)
    : [];

  const query = useQuery<ProtocolListResult, Error>({
    queryKey: ['hospital-protocols', hospital_code, dept ?? null],
    queryFn: async (): Promise<ProtocolListResult> => {
      const params = new URLSearchParams();
      if (hospital_code) params.set('hospital_code', hospital_code);
      if (dept) params.set('department_code', dept);

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const raw = await protocolsRequest<any>(
          `?${params.toString()}`,
          { method: 'GET' },
        );
        const protocols: HospitalProtocol[] = Array.isArray(raw.protocols)
          ? (raw.protocols as HospitalProtocol[])
          : [];
        // Merge into local store so offline reads are warm
        syncFromNetwork(protocols);
        return {
          protocols,
          source: 'network',
          disclaimer:
            typeof raw.disclaimer === 'string' && raw.disclaimer.length > 0
              ? (raw.disclaimer as string)
              : DEFAULT_DISCLAIMER,
        };
      } catch {
        // Graceful offline fallback
        return {
          protocols: localList,
          source: 'local',
          disclaimer: DEFAULT_DISCLAIMER,
        };
      }
    },
    enabled: !!hospital_code,
    staleTime: 30_000,
    retry: false,
  });

  // While loading or on query error, surface local data immediately
  if (!query.data || query.isLoading || query.isError) {
    return {
      protocols: localList,
      source: 'local',
      disclaimer: DEFAULT_DISCLAIMER,
      isLoading: query.isLoading,
      isError: query.isError,
    };
  }

  return {
    ...query.data,
    isLoading: false,
    isError: false,
  };
}

// ---------------------------------------------------------------------------
// 2. useCreateProtocol
// ---------------------------------------------------------------------------

export interface CreateProtocolVars {
  input: NewProtocolInput;
}

/**
 * Mutation: add a new protocol locally (optimistic) then attempt network sync.
 *
 * Local write always wins — Phase 0 is local-first. Network failure is
 * silent; the protocol is persisted locally with is_local_draft = true.
 */
export function useCreateProtocol() {
  const qc = useQueryClient();
  const storeAdd = useHospitalProtocolsStore((s) => s.add);
  const storeUpdate = useHospitalProtocolsStore((s) => s.update);

  return useMutation<ProtocolMutationResult, Error, CreateProtocolVars>({
    mutationFn: async (vars: CreateProtocolVars): Promise<ProtocolMutationResult> => {
      // 1. Write locally immediately
      const local = storeAdd({
        ...vars.input,
        is_local_draft: true,
      });

      // 2. Attempt network sync
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const remote = await protocolsRequest<any>('', {
          method: 'POST',
          body: JSON.stringify({
            hospital_code: vars.input.hospital_code,
            hospital_mode: vars.input.hospital_mode,
            department_code: vars.input.department_code,
            title: vars.input.title,
            body_md: vars.input.body_md,
            visibility: vars.input.visibility,
            uploaded_by_user_id: vars.input.uploaded_by_user_id,
          }),
        });
        // Patch local record with network id/version
        storeUpdate(local.id, {
          id: remote.id ?? local.id,
          current_version: remote.current_version ?? local.current_version,
          is_local_draft: false,
        });
        return { protocol: { ...local, ...remote }, source: 'network' };
      } catch {
        // Local-only — mark as draft
        storeUpdate(local.id, { is_local_draft: true });
        return { protocol: local, source: 'local' };
      }
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({
        queryKey: ['hospital-protocols', vars.input.hospital_code],
      });
    },
  });
}

// ---------------------------------------------------------------------------
// 3. useUpdateProtocol
// ---------------------------------------------------------------------------

export interface UpdateProtocolVars {
  id: string;
  hospital_code: string;
  patch: Partial<
    Pick<HospitalProtocol, 'title' | 'body_md' | 'visibility' | 'department_code'>
  >;
}

/**
 * Mutation: patch a protocol locally (optimistic) then attempt network sync.
 */
export function useUpdateProtocol() {
  const qc = useQueryClient();
  const storeUpdate = useHospitalProtocolsStore((s) => s.update);

  return useMutation<ProtocolMutationResult, Error, UpdateProtocolVars>({
    mutationFn: async (vars: UpdateProtocolVars): Promise<ProtocolMutationResult> => {
      // Optimistic local write
      storeUpdate(vars.id, { ...vars.patch, is_local_draft: true });

      // Reflect current local state for the return value
      const localProtocols = useHospitalProtocolsStore.getState().protocols;
      const localProtocol = localProtocols.find((p) => p.id === vars.id);

      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const remote = await protocolsRequest<any>(`/${encodeURIComponent(vars.id)}`, {
          method: 'PATCH',
          body: JSON.stringify(vars.patch),
        });
        storeUpdate(vars.id, {
          ...remote,
          is_local_draft: false,
        });
        return {
          protocol: { ...(localProtocol ?? ({} as HospitalProtocol)), ...remote },
          source: 'network',
        };
      } catch {
        return {
          protocol: localProtocol ?? ({ id: vars.id } as HospitalProtocol),
          source: 'local',
        };
      }
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({
        queryKey: ['hospital-protocols', vars.hospital_code],
      });
    },
  });
}

// ---------------------------------------------------------------------------
// 4. useDeleteProtocol
// ---------------------------------------------------------------------------

export interface DeleteProtocolVars {
  id: string;
  hospital_code: string;
}

/**
 * Mutation: delete a protocol locally immediately, then attempt network deletion.
 *
 * Local removal is immediate (optimistic). Network failure is silent; the
 * record stays removed locally. Phase 1 will add a sync tombstone queue.
 */
export function useDeleteProtocol() {
  const qc = useQueryClient();
  const storeRemove = useHospitalProtocolsStore((s) => s.remove);

  return useMutation<boolean, Error, DeleteProtocolVars>({
    mutationFn: async (vars: DeleteProtocolVars): Promise<boolean> => {
      // Always remove locally first
      storeRemove(vars.id);

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
          const res = await fetch(
            `${API_URL}/protocols/${encodeURIComponent(vars.id)}`,
            {
              method: 'DELETE',
              headers: getHospitalHeader(),
              signal: controller.signal,
            },
          );
          return res.status === 204 || res.status === 200;
        } finally {
          clearTimeout(timer);
        }
      } catch {
        return false; // Local removal already done — silent failure
      }
    },
    onSuccess: (_, vars) => {
      void qc.invalidateQueries({
        queryKey: ['hospital-protocols', vars.hospital_code],
      });
    },
  });
}

// ---------------------------------------------------------------------------
// 5. canAccessProtocols — Phase 0/1 gating logic
// ---------------------------------------------------------------------------

import type { HospitalSelection } from '@/stores/hospitalConfig';
import type { DemoUser } from '@/stores/auth';

/**
 * Access gate for hospital protocols feature.
 *
 * Phase 0 lenient:
 *   - mode must be '대학병원'
 *   - hospitalCode must be set
 *   - EXPO_PUBLIC_DEMO_MODE=true bypasses license check
 *
 * Phase 1 strict:
 *   - Additionally requires licenseVerified via Round 113 flow
 */
export function canAccessProtocols(
  user: DemoUser | null,
  hospitalSelection: HospitalSelection,
): boolean {
  if (hospitalSelection.mode !== '대학병원') return false;
  if (!hospitalSelection.hospitalCode) return false;

  // Demo mode bypass (set in .env: EXPO_PUBLIC_DEMO_MODE=true)
  const demoMode =
    (process.env.EXPO_PUBLIC_DEMO_MODE as string | undefined) === 'true';
  if (demoMode) return true;

  // Phase 1: require license verification (Round 113)
  const tier = user?.licenseTier;
  return tier === 'student' || tier === 'physician';
}

// ---------------------------------------------------------------------------
// Re-export visibility label helper (used in screens)
// ---------------------------------------------------------------------------

export function visibilityLabel(v: ProtocolVisibility): string {
  const map: Record<ProtocolVisibility, string> = {
    hospital: '병원 전체',
    department: '분과 한정',
    draft: '저장만 (미공개)',
  };
  return map[v];
}
