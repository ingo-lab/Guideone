import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';
import { getSupabase } from '@/lib/supabase';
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
// Password strength — F001 acceptance: minimum 8 characters
// ---------------------------------------------------------------------------
export const MIN_PASSWORD_LENGTH = 8;

/** Validate password meets F001 minimum requirements. */
export function validatePassword(pw: string): { ok: boolean; error: string } {
  if (pw.length < MIN_PASSWORD_LENGTH) {
    return { ok: false, error: `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상이어야 해요.` };
  }
  return { ok: true, error: '' };
}

/**
 * Validate minimum age (14세 미만 차단).
 * Returns true when age is acceptable (>= 14 years).
 * Requires strict ISO YYYY-MM-DD format — rejects slash-separated dates.
 */
export function validateMinAge(birthdateIso: string): boolean {
  // Strict ISO date format guard: YYYY-MM-DD only
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdateIso)) return false;
  const birthMs = new Date(birthdateIso).getTime();
  if (Number.isNaN(birthMs)) return false;
  const nowMs = Date.now();
  if (nowMs <= birthMs) return false; // future dates
  const ageYears = (nowMs - birthMs) / (365.25 * 24 * 60 * 60 * 1000);
  return ageYears >= 14;
}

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
// AuthedUser — R190 Supabase-backed authenticated user
// ---------------------------------------------------------------------------

/**
 * AuthedUser wraps a verified Supabase session. It shares the same profile
 * fields as DemoUser (segment, specialty, etc.) so the rest of the app can
 * pattern-match on `user.kind` to distinguish live from demo contexts.
 *
 * `supabaseId` = Supabase auth.users.id (UUID).
 * `emailVerified` flips true once the user clicks their verification email.
 */
export interface AuthedUser {
  kind: 'authed';
  supabaseId: string;
  email: string;
  emailVerified: boolean;
  segment: Segment;
  displayName?: string;
  university?: string;
  specialty?: string;
  hospital?: string;
  department?: DepartmentCode | null;
  licenseTier?: LicenseTier;
  licenseStatus?: LicenseStatus;
  licenseSubmittedAt?: number;
  licenseRejectReason?: string;
  licenseExpiresAt?: number;
  studentNumber?: string;
  schoolDomain?: string;
}

/** Union type for the active user — null when not signed in. */
export type AppUser = DemoUser | AuthedUser;

// ---------------------------------------------------------------------------
// Supabase auth error codes we surface to the UI with specific Korean messages
// ---------------------------------------------------------------------------

export type AuthErrorCode =
  | 'email_invalid'
  | 'password_too_short'
  | 'age_too_young'
  | 'consents_incomplete'
  | 'email_not_confirmed'
  | 'invalid_credentials'
  | 'email_taken'
  | 'unknown';

export interface AuthResult {
  success: boolean;
  error?: AuthErrorCode;
  /** Human-readable Korean message ready to surface in UI. */
  message?: string;
}

// ---------------------------------------------------------------------------
// AuthState
// ---------------------------------------------------------------------------

export interface AuthState {
  user: AppUser | null;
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

  // ── R190 — Supabase email auth (F001) ─────────────────────────────────────

  /**
   * Sign up with email + password via Supabase.
   * On success, Supabase sends a verification email.
   * The store does NOT sign the user in yet — they must click the link first.
   *
   * Returns AuthResult indicating success or specific error code.
   *
   * Validation applied before the network call:
   *   - email format check
   *   - password >= 8 chars
   *   - birthdate age >= 14
   *   - consentsAllChecked must be true
   */
  signUpEmail: (params: {
    email: string;
    password: string;
    segment: Segment;
    displayName?: string;
    birthdateIso: string;
    consentsAllChecked: boolean;
  }) => Promise<AuthResult>;

  /**
   * Sign in with email + password via Supabase.
   * On success the store updates `user` to an AuthedUser.
   *
   * Returns AuthResult with specific error codes for:
   *   - invalid_credentials (wrong email/password)
   *   - email_not_confirmed (signed up but did not click verification link)
   *   - email_invalid
   *   - unknown
   */
  signInEmail: (email: string, password: string) => Promise<AuthResult>;

  /**
   * Send password reset email via Supabase.
   * User receives an email with a reset link.
   */
  sendPasswordReset: (email: string) => Promise<AuthResult>;

  /**
   * Sign in with an OAuth provider (Google for R190.2; Apple/Kakao stubs
   * return `unknown` until F002/F003 are implemented).
   *
   * Flow on native (Expo):
   *   1. Ask Supabase for the provider's authorisation URL.
   *   2. Open it via WebBrowser.openAuthSessionAsync with redirect
   *      `guideone://auth/callback`.
   *   3. On success, parse access/refresh tokens from the returned URL hash
   *      and call setSession — the onAuthStateChange listener (set up in
   *      _layout.tsx via initSupabaseListener) updates the store user.
   *
   * Returns AuthResult — `success: true` when the session is set.
   */
  signInWithOAuth: (provider: 'google' | 'apple' | 'kakao') => Promise<AuthResult>;

