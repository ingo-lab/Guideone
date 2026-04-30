import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  BookOpen,
  ExternalLink,
  HeartPulse,
  ShieldCheck,
  Wind,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchGuidelinesIndex, type GuidelineIndexEntry } from '@/lib/api';
import { LicenseBadge } from '@/ui/molecules/LicenseBadge';
import { SubTabBar, type SubTab } from '@/ui/molecules/SubTabBar';

interface SpecialtyMeta {
  key: string;
  labelKo: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const SPECIALTIES: SpecialtyMeta[] = [
  { key: 'cardiology', labelKo: '순환기', Icon: HeartPulse },
  { key: 'endocrinology', labelKo: '내분비', Icon: Activity },
  { key: 'infectious_disease', labelKo: '감염', Icon: ShieldCheck },
  { key: 'pulmonology', labelKo: '호흡기', Icon: Wind },
  { key: 'critical_care', labelKo: '중환자', Icon: AlertCircle },
];

export default function GuidelinesTab() {
  const router = useRouter();
  const [active, setActive] = useState<string>('all');
  const guidelinesQ = useQuery({
    queryKey: ['guidelines-index'],
    queryFn: fetchGuidelinesIndex,
  });

  const all = guidelinesQ.data?.guidelines ?? [];

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length };
    for (const g of all) c[g.specialty] = (c[g.specialty] ?? 0) + 1;
    return c;
  }, [all]);

  const subTabs: SubTab[] = [
    { key: 'all', labelKo: '전체', count: counts.all },
    ...SPECIALTIES.map((s) => ({ key: s.key, labelKo: s.labelKo, count: counts[s.key] ?? 0 })),
  ];

  const filtered = useMemo(() => {
    if (active === 'all') return all;
    return all.filter((g) => g.specialty === active);
  }, [all, active]);

  // Within each specialty, sort: priority desc → year desc
  const sortedFiltered = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const p = (b.priority ?? 0) - (a.priority ?? 0);
      if (p !== 0) return p;
      return b.publication_year - a.publication_year;
    });
  }, [filtered]);

  // When showing all, group by specialty for visual structure
  const groupedAll = useMemo(() => {
    if (active !== 'all') return null;
    const groups = new Map<string, GuidelineIndexEntry[]>();
    for (const g of sortedFiltered) {
      if (!groups.has(g.specialty)) groups.set(g.specialty, []);
      groups.get(g.specialty)!.push(g);
    }
    return groups;
  }, [active, sortedFiltered]);

  async function openOfficial(g: GuidelineIndexEntry) {
    if (!g.official_url) {
      Alert.alert('링크 없음', '학회 공식 URL 이 등록되지 않았어요.');
      return;
    }
    if (await Linking.canOpenURL(g.official_url)) {
      await Linking.openURL(g.official_url);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${g.official_url}`);
    }
  }

  function renderRow(g: GuidelineIndexEntry, isLast: boolean) {
    return (
      <Pressable
        key={g.id}
        onPress={() => openOfficial(g)}
        accessibilityRole="link"
        accessibilityLabel={`${g.title_ko}, ${g.society.name_ko} ${g.publication_year}, 외부 학회 페이지`}
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
          !isLast ? 'border-b border-bg-tertiary' : ''
        }`}
      >
        <View className="w-9 h-9 rounded-full bg-brand-50 items-center justify-center mr-3 mt-0.5">
          <BookOpen size={16} color="#0F7575" strokeWidth={2.2} />
        </View>
        <View className="flex-1 mr-2">
          <View className="flex-row items-center mb-1 gap-2 flex-wrap">
            <View className="bg-brand-50 px-2 py-0.5 rounded-md">
              <Text className="text-brand-700 text-2xs font-extrabold">
                {g.society.name_ko}
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs font-bold tabular-nums">
              {g.publication_year}
            </Text>
            {g.license_type ? <LicenseBadge license={g.license_type} compact /> : null}
          </View>
          <Text className="text-fg-primary text-base font-semibold" numberOfLines={2}>
            {g.title_ko}
          </Text>
          {g.keywords_ko && g.keywords_ko.length > 0 ? (
            <Text className="text-fg-tertiary text-2xs mt-1" numberOfLines={1}>
              {g.keywords_ko.slice(0, 4).join(' · ')}
            </Text>
          ) : null}
        </View>
        <ExternalLink size={16} color="#0F7575" strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="px-5 pt-4 pb-2">
            <View className="bg-brand-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase">
                가이드라인
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              한국 임상 가이드라인 <Text className="text-accent-600 tabular-nums">{counts.all || '…'}</Text>개
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 leading-5">
              학회 공식 페이지로 직진. 본문 X · 메타데이터 + 링크 (spec §1.1).
            </Text>
          </View>

          {/* Sub-tabs */}
          <View className="pt-3 pb-1">
            <SubTabBar tabs={subTabs} active={active} onChange={setActive} hideZeroCounts />
          </View>

          {/* Loading */}
          {guidelinesQ.isLoading ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary text-xs mt-3">불러오는 중…</Text>
            </View>
          ) : null}

          {/* Error */}
          {guidelinesQ.isError ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">불러오지 못함</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                Backend 응답 없음. 홈 좌상단 'Backend OK' pill 확인.
              </Text>
              <Pressable
                onPress={() => guidelinesQ.refetch()}
                className="bg-accent-500 rounded-full px-5 py-3 mt-5 active:opacity-90"
              >
                <Text className="text-white text-sm font-extrabold">다시 시도</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Empty */}
          {guidelinesQ.data && filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">표시할 가이드라인 없음</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                다른 분과 sub-tab 으로 시도해보세요.
              </Text>
            </View>
          ) : null}

          {/* Content — grouped if 'all', flat if specialty selected */}
          {groupedAll ? (
            // 'all' view: group by specialty
            SPECIALTIES.filter((s) => groupedAll.has(s.key)).map((spec) => {
              const list = groupedAll.get(spec.key)!;
              return (
                <View key={spec.key} className="mt-6 px-5">
                  <View className="flex-row items-center mb-3">
                    <spec.Icon size={14} color="#8B95A1" strokeWidth={2.2} />
                    <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                      {spec.labelKo}
                    </Text>
                    <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
                    <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">{list.length}개</Text>
                  </View>
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {list.map((g, i) => renderRow(g, i === list.length - 1))}
                  </View>
                </View>
              );
            })
          ) : sortedFiltered.length > 0 ? (
            // single specialty: flat list
            <View className="mt-4 px-5">
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {sortedFiltered.map((g, i) => renderRow(g, i === sortedFiltered.length - 1))}
              </View>
            </View>
          ) : null}

          {/* Spec compliance footer */}
          <View className="mt-7 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              저작권 · 본문 정책
            </Text>
            <Text className="text-fg-secondary text-sm leading-6">
              본 카탈로그는 가이드라인의 메타데이터와 학회 공식 URL 만 표시.
              본문은 학회 사이트에서 직접 열람 (spec §1.1 link-only).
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
