/**
 * KR02 — Share helper library
 *
 * Builds a human-readable share message and dispatches it via:
 *   - Native: React Native built-in Share.share() → OS share sheet / intent picker
 *   - Web: navigator.share() if available, else clipboard copy
 *
 * Copyright guard: share message includes ONLY metadata + deep link.
 * Body content is NEVER included (저작권 가드 — ingo_clinical spec §1.1).
 * SaMD guard: no action verbs (처방/권고/시행/투여) in message copy.
 */

import { Platform, Share } from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ShareCardOptions {
  /** Content type — determines URL path segment. */
  type: 'card' | 'score' | 'calc' | 'guideline' | 'checklist';
  /** Content item's own ID / code. */
  id: string;
  /** Human-readable Korean title. */
  title: string;
  /** Publishing society name in Korean. */
  societyName?: string;
  /** Four-digit publication year. */
  publicationYear?: number;
  /** Recommendation grade string (e.g. "Class I"). */
  recommendationGrade?: string;
  /**
   * Fully-qualified public URL.
   * Defaults to https://guideone.pages.dev/{type}/{id}.
   */
  url?: string;
}

export interface ShareResult {
  success: boolean;
  /** 'native' | 'navigator.share' | 'clipboard' | 'error' */
  method?: string;
}

// ---------------------------------------------------------------------------
// URL builder
// ---------------------------------------------------------------------------

const BASE_URL = 'https://guideone.pages.dev';

export function buildShareUrl(type: ShareCardOptions['type'], id: string): string {
  return `${BASE_URL}/${type}/${id}`;
}

// ---------------------------------------------------------------------------
// Message builder
// ---------------------------------------------------------------------------

/**
 * Constructs the share text. Only metadata + deep link — no body content.
 *
 * SaMD copy guards:
 *   - No action verbs: 처방 / 권고 / 시행 / 투여
 *   - Disclaimer footer required on every share
 */
export function buildShareMessage(opts: ShareCardOptions): string {
  const url = opts.url ?? buildShareUrl(opts.type, opts.id);

  const lines: string[] = [];

  lines.push(`[${opts.title}]`);

  if (opts.societyName || opts.publicationYear) {
    const parts: string[] = [];
    if (opts.societyName) parts.push(opts.societyName);
    if (opts.publicationYear) parts.push(String(opts.publicationYear));
    lines.push(parts.join(' '));
  }

  if (opts.recommendationGrade) {
    lines.push(opts.recommendationGrade);
  }

  lines.push('');
  lines.push('GuideOne 에서 보기:');
  lines.push(url);
  lines.push('');
  lines.push('교육·참고용 · 진료 판단은 의료진 책임');

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Core share function
// ---------------------------------------------------------------------------

/**
 * Triggers the OS share sheet (native) or navigator.share / clipboard (web).
 *
 * Never throws — errors are caught and returned as { success: false }.
 */
export async function shareCard(opts: ShareCardOptions): Promise<ShareResult> {
  const url = opts.url ?? buildShareUrl(opts.type, opts.id);
  const message = buildShareMessage(opts);
  const title = opts.title;

  // Native path (iOS / Android)
  if (Platform.OS !== 'web') {
    try {
      const result = await Share.share(
        {
          title,
          message,
          // iOS prefers `url` separate from `message`; Android ignores it
          url,
        },
        {
          // iOS: exclude AirDrop / Mail if caller wants quick intent
          // (left at default to include all apps incl. KakaoTalk)
          dialogTitle: `${title} 공유`,
        },
      );

      if (result.action === Share.sharedAction) {
        return { success: true, method: 'native' };
      }
      // user dismissed
      return { success: false, method: 'native' };
    } catch {
      return { success: false, method: 'error' };
    }
  }

  // Web path
  const nav = typeof navigator !== 'undefined' ? navigator : null;

  if (nav && typeof (nav as Navigator & { share?: unknown }).share === 'function') {
    try {
      await (nav as Navigator).share({ title, text: message, url });
      return { success: true, method: 'navigator.share' };
    } catch {
      // User cancelled or not allowed — fall through to clipboard
    }
  }

  // Clipboard fallback
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(`${message}\n${url}`);
      return { success: true, method: 'clipboard' };
    }
    return { success: false, method: 'error' };
  } catch {
    return { success: false, method: 'error' };
  }
}
