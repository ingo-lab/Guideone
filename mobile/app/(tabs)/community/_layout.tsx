import { Stack } from 'expo-router';

/**
 * Nested stack inside the community tab.
 * Round 44: gallery / search / story-compose / tag/[tag] added.
 */
export default function CommunityStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="compose" />
      <Stack.Screen name="gallery" />
      <Stack.Screen name="search" />
      <Stack.Screen name="story-compose" />
      <Stack.Screen name="tag/[tag]" />
    </Stack>
  );
}
