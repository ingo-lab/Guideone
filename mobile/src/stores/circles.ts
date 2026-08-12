/**
 * Circles Store — Round 334 (Phase 0 HP06)
 *
 * Local-first named peer groups (학습 서클) scoped to a single hospitalCode.
 * Device-local only in Phase 0; no network writes.
 *
 * Persist key: go.circles.v1
 * Storage: secureStorage (iOS Keychain / Android Keystore)
 *
 * PHI guard on circle name (via looksLikePhi).
 * joinPolicy is always 'invite_only' — no directory, no discovery.
 */

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { createMigrator, createSafeRehydrate } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';
import { looksLikePhi } from '@/stores/caseNotes';

import type { Circle, CircleMember } from '../features/communityHospital/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CreateCircleInput {
  hospitalCode: string;
  name: string;
  createdBy: string;
}

export interface InviteMemberInput {
  circleId: string;
  userId: string;
  invitedBy: string;
}

interface CirclesState {
  circles: Record<string, Circle>;
  members: CircleMember[];

  /**
   * Create a circle.
   * Returns null when name contains PHI-like text.
   */
  create(input: CreateCircleInput): Circle | null;

  /**
   * Invite a user to a circle.
   * Returns null when the circle does not exist or is archived.
   * No-op duplicate: if the userId is already a member, returns the
   * existing CircleMember row.
   */
  invite(input: InviteMemberInput): CircleMember | null;

  /** Circles the given userId belongs to (not archived). */
  listMine(userId: string): Circle[];

  /** Soft-archive a circle. No-op when circleId not found. */
  archive(circleId: string): void;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STORE_KEY = 'go.circles.v1';
const CURRENT_VERSION = 1;

function newCircleId(): string {
  return `circ_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useCirclesStore = create<CirclesState>()(
  persist(
    (set, get) => ({
      circles: {},
      members: [],

      create(input: CreateCircleInput): Circle | null {
        if (looksLikePhi(input.name)) return null;

        const now = nowIso();
        const circle: Circle = {
          id: newCircleId(),
          hospitalCode: input.hospitalCode,
          name: input.name,
          createdBy: input.createdBy,
          createdAt: now,
          archivedAt: null,
          joinPolicy: 'invite_only',
        };

        // Creator is auto-enrolled as owner
        const ownerMember: CircleMember = {
          circleId: circle.id,
          userId: input.createdBy,
          role: 'owner',
          joinedAt: now,
          invitedBy: input.createdBy,
        };

        set((s) => ({
          circles: { ...s.circles, [circle.id]: circle },
          members: [...s.members, ownerMember],
        }));

        return circle;
      },

      invite(input: InviteMemberInput): CircleMember | null {
        const circle = get().circles[input.circleId];
        if (!circle) return null;
        if (circle.archivedAt) return null;

        // Idempotent: return existing member row if already invited
        const existing = get().members.find(
          (m) => m.circleId === input.circleId && m.userId === input.userId,
        );
        if (existing) return existing;

        const member: CircleMember = {
          circleId: input.circleId,
          userId: input.userId,
          role: 'member',
          joinedAt: nowIso(),
          invitedBy: input.invitedBy,
        };

        set((s) => ({ members: [...s.members, member] }));
        return member;
      },

      listMine(userId: string): Circle[] {
        const memberCircleIds = new Set(
          get()
            .members.filter((m) => m.userId === userId)
            .map((m) => m.circleId),
        );

        return Object.values(get().circles).filter(
          (c) => memberCircleIds.has(c.id) && !c.archivedAt,
        );
      },

      archive(circleId: string): void {
        const circle = get().circles[circleId];
        if (!circle) return;

        set((s) => ({
          circles: {
            ...s.circles,
            [circleId]: { ...circle, archivedAt: nowIso() },
          },
        }));
      },
    }),
    {
      name: STORE_KEY,
      storage: createJSONStorage(() => secureStorage),
      version: CURRENT_VERSION,
      migrate: createMigrator<CirclesState>(CURRENT_VERSION, {}, STORE_KEY),
      onRehydrateStorage: createSafeRehydrate<CirclesState>(STORE_KEY),
    },
  ),
);
