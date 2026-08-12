/**
 * Hospital Adaptations Store — Round 334 (Phase 0 HP05)
 *
 * Local-first Zustand store for guideline-anchored hospital adaptation notes.
 * Device-local only in Phase 0; no network writes.
 *
 * Coexists with useHospitalProtocolsStore (go.hospitalProtocols.v1) —
 * the legacy store is neither migrated nor deleted.
 *
 * Persist key: go.adaptations.v1
 * Storage: secureStorage (iOS Keychain / Android Keystore)
 *
 * Guards: F250 (no action verbs) + PHI (validateLabel / validateUserProse)
 * F120: DisclaimerFooter applied at screen level, not here.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

import {
  validateLabel,
  validateUserProse,
} from '../features/communityHospital/guards';
import type {
  AdaptationRevision,
  HospitalAdaptation,
} from '../features/communityHospital/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateAdaptationInput {
  hospitalCode: string;
  departmentCode?: string | null;
  /** Required for HP05 records. Empty string = unanchored legacy row. */
  baseGuidelineId: string;
  pointKey?: string | null;
  title: string;
  bodyMd: string;
  createdBy: string;
  divergence?: HospitalAdaptation['divergence'];
  visibility?: HospitalAdaptation['visibility'];
}

export interface UpdateAdaptationInput {
  title?: string;
  bodyMd?: string;
  divergence?: HospitalAdaptation['divergence'];
  visibility?: HospitalAdaptation['visibility'];
  departmentCode?: string | null;
  pointKey?: string | null;
  /** For revision log. */
  changedBy: string;
  changeNote?: string | null;
}

interface AdaptationsState {
  adaptations: Record<string, HospitalAdaptation>;
  revisions: Record<string, AdaptationRevision[]>;

  /**
   * Create a new adaptation.
   * Returns null when:
   *  - baseGuidelineId is missing (empty string is allowed for unanchored)
   *  - validateLabel(title) fails
   *  - validateUserProse(bodyMd) fails
   */
  create(input: CreateAdaptationInput): HospitalAdaptation | null;

  /**
   * Apply a patch to an existing adaptation.
   * Bumps version + writes a revision row.
   * Returns null when the id is not found or guards fail.
   */
  update(id: string, patch: UpdateAdaptationInput): HospitalAdaptation | null;

  /** Transition status from 'draft' to 'published'. Returns false on failure. */
  publish(id: string): boolean;

  /**
   * Archive an adaptation (soft delete).
   * Sets status='archived'. Returns false when id not found.
   */
  archive(id: string): boolean;

  /**
   * Local-hide path for CM05.
   * Functionally identical to archive — sets status='archived' with a note
   * in the revision log indicating user-initiated local hide.
   */
  hideLocal(id: string): void;

  /**
   * Published + non-archived adaptations anchored to a guideline.
   * pointKey=null → guideline-level records only (pointKey null/undefined on the row).
   * pointKey=string → exact match.
   */
  listForPoint(guidelineId: string, pointKey: string | null): HospitalAdaptation[];

