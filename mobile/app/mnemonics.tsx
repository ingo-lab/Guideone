/**
 * /mnemonics — 의학 니모닉(암기법) 모음 (Medical Mnemonics) — MN01.
 *
 * 학생/인턴이 늘 쓰는 고전적 의학 암기법(MUDPILES, SOCRATES 등)을 빠르게
 * OFFLINE 으로 찾는 참고 화면. 니모닉 OR 주제 OR 항목 의미로 검색,
 * 카테고리 칩으로 필터.
 *
 * 이것은 교육용 암기 보조(memory aid)이며 임상 조언이 아니다. 각 항목은
 * 사실적·명사형 나열이며 지시/권고가 아니다. (SaMD 비접촉)
 *
 * 규칙:
 *   - F250: 정보·명사형 표현만. 액션 동사 명령형 없음.
 *   - F120: DisclaimerFooter 하단 고정 (+ 화면 전용 보조 안내선).
 *   - PHI 0: 정적 참조 데이터.
 *   - useSafeBack: 콜드 스타트/딥링크에서도 갇히지 않는 뒤로가기.
 *   - 다크 모드 토큰 + 접근성 라벨.
 *   - 성능: FlatList 로 50개 항목 가상화. 헤더(검색/칩)는 ListHeaderComponent.
 */

import { Stack } from 'expo-router';
import { Brain, ChevronLeft } from 'lucide-react-native';
import { memo, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  MNEMONIC_CATEGORY_META,
  type MedicalMnemonic,
} from '@/data/medicalMnemonics';
import { listMnemonicCategories, searchMnemonics } from '@/features/mnemonics/searchMnemonics';
import { useSafeBack } from '@/lib/useSafeBack';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';

const ALL = 'all' as const;
type CategoryFilter = typeof ALL | string;

// 화면 전용 보조 안내(교육용 암기 보조임을 명시) — F120 공통 footer 위에 함께 노출.
const FEATURE_NOTE = '교육용 암기 보조 · 임상 판단 아님';

// 카테고리 코드 → 한국어 라벨 (메타에 없으면 코드 그대로).
function categoryLabel(code: string): string {
  const meta = (MNEMONIC_CATEGORY_META as Record<string, { ko: string }>)[code];
  return meta ? meta.ko : code;
}

// 데이터에 실제 존재하는 카테고리 (정의 순서).
const PRESENT_CATEGORIES = listMnemonicCategories();

interface ChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

const FilterChip = memo(function FilterChip({ label, isActive, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={`${label} 카테고리 필터`}
      className={`px-3.5 py-2 rounded-full mr-2 border active:opacity-70 ${
        isActive
          ? 'bg-accent-500 border-accent-500'
          : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-bold ${
          isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
});

const MnemonicCard = memo(function MnemonicCard({ item }: { item: MedicalMnemonic }) {
  const a11yItems = item.items.map((it) => `${it.key}: ${it.meaningKo}`).join(', ');
  return (
    <View
      accessible
      accessibilityLabel={`${item.mnemonic}, ${item.topicKo}, ${categoryLabel(
        item.category,
      )}. ${a11yItems}`}
      className="mx-5 mb-3 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 shadow-sm"
    >
      {/* 헤더: 니모닉(큰 표기) + 카테고리 태그 */}
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-2">
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight"
            numberOfLines={2}
          >
            {item.mnemonic}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 leading-5">
            {item.topicKo}
          </Text>
        </View>
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md self-start">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
            {categoryLabel(item.category)}
          </Text>
        </View>
      </View>

      {/* 확장 항목 — key (badge) + meaningKo */}
      <View className="mt-3 border-t border-bg-tertiary dark:border-bg-d-tertiary pt-2.5">
        {item.items.map((it, idx) => (
          <View key={`${item.id}-${idx}`} className="flex-row items-start py-1">
            <View className="min-w-[40px] mr-2.5 items-center">
              <View className="bg-accent-50 dark:bg-bg-d-tertiary rounded-md px-2 py-0.5">
                <Text className="text-accent-700 dark:text-accent-300 text-xs font-extrabold">
                  {it.key}
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm flex-1 leading-5">
              {it.meaningKo}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
});

export default function MnemonicsScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>(ALL);

  // 검색 + 필터 (순수 함수). query/category 변경 시에만 재계산.
  const results = useMemo<MedicalMnemonic[]>(
    () =>
      searchMnemonics(query, {
        category: category === ALL ? undefined : category,
      }),
    [query, category],
  );

  const chips: CategoryFilter[] = useMemo(() => [ALL, ...PRESENT_CATEGORIES], []);

  // 헤더(hero + 검색 + 칩 + count)는 리스트 위에 한 번만 렌더.
  const header = (
    <View>
      {/* Hero */}
      <View className="px-5 pt-2">
        <View className="flex-row items-center mb-2">
          <Brain size={12} color="#0F7575" strokeWidth={2.4} />
          <View className="ml-1.5">
            <Eyebrow color="#0F7575">의학 니모닉</Eyebrow>
          </View>
        </View>
        <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
          외우기 쉬운{'\n'}고전 암기법 모음.
        </Text>
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
          MUDPILES · SOCRATES · SITS … 니모닉 또는 주제로 검색. 완전 오프라인.
        </Text>
      </View>

      {/* Search */}
      <View className="px-5 mt-4">
        <InlineSearchBar
          value={query}
          onChange={setQuery}
          placeholder="니모닉 / 주제 / 항목 (mudpiles, 통증, 뇌신경…)"
          accessibilityLabel="의학 니모닉 검색"
        />
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 14 }}
        keyboardShouldPersistTaps="handled"
      >
        {chips.map((c) => (
          <FilterChip
            key={c}
            label={c === ALL ? '전체' : categoryLabel(c)}
            isActive={category === c}
            onPress={() => setCategory(c)}
          />
        ))}
      </ScrollView>

      {/* Count */}
      <View className="px-5 pb-2">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
          {results.length}개 암기법
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        {/* Header bar */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
            의학 니모닉
          </Text>
        </View>

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MnemonicCard item={item} />}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 96 }}
          style={{ flex: 1 }}
          ListEmptyComponent={
            <View className="mx-5 mt-8 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold">
                검색 결과 없음
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center leading-5">
                다른 니모닉이나 주제로 시도해보세요. 항목 의미(메탄올, 뇌신경)로도 매칭됩니다.
              </Text>
            </View>
          }
          ListFooterComponent={
            <View className="px-5 pt-1">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
                {FEATURE_NOTE}
              </Text>
            </View>
          }
        />
      </SafeAreaView>

      {/* F120 — sticky disclaimer */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
