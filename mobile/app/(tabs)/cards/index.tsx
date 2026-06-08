import { useRouter } from 'expo-router';
import {
  Activity,
  Bell,
  BookOpen,
  BookText,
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
  Lightbulb,
  Moon,
  Newspaper,
  Pin,
  PinOff,
  Receipt,
  Shield,
  Stethoscope,
  Users,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTubeTrail } from '@/hooks/useTubeTrail';
import { t } from '@/i18n/strings';
import { useGuidelineAlertsStore } from '@/stores/guidelineAlerts';
import { usePinnedToolsStore } from '@/stores/pinnedTools';
import { useSettingsStore } from '@/stores/settings';
import { ICON_COLORS } from '@/theme/iconColors';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';
import { MyTubesSection } from '@/ui/molecules/MyTubesSection';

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
  /** Whether this category starts expanded. Most-used categories stay open;
   *  the rest collapse into a short outline to improve scannability (round-212). */
  defaultOpen: boolean;
  items: NavCardItem[];
}

const FEATURE_SECTIONS: NavSection[] = [
  {
    titleKo: '당직 · 응급',
    defaultOpen: true,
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
    defaultOpen: true,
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
        titleKo: '임상 팁 · 커뮤니티',
        subtitleKo: '동료 의사들의 진료 참고 팁 · 글쓰기·댓글 연결',
        a11yLabel: '임상 팁 · 커뮤니티 — 진료 참고 팁 + 커뮤니티 글쓰기·댓글',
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
    defaultOpen: false,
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
        route: '/abbreviations',
        Icon: BookText,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '의학 약어 사전',
        subtitleKo: '차트 약어 빠른 검색 · s/p·NPO·BID·q6h · 오프라인 192개',
        a11yLabel: '의학 약어 사전 — 차트 약어 빠른 검색, 오프라인 192개',
      },
      {
        route: '/mnemonics',
        Icon: Brain,
        iconColor: ICON_COLORS.accent,
        iconBgClass: 'bg-accent-50',
        titleKo: '의학 니모닉',
        subtitleKo: '암기법 모음 · MUDPILES·SOCRATES·SITS · 오프라인 48개',
        a11yLabel: '의학 니모닉 — 암기법 모음, 교육용 암기 보조, 오프라인 48개',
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
        subtitleKo: '의국회의 발표 준비 · 10개 발표 유형',
        a11yLabel: '케이스 발표 — 의국회의 발표 준비 체크리스트',
      },
    ],
  },
  {
    titleKo: '진료 도구',
    defaultOpen: false,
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
  const lang = useSettingsStore((s) => s.lang);
  const alertsUnreadCount = useGuidelineAlertsStore((s) => s.getUnreadCount());
  const pinnedRoutes = usePinnedToolsStore((s) => s.pinned);
  const togglePin = usePinnedToolsStore((s) => s.toggle);

  // 고정한 도구: 현재 FEATURE_SECTIONS 에 존재하는 라우트만(사라진 라우트는 skip).
  const pinnedItems = useMemo(
    () => pinnedRoutes.map((r) => NAV_CARD_BY_ROUTE[r]).filter((it): it is NavCardItem => Boolean(it)),
    [pinnedRoutes],
  );

  // 도구 탭이 노출하는 전체 도구 수(hero 카운트 — 정적 카탈로그 기준).
  const toolCount = useMemo(
    () => FEATURE_SECTIONS.reduce((sum, section) => sum + section.items.length, 0),
    [],
  );

  // 내비게이션 동선을 수집해 '내 관' 제안/굵기에 반영 (round-203)
  useTubeTrail();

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
          {/* Hero — 도구 카탈로그 중심 (round-212): 가이드라인 카드 브라우저는
              전용 가이드라인 탭으로 분리, 도구 탭은 도구만 안내. */}
          <View className="px-5 pt-4 pb-2">
            <View className="bg-accent-50 self-start px-2.5 py-1 rounded-full mb-3">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                {t(lang, 'tools.heroEyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-3xl font-extrabold tracking-tight leading-9">
              {t(lang, 'tools.heroTitle').replace('{count}', String(toolCount))}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
              {t(lang, 'tools.heroSubtitle')}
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

          {/* 카테고리는 접이식으로 — 화면이 카테고리 짧은 목차로 접힘. 가장 많이 쓰는
              당직·응급 / 임상 참조 는 펼친 채로, 나머지는 접어 스캔 가능성 개선 (round-212). */}
          {FEATURE_SECTIONS.map((section) => (
            <View key={section.titleKo} className="px-5 pt-3">
              <ExpandableSection
                title={section.titleKo}
                count={section.items.length}
                defaultOpen={section.defaultOpen}
                testID={`cards-section-${section.titleKo}`}
              >
                <View className="gap-2.5">
                  {section.items.map((item) => renderNavCard(item))}
                </View>
              </ExpandableSection>
            </View>
          ))}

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
