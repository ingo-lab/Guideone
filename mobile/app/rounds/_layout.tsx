/**
 * Round 114 — Rounds Mode: Stack layout for /rounds/* routes
 *
 * Uses expo-router Stack. All screens within /rounds/ share this layout.
 * Header hidden on most screens (custom RoundsSessionHeader used instead).
 */

import { Stack } from 'expo-router';

export default function RoundsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="start" />
      <Stack.Screen name="scan" />
      <Stack.Screen name="index" />
      <Stack.Screen name="patient/[id]" />
      <Stack.Screen name="end" />
      {/* Round 138: 'stats' Stack.Screen 제거 — 파일 부재로 typedRoutes 가
          빌드 시 정상이지만 client SPA navigation 에서 not-found 트리거할 수 있음.
          Phase 1 에서 stats.tsx 추가 시 다시 등록. */}
    </Stack>
  );
}
