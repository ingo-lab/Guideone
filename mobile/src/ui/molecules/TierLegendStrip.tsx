import { Pressable, Text, View } from 'react-native';

export interface TierLegendItem {
  key: string;
  label: string;
  /** Hex color string for the dot (e.g. '#0F7575') */
  hexColor: string;
}

export interface TierLegendStripProps {
  items: TierLegendItem[];
  /** Optional style override for the wrapping View */
  className?: string;
}

/**
 * TierLegendStrip — Row of colored-dot + label pills used as a coverage legend.
 *
 * Visual: [•] 급여  [•] 선별  [•] 비급여  [•] 전액본인
 *
 * Design tokens:
 *   bg-secondary  = #F2F4F6
 *   fg-secondary  = #4E5968
 *   dot size      = 6px × 6px
 *   label         = 11px / semibold
 *   pill padding  = px 10 / py 4
 */
export function TierLegendStrip({ items, className }: TierLegendStripProps) {
  return (
    <View
      className={className}
      style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}
      accessibilityRole="none"
    >
      {items.map((item) => (
        <View
          key={item.key}
          accessibilityRole="text"
          accessibilityLabel={item.label}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 9999,
            backgroundColor: '#F2F4F6',
          }}
        >
          <View
            style={{
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: item.hexColor,
            }}
          />
          <Text
            style={{
              fontSize: 11,
              fontWeight: '600',
              color: '#4E5968',
            }}
          >
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
}
