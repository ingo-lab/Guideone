/**
 * HM02 — useHospitalConfig hook
 *
 * Thin wrapper over useHospitalConfigStore that returns the currently-selected
 * hospital's config. Consumed by clinical cards to render hospital-specific
 * timer thresholds (STEMI D2B, sepsis bundle, etc.).
 *
 * Usage:
 *   const config = useHospitalConfig();
 *   // config.stemi_d2b_target_min → 60 (AMC) or 90 (default)
 */

import { type HospitalConfig, useHospitalConfigStore } from '@/stores/hospitalConfig';

export function useHospitalConfig(): HospitalConfig {
  return useHospitalConfigStore((s) => s.config);
}
