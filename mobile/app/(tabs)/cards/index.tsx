import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpen,
  Brain,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FileEdit,
  FileText,
  FlaskConical,
  GitCompare,
  GraduationCap,
  HeartPulse,
  Lightbulb,
  Moon,
  Newspaper,
  Pill,
  Pin,
  PinOff,
  Receipt,
  Shield,
  Stethoscope,
  Users,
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

import { useTubeTrail } from '@/hooks/useTubeTrail';
import { t } from '@/i18n/strings';
import { fetchCards, type CardDto, type GuidelineDto } from '@/lib/api';
import { useGuidelineAlertsStore } from '@/stores/guidelineAlerts';
import { usePinnedToolsStore } from '@/stores/pinnedTools';
import { useSettingsStore } from '@/stores/settings';
import { ICON_COLORS } from '@/theme/iconColors';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { MyTubesSection } from '@/ui/molecules/MyTubesSection';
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

type NavCardVariant = 'standard' | 'dark';

interface NavCardItem {
  route: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  iconColor: string;
  iconBgClass: string;
  titleKo: string;
  subtitleKo: string;
  a11yLabel: string;
  variant?: NavCardVariant;
  showAlertsBadge?: boolean;
}

interface NavSection {
  titleKo: string;
  accentClass: string;
  items: NavCardItem[];
}

