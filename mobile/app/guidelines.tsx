import { useQuery } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HeartPulse,
  Pill,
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

/**
 * 가이드라인 카탈로그 — 25 가이드라인을 분과별 browse.
 *
 * 각 row 는 link-only (spec §1.1): tap → 학회 공식 페이지 외부 진입.
 * 본문 임베드 0. license_type 따라 LicenseBadge 표시.
 */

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

type Filter = 'all' | string;

export default function GuidelinesScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>('all');
  const guidelinesQ = useQuery({
    queryKey: ['guidelines-index'],
    queryFn: fetchGuidelinesIndex,
  });

  const grouped = useMemo(() => {
    const all = guidelinesQ.data?.guidelines ?? [];
    const filtered =
      filter === 'all' ? all : all.filter((g) => g.specialty === filter);
    // Group by specialty preserving order
    const groups = new Map<string, GuidelineIndexEntry[]>();
    for (const g of filtered) {
      const key = g.specialty;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(g);
    }
    // Sort within each group: priority desc, then year desc
    for (const list of groups.values()) {
      list.sort((a, b) => {
        const p = (b.priority ?? 0) - (a.priority ?? 0);
        if (p !== 0) return p;
        return b.publication_year - a.publication_year;
      });
    }
    return groups;
  }, [guidelinesQ.data, filter]);

  // Specialty counts (for filter chip badges)
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 };
    for (const g of guidelinesQ.data?.guidelines ?? []) {
      c.all += 1;
      c[g.specialty] = (c[g.specialty] ?? 0) + 1;
    }
    return c;
  }, [guidelinesQ.data]);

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

  // Sort specialties for display: cardiology / endocrinology / pulmonology / critical_care / infectious_disease
  const orderedSpecialties = SPECIALTIES.filter((s) => grouped.has(s.key));
  // Plus any specialties not in our hand-curated list
  for (const k of grouped.keys()) {
    if (!SPECIALTIES.some((s) => s.key === k)) {
      orderedSpecialties.push({ key: k, labelKo: k, Icon: BookOpen });
    }
  }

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
            <View className="bg-brand-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase">
                가이드라인 카탈로그
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              한국 임상 가이드라인{'\n'}
              <Text className="text-accent-600 tabular-nums">{counts.all || '…'}</Text>개
            </Text>
            <Text className="text-fg-secondary text-base mt-3 leading-6">
              학회 공식 페이지로 바로 진입. 본문은 학회 사이트에서 보고, 본 앱은
              메타데이터·코드 인덱스만 보유 (링크 전용).
            </Text>
          </View>

          {/* Filter chips */}
          {guidelinesQ.data && counts.all > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-5 pt-5 gap-2"
            >
              {(['all', ...SPECIALTIES.map((s) => s.key)] as const).map((f) => {
                const meta = f === 'all' ? null : SPECIALTIES.find((s) => s.key === f);
                const count = counts[f] ?? 0;
                if (f !== 'all' && count === 0) return null;
                const active = filter === f;
                return (
                  <Pressable
                    key={f}
                    onPress={() => setFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full active:opacity-80 flex-row items-center ${
                      active ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                    }`}
                  >
                    {meta?.Icon ? (
                      <meta.Icon
                        size={12}
                        color={active ? '#FFFFFF' : '#4E5968'}
                        strokeWidth={2.2}
                      />
                    ) : null}
                    <Text
                      className={`text-xs font-bold ${meta?.Icon ? 'ml-1.5' : ''} ${
                        active ? 'text-white' : 'text-fg-secondary'
                      }`}
                    >
                      {f === 'all' ? '전체' : meta?.labelKo ?? f}
                    </Text>
                    <Text
                      className={`text-2xs font-bold ml-1.5 tabular-nums ${
                        active ? 'text-bg-tertiary' : 'text-fg-tertiary'
                      }`}
                    >
                      {count}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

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
                Backend 응답 없음. 좌상단 'Backend OK' pill 확인.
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
          {guidelinesQ.data && grouped.size === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary text-base font-extrabold">표시할 가이드라인 없음</Text>
              <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
                다른 분과 필터로 시도해보세요.
              </Text>
            </View>
          ) : null}

          {/* Groups */}
          {orderedSpecialties.map((spec) => {
            const list = grouped.get(spec.key) ?? [];
            return (
              <View key={spec.key} className="mt-7 px-5">
                <View className="flex-row items-center mb-3">
                  <spec.Icon size={14} color="#8B95A1" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    {spec.labelKo}
                  </Text>
                  <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
                  <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">{list.length}개</Text>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {list.map((g, i) => (
                    <Pressable
                      key={g.id}
                      onPress={() => openOfficial(g)}
                      accessibilityRole="link"
                      accessibilityLabel={`${g.title_ko}, ${g.society.name_ko} ${g.publication_year}, 외부 학회 페이지`}
                      className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
                        i < list.length - 1 ? 'border-b border-bg-tertiary' : ''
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
                          {g.license_type ? (
                            <LicenseBadge license={g.license_type} compact />
                          ) : null}
                        </View>
                        <Text
                          className="text-fg-primary text-base font-semibold"
                          numberOfLines={2}
                        >
                          {g.title_ko}
                        </Text>
                        {g.keywords_ko && g.keywords_ko.length > 0 ? (
                          <Text
                            className="text-fg-tertiary text-2xs mt-1"
                            numberOfLines={1}
                          >
                            {g.keywords_ko.slice(0, 4).join(' · ')}
                          </Text>
                        ) : null}
                      </View>
                      <ExternalLink size={16} color="#0F7575" strokeWidth={2.2} />
                    </Pressable>
                  ))}
                </View>
              </View>
            );
          })}

          {/* Spec compliance footer */}
          <View className="mt-8 mx-5 bg-bg-secondary rounded-2xl p-5">
            <View className="flex-row items-center mb-2">
              <Pill size={14} color="#8B95A1" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                저작권 · 본문 정책
              </Text>
            </View>
            <Text className="text-fg-secondary text-sm leading-6">
              본 카탈로그는 가이드라인의 메타데이터(제목·학회·연도)와 학회 공식 URL 만
              표시합니다. 본문 텍스트는 저작권을 존중하기 위해 학회 사이트에서 직접
              열람합니다.
            </Text>
            <Text className="text-fg-tertiary text-2xs mt-2 leading-5">
              질병관리청·보건복지부 자료는 통상 공공누리 → 시험 후 직접 확인하여
              일부 본문을 in-app 인용으로 전환 예정.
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
