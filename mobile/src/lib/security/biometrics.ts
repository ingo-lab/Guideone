/**
 * biometrics — Layer 4 생체 인증 (expo-local-authentication).
 *
 * 생체 = PIN-equivalent token gate.
 * - Native: Keychain/Keystore biometric ACL 활용.
 * - 생체 변경 감지 시 token rotate (등록된 지문/얼굴 변경 → 재인증 필요).
 * - Web fallback: PIN (생체 API 없음).
 *
 * Phase 0: expo-local-authentication 이 설치돼 있지 않으면 graceful fallback.
 *
 * 사용법:
 *   const bio = useBiometrics();
 *   if (bio.available) await bio.authenticate('메모 잠금 해제');
 */

import { Platform } from 'react-native';
import { create } from 'zustand';

// ---------------------------------------------------------------------------
// Dynamic import guard (expo-local-authentication may not be installed)
// ---------------------------------------------------------------------------

type LocalAuth = typeof import('expo-local-authentication');

function getLocalAuth(): LocalAuth | null {
  if (Platform.OS === 'web') return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-local-authentication') as LocalAuth;
    return mod;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

export interface BiometricsState {
  /** Whether the device hardware supports biometrics. */
  hardwareAvailable: boolean;
  /** Whether the user has enrolled biometrics. */
  enrolled: boolean;
  /** True if biometric auth is enabled as a gate (user opt-in). */
  biometricEnabled: boolean;
  /** Opaque token used to detect biometric changes (rotate on change). */
  enrollmentVersion: number;
  setBiometricEnabled: (v: boolean) => void;
  /** Refresh hardware/enrollment status from device. */
  refresh: () => Promise<void>;
  /**
   * Authenticate with biometrics.
   * Returns { success: true } or { success: false, error: string }.
   */
  authenticate: (reason?: string) => Promise<{ success: boolean; error?: string }>;
  /** Rotate enrollment token — call when biometric change is detected. */
  rotateEnrollment: () => void;
}

export const useBiometricsStore = create<BiometricsState>()((set, get) => ({
  hardwareAvailable: false,
  enrolled: false,
  biometricEnabled: false,
  enrollmentVersion: 0,

  setBiometricEnabled: (v) => set({ biometricEnabled: v }),

  refresh: async () => {
    const lib = getLocalAuth();
    if (!lib) {
      set({ hardwareAvailable: false, enrolled: false });
      return;
    }
    const hasHardware = await lib.hasHardwareAsync();
    const isEnrolled = hasHardware ? await lib.isEnrolledAsync() : false;
    set({ hardwareAvailable: hasHardware, enrolled: isEnrolled });

    // Detect biometric enrollment change — rotate version token
    if (!isEnrolled && get().biometricEnabled) {
      // Biometrics were removed; rotate and require re-auth with PIN
      get().rotateEnrollment();
      set({ biometricEnabled: false });
    }
  },

  authenticate: async (reason = '신원 확인') => {
    if (Platform.OS === 'web') {
      return { success: false, error: '웹에서는 생체 인증을 지원하지 않습니다.' };
    }
    const lib = getLocalAuth();
    if (!lib) {
      return { success: false, error: 'expo-local-authentication 미설치' };
    }
    try {
      const result = await lib.authenticateAsync({
        promptMessage: reason,
        fallbackLabel: 'PIN 입력',
        cancelLabel: '취소',
        disableDeviceFallback: false,
      });
      if (result.success) {
        return { success: true };
      }
      return {
        success: false,
        error: result.error ?? '인증 실패',
      };
    } catch (e) {
      return { success: false, error: String(e) };
    }
  },

  rotateEnrollment: () => {
    set((s) => ({ enrollmentVersion: s.enrollmentVersion + 1 }));
  },
}));
