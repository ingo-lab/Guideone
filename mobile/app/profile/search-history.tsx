/**
 * 검색 히스토리 — profile sub-screen
 * Reads from useRecentSearchesStore. Tap a row → redo search. Clear all available.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, Clock, Search, Trash2, X } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRecentSearchesStore } from '@/stores/recentSearches';

export default function SearchHistoryScreen() {
  const router = useRouter();
  const queries = useRecentSearchesStore((s) => s.queries);
  const remove = useRecentSearchesStore((s) => s.remove);
  const clear = useRecentSearchesStore((s) => s.clear);

  function confirmClearAll() {
    Alert.alert('전체 삭제', '검색 기록을 모두 삭제할까요?', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: clear },
    ]);
  }

  function redoSearch(q: string) {
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        {/* Nav */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1 flex-1">검색 히스토리</Text>
          {queries.length > 0 ? (
            <Pressable onPress={confirmClearAll} className="p-3 active:opacity-60 flex-row items-center">
              <Trash2 size={16} color="#DC2626" strokeWidth={2.2} />
              <Text className="text-danger text-xs font-bold ml-1">전체 삭제</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {queries.length === 0 ? (
            /* Empty state */
            <View className="items-center pt-20 px-10">
              <View className="w-16 h-16 rounded-full bg-accent-50 items-center justify-center mb-5">
                <Clock size={28} color="#10B981" strokeWidth={2.2} />
              </View>
              <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center">
                검색 기록이 없어요
              </Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                검색탭에서 가이드라인을 찾으면{'\n'}여기서 최근 검색어를 확인할 수 있어요.
              </Text>
              <Pressable
                onPress={() => router.replace('/(tabs)/explore')}
                className="bg-accent-500 rounded-full px-5 py-3 mt-7 active:opacity-90"
              >
                <Text className="text-white text-sm font-extrabold">검색하러 가기</Text>
              </Pressable>
            </View>
          ) : (
            <View className="px-5 pt-1">
              <Text className="text-fg-tertiary text-2xs font-bold tracking-widest uppercase mb-2.5 px-1">
                최근 {queries.length}개 · 최신순
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {queries.map((q, i) => (
                  <Pressable
                    key={q}
                    onPress={() => redoSearch(q)}
                    className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                      i < queries.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View className="w-7 h-7 rounded-full bg-bg-secondary items-center justify-center mr-3">
                      <Search size={13} color="#8B95A1" strokeWidth={2.2} />
                    </View>
                    <Text className="text-fg-primary text-base font-semibold flex-1" numberOfLines={1}>
                      {q}
                    </Text>
                    {/* Remove single entry */}
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        remove(q);
                      }}
                      className="p-2 active:opacity-60"
                      accessibilityLabel={`${q} 삭제`}
                    >
                      <X size={14} color="#8B95A1" strokeWidth={2.5} />
                    </Pressable>
                  </Pressable>
                ))}
              </View>
              <Text className="text-fg-tertiary text-2xs mt-2 px-1">
                항목을 탭하면 해당 검색어로 다시 검색합니다.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
