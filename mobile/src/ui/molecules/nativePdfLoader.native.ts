/**
 * nativePdfLoader.native.ts — iOS/Android implementation.
 *
 * Metro picks this file for native targets via the `.native.ts` extension.
 * The web bundle picks `nativePdfLoader.ts` (no extension) which is a stub.
 *
 * `react-native-pdf` is a native module that requires linking via EAS Build
 * or `expo prebuild`. In Expo Go the require may throw because the native
 * code is not bundled — the try/catch returns null, and the caller falls
 * back to the external-app CTA.
 */

import type { ComponentType } from 'react';

export type RnPdfComponent = ComponentType<{
  source: { uri: string };
  style: object;
  trustAllCerts?: boolean;
}>;

/**
 * Native loader: returns the `react-native-pdf` default export when the
 * module is available, or `null` when running in an environment without
 * the linked native code (e.g. Expo Go before EAS Build).
 */
export function loadNativePdf(): RnPdfComponent | null {
  try {
    // reason: native module load deferred to runtime — dynamic require intentional.
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
    return (require('react-native-pdf') as { default: RnPdfComponent }).default;
  } catch {
    return null;
  }
}
