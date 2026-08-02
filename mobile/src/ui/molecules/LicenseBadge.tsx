import { Lock, Shield, ShieldCheck } from 'lucide-react-native';
import { Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import type { LicenseType } from '@/lib/api';
import { useSettingsStore } from '@/stores/settings';

/**
 * License badge — renders a colored pill indicating whether the guideline /
 * insurance card body content can be displayed in-app, or whether users
 * must follow the external link to the source.
 *
 * Per ingo_clinical spec §1.3:
 *   - PUBLIC_NURI / CC_BY              → fulltext-display OK
 *   - PUBLIC_DOMAIN_US_GOV             → fulltext-display OK (17 USC §105)
 *   - PUBLIC_NURI_CANDIDATE            → likely OK, pending verification
 *   - CC_BY_ND                         → display OK, no modification
 *   - CC_BY_NC / CC_BY_NC_ND           → non-commercial only — link-only here
 *   - PROPRIETARY / UNKNOWN (default)  → link-only mode strictly
 */

interface LicenseTone {
  bg: string;
  text: string;
  iconColor: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  /** i18n key into STRINGS `licensebadge.*` — resolved via t(lang, …). */
  labelKey: string;
}

const TONES: Record<LicenseType, LicenseTone> = {
  PUBLIC_NURI: {
    bg: 'bg-rec-classI/10',
    text: 'text-rec-classI',
    iconColor: '#16A34A',
    Icon: ShieldCheck,
    labelKey: 'licensebadge.publicNuri',
  },
  PUBLIC_NURI_CANDIDATE: {
    bg: 'bg-accent-50',
    text: 'text-accent-700',
    iconColor: '#059669',
    Icon: Shield,
    labelKey: 'licensebadge.publicNuriCandidate',
  },
  PUBLIC_DOMAIN_US_GOV: {
    bg: 'bg-rec-classI/10',
    text: 'text-rec-classI',
    iconColor: '#16A34A',
    Icon: ShieldCheck,
    labelKey: 'licensebadge.publicDomainUsGov',
  },
  CC_BY: {
    bg: 'bg-rec-classI/10',
    text: 'text-rec-classI',
    iconColor: '#16A34A',
    Icon: ShieldCheck,
    labelKey: 'licensebadge.ccBy',
  },
  CC_BY_ND: {
    bg: 'bg-info/10',
    text: 'text-info',
    iconColor: '#2563EB',
    Icon: Shield,
    labelKey: 'licensebadge.ccByNd',
  },
  CC_BY_NC: {
    bg: 'bg-warning/10',
    text: 'text-warning',
    iconColor: '#F59E0B',
    Icon: Lock,
    labelKey: 'licensebadge.ccByNc',
  },
  CC_BY_NC_ND: {
    bg: 'bg-warning/10',
    text: 'text-warning',
    iconColor: '#F59E0B',
    Icon: Lock,
    labelKey: 'licensebadge.ccByNcNd',
  },
  PROPRIETARY: {
    bg: 'bg-bg-secondary',
    text: 'text-fg-secondary',
    iconColor: '#4E5968',
    Icon: Lock,
    labelKey: 'licensebadge.proprietary',
  },
  UNKNOWN: {
    bg: 'bg-bg-secondary',
    text: 'text-fg-tertiary',
    iconColor: '#8B95A1',
    Icon: Lock,
    labelKey: 'licensebadge.unknown',
  },
};

interface Props {
  license?: LicenseType;
  /** Set to true to render a smaller pill (e.g. inside list rows). */
  compact?: boolean;
}

export function LicenseBadge({ license = 'UNKNOWN', compact = false }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  const tone = TONES[license] ?? TONES.UNKNOWN;
  const iconSize = compact ? 10 : 12;
  return (
    <View
      className={`${tone.bg} flex-row items-center self-start ${
        compact ? 'px-1.5 py-0.5' : 'px-2 py-1'
      } rounded-md`}
    >
      <tone.Icon size={iconSize} color={tone.iconColor} strokeWidth={2.4} />
      <Text className={`${tone.text} ${compact ? 'text-2xs' : 'text-2xs'} font-extrabold tracking-wide ml-1`}>
        {t(lang, tone.labelKey)}
      </Text>
    </View>
  );
}

/**
 * Licenses that permit in-app body display, per docs/LEGAL.md §1.3.
 *
 * Anything absent from this set falls back to link-only mode — the default is
 * deliberately restrictive, so an unrecognised or future token stays link-only
 * rather than accidentally unlocking fulltext.
 *
 * `CC_BY_ND` is intentionally NOT here: docs/GUIDELINE_LICENSE_TIERS.md lists it
 * under Tier 1, but LEGAL.md §1.3 (the runtime guard of record) does not.
 * Reconciling that is a legal-counsel decision, not a code change.
 */
const FULLTEXT_ALLOWED: ReadonlySet<LicenseType> = new Set<LicenseType>([
  'PUBLIC_NURI',
  'CC_BY',
  // US federal works carry no copyright at all (17 USC §105) — Tier 1 per
  // docs/GUIDELINE_LICENSE_TIERS.md ("미국 연방 정부 저작물").
  'PUBLIC_DOMAIN_US_GOV',
]);

/** Returns true if the license permits in-app body display. */
export function canDisplayFullText(license?: LicenseType): boolean {
  return license !== undefined && FULLTEXT_ALLOWED.has(license);
}
