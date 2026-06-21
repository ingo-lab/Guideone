/**
 * DR05 — 환자 설명 카드 스크린
 *
 * 완전 오프라인 — bundled seed data 사용. 백엔드 호출 없음.
 * F250: 모든 임상 내용 정보형/명사형. 액션 동사 없음.
 * F120: DisclaimerFooter 하단 고정.
 */

import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Heart,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import {
  EXPLANATION_CATEGORY_META,
  EXPLANATION_SPECIALTY_META,
  PATIENT_EXPLANATIONS,
  type ExplanationCategory,
  type ExplanationSpecialty,
  type PatientExplanation,
} from '@/data/patientExplanations';
import { usePatientExplanationsStore } from '@/stores/patientExplanations';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

type CategoryFilter = ExplanationCategory | 'all';
type SpecialtyFilter = ExplanationSpecialty | 'all';

const CATEGORY_FILTERS: Array<{ key: CategoryFilter; label: string }> = [
  { key: 'all', label: '전체' },
  { key: 'condition', label: '질환' },
  { key: 'procedure', label: '시술' },
  { key: 'medication', label: '약물' },
  { key: 'lifestyle', label: '생활' },
];

const CATEGORY_BADGE: Record<
  ExplanationCategory,
  { bg: string; text: string }
> = {
  condition:  { bg: '#EFF6FF', text: '#2563EB' },
  procedure:  { bg: '#FAF5FF', text: '#7C3AED' },
  medication: { bg: '#FFFBEB', text: '#D97706' },
  lifestyle:  { bg: '#ECFDF5', text: '#059669' },
};

// ---------------------------------------------------------------------------
// QAItem sub-component
// ---------------------------------------------------------------------------

interface QAItemProps {
  q: string;
  a: string;
}

