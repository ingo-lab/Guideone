/**
 * Round 114 — Rounds Mode: PatientAlias atom
 *
 * Inline display of patient alias + diagnosis.
 * PHI guard: validates alias before render; shows redacted placeholder if unsafe.
 *
 * Sizes:
 *   sm — list card inner text (14pt)
 *   md — patient card header (18pt Bold)
 *   lg — list screen representative display (20pt Bold)
 *
 * F250 compliant. A11Y: accessibilityLabel includes alias + diagnosis.
 */

import { Text, View } from 'react-native';
import { isPhiSafeAlias } from '@/features/rounds/aliasGuard';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PatientAliasProps {
  alias: string;
  diagnosis: string;
  bedNumber?: string;
  size: 'sm' | 'md' | 'lg';
}

// ---------------------------------------------------------------------------
// Style maps
// ---------------------------------------------------------------------------

const ALIAS_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-sm font-semibold',
  md: 'text-lg font-bold',
  lg: 'text-xl font-extrabold',
};

const DIAG_SIZE: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PatientAlias({ alias, diagnosis, bedNumber, size }: PatientAliasProps) {
  // Safety check — if alias somehow bypassed the guard, show placeholder
  const safeAlias = isPhiSafeAlias(alias) ? alias : '[별칭-재입력 필요]';
  const displayAlias = bedNumber ? `침대${bedNumber} ${safeAlias}` : safeAlias;

  return (
    <View
      accessibilityLabel={`환자 별칭: ${displayAlias}, 진단: ${diagnosis}`}
      accessibilityRole="text"
    >
      <Text
        className={`text-fg-primary dark:text-fg-d-primary ${ALIAS_SIZE[size]} tracking-tight`}
        numberOfLines={1}
        allowFontScaling
      >
        {displayAlias}
      </Text>
      {diagnosis ? (
        <Text
          className={`text-fg-secondary dark:text-fg-d-secondary ${DIAG_SIZE[size]} mt-0.5`}
          numberOfLines={1}
          allowFontScaling
        >
          {diagnosis}
        </Text>
      ) : null}
    </View>
  );
}
