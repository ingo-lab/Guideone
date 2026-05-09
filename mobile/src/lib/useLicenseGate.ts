/**
 * HM01 — License Gate hook
 *
 * Checks whether the current user's license tier meets the required minimum.
 * Used by workspace, paging, handoff, and any Sprint-2 feature gated behind
 * a verified tier.
 *
 * Tier hierarchy (ascending privilege):
 *   visitor < student < physician
 *
 * "physician implies student" — a physician user satisfies a student gate.
 */

import { useAuthStore } from '@/stores/auth';
import type { LicenseTier } from '@/stores/auth';

const TIER_RANK: Record<LicenseTier, number> = {
  visitor: 0,
  student: 1,
  physician: 2,
};

export interface LicenseGateResult {
  /** True when the user's current tier is >= the required tier. */
  hasAccess: boolean;
  /** The user's resolved tier (defaults to 'visitor' when unauthenticated). */
  currentTier: LicenseTier;
  /** Route to the upgrade screen — pass to router.push() in the gated screen. */
  upgradeUrl: '/profile/license';
}

/**
 * Returns whether the current user satisfies the required license tier.
 *
 * @param requiredTier - Minimum tier needed ('student' or 'physician').
 *
 * @example
 * const { hasAccess, upgradeUrl } = useLicenseGate('physician');
 * if (!hasAccess) return router.push(upgradeUrl);
 */
export function useLicenseGate(
  requiredTier: 'student' | 'physician',
): LicenseGateResult {
  const user = useAuthStore((s) => s.user);
  const currentTier: LicenseTier = user?.licenseTier ?? 'visitor';

  const hasAccess = TIER_RANK[currentTier] >= TIER_RANK[requiredTier];

  return {
    hasAccess,
    currentTier,
    upgradeUrl: '/profile/license',
  };
}
