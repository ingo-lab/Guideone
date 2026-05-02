import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

/**
 * StateStorage wrapper around expo-secure-store so Zustand `persist`
 * can transparently use the iOS Keychain / Android Keystore.
 *
 * Used for tokens and any auth-flavored state. Other persisted state
 * (theme, language, onboarding flags) goes through AsyncStorage.
 *
 * Round 38 fix — expo-secure-store 는 web 에서 throw 함. SDK 54 의 web
 * stub 도 setItemAsync 에서 'not supported' 에러를 발생시켜 hydration
 * 단계에서 silent crash → React 가 mount 안 됨. web 일 때는 AsyncStorage
 * (= localStorage) 로 fallback. 데모/Phase 0 한정 — production token 보관
 * 은 native 만 (web 빌드는 별도 보안 검토).
 */
export const secureStorage: StateStorage =
  Platform.OS === 'web'
    ? {
        getItem: (name) => AsyncStorage.getItem(name),
        setItem: (name, value) => AsyncStorage.setItem(name, value),
        removeItem: (name) => AsyncStorage.removeItem(name),
      }
    : {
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
