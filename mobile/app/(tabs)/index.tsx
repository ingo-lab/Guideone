import { Link, useRouter } from 'expo-router';
import { Fonts } from '@/constants/theme';
import {
  Bell,
  BookOpen,
  Calculator,
  ChevronRight,
  Clock,
  Compass,
  Eye,
  GraduationCap,
  Library,
  Moon,
  NotebookPen,
  Pill,
  ScrollText,
  Search,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react-native';
import { VoiceSearchButton } from '@/ui/atoms/VoiceSearchButton';
import type { LucideIcon } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import type { DepartmentCode } from '@/data/departmentPresets';
import { isFeatureEnabled, getDefaultTab , getRoleFeatureGate } from '@/data/roleFeatureGates';
import { getSpecialtyMode } from '@/data/specialtyModes';
import { t } from '@/i18n/strings';
import { API_URL } from '@/lib/api';
import { useBackendHealth } from '@/lib/useBackendHealth';
import { useDepartmentPreset } from '@/lib/useDepartmentPreset';
import { useResponsive } from '@/lib/useResponsive';
import { useAuthStore } from '@/stores/auth';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { useHospitalProtocolsStore } from '@/stores/hospitalProtocols';
import { useMyTubesStore } from '@/stores/myTubes';
import { useNotificationsStore } from '@/stores/notifications';
import { usePinnedToolsStore } from '@/stores/pinnedTools';
import { useReadLaterStore } from '@/stores/readLater';
import { useSettingsStore } from '@/stores/settings';
import { BackendHealthPill } from '@/ui/atoms/BackendHealthPill';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { GuestBanner } from '@/ui/molecules/GuestBanner';
import { QuickActionTile, type QuickActionVariant } from '@/ui/molecules/QuickActionTile';
import { StreakWidget } from '@/ui/molecules/StreakWidget';
import { useSrCardsStore } from '@/stores/srCards';
import { useDailyCurationStore } from '@/stores/dailyCuration';
import { formatDateKey } from '@/features/curation/dailyGuideline';
import { RoundsModeBadge } from '@/ui/atoms/RoundsModeBadge';
import { MetricStrip, type Metric } from '@/ui/molecules/MetricStrip';
import { NextStepRail } from '@/ui/molecules/NextStepRail';
import { ContextChips } from '@/ui/molecules/ContextChips';
import type { ContextMode } from '@/lib/clinicalContext';
import { ShiftStateGlance } from '@/ui/molecules/ShiftStateGlance';
import { ShiftToolsRail } from '@/ui/molecules/ShiftToolsRail';
import { PreCallForecast } from '@/ui/molecules/PreCallForecast';
import { postCallDescent, preCallForecast } from '@/features/shiftState/nextDuty';
import { DutyWake } from '@/ui/molecules/DutyWake';
import { ShiftSetupHint } from '@/ui/molecules/ShiftSetupHint';
import { RosterPasteSheet } from '@/ui/molecules/RosterPasteSheet';
import { useToast } from '@/ui/atoms/Toast';
import { selectNewDuties, type ParsedDuty } from '@/features/shiftState/parseRosterPaste';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useOncallStore } from '@/stores/oncall';
import { useShiftStateStore } from '@/stores/shiftState';
import { OffReviewNudge } from '@/ui/molecules/OffReviewNudge';
import { GUIDELINE_CHANGES } from '@/data/guidelineChanges';
import { useGuidelineChangesReadStore } from '@/stores/guidelineChangesRead';
import { useShiftState } from '@/hooks/useShiftState';
import { MyTubesSection } from '@/ui/molecules/MyTubesSection';
import { useRoundsStore } from '@/features/rounds/store';
import { elapsedMinutes } from '@/features/rounds/lifecycle';
import { SegmentBanner } from '@/ui/molecules/SegmentBanner';
import { HomeWidgetRenderer } from '@/ui/organisms/HomeWidgetRenderer';

/**
 * Round 116 — Map quick-action emoji → Lucide icon + color variant.
 *
 * The quick-action data still uses emoji strings (legacy shape), but the new
 * design system requires Lucide icons in colored rounded squares per
 * QuickActionTile contract. This mapping keeps the data layer untouched while
 * giving the UI the visual treatment from design-system/HomeScreen.jsx.
 *
 * Variants encode loose semantic meaning:
 *   - brand   (teal)    → search / diagnostic / stethoscope
 *   - sky     (blue)    → guidelines / library / books
 *   - amber   (yellow)  → drugs / dosing / insurance / billing
 *   - violet  (purple)  → community / people / handoff
 *   - emerald (green)   → learning / study / education
 *   - rose    (pink)    → urgency / on-call / paging
 */
