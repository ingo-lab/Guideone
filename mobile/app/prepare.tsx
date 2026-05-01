import { Stack, useRouter } from 'expo-router';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  Circle,
  GraduationCap,
  RotateCcw,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PREP_SPECIALTIES,
  prepForSpecialty,
  ROTATION_PREPS,
  type PrepItem,
} from '@/data/rotationPrep';
import { useAuthStore } from '@/stores/auth';
import { usePrepProgressStore } from '@/stores/prepProgress';

/**
 * /prepare — 실습/인턴/레지던트 분과별 준비 체크리스트 (Round 27).
 *
 * 사용자 specialty 가 설정돼 있으면 그 과를 default 로 펼침. 체크박스
 * 진행률은 디바이스 로컬 저장 (AsyncStorage).
 */

export default function PrepareScreen() {
  const router = useRouter();
  const userSpecialty = useAuthStore((s) => s.user?.specialty || '');
  const initial =
    PREP_SPECIALTIES.find((p) => p.key === userSpecialty)?.key ??
    PREP_SPECIALTIES[0]?.key ??
    '';
  const [active, setActive] = useState<string>(initial);

  const completedAt = usePrepProgressStore((s) => s.completedAt);
  const toggle = usePrepProgressStore((s) => s.toggle);
  const reset = usePrepProgressStore((s) => s.reset);

  const prep = prepForSpecialty(active);
  const allItems = prep ? prep.sections.flatMap((s) => s.items.map((i) => i.id)) : [];
  const doneCount = allItems.filter((id) => completedAt[id]).length;
  const totalCount = allItems.length;
  const pct = totalCount > 0 ? doneCount / totalCount : 0;

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">분과 준비</Text>
            <View className="flex-1" />
            {totalCount > 0 ? (
              <Pressable
                onPress={() => reset(allItems)}
                className="px-3 py-1.5 mr-1 rounded-full bg-bg-secondary active:opacity-70 flex-row items-center"
              >
                <RotateCcw size={11} color="#4E5968" strokeWidth={2.4} />
                <Text className="text-fg-secondary text-2xs font-bold ml-1">초기화</Text>
              </Pressable>
            ) : null}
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
              도착 전 외울 것 / 첫 주 손에 익혀야 할 것 / 꼭 읽을 가이드라인.
              체크해두면 다음에 다시 돌 때 어디서부터 시작할지 보임.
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

          {/* Progress */}
          {prep ? (
            <View className="mt-5 mx-5">
              <View className="bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center">
                    <Text className="text-2xl mr-2">{prep.emoji}</Text>
                    <View>
                      <Text className="text-fg-primary text-base font-extrabold">{prep.labelKo}</Text>
                      <Text className="text-fg-tertiary text-2xs">{prep.audience}</Text>
                    </View>
                  </View>
                  <View className="bg-accent-50 px-2.5 py-1 rounded-full">
                    <Text className="text-accent-700 text-2xs font-extrabold tabular-nums">
                      {doneCount} / {totalCount}
                    </Text>
                  </View>
                </View>
                <View className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden mt-2">
                  <View
                    className="h-full bg-accent-500"
                    style={{ width: `${Math.max(pct * 100, 2)}%` }}
                  />
                </View>
              </View>
            </View>
          ) : null}

          {/* Sections */}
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
                        done={Boolean(completedAt[item.id])}
                        onToggle={() => toggle(item.id)}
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
              체크는 디바이스에만 저장됩니다. 새로 도는 과 시작 전 1주 전쯤 한 번 훑어보고
              모르는 항목 위주로 빠르게 점검.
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
  done,
  onToggle,
  isLast,
}: {
  item: PrepItem;
  done: boolean;
  onToggle: () => void;
  isLast: boolean;
}) {
  return (
    <Pressable
      onPress={onToggle}
      className={`px-4 py-3 flex-row items-start active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
    >
      <View className="mt-0.5 mr-3">
        {done ? (
          <CheckCircle2 size={20} color="#059669" strokeWidth={2.2} fill="#ECFDF5" />
        ) : (
          <Circle size={20} color="#B0B8C1" strokeWidth={2} />
        )}
      </View>
      <View className="flex-1">
        <Text
          className={`text-sm font-semibold leading-5 ${
            done ? 'text-fg-tertiary line-through' : 'text-fg-primary'
          }`}
        >
          {item.text}
        </Text>
        {item.hint ? (
          <Text className="text-fg-tertiary text-2xs mt-1 leading-4">{item.hint}</Text>
        ) : null}
      </View>
      {done ? (
        <View className="bg-accent-50 px-1.5 py-0.5 rounded-md ml-2">
          <Check size={10} color="#059669" strokeWidth={2.6} />
        </View>
      ) : null}
    </Pressable>
  );
}
