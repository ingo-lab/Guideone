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
    },
  ),
);