function QAItem({ q, a }: QAItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <View className="border-t border-bg-tertiary">
      <Pressable
        onPress={() => setOpen((v) => !v)}
        accessibilityRole="button"
        accessibilityLabel={q}
        accessibilityHint={open ? '답변 접기' : '답변 보기'}
        className="py-3 px-4 flex-row items-center justify-between active:bg-bg-secondary"
      >
        <Text className="text-fg-primary text-sm font-semibold flex-1 pr-2 leading-5">
          {q}
        </Text>
        {open ? (
          <ChevronUp size={14} color="#8B95A1" strokeWidth={2.2} />
        ) : (
          <ChevronDown size={14} color="#8B95A1" strokeWidth={2.2} />
        )}
      </Pressable>
      {open ? (
        <View className="px-4 pb-3">
          <Text className="text-fg-secondary text-sm leading-6">{a}</Text>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// ExplanationCard sub-component
// ---------------------------------------------------------------------------

interface ExplanationCardProps {
  item: PatientExplanation;
  patientMode: boolean;
  isFav: boolean;
  onToggleFav: (id: string) => void;
}

function ExplanationCard({
  item,
  patientMode,
  isFav,
  onToggleFav,
}: ExplanationCardProps) {
  const badge = CATEGORY_BADGE[item.category];
  const catMeta = EXPLANATION_CATEGORY_META[item.category];
  const specMeta = EXPLANATION_SPECIALTY_META[item.specialty];

  return (
    <View
      className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm mb-3"
      accessibilityRole="none"
      accessibilityLabel={`${item.titleKo} 설명 카드`}
    >
      {/* Header */}
      <View className="px-4 pt-4 pb-3">
        {/* Badges row */}
        <View className="flex-row items-center gap-2 mb-2 flex-wrap">
          <View
            style={{ backgroundColor: badge.bg }}
            className="px-2.5 py-0.5 rounded-full"
          >
            <Text style={{ color: badge.text }} className="text-2xs font-extrabold">
              {catMeta.labelKo}
            </Text>
          </View>
          <View className="bg-bg-secondary px-2.5 py-0.5 rounded-full">
            <Text className="text-fg-tertiary text-2xs font-bold">
              {specMeta.nameKo}
            </Text>
          </View>
        </View>

        {/* Title + favorite */}
        <View className="flex-row items-start justify-between">
          <View className="flex-1 mr-2">
            <Text
              className={`text-fg-primary font-extrabold leading-tight ${
                patientMode ? 'text-2xl' : 'text-lg'
              }`}
            >
              {item.titleKo}
            </Text>
            <Text className="text-fg-tertiary text-xs mt-0.5 leading-4">
              {item.titleMedical}
            </Text>
          </View>
          <Pressable
            onPress={() => onToggleFav(item.id)}
            accessibilityRole="button"
            accessibilityLabel={isFav ? '즐겨찾기 제거' : '즐겨찾기 추가'}
            className="p-2 active:opacity-60"
          >
            <Heart
              size={20}
              color={isFav ? '#EF4444' : '#CBD5E1'}
              fill={isFav ? '#EF4444' : 'none'}
              strokeWidth={2}
            />
          </Pressable>
        </View>
      </View>

      {/* Body explanation */}
      <View className="px-4 pb-3">
        <Text
          className={`text-fg-secondary leading-relaxed ${
            patientMode ? 'text-lg' : 'text-sm'
          }`}
        >
          {item.bodyKo}
        </Text>
      </View>

      {/* Key Points */}
      <View className="px-4 pb-3">
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
          핵심 포인트
        </Text>
        {item.keyPoints.map((pt, i) => (
          <View key={i} className="flex-row items-start mb-1.5">
            <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-1.5 mr-2.5 flex-shrink-0" />
            <Text
              className={`text-fg-primary flex-1 leading-5 ${
                patientMode ? 'text-base' : 'text-sm'
              }`}
            >
              {pt}
            </Text>
          </View>
        ))}
      </View>

      {/* Related drugs */}
      {item.relatedDrugs && item.relatedDrugs.length > 0 ? (
        <View className="px-4 pb-3">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            관련 약물 참고
          </Text>
          <View className="flex-row flex-wrap gap-1.5">
            {item.relatedDrugs.map((drug, i) => (
              <View key={i} className="bg-bg-secondary px-2.5 py-1 rounded-full">
                <Text className="text-fg-secondary text-xs font-semibold">{drug}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Common Questions */}
      {item.commonQuestions.length > 0 ? (
        <View className="border-t border-bg-tertiary">
          <View className="px-4 pt-3 pb-1">
            <View className="flex-row items-center gap-1.5">
              <BookOpen size={12} color="#8B95A1" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                자주 묻는 질문
              </Text>
            </View>
          </View>
          {item.commonQuestions.map((qa, i) => (
            <QAItem key={i} q={qa.q} a={qa.a} />
          ))}
        </View>
      ) : null}

      {/* Disclaimer */}
      <View className="bg-bg-secondary px-4 py-2.5">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          {item.disclaimerKo}
        </Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function PatientExplainScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<SpecialtyFilter>('all');
  const [patientMode, setPatientMode] = useState(false);
  const [showSpecialtyFilter, setShowSpecialtyFilter] = useState(false);

  const { isFavorite, addFavorite, removeFavorite, addRecentlyViewed } =
    usePatientExplanationsStore();

  const handleToggleFav = useCallback(
    (id: string) => {
      if (isFavorite(id)) {
        removeFavorite(id);
      } else {
        addFavorite(id);
      }
      addRecentlyViewed(id);
    },
    [isFavorite, addFavorite, removeFavorite, addRecentlyViewed],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATIENT_EXPLANATIONS.filter((item) => {
      const matchCategory =
        categoryFilter === 'all' || item.category === categoryFilter;
      const matchSpecialty =
        specialtyFilter === 'all' || item.specialty === specialtyFilter;

      if (!matchCategory || !matchSpecialty) return false;
      if (!q) return true;

      const haystack = [
        item.titleKo,
        item.titleMedical,
        item.bodyKo,
        ...item.keyPoints,
        ...(item.relatedDrugs ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, categoryFilter, specialtyFilter]);

  const availableSpecialties = useMemo(() => {
    const base =
      categoryFilter === 'all'
        ? PATIENT_EXPLANATIONS
        : PATIENT_EXPLANATIONS.filter((i) => i.category === categoryFilter);
    return Array.from(new Set(base.map((i) => i.specialty))) as ExplanationSpecialty[];
  }, [categoryFilter]);

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        {/* Header */}
        <View className="px-4 pt-2 pb-3 flex-row items-center justify-between border-b border-bg-tertiary">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
            className="p-2 -ml-2 active:opacity-60"
          >
            <ChevronLeft size={22} color="#191F28" strokeWidth={2.2} />
          </Pressable>

          <View className="flex-1 mx-3">
            <Text className="text-fg-primary text-base font-extrabold">
              환자 설명 카드
            </Text>
            <Text className="text-fg-tertiary text-xs">
              쉬운 한국어로 설명하기 · {filtered.length}개 항목
            </Text>
          </View>

          {/* Patient mode toggle */}
          <Pressable
            onPress={() => setPatientMode((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={
              patientMode ? '일반 보기 모드로 전환' : '환자에게 보여주기 모드로 전환'
            }
            className={`flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border active:opacity-70 ${
              patientMode
                ? 'bg-accent-500 border-accent-500'
                : 'bg-white border-bg-tertiary'
            }`}
          >
            {patientMode ? (
              <ZoomOut size={13} color="#FFFFFF" strokeWidth={2.2} />
            ) : (
              <ZoomIn size={13} color="#8B95A1" strokeWidth={2.2} />
            )}
            <Text
              className={`text-xs font-bold ${
                patientMode ? 'text-white' : 'text-fg-secondary'
              }`}
            >
              {patientMode ? '큰 글씨 ON' : '환자 모드'}
            </Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerClassName="pb-28 pt-3"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Search bar */}
          <View className="px-4 mb-3">
            <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-2.5 flex-row items-center shadow-sm">
              <Users size={15} color="#10B981" strokeWidth={2.2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="질환명, 약물명, 증상 등 검색…"
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-fg-primary text-sm ml-2 py-0"
                returnKeyType="search"
                accessibilityLabel="환자 설명 카드 검색"
                autoCapitalize="none"
                autoCorrect={false}
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={() => setQuery('')}
                  className="p-1 active:opacity-60"
                  accessibilityLabel="검색어 지우기"
                >
                  <Text className="text-fg-tertiary text-xs font-bold">✕</Text>
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Category filter pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="px-4 gap-2 pb-1"
            className="mb-2"
          >
            {CATEGORY_FILTERS.map(({ key, label }) => {
              const active = categoryFilter === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    setCategoryFilter(key);
                    if (key !== 'all') {
                      const specs = PATIENT_EXPLANATIONS.filter(
                        (i) => i.category === key,
                      ).map((i) => i.specialty);
                      if (
                        specialtyFilter !== 'all' &&
                        !specs.includes(specialtyFilter as ExplanationSpecialty)
                      ) {
                        setSpecialtyFilter('all');
                      }
                    }
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`${label} 카테고리 필터${active ? ' (선택됨)' : ''}`}
                  className={`px-4 py-2 rounded-full border active:opacity-70 ${
                    active
                      ? 'bg-accent-500 border-accent-500'
                      : 'bg-white border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      active ? 'text-white' : 'text-fg-secondary'
                    }`}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Specialty filter */}
          <View className="px-4 mb-3">
            <Pressable
              onPress={() => setShowSpecialtyFilter((v) => !v)}
              accessibilityRole="button"
              accessibilityLabel="분과 필터 토글"
              className="flex-row items-center gap-1.5"
            >
              <Text className="text-fg-tertiary text-xs font-bold">분과별</Text>
              {specialtyFilter !== 'all' ? (
                <View className="bg-accent-50 px-2 py-0.5 rounded-full">
                  <Text className="text-accent-700 text-2xs font-extrabold">
                    {EXPLANATION_SPECIALTY_META[specialtyFilter as ExplanationSpecialty]?.nameKo}
                  </Text>
                </View>
              ) : null}
              {showSpecialtyFilter ? (
                <ChevronUp size={12} color="#8B95A1" strokeWidth={2.2} />
              ) : (
                <ChevronDown size={12} color="#8B95A1" strokeWidth={2.2} />
              )}
            </Pressable>

            {showSpecialtyFilter ? (
              <View className="flex-row flex-wrap gap-2 mt-2">
                <Pressable
                  onPress={() => setSpecialtyFilter('all')}
                  accessibilityRole="button"
                  accessibilityLabel="전체 분과"
                  className={`px-3 py-1.5 rounded-full border active:opacity-70 ${
                    specialtyFilter === 'all'
                      ? 'bg-brand-500 border-brand-500'
                      : 'bg-white border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-xs font-bold ${
                      specialtyFilter === 'all' ? 'text-white' : 'text-fg-secondary'
                    }`}
                  >
                    전체
                  </Text>
                </Pressable>
                {availableSpecialties.map((spec) => {
                  const active = specialtyFilter === spec;
                  const meta = EXPLANATION_SPECIALTY_META[spec];
                  return (
                    <Pressable
                      key={spec}
                      onPress={() => setSpecialtyFilter(spec)}
                      accessibilityRole="button"
                      accessibilityLabel={`${meta.nameKo} 분과 필터`}
                      className={`px-3 py-1.5 rounded-full border active:opacity-70 ${
                        active
                          ? 'bg-brand-500 border-brand-500'
                          : 'bg-white border-bg-tertiary'
                      }`}
                    >
                      <Text
                        className={`text-xs font-bold ${
                          active ? 'text-white' : 'text-fg-secondary'
                        }`}
                      >
                        {meta.nameKo}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : null}
          </View>

          {/* Patient mode banner */}
          {patientMode ? (
            <View className="mx-4 mb-3 bg-accent-50 border border-accent-200 rounded-xl px-4 py-2.5 flex-row items-center gap-2">
              <ZoomIn size={14} color="#059669" strokeWidth={2.2} />
              <Text className="text-accent-700 text-xs font-bold flex-1">
                환자에게 보여주기 모드 — 글자 크기가 커졌습니다
              </Text>
            </View>
          ) : null}

          {/* Empty state */}
          {filtered.length === 0 ? (
            <View className="items-center pt-16 px-8">
              <Text className="text-fg-primary text-base font-extrabold text-center">
                검색 결과 없음
              </Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                다른 검색어나 필터를 사용해보세요.
              </Text>
            </View>
          ) : null}

          {/* Card list */}
          <View className="px-4">
            {filtered.map((item) => (
              <ExplanationCard
                key={item.id}
                item={item}
                patientMode={patientMode}
                isFav={isFavorite(item.id)}
                onToggleFav={handleToggleFav}
              />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer footer (F120) */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
