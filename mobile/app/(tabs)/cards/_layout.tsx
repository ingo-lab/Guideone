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
      {/* Round 192 — NS01 당직 서바이벌 키트 */}
      <Stack.Screen name="night-shift" />
      {/* PP01 — 내 분과 최신 논문 */}
      <Stack.Screen name="papers" />
      {/* CT01 — 임상 팁 */}
      <Stack.Screen name="tips" />
      {/* CP01 — 케이스 발표 템플릿 */}
      <Stack.Screen name="case-presentation" />
      {/* GA01 — 가이드라인 업데이트 알림 */}
      <Stack.Screen name="guideline-alerts" />
      {/* CP02 — 저널클럽 논문 비평 체크리스트 */}
      <Stack.Screen name="journal-club" />
    </Stack>
  );
}
