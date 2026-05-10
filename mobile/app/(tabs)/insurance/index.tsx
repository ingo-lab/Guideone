import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  ChevronRight,
  FlaskConical,
  Pill,
  Settings,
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

import { fetchInsuranceList, type InsuranceDto } from '@/lib/api';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { SubTabBar, type SubTab } from '@/ui/molecules/SubTabBar';

const ITEM_TYPE_META: Record<string, { labelKo: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }> = {
  drug: { labelKo: '약', Icon: Pill },
  procedure: { labelKo: '시술', Icon: Stethoscope },
  test: { labelKo: '검사', Icon: FlaskConical },
  device: { labelKo: '재료', Icon: Settings },
};

const COVERAGE_TONES: Record<string, { bg: string; text: string; dot: string; hexColor: string }> = {
  급여: { bg: 'bg-ins-covered/10', text: 'text-ins-covered', dot: 'bg-ins-covered', hexColor: '#0F7575' },
  선별급여: { bg: 'bg-ins-selective/10', text: 'text-ins-selective', dot: 'bg-ins-selective', hexColor: '#B45309' },
  비급여: { bg: 'bg-ins-nonCovered/15', text: 'text-fg-secondary', dot: 'bg-ins-nonCovered', hexColor: '#9333EA' },
  '100/100': { bg: 'bg-ins-full100/10', text: 'text-ins-full100', dot: 'bg-ins-full100', hexColor: '#E11D48' },
};

// Design: InsuranceScreen.jsx lines 254-261 — legend pills data
// Maps coverage_class → Korean label for the legend strip
const COVERAGE_LEGEND: { key: string; label: string }[] = [
  { key: '급여',   label: '급여' },
  { key: '선별급여', label: '선별급여' },
  { key: '비급여', label: '비급여' },
  { key: '100/100', label: '전액본인' },
];

const COVERAGE_ORDER = ['급여', '선별급여', '비급여', '100/100'];

