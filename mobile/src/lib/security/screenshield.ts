/**
 * screenshield — Layer 1 배경 화면 마스킹 (Background Screen Masking).
 *
 * 앱 스위처 스냅샷 + 미리보기에서 민감한 콘텐츠를 숨깁니다.
 *
 * Platform behaviour:
 *   iOS    : `applicationWillResignActive` → 반투명 overlay 렌더 (native FLAG 없음 → React overlay).
 *   Android: FLAG_SECURE via RN AppState + a native overlay (toggle 가능).
 *   Web    : `visibilitychange` / `pagehide` → modal overlay.
 *
 * User toggle: 기본 ON. 스크린리더 사용자를 위해 비활성화 가능 (설정 > 보안).
 *
 * 사용법:
 *   1. useScreenShield() — 컴포넌트에서 hook 호출 (AppState 구독).
 *   2. <ScreenShieldOverlay /> — app/_layout.tsx 최상위에 렌더.
 *
 * Phase 0: FLAG_SECURE native bridge 없이 React overlay로 구현.
 * Phase 1: expo-modules FLAG_SECURE bridge 추가 예정.
 */

import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus, Platform } from 'react-native';
import { create } from 'zustand';

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface ScreenShieldState {
  /** 화면 마스킹 기능 자체의 활성 여부 (사용자 toggle). */
  enabled: boolean;
  /** 현재 overlay 가 노출돼야 하는지 여부 (AppState 에 의해 set). */
  obscured: boolean;
  setEnabled: (v: boolean) => void;
  setObscured: (v: boolean) => void;
}

export const useScreenShieldStore = create<ScreenShieldState>()((set) => ({
  enabled: true,
  obscured: false,
  setEnabled: (enabled) => set({ enabled }),
  setObscured: (obscured) => set({ obscured }),
}));

// ---------------------------------------------------------------------------
// Hook — AppState / visibilitychange listener
// ---------------------------------------------------------------------------

/**
 * useScreenShield — 앱 최상위에 한 번만 마운트.
 * AppState 변경 or document visibilitychange 를 감지해 obscured 를 flip.
 */
export function useScreenShield() {
  const setObscured = useScreenShieldStore((s) => s.setObscured);
  const enabled = useScreenShieldStore((s) => s.enabled);
  const prevStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    if (!enabled) {
      setObscured(false);
      return;
    }

    if (Platform.OS === 'web') {
      // Web: visibilitychange + pagehide
      const handleVisibility = () => {
        setObscured(document.visibilityState === 'hidden');
      };
      const handlePageHide = () => setObscured(true);
      const handlePageShow = () => setObscured(false);

      document.addEventListener('visibilitychange', handleVisibility);
      window.addEventListener('pagehide', handlePageHide);
      window.addEventListener('pageshow', handlePageShow);
      return () => {
        document.removeEventListener('visibilitychange', handleVisibility);
        window.removeEventListener('pagehide', handlePageHide);
        window.removeEventListener('pageshow', handlePageShow);
      };
    }

    // Native: AppState
    const sub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      const wasActive = prevStateRef.current === 'active';
      const goingBackground =
        nextState === 'background' || nextState === 'inactive';
      const comingForeground = nextState === 'active';

      if (wasActive && goingBackground) setObscured(true);
      if (comingForeground) setObscured(false);

      prevStateRef.current = nextState;
    });

    return () => sub.remove();
  }, [enabled, setObscured]);
}
