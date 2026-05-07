import { useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  BookOpen,
  Calculator,
  ChevronRight,
  Compass,
  Globe,
  HeartPulse,
  Microscope,
  Pill,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Users,
  Wind,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RESEARCH_CATEGORIES } from '@/data/researchTopics';
import { ALL_CALC_DEFS } from '@/features/calc/registry';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import { type GuidelineIndexEntry } from '@/lib/api';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useResponsive } from '@/lib/useResponsive';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';

/**
 * 발견 (Discover) — Round 16 활성화.
 *
 * 기존 placeholder 마케팅 페이지 → 진짜 발견 화면으로 교체. 하루 한 번 회진
 * 직전에 잠깐 들춰볼 곳 — "오늘은 뭘 보면 좋지?" 의 답을 주는 surface.
 *
 * 섹션:
 *  1. 오늘의 임상 시나리오 — 1개 rotating, 가이드라인+점수+보험 path 제시
 *  2. 분과별 가이드라인 — 271개 메타에서 specialty bucket
 *  3. 인기 계산기 — top 6 from 13 registry
 *  4. 새로 추가된 가이드라인 — publication_year desc
 *  5. 한국 vs 해외 split — region 필드
 *  6. 면책 hero — 왜 만들었나
 */

const REC_DOT: Record<string, string> = {
  cardiology: 'bg-rose-500',
  endocrinology: 'bg-amber-500',
  infectious_disease: 'bg-violet-500',
  pulmonology: 'bg-sky-500',
  critical_care: 'bg-orange-500',
  nephrology: 'bg-blue-500',
  gastroenterology: 'bg-emerald-500',
  hematology_oncology: 'bg-pink-500',
  neurology: 'bg-indigo-500',
  rheumatology: 'bg-teal-500',
};

const SPECIALTY_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  cardiology: HeartPulse,
  pulmonology: Wind,
  critical_care: AlertCircle,
  endocrinology: Activity,
  infectious_disease: Stethoscope,
};

interface Scenario {
  id: string;
  caseLine: string;
  context: string;
  pathLabels: { label: string; sub: string; href: string }[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'chest_pain_61f',
    caseLine: '61세 여자 · 30분 흉통 · 발한',
    context: '응급실 도착 직후 — STEMI rule-out 흐름',
    pathLabels: [
      { label: '가이드라인', sub: 'STEMI · ESC 2023', href: '/(tabs)/guidelines' },
      { label: '점수 계산', sub: 'TIMI / GRACE 류 — Wells 등', href: '/scores' },
      { label: '약·보험', sub: 'Aspirin · P2Y12 · EDI', href: '/(tabs)/insurance' },
    ],
  },
  {
    id: 'sepsis_72m',
    caseLine: '72세 남자 · 발열 39° · 의식저하',
    context: '병동 호출 — 패혈증 의심 초기 평가',
    pathLabels: [
      { label: '점수', sub: 'qSOFA 빠른 선별', href: '/scores/qsofa' },
      { label: '항생제', sub: '경험적 치료 + 보험', href: '/(tabs)/cards' },
      { label: '가이드라인', sub: 'SCCM 2021', href: '/(tabs)/guidelines' },
    ],
  },
  {
    id: 'cap_55m',
    caseLine: '55세 남자 · 기침 1주 · CXR 폐렴',
    context: '외래 — 입원 vs 외래 결정',
    pathLabels: [
      { label: '점수', sub: 'CURB-65', href: '/scores/curb65' },
      { label: '항생제', sub: 'ATS/IDSA 2019', href: '/(tabs)/guidelines' },
      { label: '보험', sub: 'EDI · 자기부담률', href: '/(tabs)/insurance' },
    ],
  },
];

function useTodayScenario(): Scenario {
  return useMemo(() => {
    const dayIdx = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
    return SCENARIOS[dayIdx % SCENARIOS.length];
  }, []);
}

interface SpecialtyBucket {
  key: string;
  labelKo: string;
  count: number;
}

