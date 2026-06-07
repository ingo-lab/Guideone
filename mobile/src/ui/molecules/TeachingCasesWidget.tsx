/**
 * TeachingCasesWidget — fellow/attending home widget for teaching cases.
 *
 * No teaching-cases store/data source exists yet (grep teach → only role gates),
 * so this renders a simple CTA card that routes to the existing /(tabs)/teach
 * screen. When a teaching-cases data source lands, this widget should summarize
 * count + recent instead of the CTA. No store is invented here.
 *
 * SaMD-safe (F250): 명사형 only — "교육 사례" / "열기", no clinical action verbs.
 * Presentational + self-contained. Not yet wired into the home screen.
 *
 * R-NNN — home-widget foundation (per-role modes).
 */

import { useRouter } from 'expo-router';
import { ChevronRight, GraduationCap } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

const TEACH_ROUTE = '/(tabs)/teach';

export interface TeachingCasesWidgetProps {
  testID?: string;
}

export function TeachingCasesWidget({ testID }: TeachingCasesWidgetProps) {
  const router = useRouter();

  function goTeach() {
    router.push(TEACH_ROUTE as never);
  }

  return (
    <Pressable
      onPress={goTeach}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel="교육 사례 — 교육 탭 열기"
      className="mx-5 mb-5 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm active:opacity-90"
    >
      <View className="flex-row items-center px-4 py-4">
        <View className="w-9 h-9 rounded-xl bg-accent-50 dark:bg-bg-d-tertiary items-center justify-center mr-3">
          <GraduationCap size={18} color="#3B82F6" strokeWidth={2.2} />
        </View>

        <View className="flex-1 mr-2">
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">
            교육 사례
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
            분과 교육 사례를 모아 보세요
          </Text>
        </View>

        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}
