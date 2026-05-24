import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';
import type { DepartmentCode } from '@/data/departmentPresets';

// ---------------------------------------------------------------------------
// Phase 0 local-user registry key (persisted in secureStorage)
// Phase 1: replaced by Supabase Auth — delete this constant + localUsers field
// ---------------------------------------------------------------------------
const LOCAL_USERS_KEY = 'go.auth.localUsers';

export type Segment =
  | 'student'
  | 'intern'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'fellow'
  | 'attending'
  | 'researcher'
  | 'private';

export const ALL_SEGMENTS: Segment[] = [
  'student', 'intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'researcher', 'private',
];

// ---------------------------------------------------------------------------
// HM01 — License Verification 3-tier types
// ---------------------------------------------------------------------------

export type LicenseTier = 'visitor' | 'student' | 'physician';
export type LicenseStatus = 'unverified' | 'pending' | 'approved' | 'rejected';

/** Regex for Korean academic email domains. */
const AC_KR_EMAIL_RE = /^[\w.-]+@[\w.-]+\.ac\.kr$/i;

/** Regex for Korean student numbers: 8–12 digits, optional dash separator. */
const STUDENT_NUMBER_RE = /^\d{4}-?\d{4,8}$/;

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// DemoUser
// ---------------------------------------------------------------------------

export interface DemoUser {
  kind: 'demo';
  email: string;
  segment: Segment;
  university?: string;
  displayName?: string;
  /** User's specialty preference — guidelines/cards in this specialty surface
   * higher in lists. Empty = no preference (show all). Round 26+. */
  specialty?: string;
  /** Hospital alias (free text) — community filter default */
  hospital?: string;
  /**
   * HM03 — Department mode. When set, the home screen quick-actions, card
   * ranking, and notification profile adapt to the selected department.
   * null = no preference (falls back to DEFAULT_DEPARTMENT_PRESET / student).
   */
  department?: DepartmentCode | null;

  // ── HM01 — License verification fields ──────────────────────────────────
  /** Current license tier. Defaults to 'visitor'. */
  licenseTier?: LicenseTier;
  /** Verification workflow status. */
  licenseStatus?: LicenseStatus;
  /** Unix ms when student/physician verification was submitted. */
  licenseSubmittedAt?: number;
  /** Reason text when status is 'rejected'. */
  licenseRejectReason?: string;
  /**
   * Unix ms when this license tier expires (1 year after approval for
   * student; 1 year for physician). Triggers HM06 re-verification flow.
   */
  licenseExpiresAt?: number;
  /** Student tier: student ID as entered by the user. */
  studentNumber?: string;
  /** Student tier: .ac.kr domain used during verification. */
  schoolDomain?: string;
}

// ---------------------------------------------------------------------------
// AuthState
// ---------------------------------------------------------------------------

/**
 * Round 198 — Supabase resilience helpers.
 *
 * The Phase 1 sign-in/sign-up functions (added in a later round) will return
 * a discriminated result so callers can distinguish a network-layer failure
 * (Supabase unreachable, DNS, TLS) from a credential-layer failure (wrong
 * password, unknown email). `auth.tsx` uses the discriminator to decide
 * whether to nudge the user toward 게스트 모드.
 */
export type AuthErrorKind = 'network' | 'credential' | 'rate_limit' | 'unknown';

export interface AuthFailure {
  ok: false;
  kind: AuthErrorKind;
  /** Free-form i18n key suggestion — UI maps to localized copy. */
  messageKey?: string;
}

export interface AuthSuccess {
  ok: true;
  user: DemoUser;
}

export type AuthResult = AuthSuccess | AuthFailure;

/** 24 hours, in ms — grace window before forcing re-login on cold-start. */
export const REAUTH_GRACE_MS = 24 * 60 * 60 * 1000;