const FEATURE_SECTIONS: NavSection[] = [
  {
    titleKo: '당직 · 응급',
    accentClass: 'text-rec-classIII',
    items: [
      {
        route: '/(tabs)/cards/night-mode',
        Icon: Moon,
        iconColor: ICON_COLORS.inverse,
        iconBgClass: 'bg-violet-600',
        titleKo: '당직 모드',
        subtitleKo: '응급 약물 · 핵심 프로토콜 · 시니어 연락 기준',
        a11yLabel: '당직 모드 — 응급 약물·핵심 프로토콜·시니어 연락 기준 참고',
        variant: 'dark',
      },
      {
        route: '/(tabs)/cards/antibiotics',
        Icon: Shield,
        iconColor: ICON_COLORS.accentStrong,
        iconBgClass: 'bg-bg-secondary dark:bg-bg-d-tertiary',
        titleKo: '경험적 항생제 참고',
        subtitleKo: '20개 감염 부위 · 7개 카테고리 · 항생제 스펙트럼',
        a11yLabel: '경험적 항생제 참고 — 20개 감염 부위 × 7개 카테고리',
      },
      {
        route: '/(tabs)/cards/handoff',
        Icon: ClipboardCheck,
        iconColor: ICON_COLORS.recLevelB,
        iconBgClass: 'bg-bg-secondary dark:bg-bg-d-tertiary',
        titleKo: '인수인계 체크리스트',
        subtitleKo: 'SBAR · I-PASS · 외과 수술 후 — 3개 템플릿',
        a11yLabel: '인수인계 체크리스트 — SBAR · I-PASS · 외과 수술 후',
      },
    ],
  },
  {
    titleKo: '임상 참조',
    accentClass: 'text-rec-levelA',
    items: [
      {
        route: '/(tabs)/cards/symptom-navigator',
        Icon: Compass,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '증상 길잡이',
        subtitleKo: '증상별 관련 가이드라인·점수 모음 (참고용 · 진단 X)',
        a11yLabel: '증상 길잡이 — 증상별 관련 자료 모음, 참고용',
      },
      {
        route: '/(tabs)/cards/papers',
        Icon: Newspaper,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '이번 주 논문',
        subtitleKo: '내 분과 최신 PubMed 문헌 자동 수집',
        a11yLabel: '이번 주 논문 — 내 분과 최신 PubMed 문헌',
      },
      {
        route: '/(tabs)/cards/guideline-alerts',
        Icon: Bell,
        iconColor: ICON_COLORS.accentStrong,
        iconBgClass: 'bg-accent-50',
        titleKo: '가이드라인 알림',
        subtitleKo: '내 분과 최신 가이드라인 변경 사항',
        a11yLabel: '가이드라인 알림 — 내 분과 최신 가이드라인 변경 사항',
        showAlertsBadge: true,
      },
      {
        route: '/(tabs)/cards/guideline-changes',
        Icon: GitCompare,
        iconColor: ICON_COLORS.accentStrong,
        iconBgClass: 'bg-accent-50',
        titleKo: '가이드라인 변경 비교',
        subtitleKo: '버전 간 핵심 변경사항',
        a11yLabel: '가이드라인 변경 비교 — 버전 간 핵심 변경사항',
      },
      {
        route: '/(tabs)/cards/drug-interactions',
        Icon: FlaskConical,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '약물 상호작용',
        subtitleKo: '다제약물 상호작용 참고 · 45개 주요 조합',
        a11yLabel: '약물 상호작용 — 다제약물 상호작용 참고',
      },
      {
        route: '/(tabs)/cards/tips',
        Icon: Lightbulb,
        iconColor: ICON_COLORS.recClassI,
        iconBgClass: 'bg-accent-50',
        titleKo: '임상 팁',
        subtitleKo: '동료 의사들의 진료 참고 팁 · 9개 분과',
        a11yLabel: '임상 팁 — 동료 의사들의 진료 참고 팁 30개',
      },
      {
        route: '/(tabs)/cards/lab-values',
        Icon: Activity,
        iconColor: ICON_COLORS.recLevelA,
        iconBgClass: 'bg-bg-secondary dark:bg-bg-d-tertiary',
        titleKo: '검사 수치 해석',
        subtitleKo: '정상범위 + 연관 소견 참고 · 30개 검사',
        a11yLabel: '검사 수치 해석 — 정상범위와 연관 소견 참고',
      },
    ],
  },
  {
    titleKo: '학습 · 본과',
    accentClass: 'text-accent-600',
    items: [
      {
        route: '/(tabs)/cards/quiz',
        Icon: Brain,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '학습 퀴즈',
        subtitleKo: '핵심 개념 객관식 점검 · 오프라인 · 12문항',
        a11yLabel: '학습 퀴즈 — 핵심 개념 객관식 점검 (오프라인)',
      },
      {
        route: '/(tabs)/cards/physical-exam',
        Icon: Stethoscope,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '신체 진찰 가이드',
        subtitleKo: '계통별 진찰 단계 참고',
        a11yLabel: '신체 진찰 가이드 — 계통별 진찰 단계 참고',
      },
      {
        route: '/(tabs)/cards/osce',
        Icon: ClipboardList,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: 'OSCE/CPX 준비',
        subtitleKo: '임상 술기 스테이션 체크리스트',
        a11yLabel: 'OSCE/CPX 준비 — 임상 술기 스테이션 체크리스트',
      },
      {
        route: '/(tabs)/cards/medical-records',
        Icon: FileEdit,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '의무기록 작성 가이드',
        subtitleKo: 'SOAP·H&P 템플릿 + 약어',
        a11yLabel: '의무기록 작성 가이드 — SOAP·H&P 템플릿 + 약어',
      },
      {
        route: '/(tabs)/cards/journal-club',
        Icon: BookOpen,
        iconColor: ICON_COLORS.recLevelA,
        iconBgClass: 'bg-bg-secondary dark:bg-bg-d-tertiary',
        titleKo: '저널클럽',
        subtitleKo: 'RCT · 관찰 · 메타분석 · 증례 논문 비평 가이드',
        a11yLabel: '저널클럽 — RCT·관찰·메타분석·증례 논문 비평 체크리스트',
      },
      {
        route: '/(tabs)/cards/case-presentation',
        Icon: FileText,
        iconColor: ICON_COLORS.brand,
        iconBgClass: 'bg-bg-secondary dark:bg-bg-d-tertiary',
        titleKo: '케이스 발표',
        subtitleKo: '의국회의 발표 준비 · 4개 발표 유형',
        a11yLabel: '케이스 발표 — 의국회의 발표 준비 체크리스트',
      },
    ],
  },
  {
    titleKo: '진료 도구',
    accentClass: 'text-rec-classIIb',
    items: [
      {
        route: '/(tabs)/cards/rotation-start',
        Icon: Compass,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '로테이션 퀵스타트',
        subtitleKo: '새 과 첫날 생존 가이드 · 9개 분과',
        a11yLabel: '로테이션 퀵스타트 — 새 과 첫날 생존 가이드 9개 분과',
      },
      {
        route: '/(tabs)/cards/round-prep',
        Icon: GraduationCap,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '교수 라운드 프렙',
        subtitleKo: '회진 준비 체크리스트 · 12개 분과별 템플릿',
        a11yLabel: '교수 라운드 프렙 — 회진 준비 체크리스트',
      },
      {
        route: '/(tabs)/cards/fee-codes',
        Icon: Receipt,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '수가코드 검색',
        subtitleKo: 'HIRA 수가 코드 빠른 검색 · 50개 항목',
        a11yLabel: '수가코드 검색 — HIRA 수가 코드 빠른 검색',
      },
      {
        route: '/(tabs)/cards/patient-explain',
        Icon: Users,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '환자 설명 카드',
        subtitleKo: '쉬운 한국어로 설명하기 · 질환·시술·약물·생활',
        a11yLabel: '환자 설명 카드 — 쉬운 한국어로 설명하기',
      },
    ],
  },
];

