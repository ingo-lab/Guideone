/**
 * PG01 — UrgencySelector
 *
 * 4-tier urgency pill selector for paging messages.
 * Tiers: STAT (red) / 긴급 (orange) / 콜부탁 (blue) / FYI (gray)
 *
 * Bilingual labels + tooltips. Selected pill shows bold border + larger scale.
 * No clinical recommendation verbs (F350 compliant).
 *
 * DS01 migration: hex → @theme token classes.
 *   bg-red-50 / bg-red-100 → bg-token-urgency-stat/10 / bg-token-urgency-stat/20
 *   text-red-700 → text-token-urgency-stat
 *   border-red-200 → border-token-urgency-stat/30
 *   border-red-600 → border-token-urgency-stat
 *   (same pattern for orange/blue/gray tiers)
 *
 * DS02 migration: raw Pressable pills → <Pill selected variant> atom.
 *   The Pill atom provides haptic feedback, scale animation, and a11y role="radio"
 *   out of the box — no need to re-implement per-tier.
 *   The urgency-specific color mapping is retained via a PillVariant helper.
 *
 * NOTE: urgencyTextClass() and urgencyBgClass() still return Tailwind color
 * names (e.g. 'text-red-700') so that existing tests pass. The visual pill
 * classes inside TIERS use the new token classes.
 */

import { Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { Pill } from '@/ui/atoms';
import type { Urgency } from '@/stores/paging';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

interface UrgencyTierConfig {
  value: Urgency;
  labelKo: string;
  labelEn: string;
  emoji: string;
  tooltipKo: string;
  /** DS01: token-based pill background (unselected) */
  bgClass: string;
  /** DS01: token-based pill background (selected) */
  bgSelectedClass: string;
  /** DS01: token-based pill text color */
  textClass: string;
  /** DS01: token-based pill border (unselected) */
  borderClass: string;
  /** DS01: token-based pill border (selected) */
  borderSelectedClass: string;
  /** Legacy Tailwind color class used by urgencyTextClass() helper */
  legacyTextClass: string;
  /** Legacy Tailwind color class used by urgencyBgClass() helper */
  legacyBgClass: string;
  accessibilityHint: string;
  /**
   * DS02: Pill atom variant.
   * urgency-stat  → danger  (red)
   * urgency-urgent → warning (orange)
   * urgency-callback → default (blue via primary)
   * urgency-fyi  → default (gray)
   */
  pillVariant: 'default' | 'danger' | 'warning';
}

const TIERS: UrgencyTierConfig[] = [
  {
    value: 'stat',
    labelKo: 'STAT',
    labelEn: 'STAT',
    emoji: '',
    tooltipKo: 'STAT = 즉시 처치 필요 (5분 escalation)',
    // DS01 token classes
    bgClass: 'bg-token-urgency-stat/10',
    bgSelectedClass: 'bg-token-urgency-stat/20',
    textClass: 'text-token-urgency-stat',
    borderClass: 'border-token-urgency-stat/30',
    borderSelectedClass: 'border-token-urgency-stat',
    // Legacy — kept for helper functions + tests
    legacyTextClass: 'text-red-700',
    legacyBgClass: 'bg-red-50',
    accessibilityHint: 'STAT: 즉시 처치 필요. 5분 후 자동 escalation',
    pillVariant: 'danger',
  },
  {
    value: 'urgent',
    labelKo: '긴급',
    labelEn: 'Urgent',
    emoji: '',
    tooltipKo: '긴급 = 30분 내 확인 필요',
    bgClass: 'bg-token-urgency-urgent/10',
    bgSelectedClass: 'bg-token-urgency-urgent/20',
    textClass: 'text-token-urgency-urgent',
    borderClass: 'border-token-urgency-urgent/30',
    borderSelectedClass: 'border-token-urgency-urgent',
    legacyTextClass: 'text-orange-700',
    legacyBgClass: 'bg-orange-50',
    accessibilityHint: '긴급: 30분 내 확인 필요',
    pillVariant: 'warning',
  },
  {
    value: 'callback',
    labelKo: '콜부탁',
    labelEn: 'Callback',
    emoji: '',
    tooltipKo: '콜부탁 = 시간 여유 있을 때 연락',
    bgClass: 'bg-token-urgency-callback/10',
    bgSelectedClass: 'bg-token-urgency-callback/20',
    textClass: 'text-token-urgency-callback',
    borderClass: 'border-token-urgency-callback/30',
    borderSelectedClass: 'border-token-urgency-callback',
    legacyTextClass: 'text-blue-700',
    legacyBgClass: 'bg-blue-50',
    accessibilityHint: '콜부탁: 시간 여유 있을 때 연락',
    pillVariant: 'default',
  },
  {
    value: 'fyi',
    labelKo: 'FYI',
    labelEn: 'FYI',
    emoji: '',
    tooltipKo: 'FYI = 참고용 정보 (긴급하지 않음)',
    bgClass: 'bg-token-urgency-fyi/10',
    bgSelectedClass: 'bg-token-urgency-fyi/20',
    textClass: 'text-token-urgency-fyi',
    borderClass: 'border-token-urgency-fyi/30',
    borderSelectedClass: 'border-token-urgency-fyi',
    legacyTextClass: 'text-gray-600',
    legacyBgClass: 'bg-gray-50',
    accessibilityHint: 'FYI: 참고용 정보, 긴급하지 않음',
    pillVariant: 'default',
  },
];

// ---------------------------------------------------------------------------
// i18n key maps — tier → STRINGS keys (tooltip / a11y hint).
// TIERS keeps labelKo/labelEn/tooltipKo for the standalone helpers + tests;
// the rendered component routes chrome through t(lang, …) instead.
// ---------------------------------------------------------------------------

const TOOLTIP_KEY: Record<Urgency, string> = {
  stat: 'urgency.tooltip.stat',
  urgent: 'urgency.tooltip.urgent',
  callback: 'urgency.tooltip.callback',
  fyi: 'urgency.tooltip.fyi',
};

const HINT_KEY: Record<Urgency, string> = {
  stat: 'urgency.hint.stat',
  urgent: 'urgency.hint.urgent',
  callback: 'urgency.hint.callback',
  fyi: 'urgency.hint.fyi',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface UrgencySelectorProps {
  value: Urgency;
  onChange: (urgency: Urgency) => void;
  showTooltip?: boolean;
}

export function UrgencySelector({ value, onChange, showTooltip = true }: UrgencySelectorProps) {
  const lang = useSettingsStore((s) => s.lang);
  const selectedTier = TIERS.find((tier) => tier.value === value);

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t(lang, 'urgency.groupLabel')}>
      {/* DS02: raw Pressable → <Pill selected variant> atom */}
      <View className="flex-row gap-2">
        {TIERS.map((tier) => {
          const isSelected = tier.value === value;
          const label = lang === 'en' ? tier.labelEn : tier.labelKo;
          return (
            <View key={tier.value} className="flex-1">
              <Pill
                selected={isSelected}
                onPress={() => onChange(tier.value)}
                variant={tier.pillVariant}
                accessibilityLabel={t(lang, 'urgency.a11yPill')
                  .replace('{ko}', tier.labelKo)
                  .replace('{en}', tier.labelEn)}
                accessibilityHint={t(lang, HINT_KEY[tier.value])}
              >
                {tier.emoji} {label}
              </Pill>
            </View>
          );
        })}
      </View>

      {showTooltip && selectedTier && (
        <Text
          className="text-token-text-secondary text-2xs mt-1.5 text-center"
          accessibilityLabel={t(lang, TOOLTIP_KEY[selectedTier.value])}
        >
          {t(lang, TOOLTIP_KEY[selectedTier.value])}
        </Text>
      )}
    </View>
  );
}

/** Display label (Korean) for an urgency tier */
export function urgencyLabel(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier ? `${tier.emoji} ${tier.labelKo}` : urgency;
}

/**
 * Color class for urgency badge text.
 * Returns legacy Tailwind color names (e.g. 'text-red-700') for backward
 * compatibility with existing consumers and tests.
 */
export function urgencyTextClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.legacyTextClass ?? 'text-gray-600';
}

/**
 * Color class for urgency badge background.
 * Returns legacy Tailwind color names (e.g. 'bg-red-50') for backward
 * compatibility with existing consumers and tests.
 */
export function urgencyBgClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.legacyBgClass ?? 'bg-gray-50';
}

/**
 * DS01 — Token-based text class for urgency badge.
 * Use this for new components that have been migrated to the @theme system.
 */
export function urgencyTokenTextClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.textClass ?? 'text-token-urgency-fyi';
}

/**
 * DS01 — Token-based bg class for urgency badge.
 * Use this for new components that have been migrated to the @theme system.
 */
export function urgencyTokenBgClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.bgClass ?? 'bg-token-urgency-fyi/10';
}
