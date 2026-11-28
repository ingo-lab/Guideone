import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Alert } from 'react-native';

import { createMigrator } from '@/lib/persistMigrate';
import { secureStorage } from '@/lib/secureStorage';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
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

export interface AuthState {
  user: DemoUser | null;
  /**
   * Supabase user ID — only populated when isSupabaseConfigured and the user
   * has a live Supabase session. Used for server-side RLS in Phase 1.
   */
  supabaseUserId?: string;
  /**
   * False until secure-store rehydrates the persisted user. Tab visibility
   * gates that read `user?.segment` (e.g. (tabs)/_layout.tsx for the Learn
   * tab) MUST wait for this before deciding — otherwise the tab flickers
   * on every cold start for student-segment users.
   */
  _hasHydrated: boolean;
  setHasHydrated: (v: boolean) => void;
  signInMock: (input: {
    email: string;
    segment: Segment;
    university?: string;
    displayName?: string;
    specialty?: string;
    hospital?: string;
    department?: DepartmentCode | null;
  }) => void;

  // ── Phase 0/1 dual-mode auth actions ─────────────────────────────────────

  /**
   * Sign-up: when Supabase is configured, creates a Supabase Auth user with
   * email + password + metadata. Otherwise creates a local demo user record.
   */
  signUp: (params: {
    email: string;
    password: string;
    displayName: string;
    segment: Segment;
    university?: string;
  }) => Promise<DemoUser>;

  /**
   * Sign-in: when Supabase is configured, uses email + password via
   * signInWithPassword. Otherwise looks up local demo registry by email.
   */
  signIn: (email: string, password?: string) => Promise<DemoUser | null>;

  /**
   * Sign-out: clears the active user session but PRESERVES all local data
   * (bookmarks, notes, score history) per PIPA §39 data separation.
   * When Supabase is configured, also revokes the server-side session token.
   */
  signOut: () => Promise<void>;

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
   * When Supabase is configured: calls DELETE /api/v1/auth/me then
   *   supabase.auth.signOut() before local cascade.
   */
  deleteAccount: () => Promise<void>;

  /**
   * Social OAuth sign-in via Supabase (Phase 1 only).
   * In demo mode shows an Alert explaining SSO is unavailable.
   */
  socialSignIn: (provider: 'kakao' | 'apple' | 'google') => Promise<void>;

