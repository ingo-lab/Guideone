import { Redirect } from 'expo-router';
import { BookOpen } from 'lucide-react-native';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';

/**
 * 학습 탭 stub — student segment 전용 (F-030).
 *
 * 실제 구현은 시험 후 활성 예정:
 *   - flashcard 뷰어
 *   - Anki export
 *   - KMLE 출제 빈도
 *
 * 이 탭은 (tabs)/_layout.tsx 에서 segment === 'student' 일 때만 노출.
 * 단, `href: null` 은 탭 표시만 숨길 뿐 직접 URL `/learn` 으로는 진입 가능 →
 * 컴포넌트 단에서 segment 가드 추가 (UQ-2 from review).
 */
export default function LearnScreen() {
  const segment = useAuthStore((s) => s.user?.segment);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);

  // Wait for auth rehydration before deciding — otherwise student users get
  // a flash redirect on cold start.
  if (hasHydrated && segment !== 'student') {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1 items-center justify-center px-8">
        <View className="w-20 h-20 rounded-3xl bg-accent-50 items-center justify-center mb-6">
          <BookOpen size={36} color="#059669" strokeWidth={1.8} />
        </View>
        <Text className="text-fg-primary text-2xl font-extrabold tracking-tight text-center">
          학습 모드
        </Text>
        <Text className="text-fg-secondary text-base mt-3 text-center leading-6">
          학습 모드는 시험 후 활성됩니다.
        </Text>
        <Text className="text-fg-tertiary text-sm mt-2 text-center leading-5">
          가이드라인 카드 → Flashcard 변환{'\n'}
          Anki export · KMLE 출제 빈도{'\n'}
          — 모두 v1.0 에서 오픈 예정
        </Text>

        <View className="mt-8 bg-accent-50 border border-accent-100 rounded-2xl px-5 py-4">
          <Text className="text-accent-700 text-2xs font-bold text-center">
            Phase 0 · 본과생 segment 전용 탭
          </Text>
        </View>
      </SafeAreaView>

      {/* F120 sticky disclaimer */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3"
        accessibilityLabel="교육·참고용 · 진료 판단은 의료진의 책임입니다"
        accessibilityRole="text"
      >
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
