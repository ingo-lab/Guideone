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

/** Returns true if the license permits in-app body display. */
export function canDisplayFullText(license?: LicenseType): boolean {
  return license === 'PUBLIC_NURI' || license === 'CC_BY';
}
