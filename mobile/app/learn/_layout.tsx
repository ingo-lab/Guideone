import { Stack } from 'expo-router';

export default function LearnLayout() {
  return (
    <Stack>
      <Stack.Screen name="sr" options={{ headerShown: false, animation: 'slide_from_right' }} />
      {/* EDU03 — Case simulation */}
      <Stack.Screen name="case/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
      {/* EDU04 — AI Tutor Q&A */}
      <Stack.Screen name="tutor" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
      {/* EDU05 — MCQ Practice */}
      <Stack.Screen name="questions" options={{ headerShown: false, animation: 'slide_from_right' }} />
      {/* EDU06 — Textbook Navigator */}
      <Stack.Screen name="textbook" options={{ headerShown: false, animation: 'slide_from_right' }} />
      {/* R195 Phase D — 분과 보드 prep */}
      <Stack.Screen
        name="board-prep/index"
        options={{ headerShown: false, animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="board-prep/specialty"
        options={{ headerShown: false, animation: 'slide_from_right' }}
      />
    </Stack>
  );
}
