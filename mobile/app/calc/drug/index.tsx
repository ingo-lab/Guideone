/**
 * Round 182 — /calc/drug/index
 *
 * 전체 약물 dose 계산기 목록 화면.
 * DRUG_DOSE_CATALOG 의 31종 전체를 검색 가능한 카드 형태로 나열.
 * 각 카드 탭 → /calc/drug/[drugId] 로 이동.
 *
 * F250 준수: 액션 동사 없음 — "참고 용량", "신기능 조정" 등 명사형 표현.
 * F120 DisclaimerFooter 필수.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Pill, Search, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DRUG_DOSE_CATALOG, type DrugDose } from '@/data/drugDoseCatalog';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// 신기능 조정 여부 — formula type 별 배지
// ---------------------------------------------------------------------------

const FORMULA_BADGE: Record<string, { label: string; bg: string; text: string }> = {
  fixed:              { label: '고정 용량',    bg: '#F2F4F6', text: '#4E5968' },
  'weight-mg-per-kg': { label: '체중 기반',    bg: '#E8F5FF', text: '#0066CC' },
  'weight-eGFR':      { label: '체중 + 신기능', bg: '#FFF3E0', text: '#C75000' },
  'eGFR-stage':       { label: '신기능 단계',   bg: '#FFF3E0', text: '#C75000' },
};

// ---------------------------------------------------------------------------
// 약물 카드
// ---------------------------------------------------------------------------

interface DrugListCardProps {
  drug: DrugDose;
  onPress: () => void;
}

function DrugListCard({ drug, onPress }: DrugListCardProps) {
  const badge = FORMULA_BADGE[drug.formulaType] ?? FORMULA_BADGE.fixed;

  return (
    <Pressable
      onPress={onPress}
      className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3.5 mb-3 flex-row items-center active:bg-bg-secondary"
      accessibilityRole="button"
      accessibilityLabel={`${drug.nameKo} 참고 용량 계산기`}
    >
      <View className="flex-1 mr-3">
        {/* 카테고리 + formula 배지 */}
        <View className="flex-row items-center mb-1.5 flex-wrap gap-1.5">
          <View
            style={{
              backgroundColor: badge.bg,
              borderRadius: 6,
              paddingHorizontal: 7,
              paddingVertical: 2,
            }}
          >
            <Text style={{ color: badge.text, fontSize: 10, fontWeight: '700' }}>
              {badge.label}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: '#F2F4F6',
              borderRadius: 6,
              paddingHorizontal: 7,
              paddingVertical: 2,
            }}
          >
            <Text style={{ color: '#4E5968', fontSize: 10, fontWeight: '600' }}>
              {drug.categoryKo}
            </Text>
          </View>
        </View>

        {/* 약물명 */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: '800',
            color: '#191F28',
            letterSpacing: -0.3,
            lineHeight: 22,
          }}
        >
          {drug.nameKo}
        </Text>
        <Text className="text-fg-secondary text-xs mt-0.5">{drug.nameEn}</Text>

        {/* 분과 chips */}
        <View className="flex-row flex-wrap gap-1 mt-2">
          {drug.departments.map((dept) => (
            <View key={dept} className="bg-bg-secondary rounded px-1.5 py-0.5">
              <Text className="text-fg-tertiary text-2xs font-bold">{dept}</Text>
            </View>
          ))}
        </View>
      </View>

      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 검색 헬퍼
// ---------------------------------------------------------------------------

function searchDrugCatalog(drugs: DrugDose[], query: string): DrugDose[] {
  if (!query.trim()) return drugs;
  const q = query.toLowerCase().trim();
  return drugs.filter(
    (d) =>
      d.nameKo.toLowerCase().includes(q) ||
      d.nameEn.toLowerCase().includes(q) ||
      d.categoryKo.toLowerCase().includes(q) ||
      d.departments.some((dep) => dep.toLowerCase().includes(q)),
  );
}

// ---------------------------------------------------------------------------
// 메인 화면
// ---------------------------------------------------------------------------

export default function DrugDoseIndexScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const allDrugs = useMemo(() => Object.values(DRUG_DOSE_CATALOG), []);

  const results = useMemo(
    () => searchDrugCatalog(allDrugs, query),
    [allDrugs, query],
  );

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* 헤더 */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">
              약물 dose 계산기
            </Text>
          </View>

          {/* 타이틀 블록 */}
          <View className="px-5 pb-4">
            <View className="flex-row items-center mb-2">
              <Pill size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                신기능 기반 · 참고용
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              약물 참고 용량
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              {allDrugs.length}종 약물 — 체중·신기능 기반 참고 용량 계산.
              진료 판단을 대체하지 않습니다.
            </Text>
          </View>

          {/* 검색 바 */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center bg-white border border-bg-tertiary rounded-2xl px-3 py-2.5">
              <Search size={16} color="#8B95A1" strokeWidth={2} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="약물명 또는 분과 검색 (예: 반코마이신, IM)"
                placeholderTextColor={fg.tertiary}
                className="flex-1 text-fg-primary text-sm ml-2"
                returnKeyType="search"
                accessibilityLabel="약물 검색"
                autoCorrect={false}
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={() => setQuery('')}
                  className="p-1 active:opacity-60"
                  accessibilityRole="button"
                  accessibilityLabel="검색어 지우기"
                >
                  <X size={14} color="#8B95A1" strokeWidth={2} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* 결과 카운트 */}
          <View className="px-5 mb-3">
            <Eyebrow>
              {query.trim()
                ? `검색 결과 ${results.length}건`
                : `전체 ${results.length}종`}
            </Eyebrow>
          </View>

          {/* 약물 카드 목록 */}
          <View className="px-5">
            {results.length === 0 ? (
              <View className="bg-bg-secondary rounded-2xl p-5 items-center">
                <Text className="text-fg-tertiary text-sm">검색 결과가 없습니다.</Text>
                <Text className="text-fg-tertiary text-xs mt-1">
                  다른 약물명이나 영문명으로 검색해 보세요.
                </Text>
              </View>
            ) : (
              results.map((drug) => (
                <DrugListCard
                  key={drug.id}
                  drug={drug}
                  onPress={() => router.push(`/calc/drug/${drug.id}` as never)}
                />
              ))
            )}
          </View>

          {/* 면책 인라인 */}
          <View className="mt-2 mx-5 bg-warning/5 border border-warning/20 rounded-2xl px-4 py-3">
            <Text className="text-fg-secondary text-2xs leading-5">
              본 용량 정보는 주요 가이드라인 기준 범위를 참고용으로 제공합니다.
              신기능 조정 수치는 참고 목적이며, 실제 임상 상황에 맞게 확인이 필요합니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
