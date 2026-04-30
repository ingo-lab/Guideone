import { Stack } from 'expo-router';

/**
 * Nested Stack inside the cards tab — keeps the bottom tab bar visible
 * during push/pop so tab switching stays instant during card-detail browsing.
 *
 * Routes:
 *   (tabs)/cards         → list (index.tsx)
 *   (tabs)/cards/[id]    → detail
 */
export default function CardsStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
