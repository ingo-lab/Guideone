/**
 * Round 183 — Feature 1: PatientQuickFlags molecule
 *
 * Renders a compact row of flag icon-pills for a patient.
 * Only flags that are `true` are shown; 0 active flags renders nothing.
 *
 * Used inline on the patient card below the task chips row.
 * Tapping a pill calls onToggleFlag so the parent can dispatch to the store.
 *
 * F250: labels are informational nouns only.
 * A11Y: each pill has accessibilityRole="checkbox" + accessibilityState.checked.
 */

import {
  AlertCircle,
  Ban,
  Heart,
  Lock,
  Shield,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { Fonts } from '@/../constants/theme';
import type { RoundsPatient } from '@/features/rounds/types';

// ---------------------------------------------------------------------------
// Flag config
// ---------------------------------------------------------------------------

export type PatientFlagKey = keyof NonNullable<RoundsPatient['flags']>;

interface FlagConfig {
  key: PatientFlagKey;
  labelKo: string;
  Icon: React.ComponentType<{ size: number; color: string; strokeWidth: number }>;
  /** DS01 token-mapped semantic colors */
  color: string;
  bg: string;
}

const FLAG_CONFIGS: FlagConfig[] = [
  {
    key: 'npo',
    labelKo: '금식',
    Icon: Ban,
    color: '#DC2626', // red-600
    bg: '#FEE2E2',   // red-100
  },
  {
    key: 'contactPrecaution',
    labelKo: '접촉주의',
    Icon: Shield,
    color: '#D97706', // amber-600
    bg: '#FEF3C7',   // amber-100
  },
  {
    key: 'dnar',
    labelKo: 'DNR',
    Icon: Heart,
    color: '#7C3AED', // violet-600
    bg: '#EDE9FE',   // violet-100
  },
  {
    key: 'allergy',
    labelKo: '알러지',
    Icon: AlertCircle,
    color: '#B45309', // amber-700
    bg: '#FEF9C3',   // yellow-100
  },
  {
    key: 'isolation',
    labelKo: '격리',
    Icon: Lock,
    color: '#0F7575', // brand-teal
    bg: '#CCFBF1',   // teal-100
  },
];

// Export for use in PatientQuickFlagsSheet
export { FLAG_CONFIGS };

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PatientQuickFlagsProps {
  flags: RoundsPatient['flags'];
  /** If true, all 5 flags are shown (for edit/sheet context). Default: active only. */
  showAll?: boolean;
  onToggleFlag?: (flag: PatientFlagKey) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PatientQuickFlags({ flags, showAll, onToggleFlag }: PatientQuickFlagsProps) {
  const activeConfigs = showAll
    ? FLAG_CONFIGS
    : FLAG_CONFIGS.filter((c) => flags?.[c.key]);

  if (activeConfigs.length === 0) return null;

  return (
    <View
      style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginTop: 6 }}
      accessibilityRole="none"
    >
      {activeConfigs.map(({ key, labelKo, Icon, color, bg }) => {
        const isActive = flags?.[key] ?? false;
        return (
          <Pressable
            key={key}
            onPress={() => onToggleFlag?.(key)}
            accessibilityRole="checkbox"
            accessibilityLabel={`${labelKo} 플래그`}
            accessibilityState={{ checked: isActive }}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              paddingHorizontal: 7,
              paddingVertical: 3,
              borderRadius: 9999,
              backgroundColor: isActive ? bg : '#F3F4F6',
              borderWidth: 1,
              borderColor: isActive ? color : 'transparent',
              opacity: isActive ? 1 : 0.45,
            }}
          >
            <Icon size={11} color={isActive ? color : '#9CA3AF'} strokeWidth={2.2} />
            <Text
              style={{
                fontFamily: Fonts.sansSemiBold,
                fontSize: 10,
                color: isActive ? color : '#9CA3AF',
              }}
            >
              {labelKo}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