function emojiToTile(emoji: string): { icon: LucideIcon; variant: QuickActionVariant } {
  // Stethoscope / search / diagnosis
  if (['🩺', '🔍', '🔎', '🧑‍⚕️'].includes(emoji)) return { icon: Stethoscope, variant: 'brand' };
  // Guidelines / book / library
  if (['📖', '📚', '📕', '📘'].includes(emoji))   return { icon: Library, variant: 'sky' };
  // Drugs / pills / insurance
  if (['💊', '🧪', '💉'].includes(emoji))          return { icon: Pill, variant: 'amber' };
  // Community / users / hospital
  if (['👥', '👨‍⚕️', '🤝', '🏥'].includes(emoji))  return { icon: Users, variant: 'violet' };
  // Learning / education
  if (['🎓', '📝', '✍️', '🧠'].includes(emoji))    return { icon: GraduationCap, variant: 'emerald' };
  // Calculator / scores / numbers
  if (['🧮', '📊', '📈', '🔢'].includes(emoji))    return { icon: Calculator, variant: 'brand' };
  // Notes
  if (['🗒️', '📋'].includes(emoji))               return { icon: NotebookPen, variant: 'amber' };
  // Research / lab
  if (['🔬', '🧬'].includes(emoji))                return { icon: Sparkles, variant: 'violet' };
  // Bell / alerts
  if (['🔔', '⏰'].includes(emoji))                return { icon: Bell, variant: 'rose' };
  // Compass / explore
  if (['🧭', '🌐'].includes(emoji))                return { icon: Compass, variant: 'sky' };
  // Night shift / moon / on-call
  if (['🌙', '🌛', '🌚'].includes(emoji)) return { icon: Moon, variant: 'rose' };
  // Default fallback
  return { icon: BookOpen, variant: 'brand' };
}

/**
 * Toss/배민 스타일 GuideOne Home
 *
 * 디자인 메모:
 * - Continuation-first: 어제 보던 카드를 가장 눈에 띄는 자리에.
 * - Conversational greeting: 시간대 인지로 "당직 중이세요?" 같은 말걸기.
 * - Peer discovery: 외로운 새벽 당직의 동료감.
 * - Brand teal stats: Toss 잔액 카드 패턴, 학습 동기.
 *
 * 데이터는 inline mock — Phase 2 에서 RepoProvider 로 교체.
 */

// 시간대 인지 인사말
function useGreeting() {
  const lang = useSettingsStore((s) => s.lang);
  return useMemo(() => {
    const h = new Date().getHours();
    if (h >= 23 || h < 6) return { hello: t(lang, 'home.greeting.night'), sub: '' };
    if (h < 12) return { hello: t(lang, 'home.greeting.morning'), sub: '' };
    if (h < 18) return { hello: t(lang, 'home.greeting.afternoon'), sub: '' };
    return { hello: t(lang, 'home.greeting.evening'), sub: '' };
  }, [lang]);
}

