/**
 * RS01 — Universal Resource Sharing service
 *
 * Handles ALL content types: guideline, tip, paper, score, drug, protocol,
 * checklist, collection.
 *
 * Deep link scheme: guideone://content/{type}/{id}
 * Web fallback:     https://guideone.app/share/{type}/{id}
 *
 * Copyright guard: payload contains ONLY metadata + deep link.
 * Body content is NEVER included (저작권 가드 — ingo_clinical spec §1.1).
 * SaMD guard: F250 — no action verbs (처방/권고/시행/투여) in any formatted output.
 *
 * No new native dependencies — uses react-native Share API (built-in).
 * Clipboard: uses react-native built-in Clipboard for native, navigator.clipboard for web.
 */

import { Platform, Share } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ShareableContentType =
  | 'guideline'   // 가이드라인 카드
  | 'tip'         // 임상 팁
  | 'paper'       // PubMed 논문
  | 'score'       // 점수 계산기 결과
  | 'drug'        // 약물 용량 계산기 결과
  | 'protocol'    // 당직 프로토콜
  | 'checklist'   // 케이스 발표 / 저널클럽
  | 'collection'; // 공유 컬렉션 (Phase 1)

export interface SharePayload {
  type: ShareableContentType;
  id: string;
  titleKo: string;
  /** 1-2 line Korean summary — no action verbs. */
  summary: string;
  deepLink: string;       // guideone://content/{type}/{id}
  webFallback: string;    // https://guideone.app/share/{type}/{id}
}

export interface ShareOutcome {
  success: boolean;
  method: 'os' | 'clipboard' | 'qr' | 'error';
}

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

const DEEP_LINK_SCHEME = 'guideone://content';
const WEB_FALLBACK_BASE = 'https://guideone.app/share';

export function buildSharePayload(
  type: ShareableContentType,
  id: string,
  titleKo: string,
  summary: string,
): SharePayload {
  return {
    type,
    id,
    titleKo,
    summary,
    deepLink: `${DEEP_LINK_SCHEME}/${type}/${id}`,
    webFallback: `${WEB_FALLBACK_BASE}/${type}/${id}`,
  };
}

/**
 * Formats payload as clipboard-ready Korean text.
 *
 * F250 guard: summary is supplied by caller; this formatter adds no action verbs.
 */
export function formatForClipboard(payload: SharePayload): string {
  const lines: string[] = [];
  lines.push(`[GuideOne] ${payload.titleKo}`);
  lines.push(payload.summary);
  lines.push(payload.deepLink);
  lines.push(payload.webFallback);
  lines.push('— GuideOne 임상진료지침 앱');
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// OS share (react-native built-in)
// ---------------------------------------------------------------------------

/**
 * Invokes the native OS share sheet / intent picker.
 * Never throws — errors are caught and returned as { success: false }.
 */
export async function shareViaOS(payload: SharePayload): Promise<ShareOutcome> {
  const text = formatForClipboard(payload);
  const title = payload.titleKo;

  if (Platform.OS !== 'web') {
    try {
      const result = await Share.share(
        {
          title,
          message: text,
          url: payload.webFallback,
        },
        { dialogTitle: `${title} 공유` },
      );
      if (result.action === Share.sharedAction) {
        return { success: true, method: 'os' };
      }
      return { success: false, method: 'os' };
    } catch {
      return { success: false, method: 'error' };
    }
  }

  // Web — navigator.share or fallback
  const nav = typeof navigator !== 'undefined' ? navigator : null;
  if (nav && typeof (nav as Navigator & { share?: unknown }).share === 'function') {
    try {
      await (nav as Navigator).share({
        title,
        text,
        url: payload.webFallback,
      });
      return { success: true, method: 'os' };
    } catch {
      // User cancelled — fall through
    }
  }

  return { success: false, method: 'error' };
}

// ---------------------------------------------------------------------------
// Clipboard copy
// ---------------------------------------------------------------------------

/**
 * Copies the formatted payload to the clipboard.
 *
 * Native (iOS/Android): uses react-native's Clipboard module.
 * Web: uses navigator.clipboard.
 *
 * Never throws.
 */
export async function copyToClipboard(payload: SharePayload): Promise<ShareOutcome> {
  const text = formatForClipboard(payload);

  if (Platform.OS !== 'web') {
    try {
      // react-native Clipboard is still available in RN 0.76 as a built-in.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const RN = require('react-native') as typeof import('react-native');
      if (RN.Clipboard?.setString) {
        RN.Clipboard.setString(text);
        return { success: true, method: 'clipboard' };
      }
      return { success: false, method: 'error' };
    } catch {
      return { success: false, method: 'error' };
    }
  }

  // Web path
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      return { success: true, method: 'clipboard' };
    }
    return { success: false, method: 'error' };
  } catch {
    return { success: false, method: 'error' };
  }
}