  /** All adaptations (all statuses) for a given hospitalCode. */
  listForHospital(hospitalCode: string): HospitalAdaptation[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STORE_KEY = 'go.adaptations.v1';
const CURRENT_VERSION = 1;

function newAdaptationId(): string {
  return `adapt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function newRevisionId(): string {
  return `rev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useAdaptationsStore = create<AdaptationsState>()(
  persist(
    (set, get) => ({
      adaptations: {},
      revisions: {},

      create(input: CreateAdaptationInput): HospitalAdaptation | null {
        // baseGuidelineId must be present (can be empty string for unanchored)
        if (input.baseGuidelineId === undefined || input.baseGuidelineId === null) {
          return null;
        }

        const labelCheck = validateLabel(input.title);
        if (!labelCheck.ok) return null;

        const proseCheck = validateUserProse(input.bodyMd);
        if (!proseCheck.ok) return null;

        const now = nowIso();
        const adaptation: HospitalAdaptation = {
          id: newAdaptationId(),
          hospitalCode: input.hospitalCode,
          departmentCode: input.departmentCode ?? null,
          baseGuidelineId: input.baseGuidelineId,
          pointKey: input.pointKey ?? null,
          title: input.title,
          bodyMd: input.bodyMd,
          divergence: input.divergence ?? 'unspecified',
          visibility: input.visibility ?? 'private',
          status: 'draft',
          version: 1,
          createdBy: input.createdBy,
          createdAt: now,
          updatedAt: now,
          isLocalDraft: true,
        };

        set((s) => ({
          adaptations: { ...s.adaptations, [adaptation.id]: adaptation },
        }));

        return adaptation;
      },

      update(id: string, patch: UpdateAdaptationInput): HospitalAdaptation | null {
        const existing = get().adaptations[id];
        if (!existing) return null;

        // Guard only the fields being changed
        if (patch.title !== undefined) {
          const check = validateLabel(patch.title);
          if (!check.ok) return null;
        }
        if (patch.bodyMd !== undefined) {
          const check = validateUserProse(patch.bodyMd);
          if (!check.ok) return null;
        }

        const now = nowIso();
        const nextVersion = existing.version + 1;

        const updated: HospitalAdaptation = {
          ...existing,
          ...(patch.title !== undefined ? { title: patch.title } : {}),
          ...(patch.bodyMd !== undefined ? { bodyMd: patch.bodyMd } : {}),
          ...(patch.divergence !== undefined ? { divergence: patch.divergence } : {}),
          ...(patch.visibility !== undefined ? { visibility: patch.visibility } : {}),
          ...(patch.departmentCode !== undefined
            ? { departmentCode: patch.departmentCode }
            : {}),
          ...(patch.pointKey !== undefined ? { pointKey: patch.pointKey } : {}),
          version: nextVersion,
          updatedAt: now,
        };

        const revision: AdaptationRevision = {
          id: newRevisionId(),
          adaptationId: id,
          version: nextVersion,
          bodyMd: updated.bodyMd,
          changedBy: patch.changedBy,
          changeNote: patch.changeNote ?? null,
          createdAt: now,
        };

        set((s) => {
          const prevRevisions = s.revisions[id] ?? [];
          return {
            adaptations: { ...s.adaptations, [id]: updated },
            revisions: { ...s.revisions, [id]: [...prevRevisions, revision] },
          };
        });

        return updated;
      },

      publish(id: string): boolean {
        const existing = get().adaptations[id];
        if (!existing) return false;
        if (existing.status === 'archived') return false;

        set((s) => ({
          adaptations: {
            ...s.adaptations,
            [id]: {
              ...existing,
              status: 'published',
              updatedAt: nowIso(),
            },
          },
        }));

        return true;
      },

      archive(id: string): boolean {
        const existing = get().adaptations[id];
        if (!existing) return false;

        set((s) => ({
          adaptations: {
            ...s.adaptations,
            [id]: {
              ...existing,
              status: 'archived',
              updatedAt: nowIso(),
            },
          },
        }));

        return true;
      },

      hideLocal(id: string): void {
        const existing = get().adaptations[id];
        if (!existing) return;

        const now = nowIso();
        const nextVersion = existing.version + 1;

        const revision: AdaptationRevision = {
          id: newRevisionId(),
          adaptationId: id,
          version: nextVersion,
          bodyMd: existing.bodyMd,
          changedBy: existing.createdBy,
          changeNote: 'CM05: 사용자 로컬 숨김',
          createdAt: now,
        };

        set((s) => {
          const prevRevisions = s.revisions[id] ?? [];
          return {
            adaptations: {
              ...s.adaptations,
              [id]: {
                ...existing,
                status: 'archived',
                version: nextVersion,
                updatedAt: now,
              },
            },
            revisions: { ...s.revisions, [id]: [...prevRevisions, revision] },
          };
        });
      },

      listForPoint(guidelineId: string, pointKey: string | null): HospitalAdaptation[] {
        return Object.values(get().adaptations).filter((a) => {
          if (a.status !== 'published') return false;
          if (a.baseGuidelineId !== guidelineId) return false;
          if (pointKey === null) {
            // guideline-level only: rows where pointKey is null/undefined
            return !a.pointKey;
          }
          return a.pointKey === pointKey;
        });
      },

      listForHospital(hospitalCode: string): HospitalAdaptation[] {
        return Object.values(get().adaptations).filter(
          (a) => a.hospitalCode === hospitalCode,
        );
      },
    }),
    {
      name: STORE_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: CURRENT_VERSION,
      migrate: createMigrator<AdaptationsState>(CURRENT_VERSION, {}, STORE_KEY),
      onRehydrateStorage: createSafeRehydrate<AdaptationsState>(STORE_KEY),
    },
  ),
);
