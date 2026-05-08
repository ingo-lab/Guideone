/**
 * PG01 — PagingBanner
 *
 * Permanent 24px-height warning banner displayed on every paging-related screen.
 * Required by R-PAGE-1 5-layer SaMD guard (layer 2 of 5).
 *
 * Text: "의료 통신 도구입니다 — 응급은 119 / 원내 코드 우선"
 * This is purely informational. No recommendation verb. F350 compliant.
 */

import { Text, View } from 'react-native';

export function PagingBanner() {
  const text = '의료 통신 도구입니다 — 응급은 119 / 원내 코드 우선';

  return (
    <View
      className="bg-gray-100 dark:bg-gray-800 px-4 justify-center"
      style={{ height: 28 }}
      accessibilityRole="text"
      accessibilityLabel={text}
      importantForAccessibility="yes"
    >
      <Text
        className="text-gray-600 dark:text-gray-300 text-2xs text-center font-medium"
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
}
