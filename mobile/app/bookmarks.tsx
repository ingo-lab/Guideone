import { Stack, router } from 'expo-router';
import { ChevronLeft, Star } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BookmarksScreen() {
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">즐겨찾기</Text>
          </View>

          <View className="items-center pt-20">
            <View className="w-16 h-16 rounded-full bg-accent-50 items-center justify-center mb-5">
              <Star size={28} color="#10B981" strokeWidth={2.2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight">
              아직 즐겨찾기가 없어요
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center px-10 leading-5">
              검색 결과나 카드 상세에서 ⭐ 눌러 추가하면{'\n'}오프라인에서도 볼 수 있어요.
            </Text>
            <Pressable
              onPress={() => router.replace('/(tabs)')}
              className="bg-accent-500 rounded-full px-5 py-3 mt-7 active:opacity-90"
            >
              <Text className="text-white text-sm font-extrabold">홈으로</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
