import {
  Bell,
  Bookmark,
  ChevronRight,
  GraduationCap,
  Layers,
  MessageCircle,
  Pill,
  ScrollText,
  Stethoscope,
  Wrench,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * 둘러보기 — Explore tab (placeholder until Phase 2 의 본 화면 연결)
 *
 * 첫 슬라이스 단계에서 사용자가 "이 앱이 뭘 하려는지" 한 눈에 보게 하는 가이드 페이지.
 * 시험 후 백엔드·콘텐츠 갈수록 각 카드가 실제 화면으로 연결됨.
 */

const NOW_FEATURES = [
  {
    icon: Stethoscope,
    title: '가이드라인 카드',
    sub: 'STEMI · ESC 2023 · 대한심장학회 2024',
    state: 'live',
  },
  {
    icon: Pill,
    title: '약 + 보험 layer',
    sub: 'EDI · KDC · 자기부담률',
    state: 'live',
  },
  {
    icon: Layers,
    title: '점수 계산기',
    sub: 'Wells DVT 부터',
    state: 'live',
  },
] as const;

const NEXT_FEATURES = [
  {
    icon: GraduationCap,
    title: '학습 모드 (학생)',
    sub: '카드 → flashcard · Anki export',
    eta: '시험 후',
  },
  {
    icon: MessageCircle,
    title: '카카오 채널 봇',
    sub: '단톡에서 키워드 검색',
    eta: '시험 후',
  },
  {
    icon: Bell,
    title: '가이드라인 개정 알림',
    sub: 'segment 별 broadcast',
    eta: 'M4-6',
  },
  {
    icon: Bookmark,
    title: '의국 노하우 layer',
    sub: '윗년차 코멘트 · 면허 검증',
    eta: 'M7-9',
  },
] as const;

export default function ExploreScreen() {
  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView
          contentContainerClassName="pb-24"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          <View className="px-5 pt-4 pb-3">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full flex-row items-center mb-4">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                둘러보기
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              가이드라인을 한 곳에서{'\n'}쓰기 편하게.
            </Text>
            <Text className="text-fg-secondary text-base mt-3 leading-6">
              한국 학회 가이드라인 + 보험 + 점수 계산을 통합한 임상 substrate.
              본과생부터 전공의까지 segment 별 view 로 사용해요.
            </Text>
          </View>

          {/* Live now */}
          <View className="mt-6 px-5">
            <View className="flex-row items-center mb-3">
              <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-2" />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                지금 작동
              </Text>
            </View>

            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {NOW_FEATURES.map((f, i) => (
                <Pressable
                  key={f.title}
                  className={`px-4 py-4 flex-row items-center active:bg-bg-secondary ${
                    i < NOW_FEATURES.length - 1 ? 'border-b border-bg-tertiary' : ''
                  }`}
                >
                  <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center mr-3">
                    <f.icon size={18} color="#059669" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary text-base font-semibold">
                      {f.title}
                    </Text>
                    <Text className="text-fg-tertiary text-xs mt-0.5">{f.sub}</Text>
                  </View>
                  <ChevronRight size={18} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* Coming next */}
          <View className="mt-7 px-5">
            <View className="flex-row items-center mb-3">
              <View className="w-1.5 h-1.5 rounded-full bg-fg-tertiary mr-2" />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                곧 추가돼요
              </Text>
            </View>

            <View className="gap-2.5">
              {NEXT_FEATURES.map((f) => (
                <View
                  key={f.title}
                  className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4 flex-row items-center"
                >
                  <View className="w-10 h-10 rounded-full bg-bg-secondary items-center justify-center mr-3">
                    <f.icon size={18} color="#4E5968" strokeWidth={2} />
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-secondary text-base font-semibold">
                      {f.title}
                    </Text>
                    <Text className="text-fg-tertiary text-xs mt-0.5">{f.sub}</Text>
                  </View>
                  <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                    <Text className="text-fg-tertiary text-2xs font-bold">{f.eta}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Why we built this — 가치 제안 */}
          <View className="mt-7 mx-5 bg-brand-500 rounded-3xl p-6 overflow-hidden">
            <View className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-brand-400 opacity-30" />

            <Text className="text-brand-100 text-2xs font-extrabold tracking-widest uppercase">
              왜 만들었나
            </Text>
            <Text className="text-white text-xl font-extrabold mt-2 leading-7">
              UpToDate 는{'\n'}한국 임상에 안 맞아요.
            </Text>
            <Text className="text-brand-50 text-sm mt-3 leading-5">
              영어, 비싸고, 보험 코드도 없고, 윗년차 코멘트도 없어요.
              GuideOne 은 한국 학회 가이드라인 + 보험 + 노하우 를 한 화면에
              담는 게 목표예요.
            </Text>
          </View>

          {/* Tools */}
          <View className="mt-7 px-5">
            <View className="flex-row items-center mb-3">
              <Wrench size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                기술 스택
              </Text>
            </View>
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-4">
              <View className="flex-row flex-wrap gap-1.5">
                {[
                  'Expo SDK 54',
                  'TypeScript',
                  'NativeWind v4',
                  'Zustand',
                  'TanStack Query',
                  'Drizzle SQLite',
                  'Pretendard',
                  'minisearch',
                ].map((t) => (
                  <View
                    key={t}
                    className="bg-bg-secondary px-2.5 py-1 rounded-md"
                  >
                    <Text className="text-fg-secondary text-2xs font-semibold">{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Source link */}
          <View className="mt-5 px-5">
            <Pressable className="bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3.5 flex-row items-center active:bg-bg-tertiary">
              <ScrollText size={18} color="#4E5968" strokeWidth={2} />
              <Text className="text-fg-secondary text-sm font-semibold ml-2.5 flex-1">
                docs/ — PRD · Architecture · Design
              </Text>
              <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          <View className="h-8" />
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
