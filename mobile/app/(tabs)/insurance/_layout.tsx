import { Stack } from 'expo-router';

/**
 * Nested Stack inside the insurance tab — keeps the bottom tab bar
 * visible during push/pop. Same pattern as cards & guidelines.
 *
 * Routes:
 *   (tabs)/insurance         → list (index.tsx)
 *   (tabs)/insurance/[code]  → detail
 */
export default function InsuranceStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[code]" />
    </Stack>
  );
}