/** route → NavCardItem 조회용 평탄화 맵(고정한 도구 섹션 렌더에 사용). */
const NAV_CARD_BY_ROUTE: Record<string, NavCardItem> = Object.fromEntries(
  FEATURE_SECTIONS.flatMap((section) => section.items).map((item) => [item.route, item]),
);

export default function CardsTab() {
  const router = useRouter();
  const [active, setActive] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const cardsQ = useQuery({ queryKey: ['cards'], queryFn: fetchCards });
  const lang = useSettingsStore((s) => s.lang);
  const alertsUnreadCount = useGuidelineAlertsStore((s) => s.getUnreadCount());
  const pinnedRoutes = usePinnedToolsStore((s) => s.pinned);
  const togglePin = usePinnedToolsStore((s) => s.toggle);

  // 고정한 도구: 현재 FEATURE_SECTIONS 에 존재하는 라우트만(사라진 라우트는 skip).
  const pinnedItems = useMemo(
    () => pinnedRoutes.map((r) => NAV_CARD_BY_ROUTE[r]).filter((it): it is NavCardItem => Boolean(it)),
    [pinnedRoutes],
  );

  // 내비게이션 동선을 수집해 '내 관' 제안/굵기에 반영 (round-203)
  useTubeTrail();

  const allRaw = cardsQ.data?.cards ?? [];
  // Apply search across title (ko/en) + linked drugs/scores + recommendation
  const all = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allRaw;
    return allRaw.filter((c) => {
      const haystack = [
        c.title_ko,
        c.title_en,
        c.recommendation,
        c.evidence_level,
        ...(c.linked_drugs ?? []),
        ...(c.linked_scores ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [allRaw, query]);
  const guidelines: GuidelineDto[] = cardsQ.data?.guidelines ?? (cardsQ.data?.guideline ? [cardsQ.data.guideline] : []);
  const guidelineById = useMemo(() => {
    const m = new Map<string, GuidelineDto>();
    for (const g of guidelines) m.set(g.id, g);
    return m;
  }, [guidelines]);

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

  /** Group filtered+sorted cards by guideline for display. */
  const groupedByGuideline = useMemo(() => {
    const groups = new Map<string, CardDto[]>();
    for (const card of sorted) {
      const gid = card.guideline_id ?? guidelines[0]?.id ?? '__unknown__';
      if (!groups.has(gid)) groups.set(gid, []);
      groups.get(gid)!.push(card);
    }
    return groups;
  }, [sorted, guidelines]);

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
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
          !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
        }`}
      >
        <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3 mt-0.5">
          <Icon size={16} color={ICON_COLORS.secondary} strokeWidth={2} />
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
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-bold">{meta?.labelKo ?? card.card_type}</Text>
              </View>
            )}
            {card.evidence_level ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold">
                {card.evidence_level.replace('Level ', '근거 ')}
              </Text>
            ) : null}
          </View>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold leading-5" numberOfLines={2}>
            {card.title_ko}
          </Text>
          {card.title_en ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
              {card.title_en}
            </Text>
          ) : null}
        </View>
        <ChevronRight size={16} color={ICON_COLORS.muted} strokeWidth={2.2} />
      </Pressable>
    );
  }

  /** 카드 우측 모서리 핀 토글(별도 hit area — 카드 탭 내비게이션과 분리). */
  function renderPinToggle(route: string, onDark: boolean) {
    const pinned = pinnedRoutes.includes(route);
    const PinIcon = pinned ? Pin : PinOff;
    const color = pinned
      ? ICON_COLORS.accent
      : onDark
        ? ICON_COLORS.onDarkMuted
        : ICON_COLORS.muted;
    return (
      <Pressable
        onPress={() => togglePin(route)}
        accessibilityRole="button"
        accessibilityState={{ selected: pinned }}
        accessibilityLabel={pinned ? '내 도구에서 빼기' : '내 도구에 추가'}
        hitSlop={10}
        className="w-8 h-8 items-center justify-center rounded-full mr-1 active:opacity-60"
      >
        <PinIcon size={16} color={color} strokeWidth={2.2} fill={pinned ? color : 'none'} />
      </Pressable>
    );
  }

  function renderNavCard(item: NavCardItem) {
    const Icon = item.Icon;
    const showBadge = item.showAlertsBadge === true && alertsUnreadCount > 0;
    const a11yLabel = item.showAlertsBadge
      ? `${item.a11yLabel}${alertsUnreadCount > 0 ? `, 미열람 ${alertsUnreadCount}건` : ''}`
      : item.a11yLabel;

    if (item.variant === 'dark') {
      return (
        <Pressable
          key={item.route}
          onPress={() => router.push(item.route as never)}
          accessibilityRole="button"
          accessibilityLabel={a11yLabel}
          className="bg-gray-900 rounded-2xl px-4 py-4 flex-row items-center active:opacity-90"
        >
          <View className={`w-10 h-10 rounded-full ${item.iconBgClass} items-center justify-center mr-3`}>
            <Icon size={18} color={item.iconColor} strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-white text-sm font-extrabold leading-5">
              {item.titleKo}
            </Text>
            <Text className="text-gray-400 text-xs mt-0.5">
              {item.subtitleKo}
            </Text>
          </View>
          {renderPinToggle(item.route, true)}
          <ChevronRight size={16} color={ICON_COLORS.onDarkMuted} strokeWidth={2.2} />
        </Pressable>
      );
    }

    return (
      <Pressable
        key={item.route}
        onPress={() => router.push(item.route as never)}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center active:opacity-80 shadow-sm"
      >
        <View className={`w-10 h-10 rounded-full ${item.iconBgClass} items-center justify-center mr-3`}>
          <Icon size={18} color={item.iconColor} strokeWidth={2} />
        </View>
        <View className="flex-1">
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold leading-5">
            {item.titleKo}
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
            {item.subtitleKo}
          </Text>
        </View>
        {showBadge ? (
          <View
            className="bg-accent-500 rounded-full px-2 py-0.5 mr-2"
            accessibilityLabel={`미열람 ${alertsUnreadCount}건`}
          >
            <Text className="text-white text-2xs font-extrabold">
              {alertsUnreadCount}
            </Text>
          </View>
        ) : null}
        {renderPinToggle(item.route, false)}
        <ChevronRight size={16} color={ICON_COLORS.muted} strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View className="px-5 pt-4 pb-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                {t(lang, 'cards.heroEyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              {t(lang, 'cards.heroTitle').replace('{count}', String(counts.all || '…'))}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              {guidelines.length > 0
                ? t(lang, 'cards.heroSubtitle').replace('{count}', String(guidelines.length))
                : t(lang, 'cards.heroSubtitleEmpty')}
            </Text>
          </View>

          {/* 고정한 도구 — 사용자가 핀으로 고정한 빠른 접근 섹션 (round-208) */}
          <View className="px-5 pt-5">
            <Eyebrow color="#8B95A1">내 도구</Eyebrow>
            {pinnedItems.length > 0 ? (
              <View className="gap-2.5">
                {pinnedItems.map((item) => renderNavCard(item))}
              </View>
            ) : (
              <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-2xl px-4 py-4 flex-row items-center">
                <View className="w-8 h-8 rounded-full bg-white dark:bg-bg-d-secondary items-center justify-center mr-3">
                  <Pin size={15} color={ICON_COLORS.muted} strokeWidth={2.2} />
                </View>
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs flex-1 leading-4">
                  자주 쓰는 도구를 여기에 모아두세요
                </Text>
              </View>
            )}
          </View>

          {/* 내 관 (My Tube) — 동선 기반 개인화 섹션 (round-203) */}
          <MyTubesSection />

          {FEATURE_SECTIONS.map((section) => (
            <View key={section.titleKo} className="px-5 pt-5">
              <Text className={`${section.accentClass} text-2xs font-extrabold tracking-widest uppercase mb-2`}>
                {section.titleKo}
              </Text>
              <View className="gap-2.5">
                {section.items.map((item) => renderNavCard(item))}
              </View>
            </View>
          ))}

          {/* Inline search bar */}
          <View className="px-5 pt-3">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder={t(lang, 'cards.searchPlaceholder')}
              accessibilityLabel={t(lang, 'cards.searchA11y')}
            />
          </View>

          {/* Sub-tabs by card_type */}
          <View className="pt-3 pb-1">
            <SubTabBar tabs={subTabs} active={active} onChange={setActive} hideZeroCounts />
          </View>

          {/* Loading */}
          {cardsQ.isLoading ? (
            <View className="items-center pt-12">
              <ActivityIndicator color={ICON_COLORS.accent} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-3">{t(lang, 'cards.loading')}</Text>
            </View>
          ) : null}

          {/* Error */}
          {cardsQ.isError ? (
            <View className="items-center pt-12 px-8">
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">{t(lang, 'cards.errorTitle')}</Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                {t(lang, 'cards.errorBody')}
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
              <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">해당 유형의 카드 없음</Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 text-center leading-5">
                다른 sub-tab 으로 시도해보세요.
              </Text>
            </View>
          ) : null}

          {/* Cards list — grouped by guideline */}
          {sorted.length > 0 ? (
            <View className="mt-2">
              {[...groupedByGuideline.entries()].map(([gid, cards]) => {
                const g = guidelineById.get(gid);
                if (!g) return null;
                return (
                  <View key={gid} className="mt-5 px-5">
                    <View className="flex-row items-center mb-3">
                      <Stethoscope size={14} color={ICON_COLORS.muted} strokeWidth={2.2} />
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5" numberOfLines={1}>
                        {g.society.name_ko} · {g.version}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2">·</Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-2 tabular-nums">
                        {cards.length}장
                      </Text>
                    </View>
                    <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold mb-2.5" numberOfLines={2}>
                      {g.title_ko}
                    </Text>
                    <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                      {cards.map((c, i) => renderRow(c, i === cards.length - 1))}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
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
