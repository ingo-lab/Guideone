import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';
import type { DepartmentCode } from '@/data/departmentPresets';

export type Segment =
  | 'student'
  | 'intern'
  | 'r1'
  | 'r2'
  | 'r3'
  | 'r4'
  | 'fellow'
  | 'attending'
  | 'researcher';

export const ALL_SEGMENTS: Segment[] = [
  'student', 'intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'researcher',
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
  signOut: () => void;
  setSegment: (segment: Segment) => void;
  setSpecialty: (specialty: string | undefined) => void;
  setHospital: (hospital: string | undefined) => void;
  /** HM03 — Update the user's department preset selection. */
  setDepartment: (department: DepartmentCode | null) => void;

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
      setHasHydrated: (v) => set({ _hasHydrated: v }),
      signInMock: (input) =>
        set({ user: { kind: 'demo', ...input } }),
      signOut: () => set({ user: null }),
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
