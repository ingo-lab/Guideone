import { Pressable, ScrollView, Text } from 'react-native';

export interface PillTab {
  key: string;
  label: string;
  /** Optional count appended to label text (e.g. "전체 12") */
  count?: number;
}

export interface PillTabBarProps {
  tabs: PillTab[];
  active: string;
  onChange: (key: string) => void;
}

/**
 * PillTabBar — Pill-style horizontal tab strip (NOT underline tabs; for that see SubTabBar).
 *
 * Visual: [전체] [가이드] [커뮤니티] [학회]  — horizontal scroll
 *
 * Design tokens:
 *   brand-700   = #084848  (active bg)
 *   bg-secondary = #F2F4F6 (inactive bg)
 *   fg-secondary = #4E5968 (inactive text)
 *   active text  = #FFFFFF
 *   label        = 13px / 700
 *   pill padding = px 14 / py 7
 */
export function PillTabBar({ tabs, active, onChange }: PillTabBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 6, paddingHorizontal: 16 }}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.key;
        const labelText =
          tab.count != null ? `${tab.label} ${tab.count}` : tab.label;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={labelText}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 7,
              borderRadius: 9999,
              backgroundColor: isActive ? '#084848' : '#F2F4F6',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '700',
                color: isActive ? '#FFFFFF' : '#4E5968',
              }}
            >
              {labelText}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
