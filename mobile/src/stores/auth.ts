import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { secureStorage } from '@/lib/secureStorage';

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
}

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
  }) => void;
  signOut: () => void;
  setSegment: (segment: Segment) => void;
  setSpecialty: (specialty: string | undefined) => void;
  setHospital: (hospital: string | undefined) => void;
}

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
    }),
    {
      name: 'go.auth',
      storage: createJSONStorage(() => secureStorage),
      version: 1,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
