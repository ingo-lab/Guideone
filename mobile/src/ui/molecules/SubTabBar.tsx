import { Pressable, ScrollView, Text, View } from 'react-native';

export interface SubTab {
  key: string;
  labelKo: string;
  /** Optional count badge shown after the label. */
  count?: number;
}

interface Props {
  tabs: SubTab[];
  active: string;
  onChange: (key: string) => void;
  /** Hide the count when 0 (e.g. dynamic filters). */
  hideZeroCounts?: boolean;
}

/**
 * Horizontal sub-tab strip — used inside top-level catalog tabs
 * (가이드라인 / 카드 / 보험) for sub-categorization.
 *
 * Active = filled fg-primary (black-ish) pill.
 * Inactive = white border.
 * Count badge is dimmer than the label.
 */
export function SubTabBar({ tabs, active, onChange, hideZeroCounts = false }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="px-5 gap-2"
    >
      {tabs.map((t) => {
        if (hideZeroCounts && (t.count ?? 0) === 0 && t.key !== 'all') return null;
        const isActive = active === t.key;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`${t.labelKo}${typeof t.count === 'number' ? `, ${t.count}건` : ''}`}
            className={`px-4 py-1.5 rounded-full flex-row items-center active:opacity-80 ${
              isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
            }`}
          >
            <Text
              className={`text-xs font-bold ${isActive ? 'text-white' : 'text-fg-secondary'}`}
            >
              {t.labelKo}
            </Text>
            {typeof t.count === 'number' ? (
              <Text
                className={`text-2xs font-bold ml-1.5 tabular-nums ${
                  isActive ? 'text-bg-tertiary' : 'text-fg-tertiary'
                }`}
              >
                {t.count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
      {/* trailing breathing space */}
      <View className="w-2" />
    </ScrollView>
  );
}
