import { Stack, useRouter } from 'expo-router';
import { Bookmark, ChevronLeft, ChevronRight, Star } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useBookmarksStore } from '@/stores/bookmarks';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { EmptyState } from '@/ui/atoms/EmptyState';

const REC_DOT: Record<string, string> = {
  'Class I': 'bg-rec-classI',
  'Class IIa': 'bg-rec-classIIa',
  'Class IIb': 'bg-rec-classIIb',
  'Class III': 'bg-rec-classIII',
};

export default function BookmarksScreen() {
  const router = useRouter();
  const items = useBookmarksStore((s) => s.list());
  const toggle = useBookmarksStore((s) => s.toggle);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">즐겨찾기</Text>
            <View className="flex-1" />
            {items.length > 0 ? (
              <View className="bg-bg-secondary px-2.5 py-1 rounded-full mr-3">
                <Text className="text-fg-secondary text-2xs font-bold">{items.length}개</Text>
              </View>
            ) : null}
          </View>

          {items.length === 0 ? (
            <EmptyState
              icon={Star}
              title="아직 즐겨찾기가 없어요"
              body="가이드라인 상세에서 ☆ 를 눌러 추가하면 여기서 빠르게 다시 볼 수 있어요."
              ctaLabel="가이드라인 보러가기"
              onCta={() => router.replace('/(tabs)/guidelines' as never)}
            />
          ) : (
            <View className="px-5 pt-2">
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {items.map((item, i) => {
                  const dot = item.recommendation ? REC_DOT[item.recommendation] : 'bg-fg-tertiary';
                  return (
                    <Pressable
                      key={item.cardId}
                      onPress={() => router.push(`/(tabs)/cards/${item.cardId}`)}
                      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                        i < items.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View className={`w-2 h-2 rounded-full ${dot} mt-1.5 mr-3`} />
                      <View className="flex-1 mr-2">
                        <Text className="text-fg-primary text-base font-semibold" numberOfLines={1}>
                          {item.titleKo}
                        </Text>
                        <Text className="text-fg-tertiary text-xs mt-0.5" numberOfLines={1}>
                          {item.guidelineTitleKo}
                          {item.recommendation ? ` · ${item.recommendation}` : ''}
                        </Text>
                      </View>
                      <Pressable
                        onPress={(e) => {
                          e.stopPropagation();
                          toggle({
                            cardId: item.cardId,
                            titleKo: item.titleKo,
                            guidelineTitleKo: item.guidelineTitleKo,
                            societyCode: item.societyCode,
                            recommendation: item.recommendation,
                            reviewedAt: item.reviewedAt,
                          });
                        }}
                        className="p-2 mr-1 active:opacity-60"
                      >
                        <Bookmark size={18} color="#10B981" strokeWidth={2} fill="#10B981" />
                      </Pressable>
                      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
