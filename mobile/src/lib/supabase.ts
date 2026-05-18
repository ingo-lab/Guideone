/**
 * Supabase client singleton — R190 (F001 email auth wire).
 *
 * Lazy guard: if either env var is missing the client is null so Phase 0
 * demo mode keeps working with no Supabase dependency.
 *
 * Usage:
 *   import { supabase, requireSupabase } from '@/lib/supabase';
 *   // nullable client — check before use:
 *   if (supabase) { ... }
 *   // throws when env not set (use inside auth flows that need live Supabase):
 *   requireSupabase().auth.signUp(...)
 */

import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Supabase client — null when EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY not set.
 * Guest-mode and demo-mode paths must check for null before calling.
 */
export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_ANON_KEY
    ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false, // deep-link callback handled manually in app/auth/callback.tsx
        },
      })
    : null;

/**
 * requireSupabase — throws when env not configured.
 * Call inside auth flows that must connect to Supabase.
 */
export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.',
    );
  }
  return supabase;
}

/** Whether the Supabase client is configured and available. */
export const isSupabaseConfigured = supabase !== null;

/**
 * getSupabase — returns the Supabase client or null.
 * Prefer this over direct `supabase` import in code that needs to be
 * testable, since function calls are intercepted by jest.mock while
 * module-level constants are captured at evaluation time.
 */
export function getSupabase(): SupabaseClient | null {
  return supabase;
}
