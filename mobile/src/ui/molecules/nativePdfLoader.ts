/**
 * nativePdfLoader.ts — web fallback.
 *
 * Metro resolves this file for the web platform (no `.native` extension).
 * Web uses `pdfjs-dist` directly in `PdfViewer.tsx`, so we return null here.
 *
 * The native (iOS / Android) bundle picks `nativePdfLoader.native.ts` instead,
 * which performs the actual `require('react-native-pdf')`.
 *
 * Why split? `react-native-pdf` pulls in `react-native-blob-util`,
 * `deprecated-react-native-prop-types`, and `crypto-js` as transitive deps.
 * A plain `require('react-native-pdf')` inside try/catch is still statically
 * analysed by Metro and dragged into every bundle — including web — which
 * fails because `react-native-blob-util` is native-only.
 *
 * The Platform extension pattern (`.native.ts` vs no-extension) is the
 * idiomatic React Native way to keep web bundles free of native-only deps.
 */

import type { ComponentType } from 'react';

export type RnPdfComponent = ComponentType<{
  source: { uri: string };
  style: object;
  trustAllCerts?: boolean;
}>;

/** Web stub: always returns null so callers fall back to the external CTA. */
export function loadNativePdf(): RnPdfComponent | null {
  return null;
}
