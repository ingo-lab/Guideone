import { Stack } from 'expo-router';

/**
 * Nested Stack inside the guidelines tab. Living inside `(tabs)/guidelines/`
 * means the tab bar at the bottom stays visible during push/pop transitions —
 * tap any guideline → detail slides in over the list, but tabs are still
 * tappable underneath.
 *
 * Routes:
 *   (tabs)/guidelines        → list (index.tsx)
 *   (tabs)/guidelines/[id]   → detail (linked from list rows)
 */
export default function GuidelinesStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
