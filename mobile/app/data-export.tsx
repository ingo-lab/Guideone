import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, Download, ShieldCheck } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DataExportScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>

          <View className="px-5">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                PIPA · 정보주체 권리
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              내 데이터{'\n'}내보내기
            </Text>
            <Text className="text-fg-secondary text-base mt-3 leading-6">
              본인 프로필·즐겨찾기·검색 history·메모를 JSON+CSV 묶음으로 받아요.
              요청 후 30일 이내 등록된 이메일로 발송돼요.
            </Text>
          </View>

          <View className="mt-7 mx-5 bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
            <View className="flex-row items-start">
              <View className="w-9 h-9 rounded-full bg-accent-50 items-center justify-center mr-3 mt-0.5">
                <ShieldCheck size={16} color="#059669" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary text-sm font-bold">포함되는 항목</Text>
                <Text className="text-fg-secondary text-xs mt-1.5 leading-5">
                  · 프로필 (segment·언어·테마){'\n'}
                  · 즐겨찾기 (카드 ID + 메모){'\n'}
                  · 검색 history (쿼리·시각·클릭한 카드){'\n'}
                  · 카드 열람 history (시각){'\n'}
                  · 면책·약관 동의 timestamp
                </Text>
              </View>
            </View>
          </View>

          <View className="mt-4 mx-5 bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
            <Text className="text-fg-primary text-sm font-bold">처리 절차</Text>
            <Text className="text-fg-secondary text-xs mt-1.5 leading-5">
              1. 요청 즉시 큐에 등록 (디바이스 로컬){'\n'}
              2. 백엔드 처리 (시험 후 활성){'\n'}
              3. 등록 이메일로 zip 발송 (30일 이내){'\n'}
              4. 발송 후 7일간 다운로드 가능
            </Text>
          </View>

          <View className="mt-7 mx-5">
            <Pressable className="bg-accent-500 rounded-2xl py-4 flex-row items-center justify-center active:opacity-90">
              <Download size={18} color="#FFFFFF" strokeWidth={2.4} />
              <Text className="text-white text-base font-extrabold ml-2">
                내보내기 요청
              </Text>
            </Pressable>
            <Text className="text-fg-tertiary text-2xs mt-2.5 px-1 text-center">
              지금은 DEMO 모드 — 실제 처리는 Supabase 연결 후.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
