/**
 * supabase.ts — dual-mode client tests (F001 / F002 / F003)
 *
 * Phase 0 contract:
 *   - isSupabaseConfigured === false when env vars are absent
 *   - supabase client is null in demo mode
 *
 * Phase 1 contract (verified via env-var injection at module load time):
 *   - isSupabaseConfigured === true when both vars are non-empty
 *   - supabase client is a real SupabaseClient instance
 *
 * NOTE: @supabase/supabase-js createClient() is mocked so no real network
 * calls happen.  expo-secure-store is mocked in jest.setup.ts.
 */

// ---------------------------------------------------------------------------
// Mock @supabase/supabase-js before importing the module under test
// ---------------------------------------------------------------------------

const mockSupabaseInstance = {
  auth: {
    signUp: jest.fn(),
    signInWithPassword: jest.fn(),
    signOut: jest.fn(),
    signInWithOAuth: jest.fn(),
    onAuthStateChange: jest.fn(),
    getSession: jest.fn(),
  },
  _isMockClient: true,
};

jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => mockSupabaseInstance),
}));

// react-native-url-polyfill is a side-effect import — suppress it
jest.mock('react-native-url-polyfill/auto', () => {});

// ---------------------------------------------------------------------------
// Tests — Phase 0 (no env vars)
// ---------------------------------------------------------------------------

describe('supabase client — Phase 0 (demo mode, no env vars)', () => {
  let isSupabaseConfigured: boolean;
  let supabase: unknown;

  beforeAll(() => {
    // Ensure env vars are absent for this suite
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@/lib/supabase') as typeof import('@/lib/supabase');
    isSupabaseConfigured = mod.isSupabaseConfigured;
    supabase = mod.supabase;
  });

  test('isSupabaseConfigured is false when both env vars are empty', () => {
    expect(isSupabaseConfigured).toBe(false);
  });

  test('supabase client is null in demo mode', () => {
    expect(supabase).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Tests — isSupabaseConfigured flag logic (unit)
// ---------------------------------------------------------------------------

describe('isSupabaseConfigured — flag logic', () => {
  afterEach(() => {
    jest.resetModules();
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  });

  test('returns false when only URL is set', () => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { isSupabaseConfigured: val } = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(val).toBe(false);
  });

  test('returns false when only anon key is set', () => {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiJ9.test';
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { isSupabaseConfigured: val } = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(val).toBe(false);
  });

  test('returns true when both URL and anon key are non-empty', () => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiJ9.test';
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { isSupabaseConfigured: val } = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(val).toBe(true);
  });

  test('supabase client is non-null when both vars are present', () => {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiJ9.test';
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { supabase: client } = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(client).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Tests — module exports shape
// ---------------------------------------------------------------------------

describe('supabase module — exported types', () => {
  beforeAll(() => {
    delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    jest.resetModules();
  });

  test('exports isSupabaseConfigured as a boolean', () => {
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@/lib/supabase') as typeof import('@/lib/supabase');
    expect(typeof mod.isSupabaseConfigured).toBe('boolean');
  });

  test('supabase export is either null or an object (never undefined)', () => {
    jest.resetModules();
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@/lib/supabase') as typeof import('@/lib/supabase');
    // Must be explicitly null in demo mode, never undefined
    const val = mod.supabase;
    expect(val === null || typeof val === 'object').toBe(true);
  });
});