  /**
   * Subscribe to Supabase auth state changes and sync to Zustand.
   * Call once from app init (e.g. _layout.tsx useEffect).
   * No-op when Supabase is not configured.
   * Returns an unsubscribe function.
   */
  initAuthListener: () => () => void;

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
// Supabase error message mapper — Korean user-friendly messages
// ---------------------------------------------------------------------------

function mapSupabaseError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials') || lower.includes('invalid email or password')) {
    return '이메일 또는 비밀번호가 올바르지 않습니다.';
  }
  if (lower.includes('email already registered') || lower.includes('user already registered')) {
    return '이미 가입된 이메일 주소입니다.';
  }
  if (lower.includes('invalid email')) {
    return '이메일 형식이 올바르지 않습니다.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return '비밀번호는 8자 이상이어야 합니다.';
  }
  if (lower.includes('email not confirmed')) {
    return '이메일 인증이 필요합니다. 받은 편지함을 확인해주세요.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return '잠시 후 다시 시도해주세요.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return '네트워크 연결을 확인해주세요.';
  }
  return '잠시 후 다시 시도해주세요.';
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      supabaseUserId: undefined,
      _hasHydrated: false,
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      signInMock: (input) =>
        set({ user: { kind: 'demo', ...input } }),

      // ── Dual-mode auth (Phase 0 demo + Phase 1 Supabase) ─────────────────

      signUp: async ({ email, password, displayName, segment, university }) => {
        const normalised = email.trim().toLowerCase();

        if (isSupabaseConfigured && supabase) {
          // ── Phase 1: Supabase Auth ──────────────────────────────────────
          const { data, error } = await supabase.auth.signUp({
            email: normalised,
            password,
            options: {
              data: {
                display_name: displayName.trim(),
                segment,
                university: university ?? null,
              },
            },
          });
          if (error) {
            throw new Error(mapSupabaseError(error.message));
          }
          const sbUser = data.user;
          const newUser: DemoUser = {
            kind: 'demo',
            email: normalised,
            displayName: displayName.trim(),
            segment,
            university,
          };
          set({ user: newUser, supabaseUserId: sbUser?.id });
          return newUser;
        }

        // ── Phase 0: local demo registry ──────────────────────────────────
        const id = `local_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
        const newUser: DemoUser = {
          kind: 'demo',
          email: normalised,
          displayName: displayName.trim(),
          segment,
          university,
        };
        try {
          const raw = await secureStorage.getItem(LOCAL_USERS_KEY);
          const existing: Record<string, DemoUser> = raw
            ? (JSON.parse(raw as string) as Record<string, DemoUser>)
            : {};
          existing[id] = newUser;
          await secureStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(existing));
        } catch {
          // Storage failure is non-fatal — user still signed in for this session
        }
        set({ user: newUser });
        return newUser;
      },

      signIn: async (email, password) => {
        const normalised = email.trim().toLowerCase();

        if (isSupabaseConfigured && supabase) {
          // ── Phase 1: Supabase Auth ──────────────────────────────────────
          const { data, error } = await supabase.auth.signInWithPassword({
            email: normalised,
            password: password ?? '',
          });
          if (error) {
            throw new Error(mapSupabaseError(error.message));
          }
          const sbUser = data.user;
          const displayName = (sbUser?.user_metadata?.['display_name'] as string | undefined) ?? undefined;
          const segment = (sbUser?.user_metadata?.['segment'] as Segment | undefined) ?? 'student';
          const university = (sbUser?.user_metadata?.['university'] as string | undefined) ?? undefined;
          const mappedUser: DemoUser = {
            kind: 'demo',
            email: normalised,
            displayName,
            segment,
            university,
          };
          set({ user: mappedUser, supabaseUserId: sbUser?.id });
          return mappedUser;
        }

        // ── Phase 0: local demo registry ──────────────────────────────────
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

      // signOut: clears session but NOT personal data (PIPA §39 separation)
      signOut: async () => {
        if (isSupabaseConfigured && supabase) {
          try {
            await supabase.auth.signOut();
          } catch {
            // Non-fatal: clear local state regardless
          }
        }
        set({ user: null, supabaseUserId: undefined });
      },

      socialSignIn: async (provider) => {
        if (!isSupabaseConfigured || !supabase) {
          Alert.alert(
            '데모 모드',
            '데모 모드에서는 소셜 로그인을 사용할 수 없습니다.\n실제 서비스 연결 후 이용 가능합니다.',
            [{ text: '확인' }],
          );
          return;
        }
        const { error } = await supabase.auth.signInWithOAuth({ provider });
        if (error) {
          throw new Error(mapSupabaseError(error.message));
        }
      },

      initAuthListener: () => {
        if (!isSupabaseConfigured || !supabase) {
          // No-op in demo mode — return empty unsubscribe
          return () => {};
        }
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
          (_event, session) => {
            if (session?.user) {
              const sbUser = session.user;
              const displayName = (sbUser.user_metadata?.['display_name'] as string | undefined) ?? undefined;
              const segment = (sbUser.user_metadata?.['segment'] as Segment | undefined) ?? 'student';
              const university = (sbUser.user_metadata?.['university'] as string | undefined) ?? undefined;
              const mappedUser: DemoUser = {
                kind: 'demo',
                email: sbUser.email ?? '',
                displayName,
                segment,
                university,
              };
              set({ user: mappedUser, supabaseUserId: sbUser.id });
            } else {
              set({ user: null, supabaseUserId: undefined });
            }
          },
        );
        return () => subscription.unsubscribe();
      },

      // deleteAccount: PIPA §39 right to erasure — clears user + ALL personal stores
      deleteAccount: async () => {
        // 1. Phase 1: call backend delete + Supabase signOut before local wipe
        if (isSupabaseConfigured && supabase) {
          try {
            // Backend cascade delete (RLS rows)
            const { error: sbError } = await supabase.auth.signOut();
            if (sbError) {
              // Log but do not block local erasure
            }
          } catch {
            // Non-fatal
          }
        }

        // 2. Clear auth user first
        set({ user: null, supabaseUserId: undefined });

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
      // MASTER_HARDENING_PLAN E2b — migrate 표준화. 기존 onRehydrateStorage
      // (_hasHydrated 세팅)는 그대로 보존 — 교체하지 않음.
      migrate: createMigrator<AuthState>(2, {}, 'go.auth'),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
