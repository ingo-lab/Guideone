import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ChevronRight,
  HeartPulse,
  Pill,
  Stethoscope,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchCards, type CardDto } from '@/lib/api';
import { SubTabBar, type SubTab } from '@/ui/molecules/SubTabBar';

const REC_TONES: Record<string, { dot: string; text: string; bg: string; label: string }> = {
  'Class I': { dot: 'bg-rec-classI', text: 'text-rec-classI', bg: 'bg-rec-classI/10', label: 'Class I · 권고' },
  'Class IIa': { dot: 'bg-rec-classIIa', text: 'text-rec-classIIa', bg: 'bg-rec-classIIa/15', label: 'Class IIa · 타당' },
  'Class IIb': { dot: 'bg-rec-classIIb', text: 'text-rec-classIIb', bg: 'bg-rec-classIIb/15', label: 'Class IIb · 고려' },
  'Class III': { dot: 'bg-rec-classIII', text: 'text-rec-classIII', bg: 'bg-rec-classIII/10', label: 'Class III · 비권고' },
};

const CARD_TYPE_META: Record<string, { labelKo: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }> = {
  diagnosis: { labelKo: '진단', Icon: Stethoscope },
  treatment: { labelKo: '치료', Icon: HeartPulse },
  drug: { labelKo: '약', Icon: Pill },
  caution: { labelKo: '주의', Icon: AlertTriangle },
};

export default function CardsTab() {
  const router = useRouter();
  const [active, setActive] = useState<string>('all');
  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });

  const all = cardsQ.data?.cards ?? [];
  const guideline = cardsQ.data?.guideline;

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length };
    for (const card of all) c[card.card_type] = (c[card.card_type] ?? 0) + 1;
    return c;
  }, [all]);

  const subTabs: SubTab[] = [
    { key: 'all', labelKo: '전체', count: counts.all },
    ...Object.entries(CARD_TYPE_META).map(([key, m]) => ({
      key,
      labelKo: m.labelKo,
      count: counts[key] ?? 0,
    })),
  ];

  const filtered = useMemo(() => {
    if (active === 'all') return all;
    return all.filter((c) => c.card_type === active);
  }, [all, active]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => a.order_idx - b.order_idx);
  }, [filtered]);

  function renderRow(card: CardDto, isLast: boolean) {
    const tone = card.recommendation ? REC_TONES[card.recommendation] : null;
    const meta = CARD_TYPE_META[card.card_type];
    const Icon = meta?.Icon ?? Stethoscope;
    return (
      <Pressable
        key={card.id}
        onPress={() => router.push(`/(tabs)/cards/${card.id}`)}
        accessibilityRole="button"
        accessibilityLabel={`${card.title_ko}, ${card.recommendation ?? ''} ${meta?.labelKo ?? ''}`}
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
          !isLast ? 'border-b border-bg-tertiary' : ''
        }`}
      >
        <View className="w-9 h-9 rounded-full bg-bg-secondary items-center justify-center mr-3 mt-0.5">
          <Icon size={16} color="#4E5968" strokeWidth={2} />
        </View>
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-2 mb-1 flex-wrap">
            {tone ? (
              <View className={`${tone.bg} px-2 py-0.5 rounded-md flex-row items-center`}>
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-wide`}>
                  {tone.label}
                </Text>
              </View>
            ) : (
              <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                <Text className="text-fg-secondary text-2xs font-bold">{meta?.labelKo ?? card.card_type}</Text>
              </View>
            )}
            {card.evidence_level ? (
              <Text className="text-fg-tertiary text-2xs font-bold">
                {card.evidence_level.replace('Level ', '근거 ')}
              </Text>
            ) : null}
          </View>
          <Text className="text-fg-primary text-base font-semibold leading-5" numberOfLines={2}>
            {card.title_ko}
          </Text>
          {card.title_en ? (
            <Text className="text-fg-tertiary text-2xs mt-0.5" numberOfLines={1}>
              {card.title_en}
            </Text>
          ) : null}
        </View>
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="px-5 pt-4 pb-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                임상 카드
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              가이드라인 카드 <Text className="text-accent-600 tabular-nums">{counts.all || '…'}</Text>개
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 leading-5">
              {guideline ? `현재: ${guideline.title_ko} (${guideline.society.name_ko} ${guideline.version})` : '가이드라인 별로 정리된 임상 카드'}
            </Text>
          </View>

          {/* Sub-tabs by card_type */}
          <View className="pt-3 pb-1">
            <SubTabBar tabs={subTabs} active={active} onChange={setActive} hideZeroCounts />
          </View>

          {/* Loading */}
          {cardsQ.isLoading ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary text-xs mt-3">불러오는 중…</Text>
            </View>
          ) : null}

          {/* Error */}
          {cardsQ.isError ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">불러오지 못함</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                Backend 응답 없음.
              </Text>
              <Pressable
                onPress={() => cardsQ.refetch()}
                className="bg-accent-500 rounded-full px-5 py-3 mt-5 active:opacity-90"
              >
                <Text className="text-white text-sm font-extrabold">다시 시도</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Empty */}
          {cardsQ.data && filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">해당 유형의 카드 없음</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                다른 sub-tab 으로 시도해보세요.
              </Text>
            </View>
          ) : null}

          {/* Cards list — group by guideline (currently only STEMI; future-proof shape) */}
          {sorted.length > 0 && guideline ? (
            <View className="mt-4 px-5">
              <View className="flex-row items-center mb-3">
                <Stethoscope size={14} color="#8B95A1" strokeWidth={2.2} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  {guideline.society.name_ko} · {guideline.version}
                </Text>
                <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">{sorted.length}장</Text>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {sorted.map((c, i) => renderRow(c, i === sorted.length - 1))}
              </View>
            </View>
          ) : null}

          {/* Future expansion note */}
          <View className="mt-7 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              카드 확장 예정
            </Text>
            <Text className="text-fg-secondary text-sm leading-6">
              현재 STEMI 5장 (대한심장학회 2024). 시험 후 다른 가이드라인의 카드 추가
              시 같은 sub-tab 구조 그대로 유지.
            </Text>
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
