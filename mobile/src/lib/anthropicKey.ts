/**
 * anthropicKey — secure get/set/clear for the user-supplied Anthropic API key.
 *
 * Native: expo-secure-store (Keychain / Keystore).
 * Web: AsyncStorage fallback (browsers don't have native keychain access).
 *
 * The key is only ever read in-memory at call sites that need to send it
 * directly to api.anthropic.com. Never log or telemetry the value.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const KEY = 'guideone.anthropic.api_key';

// Lazy import — expo-secure-store is unavailable on web.
async function getSecureStore() {
  if (Platform.OS === 'web') return null;
  try {
    const mod = await import('expo-secure-store');
    return mod;
  } catch {
    return null;
  }
}

export async function getAnthropicKey(): Promise<string | null> {
  const ss = await getSecureStore();
  if (ss) {
    try {
      const v = await ss.getItemAsync(KEY);
      return v || null;
    } catch {
      return null;
    }
  }
  try {
    const v = await AsyncStorage.getItem(KEY);
    return v || null;
  } catch {
    return null;
  }
}

export async function setAnthropicKey(key: string): Promise<void> {
  const trimmed = key.trim();
  const ss = await getSecureStore();
  if (ss) {
    await ss.setItemAsync(KEY, trimmed);
    return;
  }
  await AsyncStorage.setItem(KEY, trimmed);
}

export async function clearAnthropicKey(): Promise<void> {
  const ss = await getSecureStore();
  if (ss) {
    try {
      await ss.deleteItemAsync(KEY);
    } catch {
      /* noop */
    }
    return;
  }
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    /* noop */
  }
}

/** Mask a key for display: show only last 4 chars. */
export function maskKey(key: string | null | undefined): string {
  if (!key) return '';
  if (key.length <= 4) return '••••';
  return '••••' + key.slice(-4);
}
