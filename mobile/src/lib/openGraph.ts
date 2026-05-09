/**
 * KR02 — Open Graph meta tag injection (web-only)
 *
 * On native platforms this module is a graceful no-op.
 *
 * On web, inject OG tags into <head> so that KakaoTalk link previews show:
 *   og:title       — card title
 *   og:description — society + year + type
 *   og:url         — canonical public URL
 *   og:type        — "article"
 *   og:image       — placeholder (deferred; SSR required for true OG)
 *
 * Expo Router v3+ (SDK 52+) ships <Head> from expo-router/head for the web
 * build. For screens that use this helper, import <OGHead> and render it
 * inside the component tree — Expo Router will hoist it into <head>.
 *
 * IMPORTANT LIMITATION:
 *   Client-side-only injection (CSR) means crawlers / Kakao preview bot
 *   that do NOT execute JS will see the static fallback tags from
 *   app/+html.tsx. True bot-readable OG tags require SSR / edge functions,
 *   which is deferred to Phase 1.
 *   → For Phase 0 / 1: the link URL itself still resolves in Kakao chat,
 *     and the Kakao share API (Path 2, future KR03) sets card fields directly.
 *
 * TODO (Phase 1):
 *   - Add Cloudflare Worker or Expo Router SSR route to serve OG tags
 *     server-side for /cards/[id], /scores/[code], /calc/[code].
 *   - Use expo-router `generateStaticParams` for pre-rendered OG pages.
 */

import { Platform } from 'react-native';

export interface OGMeta {
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
}

/**
 * Builds the OG description string from share options fields.
 * Used both in <OGHead> and as the og:description fallback.
 */
export function buildOGDescription(opts: {
  societyName?: string;
  publicationYear?: number;
  type: string;
}): string {
  const parts: string[] = [];
  if (opts.societyName) parts.push(opts.societyName);
  if (opts.publicationYear) parts.push(String(opts.publicationYear));
  const typeLabel: Record<string, string> = {
    card: '임상카드',
    score: '점수계산기',
    calc: '공식계산기',
    guideline: '가이드라인',
    checklist: '체크리스트',
  };
  parts.push(typeLabel[opts.type] ?? opts.type);
  parts.push('· 교육·참고용');
  return parts.join(' ');
}

/**
 * Injects OG meta tags into document.head on the web platform.
 * No-op on native (iOS / Android).
 *
 * Note: prefer the React <OGHead> component when possible; call this
 * imperatively only from non-component contexts (e.g. route loaders).
 */
export function injectOGTags(meta: OGMeta): void {
  if (Platform.OS !== 'web') return;
  if (typeof document === 'undefined') return;

  const set = (property: string, content: string) => {
    let el = document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', property);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  set('og:title', meta.title);
  set('og:description', meta.description);
  set('og:url', meta.url);
  set('og:type', 'article');
  if (meta.imageUrl) {
    set('og:image', meta.imageUrl);
  }

  // Also update <title> for browser tab
  if (document.title !== meta.title) {
    document.title = `${meta.title} — GuideOne`;
  }
}
