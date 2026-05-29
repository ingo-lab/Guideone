/**
 * supabase.ts — Dual-mode Supabase client
 *
 * Phase 0 (demo): EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY
 *   not set → isSupabaseConfigured === false, supabase === null.
 *   All auth calls fall back to local secureStorage demo mode.
 *
 * Phase 1 (production): env vars present → real Supabase client with
 *   expo-secure-store token persistence on native, localStorage on web.
 *
 * Token storage rule (Rule C): NEVER AsyncStorage for auth tokens.
 *   Native: expo-secure-store (iOS Keychain / Android Keystore)
 *   Web: localStorage (acceptable for web SPA in Phase 1)
 */

import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Config — resolved from EXPO_PUBLIC_* env vars at bundle time
// ---------------------------------------------------------------------------

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * True when both EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY
 * are non-empty at bundle time.  Feature-gate every Supabase call behind this.
 */
export const isSupabaseConfigured: boolean = Boolean(supabaseUrl && supabaseAnonKey);

// ---------------------------------------------------------------------------
// Storage adapters
// ---------------------------------------------------------------------------

/**
 * Native storage adapter — expo-secure-store (iOS Keychain / Android Keystore).
 * Satisfies the GoTrue AsyncStorage interface.
 */
const ExpoSecureStoreAdapter = {
  getItem: (key: string): Promise<string | null> =>
    SecureStore.getItemAsync(key),
  setItem: (key: string, value: string): Promise<void> =>
    SecureStore.setItemAsync(key, value),
  removeItem: (key: string): Promise<void> =>
    SecureStore.deleteItemAsync(key),
};

/**
 * Web fallback — localStorage.
 * Acceptable for Phase 1 web SPA; do not use on native (SecureStore above).
 */
const WebStorageAdapter = {
  getItem: (key: string): Promise<string | null> =>
    Promise.resolve(
      typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null,
    ),
  setItem: (key: string, value: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
    return Promise.resolve();
  },
  removeItem: (key: string): Promise<void> => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
    return Promise.resolve();
  },
};

// ---------------------------------------------------------------------------
// Client — null in demo mode, real client in Phase 1
// ---------------------------------------------------------------------------

/**
 * Supabase client — null when env vars are missing (Phase 0 demo).
 * Always null-check before calling: `if (supabase) { ... }` or
 * use the `isSupabaseConfigured` guard.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: Platform.OS === 'web' ? WebStorageAdapter : ExpoSecureStoreAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    })
  : null;