function bucketBySpecialty(items: GuidelineIndexEntry[]): SpecialtyBucket[] {
  const map = new Map<string, { labelKo: string; count: number }>();
  for (const g of items) {
    const cur = map.get(g.specialty);
    if (cur) cur.count++;
    else map.set(g.specialty, { labelKo: g.specialty_ko ?? g.specialty, count: 1 });
  }
  return [...map.entries()]
    .map(([key, v]) => ({ key, labelKo: v.labelKo, count: v.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

export default function ExploreScreen() {
  const router = useRouter();
  const { isTablet, isWide } = useResponsive();
  const guidelinesQ = useGuidelinesIndex();
  const scenario = useTodayScenario();

  const allGuidelines = guidelinesQ.data?.guidelines ?? [];
  const buckets = useMemo(() => bucketBySpecialty(allGuidelines), [allGuidelines]);

  const recent = useMemo(
    () =>
      [...allGuidelines]
        .sort((a, b) => (b.publication_year ?? 0) - (a.publication_year ?? 0))
        .slice(0, 5),
    [allGuidelines],
  );

  // Round 33+: 5분리 카운트
  const regionCounts = useMemo(() => {
    const c = { kr: 0, us: 0, eu: 0, jp: 0, global: 0 } as Record<string, number>;
    for (const g of allGuidelines) {
      const r = (g.region as string) || 'kr';
      if (r in c) c[r] += 1;
    }
    return c;
  }, [allGuidelines]);
  // Round 36 — kr/us/eu/jp/global 별도 카드. 해외 합산 X.

  // Top 6 calculators — show first from each main category
  const featuredCalcs = useMemo(() => {
    const wanted = ['bsa-mosteller', 'crcl_cg', 'meld_na', 'anion_gap', 'gcs', 'a_a_gradient'];
    return wanted
      .map((code) => ALL_CALC_DEFS.find((c) => c.code === code))
      .filter((c): c is NonNullable<typeof c> => c != null);
  }, []);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView
          contentContainerClassName="pb-24"
          showsVerticalScrollIndicator={false}
        >
          {/* Eyebrow + Hero */}
          <View className="px-5 pt-4 pb-1">
            <View className="flex-row items-center mb-3">
              <Compass size={14} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                발견
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              오늘 회진 전에{'\n'}짧게 한 바퀴.
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              {allGuidelines.length}개 가이드라인 · {ALL_CALC_DEFS.length}개 계산기 · {ALL_SCORE_DEFS.length}개 점수
            </Text>
          </View>

          {/* (Round 27 reorder) — 빠른 진입 카드/보험 here, scenario after */}
          <View className="mt-7 px-5">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              빠른 진입
            </Text>
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => router.push('/(tabs)/cards' as never)}
                className="flex-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View className="w-10 h-10 rounded-full bg-accent-50 items-center justify-center">
                    <Stethoscope size={18} color="#059669" strokeWidth={2.2} />
                  </View>
                  <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                </View>
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">임상 카드</Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">9 가이드라인 · 34장</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(tabs)/insurance' as never)}
                className="flex-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View className="w-10 h-10 rounded-full bg-amber-50 items-center justify-center">
                    <Pill size={18} color="#D97706" strokeWidth={2.2} />
                  </View>
                  <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                </View>
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">보험·급여</Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">EDI·KDC · 138 entries</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(tabs)/learn' as never)}
                className="flex-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
              >
                <View className="flex-row items-center justify-between mb-2">
                  <View className="w-10 h-10 rounded-full bg-violet-50 items-center justify-center">
                    <BookOpen size={18} color="#7C3AED" strokeWidth={2.2} />
                  </View>
                  <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                </View>
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">학습 모드</Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">Flashcard · 10장</Text>
              </Pressable>
            </View>
          </View>

          {/* Today's scenario */}
          <View className="mt-7 px-5">
            <View className="flex-row items-center mb-3">
              <Sparkles size={12} color="#7A8497" strokeWidth={2} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                오늘의 임상 시나리오
              </Text>
            </View>

            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-5 shadow-sm">
              <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold tracking-tight">
                {scenario.caseLine}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-1">{scenario.context}</Text>

              <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-4" />

              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-widest uppercase mb-2.5">
                30초 동선
              </Text>
              <View className="gap-2">
                {scenario.pathLabels.map((p, i) => (
                  <Pressable
                    key={p.label}
                    onPress={() => router.push(p.href as never)}
                    className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 active:opacity-80"
                  >
                    <View className="w-6 h-6 rounded-full bg-accent-50 items-center justify-center mr-3">
                      <Text className="text-accent-700 text-2xs font-extrabold">{i + 1}</Text>
                    </View>
                    <View className="flex-1">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">{p.label}</Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">{p.sub}</Text>
                    </View>
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          {/* Specialty buckets */}
          {buckets.length > 0 ? (
            <View className="mt-8 px-5">
              <View className="flex-row items-center justify-between mb-3">
                <View className="flex-row items-center">
                  <BookOpen size={12} color="#7A8497" strokeWidth={2} />
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    분과별 가이드라인
                  </Text>
                </View>
                <Pressable
                  onPress={() => router.push('/(tabs)/guidelines')}
                  className="active:opacity-60 flex-row items-center"
                >
                  <Text className="text-accent-600 text-2xs font-bold">전체 {allGuidelines.length}개</Text>
                  <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
                </Pressable>
              </View>

              <View className="flex-row flex-wrap gap-2">
                {buckets.map((b) => {
                  const Icon = SPECIALTY_ICON[b.key] ?? BookOpen;
                  const dot = REC_DOT[b.key] ?? 'bg-fg-tertiary';
                  return (
                    <Pressable
                      key={b.key}
                      onPress={() =>
                        router.push({
                          pathname: '/(tabs)/guidelines',
                          params: { specialty: b.key },
                        })
                      }
                      className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-3.5 py-2.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
                    >
                      <View className={`w-1.5 h-1.5 rounded-full ${dot} mr-2`} />
                      <Icon size={14} color="#4E5968" strokeWidth={2} />
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold ml-1.5">
                        {b.labelKo}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-1.5 tabular-nums">
                        {b.count}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* Region split — Round 33+: 5분리 (한국/미국/유럽/일본/글로벌) */}
          {allGuidelines.length > 0 ? (
            <View className="mt-8 px-5">
              <View className="flex-row items-center mb-3">
                <Globe size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  지역별
                </Text>
              </View>
              {/* Region cards: 2-col on tablet, 5-col (one per region) on wide, 3-col on mobile */}
              <View
                className="flex-row flex-wrap gap-2"
                style={isWide ? { flexWrap: 'nowrap' } : undefined}
              >
                {([
                  { key: 'kr', emoji: '🇰🇷', labelKo: '한국', sub: '학회 공식 페이지', count: regionCounts.kr, accent: 'bg-brand-500' },
                  { key: 'us', emoji: '🇺🇸', labelKo: '미국', sub: 'ACC·AHA·ADA·IDSA', count: regionCounts.us },
                  { key: 'eu', emoji: '🇪🇺', labelKo: '유럽', sub: 'ESC·EASL·EULAR', count: regionCounts.eu },
                  { key: 'jp', emoji: '🇯🇵', labelKo: '일본', sub: 'JCS·JSH·JDS', count: regionCounts.jp },
                  { key: 'global', emoji: '🌍', labelKo: '글로벌', sub: 'WHO·KDIGO·GOLD', count: regionCounts.global },
                ] as const).map((r) => (
                  <Pressable
                    key={r.key}
                    onPress={() =>
                      router.push({ pathname: '/(tabs)/guidelines', params: { region: r.key } })
                    }
                    className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-3 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
                    style={
                      isWide
                        ? { flex: 1, minWidth: 0 }
                        : isTablet
                        ? ({ flexBasis: 'calc(50% - 4px)' as unknown as number, flexGrow: 1 } as object)
                        : { flexBasis: '31%', flexGrow: 1 }
                    }
                  >
                    <View className="flex-row items-center mb-1">
                      <Text className="text-base mr-1">{r.emoji}</Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold">{r.labelKo}</Text>
                    </View>
                    <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tabular-nums">
                      {r.count}
                    </Text>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
                      {r.sub}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Featured calculators */}
          <View className="mt-8 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Calculator size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  자주 쓰는 계산기
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/calc')}
                className="active:opacity-60 flex-row items-center"
              >
                <Text className="text-accent-600 text-2xs font-bold">전체 {ALL_CALC_DEFS.length}개</Text>
                <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
              </Pressable>
            </View>

            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
              {featuredCalcs.map((c, i) => (
                <Pressable
                  key={c.code}
                  onPress={() => router.push(`/calc/${c.code}`)}
                  className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
                    i < featuredCalcs.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                  }`}
                >
                  <View className="w-9 h-9 rounded-full bg-accent-50 items-center justify-center mr-3">
                    <Calculator size={14} color="#059669" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold" numberOfLines={1}>
                      {c.nameKo}
                    </Text>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
                      {c.categoryKo} · {c.formulaKo}
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
              ))}
            </View>
          </View>

          {/* 의국 노하우 (Round 25) — community 진입점 */}
          <View className="mt-8 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Users size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  의국 노하우
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/(tabs)/community' as never)}
                className="active:opacity-60 flex-row items-center"
              >
                <Text className="text-accent-600 text-2xs font-bold">전체 보기</Text>
                <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
              </Pressable>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/community' as never)}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-amber-50 items-center justify-center mr-3">
                <Users size={18} color="#D97706" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">
                  학회 권고 + 한국 임상 노하우
                </Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
                  Big5 / 대학병원 / 권역응급 — 병원별 필터
                </Text>
              </View>
              <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* 임상 연구 (Round 18) — easyPubMedicine 패턴 진입점 */}
          <View className="mt-8 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Microscope size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  임상 연구
                </Text>
              </View>
              <Pressable
                onPress={() => router.push('/research' as never)}
                className="active:opacity-60 flex-row items-center"
              >
                <Text className="text-accent-600 text-2xs font-bold">PubMed 검색</Text>
                <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
              </Pressable>
            </View>

            <Pressable
              onPress={() => router.push('/research' as never)}
              className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 mb-3 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
            >
              <View className="w-10 h-10 rounded-full bg-brand-50 items-center justify-center mr-3">
                <Microscope size={18} color="#0F7575" strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">
                  분과별 최신 논문 둘러보기
                </Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
                  8 분과 · 30+ 인기 토픽 · IF 표시
                </Text>
              </View>
              <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
            </Pressable>

            <View className="flex-row flex-wrap gap-2">
              {RESEARCH_CATEGORIES.slice(0, 8).map((c) => (
                <Pressable
                  key={c.key}
                  onPress={() =>
                    router.push({ pathname: '/research', params: { cat: c.key } } as never)
                  }
                  className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-full px-3 py-1.5 flex-row items-center active:opacity-80 shadow-sm"
                >
                  <Text className="text-base mr-1">{c.emoji}</Text>
                  <Text className="text-fg-primary dark:text-fg-d-primary text-2xs font-extrabold">{c.labelKo}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Recent additions */}
          {recent.length > 0 ? (
            <View className="mt-8 px-5">
              <View className="flex-row items-center mb-3">
                <TrendingUp size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  최근 발행
                </Text>
              </View>

              <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                {recent.map((g, i) => (
                  <Pressable
                    key={g.id}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/guidelines/[id]',
                        params: { id: g.id },
                      })
                    }
                    className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
                      i < recent.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                    }`}
                  >
                    <View className="bg-accent-50 px-2 py-0.5 rounded-md mr-3 mt-1">
                      <Text className="text-accent-700 text-2xs font-extrabold tabular-nums">
                        {g.publication_year}
                      </Text>
                    </View>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold" numberOfLines={2}>
                        {g.title_ko}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
                        {g.society.name_ko} · {g.specialty_ko}
                      </Text>
                    </View>
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Why we built this */}
          <View className="mt-8 mx-5 bg-brand-500 rounded-3xl p-6 overflow-hidden">
            <View className="absolute -right-10 -bottom-10 w-32 h-32 rounded-full bg-brand-400 opacity-30" />
            <Text className="text-brand-100 text-2xs font-extrabold tracking-widest uppercase">
              왜 만들었나
            </Text>
            <Text className="text-white text-xl font-extrabold mt-2 leading-7">
              UpToDate 는{'\n'}한국 임상에 안 맞아요.
            </Text>
            <Text className="text-brand-50 text-sm mt-3 leading-5">
              영어, 비싸고, 보험 코드도 없고, 윗년차 코멘트도 없어요. GuideOne 은 한국
              학회 가이드라인 + 보험 + 노하우 를 한 화면에 담는 게 목표예요.
            </Text>
          </View>

          <View className="h-8" />
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* Sticky disclaimer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
