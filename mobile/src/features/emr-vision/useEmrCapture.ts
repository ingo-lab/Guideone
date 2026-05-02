/**
 * useEmrCapture — camera permission + single-shot capture hook.
 *
 * Phase 0: stub that returns a synthetic CapturedImage so the rest of the
 * pipeline can be exercised without expo-camera installed.
 *
 * Phase 1: swap the body for `expo-camera` (requires `npx expo install
 * expo-camera`) — pseudocode at bottom of file.
 */

import { useCallback, useState } from 'react';

import type { CapturedImage } from './types';

export type PermissionStatus = 'unknown' | 'granted' | 'denied';

export interface UseEmrCaptureResult {
  permission: PermissionStatus;
  isCapturing: boolean;
  lastImage: CapturedImage | null;
  error: string | null;
  requestPermission: () => Promise<PermissionStatus>;
  capture: () => Promise<CapturedImage | null>;
  reset: () => void;
}

export function useEmrCapture(): UseEmrCaptureResult {
  const [permission, setPermission] = useState<PermissionStatus>('unknown');
  const [isCapturing, setIsCapturing] = useState(false);
  const [lastImage, setLastImage] = useState<CapturedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async (): Promise<PermissionStatus> => {
    // TODO(phase-1):
    //   import { useCameraPermissions } from 'expo-camera';
    //   const [perm, request] = useCameraPermissions();
    //   const next = perm?.granted ? 'granted' : (await request()).granted ? 'granted' : 'denied';
    const next: PermissionStatus = 'granted';
    setPermission(next);
    return next;
  }, []);

  const capture = useCallback(async (): Promise<CapturedImage | null> => {
    setError(null);
    setIsCapturing(true);
    try {
      if (permission !== 'granted') {
        const p = await requestPermission();
        if (p !== 'granted') {
          setError('카메라 권한이 거부되었습니다.');
          return null;
        }
      }

      // TODO(phase-1): real shutter via <CameraView ref> takePictureAsync({ base64: true, quality: 0.7 }).
      const fake: CapturedImage = {
        uri: 'mock://emr-capture/' + Date.now(),
        width: 1080,
        height: 1440,
        capturedAt: Date.now(),
      };
      setLastImage(fake);
      return fake;
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown capture error';
      setError(msg);
      return null;
    } finally {
      setIsCapturing(false);
    }
  }, [permission, requestPermission]);

  const reset = useCallback(() => {
    setLastImage(null);
    setError(null);
  }, []);

  return { permission, isCapturing, lastImage, error, requestPermission, capture, reset };
}
