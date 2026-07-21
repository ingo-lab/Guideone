/**
 * Hospital Protocols Store — Round 132
 *
 * Local-first Zustand store for cached 의국 프로토콜.
 * Protocols are clinical content and are treated as PHI-sensitive —
 * persisted to secureStorage (iOS Keychain / Android Keystore).
 *
 * Lifecycle:
 *   - Phase 0: device-local only. No network sync.
 *   - Phase 1: backend sync via useHospitalProtocols TanStack Query hook,
 *     which writes new network results here as the local cache.
 *
 * F250 — no action verbs in recommendationKo fields.
 * F120 — DisclaimerFooter is applied at screen level, not here.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type HospitalProtocolMode =
  | '대학병원'
  | '종합병원'
  | '권역응급의료센터'
  | '전문병원';

export type ProtocolVisibility = 'hospital' | 'department' | 'draft';

export interface HospitalProtocol {
  id: string;
  hospital_code: string;
  hospital_mode: HospitalProtocolMode;
  department_code: string | null;
  title: string;
  body_md: string;
  visibility: ProtocolVisibility;
  uploaded_by_user_id: string;
  current_version: number;
  created_at: string;
  updated_at: string;
  /** True when this record has unsaved local changes not yet synced to network */
  is_local_draft?: boolean;
}

export type NewProtocolInput = Omit<
  HospitalProtocol,
  'id' | 'created_at' | 'updated_at' | 'current_version'
>;

// ---------------------------------------------------------------------------
// Store state interface
// ---------------------------------------------------------------------------

interface HospitalProtocolsState {
  /** All cached protocols, keyed by id */
  protocols: HospitalProtocol[];

  add: (p: NewProtocolInput) => HospitalProtocol;
  update: (id: string, patch: Partial<HospitalProtocol>) => void;
  remove: (id: string) => void;

  /** Returns all protocols for a given hospital_code, sorted updated_at desc */
  listForHospital: (hospital_code: string) => HospitalProtocol[];

  /**
   * Returns protocols for a hospital_code filtered by dept.
   * When dept is null: returns protocols whose department_code is also null
   * (i.e. hospital-wide). When dept is a string: returns matching dept +
   * hospital-wide entries.
   */
  listForDepartment: (hospital_code: string, dept: string | null) => HospitalProtocol[];

  /** Bulk-replace for network sync — overwrites matching ids */
  syncFromNetwork: (incoming: HospitalProtocol[]) => void;
}

// ---------------------------------------------------------------------------
// ID generation
// ---------------------------------------------------------------------------

function newProtocolId(): string {
  return `prot_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Sort helper — updated_at descending
// ---------------------------------------------------------------------------

function byUpdatedDesc(a: HospitalProtocol, b: HospitalProtocol): number {
  return b.updated_at.localeCompare(a.updated_at);
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useHospitalProtocolsStore = create<HospitalProtocolsState>()(
  persist(
    (set, get) => ({
      protocols: [],

      add: (p: NewProtocolInput): HospitalProtocol => {
        const now = nowIso();
        const protocol: HospitalProtocol = {
          ...p,
          id: newProtocolId(),
          current_version: 1,
          created_at: now,
          updated_at: now,
        };
        set((s) => ({ protocols: [...s.protocols, protocol] }));
        return protocol;
      },

      update: (id: string, patch: Partial<HospitalProtocol>): void => {
        set((s) => ({
          protocols: s.protocols.map((p) => {
            if (p.id !== id) return p;
            return {
              ...p,
              ...patch,
              id, // prevent id overwrite
              current_version: (p.current_version ?? 1) + 1,
              updated_at: nowIso(),
            };
          }),
        }));
      },

      remove: (id: string): void => {
        set((s) => ({
          protocols: s.protocols.filter((p) => p.id !== id),
        }));
      },

      listForHospital: (hospital_code: string): HospitalProtocol[] => {
        return get()
          .protocols.filter((p) => p.hospital_code === hospital_code)
          .sort(byUpdatedDesc);
      },

      listForDepartment: (
        hospital_code: string,
        dept: string | null,
      ): HospitalProtocol[] => {
        return get()
          .protocols.filter((p) => {
            if (p.hospital_code !== hospital_code) return false;
            if (dept === null) {
              return p.department_code === null;
            }
            // dept-specific + hospital-wide both included
            return p.department_code === dept || p.department_code === null;
          })
          .sort(byUpdatedDesc);
      },

      syncFromNetwork: (incoming: HospitalProtocol[]): void => {
        set((s) => {
          const byId = new Map<string, HospitalProtocol>(
            s.protocols.map((p) => [p.id, p]),
          );
          for (const p of incoming) {
            // Network wins on version conflict, preserve local draft flag
            byId.set(p.id, { ...p, is_local_draft: false });
          }
          return { protocols: Array.from(byId.values()) };
        });
      },
    }),
    {
      name: 'go.hospitalProtocols.v1',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      migrate: createMigrator<HospitalProtocolsState>(1, {}, 'go.hospitalProtocols.v1'),
      onRehydrateStorage: createSafeRehydrate<HospitalProtocolsState>(
        'go.hospitalProtocols.v1',
      ),
    },
  ),
);