// HM03 — Department mode quick actions.
// Round 85: quickActionsForSegment replaced by useDepartmentPreset().quickActions.
// The segment-aware fallback (Round 44) is retained below and used only when
// user.department is null (visitor mode / preference not set).
function quickActionsForSegment(segment: string | undefined, lang: 'ko' | 'en') {
  const COMMON = {
    search: { emoji: '🩺', label: t(lang, 'qa.search'), sub: t(lang, 'qa.search.sub'), href: '/search' },
    insurance: { emoji: '💊', label: t(lang, 'qa.insurance'), sub: 'EDI·KDC', href: '/(tabs)/insurance' },
    calc: { emoji: '🧮', label: t(lang, 'qa.calc'), sub: '27+ scores', href: '/calc' },
    prepare: { emoji: '🎓', label: t(lang, 'qa.prepare'), sub: lang === 'en' ? 'Suggestions' : '제안 모음', href: '/prepare' },
    notes: { emoji: '📝', label: t(lang, 'qa.notes'), sub: lang === 'en' ? 'Local journal' : '내 환자 기록', href: '/(tabs)/notes' },
    community: { emoji: '👥', label: t(lang, 'qa.community'), sub: lang === 'en' ? 'By hospital' : '병원별 팁', href: '/(tabs)/community' },
    research: { emoji: '🔬', label: t(lang, 'qa.research'), sub: 'PubMed·IF', href: '/research' },
    updates: { emoji: '🔔', label: t(lang, 'qa.updates'), sub: lang === 'en' ? 'Society updates' : '학회별 변경', href: '/updates' },
    learn: { emoji: '📚', label: t(lang, 'qa.learn'), sub: 'Flashcard', href: '/(tabs)/learn' },
    guidelines: { emoji: '📖', label: t(lang, 'qa.guidelines'), sub: lang === 'en' ? 'Related' : '관련 가이드', href: '/(tabs)/guidelines' },
    symptom: { emoji: '🔎', label: lang === 'en' ? 'Symptom Search' : '증상으로 검색', sub: lang === 'en' ? 'Section match' : '가이드라인 섹션', href: '/match/symptom' },
    // Round 192 — NS01 당직 서바이벌 키트
    nightShift: {
      emoji: '🌙',
      label: lang === 'en' ? 'On-Call Kit' : '당직 키트',
      sub: lang === 'en' ? '9 specialties · offline' : '9개 분과 · 오프라인',
      href: '/(tabs)/cards/night-shift',
    },
  } as const;
  if (segment === 'student') {
    return [COMMON.symptom, COMMON.learn, COMMON.calc, COMMON.notes, COMMON.community];
  }
  if (segment === 'intern') {
    // R192: 인턴에게 당직 키트 최우선
    return [COMMON.nightShift, COMMON.symptom, COMMON.calc, COMMON.notes, COMMON.insurance];
  }
  if (segment === 'attending' || segment === 'fellow' || segment === 'researcher') {
    return [COMMON.symptom, COMMON.guidelines, COMMON.research, COMMON.notes, COMMON.community];
  }
  // r1/r2/r3/r4 default — 당직 키트 포함
  return [COMMON.nightShift, COMMON.symptom, COMMON.guidelines, COMMON.insurance, COMMON.notes];
}

// PEER_TRENDING moved to ui/molecules/PeerTrendingList.tsx (R215 extraction);
// the trending block now renders via HomeWidgetRenderer's homeLayout order.

