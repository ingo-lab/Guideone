import { Link, Stack, useRouter } from 'expo-router';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Stethoscope,
  Wind,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WELLS_DVT_META } from '@/features/score/wellsDvt';

interface ScoreEntry {
  code: string;
  nameKo: string;
  nameEn: string;
  desc: string;
  category: string;
  status: 'live' | 'soon';
}

const SCORES: Record<string, ScoreEntry[]> = {
  심혈관: [
    {
      code: WELLS_DVT_META.code,
      nameKo: WELLS_DVT_META.nameKo,
      nameEn: WELLS_DVT_META.nameEn,
      desc: WELLS_DVT_META.description,
      category: WELLS_DVT_META.categoryKo,
      status: 'live',
    },
    { code: 'chads-vasc', nameKo: 'CHA₂DS₂-VASc', nameEn: 'CHA₂DS₂-VASc', desc: '심방세동 뇌졸중 위험', category: '심혈관', status: 'soon' },
    { code: 'has-bled', nameKo: 'HAS-BLED', nameEn: 'HAS-BLED', desc: '항응고제 출혈 위험', category: '심혈관', status: 'soon' },
    { code: 'timi-stemi', nameKo: 'TIMI Risk (STEMI)', nameEn: 'TIMI Risk for STEMI', desc: 'STEMI 30일 사망 위험', category: '심혈관', status: 'soon' },
    { code: 'grace', nameKo: 'GRACE', nameEn: 'GRACE', desc: 'ACS 사망·MI 위험', category: '심혈관', status: 'soon' },
    { code: 'killip', nameKo: 'Killip class', nameEn: 'Killip class', desc: 'STEMI 심부전 분류', category: '심혈관', status: 'soon' },
  ],
  '호흡·중환자': [
    { code: 'qsofa', nameKo: 'qSOFA', nameEn: 'qSOFA', desc: '패혈증 ICU 외 선별', category: '호흡·중환자', status: 'soon' },
    { code: 'curb-65', nameKo: 'CURB-65', nameEn: 'CURB-65', desc: '폐렴 중증도 평가', category: '호흡·중환자', status: 'soon' },
    { code: 'apache-ii', nameKo: 'APACHE II', nameEn: 'APACHE II', desc: 'ICU 중증도 점수', category: '호흡·중환자', status: 'soon' },
  ],
  신경: [
    { code: 'gcs', nameKo: 'GCS', nameEn: 'Glasgow Coma Scale', desc: '의식 수준 평가', category: '신경', status: 'soon' },
    { code: 'nihss', nameKo: 'NIHSS', nameEn: 'NIH Stroke Scale', desc: '뇌졸중 중증도 평가', category: '신경', status: 'soon' },
  ],
};

const CATEGORY_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  심혈관: HeartPulse,
  '호흡·중환자': Wind,
  신경: Activity,
};

const ALL = Object.values(SCORES).flat();
const LIVE_COUNT = ALL.filter((s) => s.status === 'live').length;

export default function ScoresIndexScreen() {
  const router = useRouter();
  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                점수 계산기
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              임상 점수를{'\n'}손가락 두 번에.
            </Text>
            <Text className="text-fg-secondary text-base mt-3 leading-6">
              {ALL.length}개 점수 · {LIVE_COUNT}개 활성. Wells (DVT) 부터 시작했어요.
            </Text>
          </View>

          {/* Categories */}
          {Object.entries(SCORES).map(([cat, items]) => {
            const Icon = CATEGORY_ICON[cat] ?? Stethoscope;
            return (
              <View key={cat} className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <Icon size={14} color="#8B95A1" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    {cat}
                  </Text>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {items.map((s, i) => (
                    <ScoreRow
                      key={s.code}
                      score={s}
                      isLast={i === items.length - 1}
                    />
                  ))}
                </View>
              </View>
            );
          })}

          {/* footer text */}
          <Text className="text-fg-tertiary text-2xs mt-6 px-6 text-center leading-5">
            나머지 점수들은 시험 후 추가됩니다.{'\n'}순서·우선순위는 Darren 의 임상 빈도 기반.
          </Text>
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

function ScoreRow({ score, isLast }: { score: ScoreEntry; isLast: boolean }) {
  const live = score.status === 'live';
  const inner = (
    <Pressable
      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View
        className={`w-2 h-2 rounded-full ${live ? 'bg-accent-500' : 'bg-fg-tertiary'} mt-2 mr-3`}
      />
      <View className="flex-1 mr-2">
        <Text
          className={`text-base font-semibold ${live ? 'text-fg-primary' : 'text-fg-secondary'}`}
        >
          {score.nameKo}
        </Text>
        <Text className="text-fg-tertiary text-xs mt-0.5">{score.desc}</Text>
      </View>
      {live ? (
        <View className="bg-accent-50 px-2 py-0.5 rounded-md mr-2">
          <Text className="text-accent-700 text-2xs font-extrabold">활성</Text>
        </View>
      ) : (
        <View className="bg-bg-secondary px-2 py-0.5 rounded-md mr-2">
          <Text className="text-fg-tertiary text-2xs font-bold">곧 추가</Text>
        </View>
      )}
      <ChevronRight size={16} color={live ? '#059669' : '#8B95A1'} strokeWidth={2.2} />
    </Pressable>
  );

  if (live) {
    return (
      <Link href={{ pathname: '/scores/[code]', params: { code: score.code } }} asChild>
        {inner}
      </Link>
    );
  }
  return inner;
}
