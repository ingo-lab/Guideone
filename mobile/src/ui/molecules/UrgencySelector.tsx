/**
 * PG01 — UrgencySelector
 *
 * 4-tier urgency pill selector for paging messages.
 * Tiers: STAT (red) / 긴급 (orange) / 콜부탁 (blue) / FYI (gray)
 *
 * Bilingual labels + tooltips. Selected pill shows bold border + larger scale.
 * No clinical recommendation verbs (F350 compliant).
 */

import { Pressable, Text, View } from 'react-native';

import type { Urgency } from '@/stores/paging';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

interface UrgencyTierConfig {
  value: Urgency;
  labelKo: string;
  labelEn: string;
  emoji: string;
  tooltipKo: string;
  bgClass: string;
  bgSelectedClass: string;
  textClass: string;
  borderClass: string;
  borderSelectedClass: string;
  accessibilityHint: string;
}

const TIERS: UrgencyTierConfig[] = [
  {
    value: 'stat',
    labelKo: 'STAT',
    labelEn: 'STAT',
    emoji: '',
    tooltipKo: 'STAT = 즉시 처치 필요 (5분 escalation)',
    bgClass: 'bg-red-50',
    bgSelectedClass: 'bg-red-100',
    textClass: 'text-red-700',
    borderClass: 'border-red-200',
    borderSelectedClass: 'border-red-600',
    accessibilityHint: 'STAT: 즉시 처치 필요. 5분 후 자동 escalation',
  },
  {
    value: 'urgent',
    labelKo: '긴급',
    labelEn: 'Urgent',
    emoji: '',
    tooltipKo: '긴급 = 30분 내 확인 필요',
    bgClass: 'bg-orange-50',
    bgSelectedClass: 'bg-orange-100',
    textClass: 'text-orange-700',
    borderClass: 'border-orange-200',
    borderSelectedClass: 'border-orange-600',
    accessibilityHint: '긴급: 30분 내 확인 필요',
  },
  {
    value: 'callback',
    labelKo: '콜부탁',
    labelEn: 'Callback',
    emoji: '',
    tooltipKo: '콜부탁 = 시간 여유 있을 때 연락',
    bgClass: 'bg-blue-50',
    bgSelectedClass: 'bg-blue-100',
    textClass: 'text-blue-700',
    borderClass: 'border-blue-200',
    borderSelectedClass: 'border-blue-600',
    accessibilityHint: '콜부탁: 시간 여유 있을 때 연락',
  },
  {
    value: 'fyi',
    labelKo: 'FYI',
    labelEn: 'FYI',
    emoji: '',
    tooltipKo: 'FYI = 참고용 정보 (긴급하지 않음)',
    bgClass: 'bg-gray-50',
    bgSelectedClass: 'bg-gray-100',
    textClass: 'text-gray-600',
    borderClass: 'border-gray-200',
    borderSelectedClass: 'border-gray-500',
    accessibilityHint: 'FYI: 참고용 정보, 긴급하지 않음',
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface UrgencySelectorProps {
  value: Urgency;
  onChange: (urgency: Urgency) => void;
  showTooltip?: boolean;
}

export function UrgencySelector({ value, onChange, showTooltip = true }: UrgencySelectorProps) {
  const selectedTier = TIERS.find((t) => t.value === value);

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="긴급도 선택">
      <View className="flex-row gap-2">
        {TIERS.map((tier) => {
          const isSelected = tier.value === value;
          return (
            <Pressable
              key={tier.value}
              onPress={() => onChange(tier.value)}
              className={[
                'flex-1 items-center py-2.5 px-1 rounded-xl border-2',
                isSelected
                  ? `${tier.bgSelectedClass} ${tier.borderSelectedClass}`
                  : `${tier.bgClass} ${tier.borderClass}`,
              ].join(' ')}
              accessibilityRole="radio"
              accessibilityLabel={`${tier.labelKo} (${tier.labelEn})`}
              accessibilityHint={tier.accessibilityHint}
              accessibilityState={{ checked: isSelected }}
            >
              <Text
                className={[
                  tier.textClass,
                  isSelected ? 'font-extrabold text-sm' : 'font-semibold text-xs',
                ].join(' ')}
              >
                {tier.emoji} {tier.labelKo}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {showTooltip && selectedTier && (
        <Text
          className="text-fg-tertiary text-2xs mt-1.5 text-center"
          accessibilityLabel={selectedTier.tooltipKo}
        >
          {selectedTier.tooltipKo}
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

/** Color class for urgency badge text */
export function urgencyTextClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.textClass ?? 'text-gray-600';
}

/** Color class for urgency badge background */
export function urgencyBgClass(urgency: Urgency): string {
  const tier = TIERS.find((t) => t.value === urgency);
  return tier?.bgClass ?? 'bg-gray-50';
}
