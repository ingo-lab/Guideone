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
      <Stack.Screen name="index" />
      <Stack.Screen name="patient/[id]" />
      <Stack.Screen name="end" />
      <Stack.Screen name="stats" />
    </Stack>
  );
}
