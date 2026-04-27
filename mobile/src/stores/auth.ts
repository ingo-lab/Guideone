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
  }) => void;
  signOut: () => void;
  setSegment: (segment: Segment) => void;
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
      setSegment: (segment) => {
        const u = get().user;
        if (u) set({ user: { ...u, segment } });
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
