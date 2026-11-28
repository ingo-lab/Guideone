/**
 * FAQ — Round 160.
 *
 * 사용자 보고: "자주 묻는 질문등은 알아서 준비해줘"
 *
 * Route: /faq (Stack.Screen 으로 root layout 에 등록)
 * 진입: profile.tsx 의 "자주 묻는 질문 (FAQ)" 행
 *
 * Layout:
 *   - 헤더 (back + 타이틀)
 *   - 검색 input (질문/답변 텍스트 매칭)
 *   - 카테고리 chip row (전체 / 앱 소개 / 임상 사용 / 회진 모드 / 메모 / 개인정보)
 *   - 아코디언 list (질문 클릭 → 답변 펼침)
 *   - F120 DisclaimerFooter
 *
 * F250: 제목/버튼 모두 명사형, 액션 동사 없음.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronDown, ChevronLeft, ChevronUp, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FAQ_CATEGORY_META,
  FAQ_ITEMS,
  PERSONA_GROUP_META,
  type FaqCategory,
  type PersonaGroup,
} from '@/data/faqItems';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

type FilterKey = 'all' | FaqCategory;
type PersonaFilterKey = 'all' | PersonaGroup;

const FILTER_CHIPS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'intro', label: FAQ_CATEGORY_META.intro.label },
  { key: 'clinical', label: FAQ_CATEGORY_META.clinical.label },
  { key: 'rounds', label: FAQ_CATEGORY_META.rounds.label },
  { key: 'notes', label: FAQ_CATEGORY_META.notes.label },
  { key: 'privacy', label: FAQ_CATEGORY_META.privacy.label },
];

const PERSONA_CHIPS: { key: PersonaFilterKey; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'student',    label: PERSONA_GROUP_META.student.label },
  { key: 'intern',     label: PERSONA_GROUP_META.intern.label },
  { key: 'resident',   label: PERSONA_GROUP_META.resident.label },
  { key: 'attending',  label: PERSONA_GROUP_META.attending.label },
  { key: 'researcher', label: PERSONA_GROUP_META.researcher.label },
];

export default function FaqScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const [filter, setFilter] = useState<FilterKey>('all');
  const [personaFilter, setPersonaFilter] = useState<PersonaFilterKey>('all');
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (filter !== 'all' && item.category !== filter) return false;
      if (personaFilter !== 'all') {
        const target = item.personas;
        if (!target || !target.includes(personaFilter)) return false;
      }
      if (q) {
        const haystack = `${item.question} ${item.answer}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [filter, personaFilter, query]);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => {
                if (router.canGoBack()) router.back();
                else router.replace('/(tabs)/profile');
              }}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
              자주 묻는 질문
            </Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-3">
            <Eyebrow color="#0F7575">FAQ · {FAQ_ITEMS.length} 항목</Eyebrow>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              GuideOne 사용 안내
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              앱 사용 중 자주 받는 질문들을 모았어요. 카테고리 / 검색으로 빠르게 찾으세요.
            </Text>
          </View>

          {/* Search */}
          <View className="px-5 mb-3">
            <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
              <Search size={16} color="#7A8497" strokeWidth={2.2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="질문 / 답변 검색"
                placeholderTextColor={fg.tertiary}
                className="flex-1 ml-2 text-sm text-fg-primary dark:text-fg-d-primary"
                accessibilityLabel="FAQ 검색"
                returnKeyType="search"
              />
            </View>
          </View>

          {/* Category chip row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 8 }}
          >
            {FILTER_CHIPS.map((chip) => {
              const active = filter === chip.key;
              return (
                <Pressable
                  key={chip.key}
                  onPress={() => setFilter(chip.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${chip.label} 카테고리`}
                  accessibilityState={{ selected: active }}
                  className={`px-4 py-2 rounded-full border ${
                    active
                      ? 'bg-accent-500 border-accent-500'
                      : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
                  }`}
                >
                  <Text
                    className={`text-sm font-bold ${
                      active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                    }`}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Persona chip row */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 12 }}
          >
            {PERSONA_CHIPS.map((chip) => {
              const active = personaFilter === chip.key;
              return (
                <Pressable
                  key={chip.key}
                  onPress={() => setPersonaFilter(chip.key)}
                  accessibilityRole="button"
                  accessibilityLabel={`${chip.label} 페르소나`}
                  accessibilityState={{ selected: active }}
                  className={`px-4 py-1.5 rounded-full border ${
                    active
                      ? 'bg-brand-700 border-brand-700'
                      : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
                  }`}
                >
                  <Text
                    className={`text-xs font-semibold ${
                      active ? 'text-white' : 'text-fg-tertiary dark:text-fg-d-secondary'
                    }`}
                  >
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* FAQ list */}
          <View className="px-5">
            {filtered.length === 0 ? (
              <View className="py-12 items-center">
                <Text className="text-fg-tertiary text-sm">검색 결과가 없습니다.</Text>
              </View>
            ) : (
              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden">
                {filtered.map((item, i) => {
                  const isExpanded = expandedIds.has(item.id);
                  return (
                    <View
                      key={item.id}
                      className={i === filtered.length - 1 ? '' : 'border-b border-bg-tertiary dark:border-bg-d-tertiary'}
                    >
                      <Pressable
                        onPress={() => toggle(item.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`${item.question} ${isExpanded ? '접기' : '펼치기'}`}
                        accessibilityState={{ expanded: isExpanded }}
                        className="px-4 py-3.5 flex-row items-start active:bg-bg-secondary dark:active:bg-bg-d-tertiary"
                      >
                        <View className="flex-1 mr-3">
                          <Text className="text-2xs text-brand-700 dark:text-brand-300 font-bold mb-1">
                            {FAQ_CATEGORY_META[item.category].label}
                          </Text>
                          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
                            {item.question}
                          </Text>
                        </View>
                        {isExpanded ? (
                          <ChevronUp size={18} color="#7A8497" strokeWidth={2.2} />
                        ) : (
                          <ChevronDown size={18} color="#7A8497" strokeWidth={2.2} />
                        )}
                      </Pressable>
                      {isExpanded ? (
                        <View className="px-4 pb-4 pt-1">
                          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6">
                            {item.answer}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Helper hint */}
          <View className="mt-5 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs leading-5">
              답변이 없거나 다른 도움이 필요하면 메모 탭 → "새 메모" 로 적어주세요.
              다음 콘텐츠 업데이트 때 반영합니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang={lang} />
    </View>
  );
}