export default function InsuranceTab() {
  const router = useRouter();
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const insQ = useQuery({ queryKey: ['insurance'], queryFn: fetchInsuranceList });

  const allRaw = insQ.data?.insurance_cards ?? [];

  // Apply search filter first, then sub-tab + coverage grouping.
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allRaw;
    return allRaw.filter((ic) => {
      const haystack = [
        ic.name_ko,
        ic.name_en,
        ic.edi_code,
        ic.kdc_code,
        ic.coverage_class,
        // @ts-expect-error optional category_ko added in seed extension
        ic.category_ko,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allRaw, query]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: all.length };
    for (const ic of all) c[ic.item_type] = (c[ic.item_type] ?? 0) + 1;
    return c;
  }, [all]);

  const subTabs: SubTab[] = [
    { key: 'all', labelKo: '전체', count: counts.all },
    ...Object.entries(ITEM_TYPE_META).map(([key, m]) => ({
      key,
      labelKo: m.labelKo,
      count: counts[key] ?? 0,
    })),
  ];

  const filtered = useMemo(() => {
    if (active === 'all') return all;
    return all.filter((ic) => ic.item_type === active);
  }, [all, active]);

  // Group by coverage_class for visual structure
  const grouped = useMemo(() => {
    const groups = new Map<string, InsuranceDto[]>();
    for (const ic of filtered) {
      const k = ic.coverage_class;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k)!.push(ic);
    }
    return groups;
  }, [filtered]);

  const orderedCoverageGroups = COVERAGE_ORDER.filter((c) => grouped.has(c)).concat(
    [...grouped.keys()].filter((k) => !COVERAGE_ORDER.includes(k)),
  );

  function renderRow(ic: InsuranceDto, isLast: boolean) {
    const code = ic.edi_code ?? ic.kdc_code ?? '—';
    const codePrefix = ic.edi_code ? 'EDI' : ic.kdc_code ? 'KDC' : '';
    const meta = ITEM_TYPE_META[ic.item_type];
    const Icon = meta?.Icon ?? Pill;
    const cov = COVERAGE_TONES[ic.coverage_class] ?? COVERAGE_TONES['비급여'];
    // Outpatient share (most commonly relevant)
    const outpatient = ic.patient_share_pct?.['외래'];
    const inpatient = ic.patient_share_pct?.['입원'];

    return (
      <Pressable
        key={ic.id}
        onPress={() => router.push({ pathname: '/(tabs)/insurance/[code]', params: { code } })}
        accessibilityRole="button"
        accessibilityLabel={`${ic.name_ko}, ${ic.coverage_class}, ${codePrefix} ${code}`}
        className={`px-4 py-3.5 active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
          !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
        }`}
      >
        {/* Top row: icon + name + coverage badge + chevron */}
        <View className="flex-row items-start">
          <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 mt-0.5 flex-shrink-0">
            <Icon size={16} color="#4E5968" strokeWidth={2} />
          </View>
          <View className="flex-1 mr-2">
            <View className="flex-row items-center gap-2 mb-1 flex-wrap">
              <View className={`${cov.bg} px-2 py-0.5 rounded-md flex-row items-center`}>
                <View className={`w-1.5 h-1.5 rounded-full ${cov.dot} mr-1.5`} />
                <Text className={`${cov.text} text-2xs font-extrabold`}>
                  {ic.coverage_class}
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold leading-5" numberOfLines={2}>
              {ic.name_ko}
            </Text>
            {ic.name_en ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
                {ic.name_en}
              </Text>
            ) : null}
          </View>
          <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
        </View>

        {/* Design: InsuranceScreen.jsx lines 275-290 — 3-col stat row (본인부담/약가/HIRA코드) */}
        {(typeof outpatient === 'number' || codePrefix) ? (
          <View
            className="flex-row mt-2 pt-2 border-t border-bg-tertiary dark:border-bg-d-tertiary"
            style={{ marginLeft: 48 }}
          >
            {typeof outpatient === 'number' ? (
              <View className="flex-1">
                <Text
                  className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold"
                  style={{ letterSpacing: 0.4 }}
                >
                  본인부담 (외래)
                </Text>
                <Text
                  className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold mt-0.5 tabular-nums"
                  style={{ fontVariant: ['tabular-nums'] }}
                >
                  {outpatient}%
                </Text>
              </View>
            ) : null}
            {typeof inpatient === 'number' ? (
              <View className="flex-1">
                <Text
                  className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold"
                  style={{ letterSpacing: 0.4 }}
                >
                  입원
                </Text>
                <Text
                  className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold mt-0.5 tabular-nums"
                  style={{ fontVariant: ['tabular-nums'] }}
                >
                  {inpatient}%
                </Text>
              </View>
            ) : null}
            {codePrefix ? (
              <View style={{ flex: 1.4 }}>
                <Text
                  className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold"
                  style={{ letterSpacing: 0.4 }}
                >
                  {codePrefix} 코드
                </Text>
                <Text
                  className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold mt-0.5"
                  style={{ fontFamily: 'monospace', fontVariant: ['tabular-nums'] }}
                  numberOfLines={1}
                >
                  {code}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="px-5 pt-4 pb-2">
            {/* Design: InsuranceScreen.jsx line 229 — HIRA date badge in header */}
            <View className="flex-row items-center mb-3">
              <Eyebrow color="#0F7575">보험·급여</Eyebrow>
              <View className="ml-auto bg-bg-secondary px-2 py-0.5 rounded-md">
                <Text className="text-fg-secondary text-2xs font-extrabold tracking-wide">
                  HIRA · 2026.04
                </Text>
              </View>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              보험 카드 <Text className="text-accent-600 tabular-nums">{counts.all || '…'}</Text>개
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              EDI · KDC 코드 · 자기부담률 · 분류. 인정기준은 HIRA 원문 직접 확인.
            </Text>
          </View>

          {/* Design: InsuranceScreen.jsx lines 254-261 — tier legend pill strip */}
          <View className="px-5 pb-1">
            <View className="flex-row flex-wrap gap-1.5">
              {COVERAGE_LEGEND.map((leg) => {
                const tone = COVERAGE_TONES[leg.key];
                if (!tone) return null;
                return (
                  <View
                    key={leg.key}
                    className="flex-row items-center px-2 py-1 rounded-md"
                    style={{ backgroundColor: tone.hexColor + '14' }}
                  >
                    <View
                      className="rounded-full mr-1"
                      style={{ width: 6, height: 6, backgroundColor: tone.hexColor }}
                    />
                    <Text
                      className="text-2xs font-bold"
                      style={{ color: tone.hexColor }}
                    >
                      {leg.label}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Inline search bar */}
          <View className="px-5 pt-3">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder="약 / EDI / KDC / 분류 검색"
              accessibilityLabel="보험 카드 검색"
            />
          </View>

          {/* Sub-tabs by item_type */}
          <View className="pt-3 pb-1">
            <SubTabBar tabs={subTabs} active={active} onChange={setActive} hideZeroCounts />
          </View>

          {/* Loading */}
          {insQ.isLoading ? (
            <View className="items-center pt-12">
              <ActivityIndicator color="#10B981" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3">불러오는 중…</Text>
            </View>
          ) : null}

          {/* Error */}
          {insQ.isError ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">불러오지 못함</Text>
              <Pressable
                onPress={() => insQ.refetch()}
                className="bg-accent-500 rounded-full px-5 py-3 mt-5 active:opacity-90"
              >
                <Text className="text-white text-sm font-extrabold">다시 시도</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Empty */}
          {insQ.data && filtered.length === 0 ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">해당 유형의 보험 카드 없음</Text>
            </View>
          ) : null}

          {/* Design: InsuranceScreen.jsx lines 263-292 — Coverage-grouped card list */}
          {orderedCoverageGroups.map((cov) => {
            const list = grouped.get(cov)!;
            const tone = COVERAGE_TONES[cov] ?? COVERAGE_TONES['비급여'];
            return (
              <View key={cov} className="mt-6 px-5">
                {/* Eyebrow with colored dot prefix — matches design legend color logic */}
                <View className="flex-row items-center mb-2">
                  <View
                    className="rounded-full mr-2"
                    style={{ width: 6, height: 6, backgroundColor: tone.hexColor }}
                  />
                  <Eyebrow color={tone.hexColor}>{cov}</Eyebrow>
                  <Text
                    className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs tabular-nums"
                    style={{ marginTop: -6, marginLeft: 6 }}
                  >
                    · {list.length}개
                  </Text>
                </View>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {list.map((ic, i) => renderRow(ic, i === list.length - 1))}
                </View>
              </View>
            );
          })}

          {/* Footer */}
          <View className="mt-7 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              본문 정책
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-6">
              본 카탈로그는 코드·분류·자기부담률만 표시. 인정기준 · 제외 · DUR 경고는
              HIRA 고시 원문에서 직접 확인하세요.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer (insurance variant) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          참고용 · 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인
        </Text>
      </View>
    </View>
  );
}
