import { Lock, Shield, ShieldCheck } from 'lucide-react-native';
import { Text, View } from 'react-native';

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
  labelKo: string;
  labelEn: string;
}

const TONES: Record<LicenseType, LicenseTone> = {
  PUBLIC_NURI: {
    bg: 'bg-rec-classI/10',
    text: 'text-rec-classI',
    iconColor: '#16A34A',
    Icon: ShieldCheck,
    labelKo: '공공누리',
    labelEn: 'KOGL (gov public)',
  },
  PUBLIC_NURI_CANDIDATE: {
    bg: 'bg-accent-50',
    text: 'text-accent-700',
    iconColor: '#059669',
    Icon: Shield,
    labelKo: '공공누리 (확인 대기)',
    labelEn: 'KOGL · pending',
  },
  CC_BY: {
    bg: 'bg-rec-classI/10',
    text: 'text-rec-classI',
    iconColor: '#16A34A',
    Icon: ShieldCheck,
    labelKo: 'CC BY',
    labelEn: 'CC BY',
  },
  CC_BY_ND: {
    bg: 'bg-info/10',
    text: 'text-info',
    iconColor: '#2563EB',
    Icon: Shield,
    labelKo: 'CC BY-ND',
    labelEn: 'CC BY-ND',
  },
  CC_BY_NC: {
    bg: 'bg-warning/10',
    text: 'text-warning',
    iconColor: '#F59E0B',
    Icon: Lock,
    labelKo: 'CC BY-NC · 링크만',
    labelEn: 'CC BY-NC · link only',
  },
  CC_BY_NC_ND: {
    bg: 'bg-warning/10',
    text: 'text-warning',
    iconColor: '#F59E0B',
    Icon: Lock,
    labelKo: 'CC BY-NC-ND · 링크만',
    labelEn: 'CC BY-NC-ND · link only',
  },
  PROPRIETARY: {
    bg: 'bg-bg-secondary',
    text: 'text-fg-secondary',
    iconColor: '#4E5968',
    Icon: Lock,
    labelKo: '학회 저작권 · 링크만',
    labelEn: 'Society © · link only',
  },
  UNKNOWN: {
    bg: 'bg-bg-secondary',
    text: 'text-fg-tertiary',
    iconColor: '#8B95A1',
    Icon: Lock,
    labelKo: '라이선스 미확인 · 링크만',
    labelEn: 'License unverified · link only',
  },
};

interface Props {
  license?: LicenseType;
  /** Set to true to render a smaller pill (e.g. inside list rows). */
  compact?: boolean;
}

export function LicenseBadge({ license = 'UNKNOWN', compact = false }: Props) {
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
        {tone.labelKo}
      </Text>
    </View>
  );
}

/** Returns true if the license permits in-app body display. */
export function canDisplayFullText(license?: LicenseType): boolean {
  return license === 'PUBLIC_NURI' || license === 'CC_BY';
}
