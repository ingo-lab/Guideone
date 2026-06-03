import { Stack } from 'expo-router';
import { ChevronLeft, GraduationCap, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PREP_SPECIALTIES,
  prepForSpecialty,
  type PrepItem,
} from '@/data/rotationPrep';
import { useSafeBack } from '@/lib/useSafeBack';
import { useAuthStore } from '@/stores/auth';

/**
 * /prepare — 실습/인턴/레지던트 분과별 준비 제안 (Round 30).
 *
 * 사용자 요청 (Round 30): 체크박스 진행률 제거 — 단순 제안 bullet 만.
 * specialty 가 설정돼 있으면 그 과를 default 로 펼침.
 */

export default function PrepareScreen() {
  const onBack = useSafeBack();
  const userSpecialty = useAuthStore((s) => s.user?.specialty || '');
  const initial =
    PREP_SPECIALTIES.find((p) => p.key === userSpecialty)?.key ??
    PREP_SPECIALTIES[0]?.key ??
    '';
  const [active, setActive] = useState<string>(initial);

  const prep = prepForSpecialty(active);
  const totalCount = prep ? prep.sections.reduce((s, sec) => s + sec.items.length, 0) : 0;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">분과 준비</Text>
            <View className="flex-1" />
          </View>

          {/* Hero */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center mb-3">
              <GraduationCap size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                실습 / 인턴 / R1+
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              과 들어가기 전에{'\n'}짧게 한 번
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              도착 전 외울 것 / 첫 주 손에 익혀야 할 것 / 꼭 읽을 가이드라인 — 제안 모음.
            </Text>
          </View>

          {/* Specialty selector */}
          <View className="mt-5">
            <Text className="px-5 text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-5 gap-2"
            >
              {PREP_SPECIALTIES.map((s) => {
                const isActive = active === s.key;
                return (
                  <Pressable
                    key={s.key}
                    onPress={() => setActive(s.key)}
                    className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                      isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    <Text className="text-base mr-1.5">{s.emoji}</Text>
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {s.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
              <View className="w-2" />
            </ScrollView>
          </View>

          {/* Specialty banner */}
          {prep ? (
            <View className="mt-5 mx-5 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm flex-row items-center">
              <Text className="text-2xl mr-2">{prep.emoji}</Text>
              <View className="flex-1">
                <Text className="text-fg-primary text-base font-extrabold">{prep.labelKo}</Text>
                <Text className="text-fg-tertiary text-2xs">{prep.audience}</Text>
              </View>
              <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                <Text className="text-fg-tertiary text-2xs font-bold tabular-nums">
                  {totalCount}개 제안
                </Text>
              </View>
            </View>
          ) : null}

          {/* Sections — 단순 제안 bullet (Round 30: 체크 기능 제거) */}
          {prep
            ? prep.sections.map((sec, sIdx) => (
                <View key={sec.title} className="mt-6 px-5">
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
                    {sIdx + 1}. {sec.title}
                  </Text>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {sec.items.map((item, i) => (
                      <PrepRow
                        key={item.id}
                        item={item}
                        isLast={i === sec.items.length - 1}
                      />
                    ))}
                  </View>
                </View>
              ))
            : (
              <View className="mx-5 mt-6 bg-bg-secondary rounded-2xl p-8 items-center">
                <Text className="text-fg-tertiary text-sm">이 분과 준비 가이드는 작성 중</Text>
              </View>
            )}

          <View className="mt-8 mx-5 bg-bg-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              새로 도는 과 시작 전 1주 전쯤 한 번 훑어보면 좋은 항목들. 진행률 추적은 없음 —
              그냥 참고만.
            </Text>
          </View>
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

function PrepRow({
  item,
  isLast,
}: {
  item: PrepItem;
  isLast: boolean;
}) {
  return (
    <View
      className={`px-4 py-3 flex-row items-start ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View className="mt-1 mr-3">
        <Sparkles size={12} color="#059669" strokeWidth={2.4} />
      </View>
      <View className="flex-1">
        <Text className="text-fg-primary text-sm font-semibold leading-5">
          {item.text}
        </Text>
        {item.hint ? (
          <Text className="text-fg-tertiary text-2xs mt-1 leading-4">{item.hint}</Text>
        ) : null}
      </View>
    </View>
  );
}
