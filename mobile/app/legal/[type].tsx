import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CONTENT: Record<string, { title: string; updated: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: '2026-04-26',
    body: [
      'GuideOne 은 한국 PIPA 기준에 따라 사용자 정보를 처리합니다.',
      '수집 항목: 이메일, segment(본과생/인턴/전공의/연구자), 사용 history (즐겨찾기·검색).',
      '보관 기간: 계정 유지 동안. 탈퇴 시 30일 grace 후 영구 삭제.',
      '제3자 제공: 없음. 학회·의국과 통계·anonymized 결과만 공유 가능 (사전 옵트인 시).',
      '14세 미만 가입 불가.',
      '본 정책의 정식 버전은 변호사 자문 후 시험 종료 시점 (2026-05) 에 v1 으로 갱신됩니다.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: '2026-04-26',
    body: [
      'GuideOne 은 학회 가이드라인을 인용·요약하는 교육·참고 도구입니다.',
      '본 앱은 의료기기가 아니며 진단·치료 결정 도구가 아닙니다.',
      '모든 임상 판단은 자격 있는 의료진의 책임입니다.',
      '본 앱의 콘텐츠는 학회·정부 고시의 인용·요약으로, 출시 전 의학 reviewer 사인오프를 거칩니다.',
      '사용자가 입력한 환자 정보는 자동 익명화되나, 가능하면 식별 정보 입력은 권장하지 않습니다.',
      '서비스 가용성 99.5% 목표. SLA 별도 합의 시 변경 가능.',
    ],
  },
  disclaimer: {
    title: '의료 면책',
    updated: '2026-04-26',
    body: [
      '본 앱은 학회 가이드라인을 인용·요약하는 교육·참고 도구입니다.',
      '본 앱은 의료기기가 아닙니다. 진단·치료를 직접 권고하지 않습니다.',
      '모든 임상 판단은 환자를 직접 진료하는 의료진의 책임입니다.',
      '가이드라인은 자주 개정됩니다. 카드 하단의 검수일을 항상 확인하세요.',
      '보험 정보는 참고용이며, 정확한 처리는 원무과 또는 건강보험심사평가원 (HIRA) 에 확인이 필요합니다.',
      '약 용량·금기·상호작용은 처방 전 약전·DUR 시스템에서 별도 확인이 필요합니다.',
    ],
  },
};

export default function LegalScreen() {
  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: string }>();
  const data = CONTENT[type] ?? CONTENT.disclaimer;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* Title */}
          <View className="px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
              약관 · 면책
            </Text>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight mt-1.5">
              {data.title}
            </Text>
            <Text className="text-fg-tertiary text-xs mt-2">
              마지막 개정 {data.updated}
            </Text>
          </View>

          {/* Body */}
          <View className="mt-7 mx-5 bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
            {data.body.map((para, i) => (
              <View key={i} className={i > 0 ? 'mt-4 pt-4 border-t border-bg-tertiary' : ''}>
                <Text className="text-fg-primary text-sm leading-6">
                  {para}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