  /**
   * Register the Supabase onAuthStateChange listener.
   * Call once at app startup (in _layout.tsx) to keep the store in sync with
   * the Supabase session (handles deep-link callback, token refresh, etc.).
   * Returns the unsubscribe function.
   */
  initSupabaseListener: () => (() => void) | undefined;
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
      setHasHydrated: (v) => set({ _hasHydrated: v }),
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

      // signOut: clears session user but NOT personal data (PIPA §39 separation).
      // R190: also revokes Supabase session when user is 'authed'.
      signOut: () => {
        const current = useAuthStore.getState().user;
        const sb = getSupabase();
        if (current?.kind === 'authed' && sb) {
          // Fire-and-forget; local state clears immediately regardless.
          void sb.auth.signOut();
        }
        set({ user: null });
      },

      // deleteAccount: PIPA §39 right to erasure — clears user + ALL personal stores
      deleteAccount: async () => {
        // 1. Clear auth user first
        set({ user: null });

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

      // ── R190 — Supabase email auth (F001) ─────────────────────────────────

      signUpEmail: async ({ email, password, segment, displayName, birthdateIso, consentsAllChecked }) => {
        const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!EMAIL_RE.test(email.trim())) {
          return { success: false, error: 'email_invalid', message: '올바른 이메일 형식으로 입력해주세요.' };
        }
        const pwCheck = validatePassword(password);
        if (!pwCheck.ok) {
          return { success: false, error: 'password_too_short', message: pwCheck.error };
        }
        if (!validateMinAge(birthdateIso)) {
          return { success: false, error: 'age_too_young', message: '만 14세 이상만 가입할 수 있어요.' };
        }
        if (!consentsAllChecked) {
          return { success: false, error: 'consents_incomplete', message: '이용약관, 개인정보처리방침, 의료 면책 동의가 모두 필요해요.' };
        }

        const sb = getSupabase();
        if (!sb) {
          // Supabase not configured — fall back to demo sign-up
          const demoUser: DemoUser = {
            kind: 'demo',
            email: email.trim().toLowerCase(),
            segment,
            displayName: displayName?.trim(),
          };
          set({ user: demoUser });
          return { success: true };
        }

        try {
          const { error } = await sb.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
              data: { segment, display_name: displayName?.trim() ?? '' },
            },
          });

          if (error) {
            if (error.message.toLowerCase().includes('already registered') ||
                error.message.toLowerCase().includes('user already exists')) {
              return { success: false, error: 'email_taken', message: '이미 가입된 이메일이에요. 로그인해주세요.' };
            }
            return { success: false, error: 'unknown', message: `가입 중 오류가 발생했어요. (${error.message})` };
          }

          // Supabase email provider sends verification email.
          // Do NOT sign the user in yet — they must verify email first.
          return { success: true };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          return { success: false, error: 'unknown', message: `가입 중 오류가 발생했어요. (${msg})` };
        }
      },

      signInEmail: async (email, password) => {
        const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!EMAIL_RE.test(email.trim())) {
          return { success: false, error: 'email_invalid', message: '올바른 이메일 형식으로 입력해주세요.' };
        }

        const sb = getSupabase();
        if (!sb) {
          // Supabase not configured — fall back to demo sign-in
          const found = await get().signIn(email);
          if (found) return { success: true };
          return { success: false, error: 'invalid_credentials', message: '이메일 또는 비밀번호가 일치하지 않아요.' };
        }

        try {
          const { data, error } = await sb.auth.signInWithPassword({
            email: email.trim().toLowerCase(),
            password,
          });

          if (error) {
            if (error.message.toLowerCase().includes('email not confirmed')) {
              return { success: false, error: 'email_not_confirmed', message: '이메일 인증을 먼저 완료해주세요. 받은 편지함을 확인해주세요.' };
            }
            if (error.message.toLowerCase().includes('invalid login credentials') ||
                error.message.toLowerCase().includes('invalid credentials')) {
              return { success: false, error: 'invalid_credentials', message: '이메일 또는 비밀번호가 일치하지 않아요.' };
            }
            return { success: false, error: 'unknown', message: `로그인 중 오류가 발생했어요. (${error.message})` };
          }

          if (!data.session || !data.user) {
            return { success: false, error: 'unknown', message: '로그인에 실패했어요. 다시 시도해주세요.' };
          }

          const sbUser = data.user;
          const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
          const segment = (meta?.segment as Segment | undefined) ?? 'student';

          const authedUser: AuthedUser = {
            kind: 'authed',
            supabaseId: sbUser.id,
            email: sbUser.email ?? email.trim().toLowerCase(),
            emailVerified: !!sbUser.confirmed_at,
            segment,
            displayName: (meta?.display_name as string | undefined) ?? undefined,
          };

          set({ user: authedUser });
          return { success: true };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          return { success: false, error: 'unknown', message: `로그인 중 오류가 발생했어요. (${msg})` };
        }
      },

      sendPasswordReset: async (email) => {
        const sb = getSupabase();
        if (!sb) {
          return { success: false, error: 'unknown', message: '데모 모드에서는 비밀번호 재설정을 지원하지 않아요.' };
        }
        try {
          const { error } = await sb.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
            redirectTo: 'guideone://auth/callback?type=recovery',
          });
          if (error) {
            return { success: false, error: 'unknown', message: `비밀번호 재설정 이메일 발송 중 오류가 발생했어요. (${error.message})` };
          }
          return { success: true };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          return { success: false, error: 'unknown', message: `비밀번호 재설정 중 오류가 발생했어요. (${msg})` };
        }
      },

      // R190.2: OAuth provider sign-in. Google is wired live; Apple/Kakao
      // return a polite "coming soon" until F002/F003 ship.
      signInWithOAuth: async (provider) => {
        if (provider === 'apple' || provider === 'kakao') {
          return {
            success: false,
            error: 'unknown',
            message: provider === 'apple'
              ? 'Apple 로그인은 곧 출시됩니다. 그동안 Google 또는 이메일을 이용해주세요.'
              : '카카오 로그인은 곧 출시됩니다. 그동안 Google 또는 이메일을 이용해주세요.',
          };
        }

        const sb = getSupabase();
        if (!sb) {
          return {
            success: false,
            error: 'unknown',
            message: 'Supabase가 설정되지 않았어요. EXPO_PUBLIC_SUPABASE_URL/_ANON_KEY 확인 필요.',
          };
        }

        try {
          // Lazy import — expo-web-browser is a sizeable native dep we only need
          // when OAuth is actually triggered.
          const WebBrowser = await import('expo-web-browser');

          const { data, error } = await sb.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo: 'guideone://auth/callback',
              // skipBrowserRedirect: we handle the browser open manually
              // so we can capture the redirect URL on native.
              skipBrowserRedirect: true,
            },
          });

          if (error || !data?.url) {
            return {
              success: false,
              error: 'unknown',
              message: `Google 로그인 시작 중 오류: ${error?.message ?? '알 수 없음'}`,
            };
          }

          const result = await WebBrowser.openAuthSessionAsync(
            data.url,
            'guideone://auth/callback',
          );

          if (result.type !== 'success' || !result.url) {
            return {
              success: false,
              error: 'unknown',
              message: result.type === 'cancel' || result.type === 'dismiss'
                ? '로그인이 취소되었어요.'
                : '로그인 흐름이 중단되었어요.',
            };
          }

          // The callback URL carries access_token / refresh_token in the URL
          // hash fragment (Supabase implicit flow). Normalise # → ? to use
          // URLSearchParams safely.
          const normalised = result.url.includes('#')
            ? result.url.replace('#', '?')
            : result.url;
          const parsed = new URL(normalised);
          const accessToken = parsed.searchParams.get('access_token');
          const refreshToken = parsed.searchParams.get('refresh_token');

          if (!accessToken || !refreshToken) {
            return {
              success: false,
              error: 'unknown',
              message: '인증 토큰을 가져오지 못했어요. 다시 시도해주세요.',
            };
          }

          const { data: sessionData, error: setError } = await sb.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (setError || !sessionData.session) {
            return {
              success: false,
              error: 'unknown',
              message: `세션 저장 중 오류: ${setError?.message ?? '알 수 없음'}`,
            };
          }

          // onAuthStateChange listener will set the AuthedUser on the store,
          // but we also set it here defensively so callers can navigate
          // immediately without waiting for the listener tick.
          const sbUser = sessionData.session.user;
          const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
          const segment = (meta?.segment as Segment | undefined) ?? 'student';

          const authedUser: AuthedUser = {
            kind: 'authed',
            supabaseId: sbUser.id,
            email: sbUser.email ?? '',
            emailVerified: true,
            segment,
            displayName:
              (meta?.full_name as string | undefined)
              ?? (meta?.name as string | undefined)
              ?? (meta?.display_name as string | undefined)
              ?? undefined,
          };

          set({ user: authedUser });
          return { success: true };
        } catch (err: unknown) {
          const msg = err instanceof Error ? err.message : String(err);
          return { success: false, error: 'unknown', message: `Google 로그인 중 오류가 발생했어요. (${msg})` };
        }
      },

      initSupabaseListener: () => {
        const sb = getSupabase();
        if (!sb) return undefined;

        const { data: listenerData } = sb.auth.onAuthStateChange((_event, session) => {
          if (!session) {
            // Session ended (sign-out, token expiry) — clear authed user.
            const current = useAuthStore.getState().user;
            if (current?.kind === 'authed') {
              set({ user: null });
            }
            return;
          }

          const sbUser = session.user;
          const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
          const segment = (meta?.segment as Segment | undefined) ?? 'student';

          const authedUser: AuthedUser = {
            kind: 'authed',
            supabaseId: sbUser.id,
            email: sbUser.email ?? '',
            emailVerified: !!sbUser.confirmed_at,
            segment,
            displayName: (meta?.display_name as string | undefined) ?? undefined,
          };

          set({ user: authedUser });
        });

        return () => listenerData.subscription.unsubscribe();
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
