/**
 * KR01 — Primary CTA data
 *
 * Toss/배민 style 1-tap big CTA per department. Each department maps to a
 * single high-confidence action that its users perform most often. The CTA
 * renders on the home screen just below the greeting, occupying the full
 * width so there is no ambiguity about the "next tap".
 *
 * Design rationale:
 *   - Korean super-app pattern: one screen = one decision.
 *   - ER users: fastest path to a patient lookup (5-second lookup).
 *   - Students: study mode is the default intent.
 *   - All CTAs link to existing expo-router routes — no new routes added.
 *
 * href validity:
 *   All hrefs MUST exist in the valid route set documented in
 *   mobile/src/data/departmentPresets.ts. Adding a new href requires adding
 *   the route to VALID_ROUTE_PREFIXES in the test file as well.
 */

import type { DepartmentCode } from '@/data/departmentPresets';
import type { Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CTAVariant = 'urgent' | 'primary' | 'study';

export interface PrimaryCTA {
  /** Main action label — short imperative phrase in Korean (≤ 10 chars). */
  title: string;
  /** Supporting context line below the title (optional). */
  subtitle?: string;
  /** Single emoji icon. */
  icon: string;
  /** Expo-router path — must be a registered route. */
  href: string;
  /** Visual variant that controls background color + typography weight. */
  variant: CTAVariant;
}

// ---------------------------------------------------------------------------
// 9 Department CTAs
// ---------------------------------------------------------------------------

export const CTAS_BY_DEPARTMENT: Record<DepartmentCode, PrimaryCTA> = {
  er: {
    title: '지금 환자 보기',
    subtitle: '응급실 5초 룩업',
    icon: '🩺',
    href: '/search',
    variant: 'urgent',
  },
  im: {
    title: '재진 체크리스트',
    subtitle: '만성질환 follow-up',
    icon: '📋',
    href: '/checklist',
    variant: 'primary',
  },
  sx: {
    title: '수술 indication 검색',
    subtitle: '술전·술후',
    icon: '🔪',
    href: '/search?cat=surgery',
    variant: 'primary',
  },
  peds: {
    title: '소아 dose 계산',
    subtitle: '체중 기반 dose',
    icon: '👶',
    href: '/calc',
    variant: 'primary',
  },
  anesth: {
    title: '술전 평가',
    subtitle: '체크리스트',
    icon: '💉',
    href: '/checklist',
    variant: 'primary',
  },
  psych: {
    title: '정신과 가이드',
    subtitle: 'DSM-5 + 약물',
    icon: '🧠',
    href: '/(tabs)/guidelines',
    variant: 'primary',
  },
  fm: {
    title: '재진 체크리스트',
    subtitle: '외래 5분 카드',
    icon: '📋',
    href: '/checklist',
    variant: 'primary',
  },
  intern: {
    title: '응급 1-pager',
    subtitle: 'STEMI · sepsis · AKI',
    icon: '⚡',
    href: '/search?cat=emergency',
    variant: 'urgent',
  },
  student: {
    title: '오늘의 SR 카드',
    subtitle: 'KMLE prep',
    icon: '📚',
    href: '/(tabs)/learn',
    variant: 'study',
  },
  researcher: {
    title: '연구 모드',
    subtitle: 'PubMed · evidence · IF',
    icon: '🔬',
    href: '/research',
    variant: 'study',
  },
  attending: {
    title: '회진 모드',
    subtitle: '환자별 카드 · 점수 · 메모',
    icon: '📋',
    href: '/rounds/start',
    variant: 'primary',
  },
};

// ---------------------------------------------------------------------------
// Visitor / no-department fallback
// ---------------------------------------------------------------------------

export const VISITOR_CTA: PrimaryCTA = {
  title: '둘러보기',
  subtitle: '검색·카드·계산기 자유',
  icon: '👀',
  href: '/search',
  variant: 'primary',
};

// ---------------------------------------------------------------------------
// Resolver
// ---------------------------------------------------------------------------

/**
 * Returns the appropriate PrimaryCTA for the user.
 *
 * @param department - The user's selected DepartmentCode, or null/undefined for visitor.
 * @param _segment   - Reserved for future segment-level overrides (not yet used).
 */
export function resolveCTA(
  department: DepartmentCode | null | undefined,
  _segment?: Segment,
): PrimaryCTA {
  if (!department) return VISITOR_CTA;
  return CTAS_BY_DEPARTMENT[department];
}

// ---------------------------------------------------------------------------
// Style helpers — exported so BigPrimaryCTA.tsx and tests can reference them
// without duplicating the mapping.
// ---------------------------------------------------------------------------

/** Returns NativeWind background class(es) for the given variant. */
export function ctaBgClass(variant: CTAVariant): string {
  switch (variant) {
    case 'urgent':
      return 'bg-rose-600';
    case 'study':
      return 'bg-violet-600';
    case 'primary':
    default:
      return 'bg-accent-500';
  }
}

/** Returns the active/pressed background class for the given variant. */
export function ctaActiveBgClass(variant: CTAVariant): string {
  switch (variant) {
    case 'urgent':
      return 'active:bg-rose-700';
    case 'study':
      return 'active:bg-violet-700';
    case 'primary':
    default:
      return 'active:bg-accent-600';
  }
}