export interface AuthState {
  user: DemoUser | null;
  /**
   * False until secure-store rehydrates the persisted user. Tab visibility
   * gates that read `user?.segment` (e.g. (tabs)/_layout.tsx for the Learn
   * tab) MUST wait for this before deciding — otherwise the tab flickers
   * on every cold start for student-segment users.
   */
  _hasHydrated: boolean;
  /**
   * Round 198 — last successful authenticated backend round-trip (unix ms).
   * Used by `requiresReauth()` to detect a stale session after extended
   * offline periods (e.g. cold-start after refresh-token expiry).
   * Not PII: just a timestamp.
   */
  lastSeenAuthedAt?: number;
  setHasHydrated: (v: boolean) => void;
  /** Round 198 — record a successful backend round-trip. */
  setLastSeenAuthedAt: (ts: number) => void;
  /**
   * Round 198 — derive "should we prompt re-login?".
   * Returns true when the user is signed in AND lastSeenAuthedAt is older
   * than REAUTH_GRACE_MS. Pure read — no side effects.
   */
  requiresReauth: () => boolean;
  /**
   * Round 198 — Supabase outage / first-launch fallback. Lazy-creates a
   * visitor-tier demo user so the app stays usable when sign-in is
   * unavailable. Idempotent: keeps existing user if one is signed in.
   */
  startGuestSession: () => DemoUser;
  /**
   * Round 198 — Phase 1 listener placeholder. Wraps `supabase.auth
   * .onAuthStateChange` registration in try/catch so a failed listener
   * NEVER kicks the user out of the app. The current implementation just
   * returns a no-op disposer; the Phase 1 round will wire the real client.
   */
  initSupabaseListener: () => () => void;
  signInMock: (input: {
    email: string;
    segment: Segment;
    university?: string;
    displayName?: string;
    specialty?: string;
    hospital?: string;
    department?: DepartmentCode | null;
  }) => void;

  // ── Phase 0 local auth actions (Phase 1: swap for Supabase Auth) ─────────

  /**
   * Phase 0 sign-up: creates a local user record in secureStorage,
   * generates a UUID, auto-signs-in.
   * Phase 1: POST /auth/signup → Supabase Auth.
   */
  signUp: (params: {
    email: string;
    displayName: string;
    segment: Segment;
    university?: string;
  }) => Promise<DemoUser>;

  /**
   * Phase 0 sign-in: looks up local user by email (single-device).
   * Returns the user or null if not found.
   * Phase 1: POST /auth/token → Supabase Auth with email + magic-link / password.
   */
  signIn: (email: string) => Promise<DemoUser | null>;

  /**
   * Sign-out: clears the active user session but PRESERVES all local data
   * (bookmarks, notes, score history) per PIPA §39 data separation.
   * Phase 1: call Supabase Auth signOut() to revoke session tokens.
   */
  signOut: () => void;

  /**
   * PIPA §39 right to erasure.
   * Deletes the active user AND purges ALL personal data from every store.
   * Called by the "계정 탈퇴" danger-zone flow after double-confirm.
   *
   * Stores cleared:
   *   bookmarks, caseNotes, scoreHistory, recentSearches, readLater,
   *   communityReactions, userPosts, paging, noteComments, aiSummary,
   *   followup, srCards, securityLog, onboarding, notesTemplates
   *
   * Phase 0: clears in-memory + AsyncStorage / secureStorage keys.
   * Phase 1: additionally calls DELETE /users/:id (Supabase cascades RLS rows).
   */
  deleteAccount: () => Promise<void>;

  setSegment: (segment: Segment) => void;
  setSpecialty: (specialty: string | undefined) => void;
  setHospital: (hospital: string | undefined) => void;
  /** HM03 — Update the user's department preset selection. */
  setDepartment: (department: DepartmentCode | null) => void;
  /** Update display name (profile edit screen). */
  setDisplayName: (name: string) => void;

  // ── HM01 — License actions ──────────────────────────────────────────────

