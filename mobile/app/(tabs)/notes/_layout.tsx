import { Stack } from 'expo-router';

/** Nested stack inside the notes tab — index list + [id] editor. Tab bar
 * stays visible during push/pop because parent is (tabs). */
export default function NotesStack() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}

// Note: /notes/followups is registered as a standalone route outside (tabs) stack
// so it renders full-screen without the tab bar (intentional — queue management UX).
