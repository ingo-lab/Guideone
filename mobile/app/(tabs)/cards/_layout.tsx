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
      {/* DR01 — 당직 모드 */}
      <Stack.Screen name="night-mode" />
      {/* DR02 — 로테이션 퀵스타트 */}
      <Stack.Screen name="rotation-start" />
      {/* DR03 — 경험적 항생제 가이드 */}
      <Stack.Screen name="antibiotics" />
      {/* DR04 — 인수인계 체크리스트 */}
      <Stack.Screen name="handoff" />
      {/* DR05 — 환자 설명 카드 */}
      <Stack.Screen name="patient-explain" />
      {/* DR06 — 약물 상호작용 퀵체크 */}
      <Stack.Screen name="drug-interactions" />
      {/* DR07 — 수가코드 검색 */}
      <Stack.Screen name="fee-codes" />
      {/* DR08 — 교수 라운드 프렙 */}
      <Stack.Screen name="round-prep" />
      {/* MS02 — 의무기록 작성 가이드 */}
      <Stack.Screen name="medical-records" />
      {/* MS01 — 신체 진찰 가이드 */}
      <Stack.Screen name="physical-exam" />
      {/* DR10 — 가이드라인 변경 비교 */}
      <Stack.Screen name="guideline-changes" />
      {/* MS03 — OSCE/CPX 준비 */}
      <Stack.Screen name="osce" />
      {/* LB01 — 검사 수치 해석 참고 */}
      <Stack.Screen name="lab-values" />
      {/* QZ01 — 학습 퀴즈 (offline curated MCQ) */}
      <Stack.Screen name="quiz" />
      {/* QZ02 — 오답노트 (틀린 문항 복습) */}
      <Stack.Screen name="quiz-review" />
      {/* SN01 — 증상 길잡이 (관련 자료 네비게이션) */}
      <Stack.Screen name="symptom-navigator" />
    </Stack>
  );
}