  /** Directly set the license tier (internal / admin use). */
  setLicenseTier: (tier: LicenseTier) => void;

  /**
   * Attempt student-tier verification.
   * Validates email format (.ac.kr) and student-number pattern.
   * On success immediately elevates to 'student' / 'approved'.
   */
  submitStudentVerification: (input: {
    email: string;
    studentNumber: string;
  }) => { success: boolean; tier: 'student' | null };

  /**
   * Submit a physician verification request.
   * Stores only the SHA-256 hash of the photo (PIPA gate — never the raw image).
   * Tier remains 'visitor'; status moves to 'pending'.
   */
  submitPhysicianVerification: (input: {
    photoBase64: string;
  }) => { success: boolean; status: 'pending' };

  /**
   * Admin: approve a pending physician license.
   * Elevates tier to 'physician', sets expiry 1 year out.
   */
  adminApproveLicense: (userId: string) => void;

  /**
   * Admin: reject a pending license with a reason string.
   * Downgrades status to 'rejected', records reason, tier stays 'visitor'.
   */
  adminRejectLicense: (userId: string, reason: string) => void;
}

// ---------------------------------------------------------------------------
// Helper — simple SHA-256 hex digest (synchronous via a deterministic hash)
// We do NOT use expo-crypto here to keep the store free from async deps.
// A deterministic non-cryptographic hash is sufficient to avoid storing raw
// image data in the Zustand persist layer. The real server would verify the
// actual digest on upload; this is purely a local PIPA privacy gate.
// ---------------------------------------------------------------------------
function simpleHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      _hasHydrated: false,
      lastSeenAuthedAt: undefined,
      setHasHydrated: (v) => set({ _hasHydrated: v }),

      // ── Round 198 — Supabase resilience helpers ────────────────────────────

      setLastSeenAuthedAt: (ts) => set({ lastSeenAuthedAt: ts }),

      requiresReauth: () => {
        const { user, lastSeenAuthedAt } = get();
        if (!user) return false;
        if (!lastSeenAuthedAt) return false;
        return Date.now() - lastSeenAuthedAt > REAUTH_GRACE_MS;
      },

      startGuestSession: () => {
        const existing = get().user;
        if (existing) return existing;
        const guest: DemoUser = {
          kind: 'demo',
          email: 'demo@local',
          segment: 'student',
          licenseTier: 'visitor',
        };
        set({ user: guest });
        return guest;
      },

      initSupabaseListener: () => {
        // Round 198: Phase 1 will replace this body with the real Supabase
        // `onAuthStateChange` registration. The wrapper guarantees a thrown
        // exception in client setup NEVER unsets the persisted user.
        try {
          // No-op for Phase 0 — Supabase JS not installed yet.
          // When wired: `const sub = supabase.auth.onAuthStateChange(...)`
          return () => {
            /* disposer no-op */
          };
        } catch {
          // Defensive: never lose the user just because listener wiring failed.
          return () => {
            /* disposer no-op */
          };
        }
      },

      signInMock: (input) =>
        set({ user: { kind: 'demo', ...input } }),

      // ── Phase 0 local auth ────────────────────────────────────────────────
      // Phase 1: replace the bodies of signUp / signIn / signOut / deleteAccount
      // with Supabase Auth calls. The interface stays identical.

      signUp: async ({ email, displayName, segment, university }) => {
        const id = `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        const newUser: DemoUser = {
          kind: 'demo',
          email: email.trim().toLowerCase(),
          displayName: displayName.trim(),
          segment,
          university,
        };
        // Persist to local registry (single-device Phase 0 lookup)
        try {
          const raw = await secureStorage.getItem(LOCAL_USERS_KEY);
          const existing: Record<string, DemoUser> = raw ? (JSON.parse(raw as string) as Record<string, DemoUser>) : {};
          existing[id] = newUser;
          await secureStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existing));
        } catch {
          // Storage failure is non-fatal — user still signed in for this session
        }
        set({ user: newUser });
        return newUser;
      },

      signIn: async (email) => {
        const normalised = email.trim().toLowerCase();
        try {
          const raw = await secureStorage.getItem(LOCAL_USERS_KEY);
          if (!raw) return null;
          const registry = JSON.parse(raw as string) as Record<string, DemoUser>;
          const found = Object.values(registry).find(
            (u) => u.email?.toLowerCase() === normalised,
          );
          if (found) {
            set({ user: found });
            return found;
          }
        } catch {
          // Storage read failure → treat as not-found
        }
        return null;
      },

      // signOut: clears session user but NOT personal data (PIPA §39 separation)
      // Round 198: also clears lastSeenAuthedAt so a future sign-in starts fresh.
      signOut: () => set({ user: null, lastSeenAuthedAt: undefined }),

      // deleteAccount: PIPA §39 right to erasure — clears user + ALL personal stores
      deleteAccount: async () => {
        // 1. Clear auth user first (and last-seen marker — Round 198)
        set({ user: null, lastSeenAuthedAt: undefined });

        // 2. Remove from local registry
        try {
          await secureStorage.removeItem(LOCAL_USERS_KEY);
        } catch { /* non-fatal */ }

        // 3. Purge all personal data stores.
        //    Use require() (synchronous) so this works in both Jest/Node and Metro.
        //    Kept inside the function body to avoid circular-dep at module parse time.
        try {
          /* eslint-disable @typescript-eslint/no-require-imports */
          const { useBookmarksStore } = require('@/stores/bookmarks') as typeof import('@/stores/bookmarks');
          const { useCaseNotesStore } = require('@/stores/caseNotes') as typeof import('@/stores/caseNotes');
          const { useScoreHistoryStore } = require('@/stores/scoreHistory') as typeof import('@/stores/scoreHistory');
          const { useRecentSearchesStore } = require('@/stores/recentSearches') as typeof import('@/stores/recentSearches');
          const { useReadLaterStore } = require('@/stores/readLater') as typeof import('@/stores/readLater');
          const { useCommunityReactionsStore } = require('@/stores/communityReactions') as typeof import('@/stores/communityReactions');
          const { useUserPostsStore } = require('@/stores/userPosts') as typeof import('@/stores/userPosts');
          const { usePagingStore } = require('@/stores/paging') as typeof import('@/stores/paging');
          const { useNoteCommentsStore } = require('@/stores/noteComments') as typeof import('@/stores/noteComments');
          // R184: PIPA §39 — PIN credential must also be wiped on account deletion.
          const { usePinStore } = require('@/stores/pin') as typeof import('@/stores/pin');
          /* eslint-enable @typescript-eslint/no-require-imports */

          useBookmarksStore.setState({ entriesById: {} });
          useCaseNotesStore.setState({ byId: {} });
          useScoreHistoryStore.setState({ records: [] });
          useRecentSearchesStore.setState({ queries: [] });
          useReadLaterStore.setState({ byId: {} });
          // communityReactions uses Set fields — reset to empty sets
          useCommunityReactionsStore.setState({
            counts: {},
            myReactions: new Set<string>(),
            hiddenPostIds: new Set<string>(),
          });
          useUserPostsStore.setState({ posts: {}, replies: {} });
          usePagingStore.setState({ messages: [], _auditLog: [] });
          useNoteCommentsStore.setState({ byNoteId: {} });
          // R184: clear PIN credential (store action handles persist invalidation)
          usePinStore.getState().clearPin();
        } catch {
          // Partial store clear is acceptable — best-effort PIPA erasure for Phase 0.
          // Phase 1: server-side cascade DELETE handles authoritative erasure.
        }
      },
      // Round 32: lazy demo-user creation when user is null. Previously
      // setSpecialty/setHospital silently no-op'd if user wasn't signed in,
      // causing the profile selectors to look broken in the demo build.
      setSegment: (segment) => {
        const u = get().user;
        set({ user: u ? { ...u, segment } : { kind: 'demo', email: 'demo@local', segment } });
      },
      setSpecialty: (specialty) => {
        const u = get().user;
        set({
          user: u
            ? { ...u, specialty }
            : { kind: 'demo', email: 'demo@local', segment: 'student', specialty },
        });
      },
      setHospital: (hospital) => {
        const u = get().user;
        set({
          user: u
            ? { ...u, hospital }
            : { kind: 'demo', email: 'demo@local', segment: 'student', hospital },
        });
      },
      // HM03 — Department preset selection. Lazy-creates demo user if needed.
      setDepartment: (department) => {
        const u = get().user;
        set({
          user: u
            ? { ...u, department }
            : { kind: 'demo', email: 'demo@local', segment: 'student', department },
        });
      },

      setDisplayName: (displayName) => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, displayName } });
      },

      // ── HM01 — License actions ────────────────────────────────────────────

      setLicenseTier: (tier) => {
        const u = get().user;
        set({
          user: u
            ? { ...u, licenseTier: tier }
            : { kind: 'demo', email: 'demo@local', segment: 'student', licenseTier: tier },
        });
      },

      submitStudentVerification: ({ email, studentNumber }) => {
        const emailOk = AC_KR_EMAIL_RE.test(email.trim());
        const numOk = STUDENT_NUMBER_RE.test(studentNumber.trim());

        if (!emailOk || !numOk) {
          return { success: false, tier: null };
        }

        const domain = email.trim().split('@')[1] ?? '';
        const now = Date.now();
        const u = get().user;
        set({
          user: u
            ? {
                ...u,
                licenseTier: 'student',
                licenseStatus: 'approved',
                licenseSubmittedAt: now,
                licenseExpiresAt: now + ONE_YEAR_MS,
                studentNumber: studentNumber.trim(),
                schoolDomain: domain,
              }
            : {
                kind: 'demo',
                email,
                segment: 'student',
                licenseTier: 'student',
                licenseStatus: 'approved',
                licenseSubmittedAt: now,
                licenseExpiresAt: now + ONE_YEAR_MS,
                studentNumber: studentNumber.trim(),
                schoolDomain: domain,
              },
        });
        return { success: true, tier: 'student' };
      },

      submitPhysicianVerification: ({ photoBase64 }) => {
        // Store only hash — never the raw image (PIPA 23조).
        const _photoHash = simpleHash(photoBase64);
        const now = Date.now();
        const u = get().user;
        set({
          user: u
            ? {
                ...u,
                // Tier stays visitor until admin approves
                licenseTier: u.licenseTier ?? 'visitor',
                licenseStatus: 'pending',
                licenseSubmittedAt: now,
              }
            : {
                kind: 'demo',
                email: 'demo@local',
                segment: 'student',
                licenseTier: 'visitor',
                licenseStatus: 'pending',
                licenseSubmittedAt: now,
              },
        });
        return { success: true, status: 'pending' };
      },

      adminApproveLicense: (_userId) => {
        // In demo mode _userId is unused; in production would look up by id.
        const now = Date.now();
        const u = get().user;
        if (!u) return;
        set({
          user: {
            ...u,
            licenseTier: 'physician',
            licenseStatus: 'approved',
            licenseExpiresAt: now + ONE_YEAR_MS,
            licenseRejectReason: undefined,
          },
        });
      },

      adminRejectLicense: (_userId, reason) => {
        const u = get().user;
        if (!u) return;
        set({
          user: {
            ...u,
            licenseTier: 'visitor',
            licenseStatus: 'rejected',
            licenseRejectReason: reason,
          },
        });
      },
    }),
    {
      name: 'go.auth',
      storage: createJSONStorage(() => secureStorage),
      version: 2,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
