/**
 * TypeFilterBar — horizontal scroll pill row for content-type switching.
 *
 * Design spec (Screens.jsx SearchScreen, lines 8 + 52-68):
 *   6 pills: 전체 / 가이드라인 / 점수 / 보험 / 약물 / 학습
 *   Active pill: brand-600 bg + white text
 *   Inactive pill: white bg + 1px bg-tertiary border + fg-secondary text
 *
 * When user selects a non-전체 type, the parent screen replaces the guideline
 * catalog with the appropriate content registry. Each type routes differently:
 *   - 가이드라인 → current GuidelinesIndex (default)
 *   - 점수      → score calculators (TODO: /scores registry — Round 117)
 *   - 보험      → insurance EDI/KDC list (TODO: /(tabs)/insurance — Round 117)
 *   - 약물      → dosing reference (TODO: /(tabs)/drugs — Round 117)
 *   - 학습      → mock cases / tutor topics (TODO: /(tabs)/learn — Round 117)
 *
 * Round 116: initial implementation.
 * Round 117+: implement score/insurance/drug/learn list views.
 */

import { Pressable, ScrollView, Text } from 'react-native';

export type ContentType = '전체' | '가이드라인' | '점수' | '보험' | '약물' | '학습';

export const CONTENT_TYPES: ContentType[] = [
  '전체',
  '가이드라인',
  '점수',
  '보험',
  '약물',
  '학습',
];

interface TypeFilterBarProps {
  active: ContentType;
  onChange: (type: ContentType) => void;
}

export function TypeFilterBar({ active, onChange }: TypeFilterBarProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4, gap: 8 }}
      accessibilityRole="tablist"
      accessibilityLabel="콘텐츠 유형 필터"
    >
      {CONTENT_TYPES.map((type) => {
        const isActive = active === type;
        return (
          <Pressable
            key={type}
            onPress={() => onChange(type)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={type}
            style={[
              {
                paddingHorizontal: 14,
                paddingVertical: 6,
                borderRadius: 9999,
                borderWidth: 1,
                flexDirection: 'row',
                alignItems: 'center',
              },
              isActive
                ? { backgroundColor: '#0B5C5C', borderColor: '#0B5C5C' }
                : { backgroundColor: '#FFFFFF', borderColor: '#E5E8EB' },
            ]}
          >
            <Text
              style={[
                { fontSize: 13, fontWeight: '700', letterSpacing: -0.1 },
                isActive ? { color: '#FFFFFF' } : { color: '#4E5968' },
              ]}
            >
              {type}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
