import * as SecureStore from 'expo-secure-store';
import type { StateStorage } from 'zustand/middleware';

/**
 * StateStorage wrapper around expo-secure-store so Zustand `persist`
 * can transparently use the iOS Keychain / Android Keystore.
 *
 * Used for tokens and any auth-flavored state. Other persisted state
 * (theme, language, onboarding flags) goes through AsyncStorage.
 */
export const secureStorage: StateStorage = {
  getItem: async (name) => {
    const v = await SecureStore.getItemAsync(name);
    return v ?? null;
  },
  setItem: async (name, value) => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name) => {
    await SecureStore.deleteItemAsync(name);
  },
};