export default function HomeScreen() {
  const router = useRouter();
  const { hello, sub } = useGreeting();
  const health = useBackendHealth();
  const unreadUpdates = useNotificationsStore((s) => s.unreadCount(GUIDELINE_UPDATES));
  const segment = useAuthStore((s) => s.user?.segment);
  const specialty = useAuthStore((s) => s.user?.specialty);
  const department = useAuthStore((s) => s.user?.department);
  const displayName = useAuthStore((s) => s.user?.displayName ?? 'Darren');
  const lang = useSettingsStore((s) => s.lang);
  const departmentPreset = useDepartmentPreset();
  // HM03 + KR01: Quick-actions grid. With the BigPrimaryCTA taking the #1
  // decision slot, the grid drops from 6 to 4 tiles to reduce cognitive load.
  // Keep the top 4 most-used actions; the rest move to /more (planned).
  //
  // The legacy segment list (quickActionsForSegment) is also sliced to 4 for
  // the visitor / null-department case, keeping consistency across flows.
  const QUICK_ACTIONS = useMemo(() => {
    if (department) {
      // Map DepartmentPreset QuickAction to the shape expected by the grid
      return departmentPreset.quickActions.slice(0, 4).map((qa) => ({
        emoji: qa.icon,
        label: qa.title,
        sub: qa.subtitle,
        href: qa.href,
      }));
    }
    return quickActionsForSegment(segment, lang).slice(0, 4);
  }, [department, departmentPreset, segment, lang]);
  // KR01 — resolve the single primary CTA for this user's department
  // EN01 — streak info for compact widget
  const streakInfo = useSrCardsStore((s) => s.streakInfo);
  const currentStreak = streakInfo().current;

  // EN02 — daily curation ack (hide card after ack on home too)
  const hasAcked = useDailyCurationStore((s) => s.hasAcked);
  const todayKey = formatDateKey(new Date());
  const curationAckedToday = hasAcked(todayKey);

  // Role-feature gate — replaces hardcoded segment checks.
  // getDefaultTab result is currently informational; expo-router handles actual
  // initial tab routing via the _layout. Store it so the import is not unused.
  void (segment ? getDefaultTab(segment) : 'home');
  const showDailyCuration =
    !curationAckedToday &&
    (segment ? isFeatureEnabled(segment, 'srCards') : false);
  const showOncall = segment ? isFeatureEnabled(segment, 'oncall') : false;
  // Show rounds button for any authenticated segment that has it enabled,
  // OR for guest/demo users so they can explore the feature.
  const isDemoMode = process.env.EXPO_PUBLIC_DEMO_MODE === 'true';
  const showRounds = segment ? isFeatureEnabled(segment, 'rounds') : isDemoMode;
  // followupTracker gating now lives inside HomeWidgetRenderer (homeLayout-driven).

  // R171 — segment-specific dashboard banner
  const segmentGate = segment ? getRoleFeatureGate(segment) : null;
  const dashboardBanner = segmentGate?.dashboardBanner ?? null;

  // Specialty-pinned scores — shown in "내 분과에 맞춤" section
  const specialtyMode = specialty ? getSpecialtyMode(specialty) : undefined;
  const pinnedScores = specialtyMode?.pinnedScores.slice(0, 3) ?? [];

  // Round 142 — hospital protocol quick tile (대학병원 mode only)
  const hospitalSelection = useHospitalConfigStore((s) => s.selection);
  const hospitalConfig = useHospitalConfigStore((s) => s.config);
  const isHospitalMode =
    hospitalSelection.mode === '대학병원' && !!hospitalSelection.hospitalCode;
  const protocolCount = useHospitalProtocolsStore((s) =>
    hospitalSelection.hospitalCode
      ? s.listForHospital(hospitalSelection.hospitalCode).length
      : 0,
  );

  const { isTablet, isWide, columns } = useResponsive();
  const headingClass = isWide ? 'text-4xl' : isTablet ? 'text-3xl' : 'text-3xl';

  // Rounds Mode integration
  const getActiveSession = useRoundsStore((s) => s.getActiveSession);
  const activeRoundsSession = getActiveSession();
  const roundsElapsedMin = activeRoundsSession
    ? elapsedMinutes(activeRoundsSession)
    : 0;

  function showBackendDetails() {
    const lines = [
      `URL: ${API_URL}`,
      `상태: ${
        health.status === 'ok'
          ? '연결됨 (' + (health.data?.version ?? '?') + ')'
          : health.status === 'offline'
          ? '응답 없음'
          : '확인 중…'
      }`,
      health.data
        ? `Seed: ${health.data.seed.cards}개 카드 · ${health.data.seed.insurance_cards}개 보험`
        : '',
      health.lastCheckedAt
        ? `마지막 확인: ${health.lastCheckedAt.toLocaleTimeString('ko-KR')}`
        : '',
    ].filter(Boolean);
    Alert.alert('GuideOne API', lines.join('\n'), [
      { text: '다시 확인', onPress: health.refresh },
      { text: '닫기', style: 'cancel' },
    ]);
  }

  const pillState: 'ok' | 'offline' | 'loading' =
    health.status === 'ok' ? 'ok' : health.status === 'offline' ? 'offline' : 'loading';

  // B×A×E 홈 상단 — stable `now` for NextStepRail (avoids per-render recompute)
  const now = useMemo(() => new Date(), []);
  // NextStepRail expects Segment | null; the auth selector yields Segment | undefined.
  const segmentForRail = segment ?? null;
  // Wayfinder 맥락 칩 — null = 자동(추론), 그 외는 NextStepRail 의 manual override.
  const [manualCtx, setManualCtx] = useState<ContextMode | null>(null);
  // SS01 근무 스파인 — 근무 상태 글랜스 + ContextResolver override (회귀 0: time source → null).
  const {
    glance: shiftGlance,
    setManual: setShiftManual,
    nextDuty: shiftNextDuty,
    prevDuty: shiftPrevDuty,
  } = useShiftState(now);
  // SS01 콜드스타트 코칭 — 근무가 시간 추측뿐 + 당직 일정 0 + 미dismiss 일 때만.
  const setupHintDismissed = useShiftStateStore((s) => s.setupHintDismissed);
  const dismissSetupHint = useShiftStateStore((s) => s.dismissSetupHint);
  const showShiftSetupHint =
    shiftGlance.state !== null &&
    shiftGlance.source === 'time' &&
    shiftNextDuty == null &&
    !setupHintDismissed;
  // R291 — 근무표 붙여넣기 시트(PG02 마찰 제거): 붙여넣은 당직 날짜를 ddayEvents 로 충전
  // → rosterBridge/스파인이 자동 활성. myName 은 명시 설정 시만 스코프(미설정 시 전체 표시).
  const [pasteOpen, setPasteOpen] = useState(false);
  const addDdayEvent = useDdayEventsStore((s) => s.add);
  const myRosterName = useOncallStore((s) => s.myRosterName);
  const { show: showToast } = useToast();
  // R285 선제 — 다음 당직이 내일(D-1)이면 당직 예보(야간 키트 pre-stage). 점균 예측적 준비.
  const preCall = preCallForecast(shiftNextDuty);
  const showPreCall = preCall.show && shiftGlance.state !== 'oncall';
  // R286 하강 — 어제 당직이었으면 당직 항적(잔여 closure). 감압 부상 모티프.
  const postCall = postCallDescent(shiftPrevDuty);
  const showDutyWake = shiftGlance.state === 'off' && postCall.show;
  // R283 연결성 — 오프 날 '마지막 방문 뒤 바뀐 가이드' 미열람 수(기존 change feed 재사용).
  const changesReadMap = useGuidelineChangesReadStore((s) => s.readMap);
  const getUnreadChangeCount = useGuidelineChangesReadStore((s) => s.getUnreadCount);
  const unreadGuidelineChanges = useMemo(
    () => getUnreadChangeCount(GUIDELINE_CHANGES, segment),
    [changesReadMap, segment, getUnreadChangeCount],
  );
  const showOffReview = shiftGlance.state === 'off' && unreadGuidelineChanges > 0;
  // Round 208 — 한눈 메트릭은 로컬 스토어에서 파생한 REAL 카운트.
  // 모든 값은 디바이스 로컬·PHI 0 (배열 길이만 노출, 항목 내용은 노출 X).
  // 셀렉터는 React hooks 규칙대로 컴포넌트 최상위에서 무조건 호출.
  const tubeCount = useMyTubesStore((s) => s.tubes).length;
  const pinnedCount = usePinnedToolsStore((s) => s.pinned).length;
  // 안정 셀렉터: s.list()는 매 렌더 새 배열을 만들어 useSyncExternalStore 무한 루프
  // (Maximum update depth exceeded). 카운트만 필요하므로 원시값(숫자)을 셀렉트.
  const savedCount = useReadLaterStore((s) => Object.keys(s.byId).length);
  // R212 — 메트릭 카드 탭 → 관련 화면으로 이동(PHI 0, 단순 네비게이션).
  const homeMetrics: Metric[] = [
    {
      label: '자주 가는 길',
      value: String(tubeCount),
      onPress: () => router.push('/(tabs)/cards' as never),
    },
    {
      label: '내 도구',
      value: String(pinnedCount),
      tone: 'accent',
      onPress: () => router.push('/(tabs)/cards' as never),
    },
    {
      label: '읽을거리',
      value: String(savedCount),
      tone: 'info',
      onPress: () => router.push('/bookmarks' as never),
    },
  ];

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <GuestBanner />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView
          contentContainerClassName="pb-24"
          showsVerticalScrollIndicator={false}
        >
          {/* Top row: backend health pill + bell */}
          <View className="px-5 pt-3 pb-1 flex-row items-center justify-between">
            <Pressable onPress={showBackendDetails} className="active:opacity-70">
              <BackendHealthPill state={pillState} version={health.data?.version} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/updates' as never)}
              className="active:opacity-60 p-1 -m-1"
              accessibilityRole="button"
              accessibilityLabel={`개정 알림${unreadUpdates > 0 ? `, ${unreadUpdates}건 읽지 않음` : ''}`}
            >
              <View>
                <Bell size={22} color="#4E5968" strokeWidth={1.8} />
                {unreadUpdates > 0 ? (
                  <View className="absolute -right-1 -top-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 items-center justify-center">
                    <Text className="text-white text-[10px] font-extrabold tabular-nums leading-[16px]">
                      {unreadUpdates > 9 ? '9+' : unreadUpdates}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          </View>

          {/* 근무 정체성 hero-zone — 톤 배경(depth 레이어링): 위 "누구/어디" 정체성 영역은
              tinted, 아래(메트릭·도구·카드)는 흰 카드로 떠오르게. 토스식 header→content 전환. */}
          <View className="bg-bg-secondary dark:bg-bg-d-primary pb-3">
          {/* Greeting */}
          <View className="px-5 pt-6 pb-2">
            {/*
             * DS01 smoke-test: heading uses PlusJakartaSans-ExtraBold for Latin
             * glyphs; Korean characters ("안녕하세요") fall through to
             * PretendardVariable via the OS font fallback chain.
             */}
            <Text
              className={`text-fg-primary dark:text-fg-d-primary ${headingClass} font-extrabold tracking-tight`}
              style={{ fontFamily: Fonts.displayExtraBold }}
            >
              {t(lang, 'home.greeting.salute').replace('{{name}}', displayName)}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-base mt-1.5">
              {hello}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-0.5">{sub}</Text>
          </View>

          {/*
            Round 116 — re-ordered per GuideOne Design System:
              1) Search bar (low-friction entry)
              2) Rounds Mode entry (single hero CTA — brand teal when active)
              3) Quick actions 4-tile grid (colored icon backgrounds)
            BigPrimaryCTA removed — design system mandates ONE hero CTA per
            screen. Two stacked greens was breaking the "one decision" rule.
          */}

          {/* R171 — Segment dashboard banner (shown when authenticated) */}
          {dashboardBanner && segment ? (
            <View className="mt-4 mx-5">
              <SegmentBanner
                titleKo={dashboardBanner.titleKo}
                subtitleKo={dashboardBanner.subtitleKo}
                segment={segment}
              />
            </View>
          ) : null}

          {/* Search trigger — Link wrapper for web compat */}
          {/* VS01: outer flex-row lets VoiceSearchButton sit outside the Link
              so its Pressable doesn't conflict with the navigation gesture.
              R212: the row now ends with a clearly visible accent search BUTTON
              (filled teal circle + white Search icon) so the affordance reads as
              tappable rather than a disabled text input. The whole row and the
              button both route to /search. */}
          <View className="mt-4 mx-5 flex-row items-center">
            <Link href="/search" asChild className="flex-1">
              <Pressable
                className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl pl-4 pr-1.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
                style={{ height: 54 }}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'home.search.placeholder')}
                testID="home-search-trigger"
              >
                <Search size={22} color="#084848" strokeWidth={2.2} />
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-base ml-3 flex-1 font-medium">
                  {t(lang, 'home.search.placeholder')}
                </Text>
                {/* Visible, tappable search button (accent circle). */}
                <View
                  className="bg-accent-600 rounded-full items-center justify-center"
                  style={{ width: 42, height: 42 }}
                >
                  <Search size={20} color="#FFFFFF" strokeWidth={2.6} />
                </View>
              </Pressable>
            </Link>
            {/* Mic button outside Link — routes to /search?q=<voice text> */}
            <View className="ml-2 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl items-center justify-center shadow-sm" style={{ width: 54, height: 54 }}>
              <VoiceSearchButton
                size={22}
                onResult={(text) => router.push({ pathname: '/search', params: { q: text } })}
              />
            </View>
          </View>

          {/* SS01 — "내 근무가 곧 홈" 근무 상태 글랜스 (passive + 1탭 교정) */}
          <View className="px-5 mt-4">
            <ShiftStateGlance
              glance={shiftGlance}
              onCorrect={setShiftManual}
              nextDuty={shiftNextDuty}
              testID="home-shift-glance"
            />
          </View>
          {showShiftSetupHint ? (
            <View className="px-5 mt-3">
              {/* SS01 — 콜드스타트 코칭(첫 실행: 근무 미설정 + 당직 일정 0) */}
              <ShiftSetupHint
                visible
                onPaste={() => setPasteOpen(true)}
                onAdd={() => router.push('/dday')}
                onDismiss={dismissSetupHint}
                testID="home-shift-setup-hint"
              />
            </View>
          ) : null}
          {/* R291 — 근무표 붙여넣기 시트(모달; pasteOpen 제어). 확정 → ddayEvents 충전 → 스파인 자동 활성. */}
          <RosterPasteSheet
            visible={pasteOpen}
            myName={myRosterName ?? undefined}
            onConfirm={(duties: readonly ParsedDuty[]) => {
              // 멱등(R296): 이미 보유한 '당직' 날짜 + 입력 내 중복 제외 → 신규만 add.
              // 같은 표를 두 번 붙여넣어도 중복이 쌓이지 않고, 토스트가 실제 신규 건수를 정직 보고.
              // 경계: oncall 로스터 브리지(oncallDutyEvents, read-time merge)는 ddayEvents 스토어에
              // 없으므로 여기 대조 대상 아님 — 하위 selectNextDuty/dutyShiftToday 가 날짜로 dedup 해
              // 사용자 가시 중복(D-카운트)은 없음. paste 멱등은 영속 스토어 기준으로만 reconcile.
              const existingDuty = new Set(
                useDdayEventsStore
                  .getState()
                  .events.filter((e) => e.category === '당직')
                  .map((e) => e.dateYmd),
              );
              const fresh = selectNewDuties(duties, existingDuty);
              // add() 는 PHI/잘못된 날짜/cap 초과 시 false → 실제 추가된 건수만 집계.
              let added = 0;
              for (const d of fresh) {
                if (addDdayEvent(d.label, d.dateYmd, '당직')) added += 1;
              }
              setPasteOpen(false);
              dismissSetupHint();
              // 액션 루프 닫기(연결성) — 정직한 토스트 3분기:
              //   신규 추가됨 → 건수 / 신규 있었으나 전부 실패(100건 cap) → 가득참 / 전부 기존 → 이미 추가됨.
              if (added > 0) {
                showToast(t(lang, 'rosterpaste.added').replace('{count}', String(added)));
              } else if (fresh.length > 0) {
                showToast(t(lang, 'rosterpaste.addfailed'));
              } else if (duties.length > 0) {
                showToast(t(lang, 'rosterpaste.alreadyadded'));
              }
            }}
            onClose={() => setPasteOpen(false)}
            testID="home-roster-paste-sheet"
          />
          {/* SS01 — 근무 상태별 도구 레일 (연결성: 당직→야간키트 / 오프→학습) */}
          <View className="px-5 mt-3">
            <ShiftToolsRail state={shiftGlance.state} testID="home-shift-tools" />
          </View>
          {showPreCall ? (
            <View className="px-5 mt-3">
              {/* R285 — 당직 예보(선제): 내일 당직이면 야간 키트 pre-stage (점균 예측적 준비) */}
              <PreCallForecast visible testID="home-precall" />
            </View>
          ) : null}
          {showOffReview ? (
            <View className="px-5 mt-3">
              {/* R283 — 오프 날 가이드 변경 리뷰 넛지(연결성: 기존 change feed → SS01 오프) */}
              <OffReviewNudge
                count={unreadGuidelineChanges}
                onOpen={() => router.push('/discover/changes')}
                testID="home-off-review"
              />
            </View>
          ) : null}
          {showDutyWake ? (
            <View className="px-5 mt-3">
              {/* R286 — 당직 항적(하강): 어제 당직이었으면 잔여 closure pre-stage */}
              <DutyWake visible testID="home-dutywake" />
            </View>
          ) : null}
          </View>
          {/* /근무 정체성 hero-zone — 아래부터 흰 배경(유틸 카드 영역) */}
          {/* B×A×E 홈 상단 — 한눈 메트릭 + 다음 한 걸음 + 당신을 위한 동선 */}
          <View className="px-5 mt-4 pt-2">
            <MetricStrip items={homeMetrics} testID="home-metrics" />
          </View>
          <View className="px-5 mt-5">
            <ContextChips
              value={manualCtx}
              onChange={setManualCtx}
              testID="home-context-chips"
            />
            <View className="mt-3">
              <NextStepRail
                segment={segmentForRail}
                now={now}
                manual={(manualCtx ?? shiftGlance.contextOverride) ?? undefined}
                testID="home-nextstep"
              />
            </View>
          </View>
          <View className="px-5 mt-2">
            <MyTubesSection />
          </View>

          {/* Quick actions — 2×2 grid with colored icon tiles */}
          <View className="mt-6 px-5">
            <Eyebrow>{t(lang, 'home.section.quick')}</Eyebrow>
            <View
              style={{
                flexDirection: 'row',
                flexWrap: isTablet || isWide ? 'nowrap' : 'wrap',
                gap: 10,
              }}
            >
              {QUICK_ACTIONS.map((q, i) => {
                const { icon, variant } = emojiToTile(q.emoji as string);
                return (
                  <View
                    key={q.label + i}
                    style={
                      isTablet || isWide
                        ? { flex: 1, minWidth: 0 }
                        : { width: '48%' as const, flexGrow: 1 }
                    }
                  >
                    <QuickActionTile
                      icon={icon}
                      label={q.label}
                      sub={q.sub}
                      variant={variant}
                      onPress={() => router.push(q.href as never)}
                    />
                  </View>
                );
              })}
              {/* Round 142 — 의국 프로토콜 tile (대학병원 모드 + hospitalCode 설정 시) */}
              {isHospitalMode ? (
                <View
                  style={
                    isTablet || isWide
                      ? { flex: 1, minWidth: 0 }
                      : { width: '48%' as const, flexGrow: 1 }
                  }
                >
                  <QuickActionTile
                    icon={ScrollText}
                    label="의국 프로토콜"
                    sub={
                      protocolCount > 0
                        ? `${hospitalConfig.name_ko} · ${protocolCount}개`
                        : hospitalConfig.name_ko
                    }
                    variant="brand"
                    onPress={() => router.push('/profile/protocols' as never)}
                  />
                </View>
              ) : null}
            </View>
          </View>

          {/* Continuation card */}
          <View className="mt-8 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
                {t(lang, 'home.section.continue')}
              </Text>
              <View className="flex-row items-center gap-2">
                {/* EN01 — compact streak pill (only when streak > 0) */}
                {currentStreak > 0 ? <StreakWidget compact /> : null}
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">{t(lang, 'home.continue.duration')}</Text>
              </View>
            </View>
            <Link href="/(tabs)/cards/card_stemi_initial_tx" asChild>
              <Pressable className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-5 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm">
              <View className="flex-row items-center mb-3">
                <View className="bg-rec-classI/10 px-2 py-1 rounded-md flex-row items-center">
                  <View className="w-1.5 h-1.5 rounded-full bg-rec-classI mr-1.5" />
                  <Text className="text-rec-classI text-2xs font-extrabold tracking-wide">
                    CLASS I · 권고
                  </Text>
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-2">대한심장학회 2024</Text>
              </View>

              <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-bold leading-7">
                STEMI 응급실 도착 즉시 처치
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2 leading-5">
                Aspirin 162-325 mg · P2Y12 inhibitor · Anticoagulation · 통증 조절
              </Text>

              <View className="h-px bg-bg-tertiary dark:bg-bg-d-tertiary my-4" />

              <View className="flex-row items-center">
                <Clock size={14} color="#8B95A1" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-1.5">검수 2026-04-15</Text>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mx-2">·</Text>
                <Eye size={14} color="#8B95A1" strokeWidth={2} />
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-1.5">142명이 봤어요</Text>
                <View className="flex-1" />
                <View className="bg-accent-50 px-2.5 py-1 rounded-full flex-row items-center">
                  <Text className="text-accent-700 text-xs font-extrabold">이어보기</Text>
                  <ChevronRight size={14} color="#047857" strokeWidth={2.6} />
                </View>
              </View>
              </Pressable>
            </Link>
          </View>

          {/* Specialty-pinned scores — "내 분과에 맞춤" section */}
          {specialty && specialtyMode && pinnedScores.length > 0 ? (
            <View className="mt-8 px-5">
              <Eyebrow color="#0F7575">{`내 분과에 맞춤 · ${specialtyMode.nameKo}`}</Eyebrow>
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                {pinnedScores.map((code) => {
                  const { icon, variant } = emojiToTile('🧮');
                  return (
                    <View
                      key={code}
                      style={{ width: '30%', flexGrow: 1 }}
                    >
                      <QuickActionTile
                        icon={icon}
                        label={code.toUpperCase().replace(/_/g, ' ')}
                        sub={specialtyMode.nameKo}
                        variant={variant}
                        onPress={() => router.push(`/scores/${code}` as never)}
                      />
                    </View>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/*
            R215 — Per-role home widget sequence.
            Renders followup / daily_learning / oncall / rounds / trending /
            recent_calc / research / teaching_cases in the segment's homeLayout
            order (roleFeatureGates.ts). Replaces the previously hardcoded
            rounds-entry / daily-curation / oncall / calc+trending blocks.
            Per-widget conditions (showOncall/showRounds/showDailyCuration/
            department/activeRoundsSession) are derived once on this host so the
            renderer never re-reads stores → loop-safe; no double-rendering.
          */}
          <HomeWidgetRenderer
            segment={segmentForRail}
            showOncall={showOncall}
            showRounds={showRounds}
            showDailyCuration={showDailyCuration}
            department={department as DepartmentCode | null | undefined}
            activeRoundsSession={activeRoundsSession}
            /* Round 138: navigate() — push() 가 (tabs) group 컨텍스트에서
               rounds/* 절대 path 매칭 실패하는 경우 회피. typedRoutes 호환. */
            onRoundsStart={() => router.navigate('/rounds/start')}
            onRoundsResume={(sessionId) =>
              router.navigate({ pathname: '/rounds', params: { sessionId } })
            }
          />

          {/*
            Round 207 — Personal stats card removed: its demo values (23/8/2)
            are now surfaced by the MetricStrip at the top of the screen
            (home-metrics). Removed to avoid duplicate numbers on one screen.
          */}

          {/* Tail breathing space */}
          <View className="h-8" />
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* Sticky disclaimer (F120) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center leading-4">
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}
