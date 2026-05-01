import { Stack } from 'expo-router';

/** Nested stack inside the community tab — list + detail + composer. */
export default function CommunityStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
      <Stack.Screen name="compose" />
    </Stack>
  );
}
