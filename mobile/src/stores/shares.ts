/**
 * Adaptation Shares Store — Round 334 (Phase 0 HP06)
 *
 * Local-first selective-share ACL for HospitalAdaptations.
 * Device-local only in Phase 0; no network writes.
 *
 * Persist key: go.adaptationShares.v1
 * Storage: secureStorage (iOS Keychain / Android Keystore)
 *
 * Phase 0 ACL is advisory — the device holds only the author's own data.
 * visibility renders a badge; it is not a security boundary at this layer.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';

import type {
  AdaptationShare,
  GranteeType,
  ShareRole,
} from '../features/communityHospital/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GrantShareInput {
  adaptationId: string;
  granteeType: GranteeType;
  granteeId: string;
  role: ShareRole;
  grantedBy: string;
  expiresAt?: string | null;
}

interface SharesState {
  shares: AdaptationShare[];

  /**
   * Grant a new share.
   * Always creates a new row (idempotent de-dup is a Phase 1 server concern).
   */
  grant(input: GrantShareInput): AdaptationShare;

  /** Soft-revoke a share by setting revokedAt. No-op when shareId not found. */
  revoke(shareId: string): void;

  /**
   * Active (non-revoked, non-expired) shares for an adaptation.
   * @param nowIso ISO timestamp used as "now" — defaults to current time.
   */
  listActiveFor(adaptationId: string, nowIso?: string): AdaptationShare[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STORE_KEY = 'go.adaptationShares.v1';
const CURRENT_VERSION = 1;

function newShareId(): string {
  return `shr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIsoFn(): string {
  return new Date().toISOString();
}

function isExpired(share: AdaptationShare, nowIso: string): boolean {
  if (!share.expiresAt) return false;
  return share.expiresAt <= nowIso;
}

function isRevoked(share: AdaptationShare): boolean {
  return share.revokedAt !== undefined && share.revokedAt !== null;
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useSharesStore = create<SharesState>()(
  persist(
    (set, get) => ({
      shares: [],

      grant(input: GrantShareInput): AdaptationShare {
        const share: AdaptationShare = {
          id: newShareId(),
          adaptationId: input.adaptationId,
          granteeType: input.granteeType,
          granteeId: input.granteeId,
          role: input.role,
          grantedBy: input.grantedBy,
          grantedAt: nowIsoFn(),
          expiresAt: input.expiresAt ?? null,
          revokedAt: null,
        };

        set((s) => ({ shares: [...s.shares, share] }));
        return share;
      },

      revoke(shareId: string): void {
        set((s) => ({
          shares: s.shares.map((sh) => {
            if (sh.id !== shareId) return sh;
            if (isRevoked(sh)) return sh;
            return { ...sh, revokedAt: nowIsoFn() };
          }),
        }));
      },

      listActiveFor(adaptationId: string, nowIso?: string): AdaptationShare[] {
        const now = nowIso ?? nowIsoFn();
        return get().shares.filter(
          (sh) =>
            sh.adaptationId === adaptationId &&
            !isRevoked(sh) &&
            !isExpired(sh, now),
        );
      },
    }),
    {
      name: STORE_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: CURRENT_VERSION,
      migrate: createMigrator<SharesState>(CURRENT_VERSION, {}, STORE_KEY),
      onRehydrateStorage: createSafeRehydrate<SharesState>(STORE_KEY),
    },
  ),
);
