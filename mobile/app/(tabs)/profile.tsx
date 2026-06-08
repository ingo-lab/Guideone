import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  Bell,
  BellRing,
  Bookmark,
  BookmarkPlus,
  BookOpen,
  BrainCircuit,
  Building2,
  CalendarClock,
  ChevronRight,
  ClipboardList,
  Download,
  FileText,
  Globe,
  HeartPulse,
  HelpCircle,
  KeyRound,
  LayoutGrid,
  Lock,
  LogIn,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  PlayCircle,
  ScanEye,
  ScrollText,
  Shield,
  Sparkles,
  Star,
  Type,
  UserMinus,
  UserRound,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getAnthropicKey, maskKey } from '@/lib/anthropicKey';

import { GUIDELINE_CHANGES } from '@/data/guidelineChanges';
import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { t } from '@/i18n/strings';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { canAccessProtocols } from '@/lib/queries/useHospitalProtocols';
import { useResponsive } from '@/lib/useResponsive';
import { isSupabaseConfigured } from '@/lib/supabase';
import { getRoleFeatureGate } from '@/data/roleFeatureGates';
import { daysUntil } from '@/features/dday/ddayCalc';
import { selectReviewCandidates } from '@/features/reviewQueue/selectCandidates';
import { useAuthStore } from '@/stores/auth';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useCallLogStore } from '@/stores/callLog';
import { useDdayEventsStore } from '@/stores/ddayEvents';
import { useGuidelineChangesReadStore } from '@/stores/guidelineChangesRead';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { useHospitalProtocolsStore } from '@/stores/hospitalProtocols';
import { useLogbookStore } from '@/stores/logbook';
import { useNotificationsStore } from '@/stores/notifications';
import { useReadLaterStore } from '@/stores/readLater';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { useSettingsStore } from '@/stores/settings';
import type { Lang } from '@/stores/settings';
import { useTutorialStore } from '@/stores/tutorial';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { ExpandableSection } from '@/ui/molecules/ExpandableSection';

/**
 * 내 정보 — Profile / MyPage
 *
 * 첫 슬라이스 단계 — settingsStore (T05) 와 화면이 처음 만나는 자리.
 * 시험 후 Auth 화면 연결되면 user.email/segment 가 mock 이 아니게 됨.
 */

/**
 * Round 128 — Round 116 follow-up. Switched static dicts to language-aware
 * lookups via the central `t()` dict. Keeping the function signatures local
 * so the JSX read-sites are unchanged.
 */
function segmentLabel(lang: Lang, segment: string): string {
  return t(lang, `segment.${segment}`);
}
function langLabel(lang: Lang, target: string): string {
  return target === 'ko' ? t(lang, 'lang.korean') : t(lang, 'lang.english');
}
function themeLabel(lang: Lang, theme: string): string {
  return t(lang, `theme.${theme}`);
}

/** Icon square color variants — mirrors QuickActionTile.VARIANT_COLORS */
const ICON_BG: Record<string, { bg: string; fg: string }> = {
  brand:   { bg: '#E6F4F4', fg: '#0F7575' },
  sky:     { bg: '#E0F2FE', fg: '#0369A1' },
  amber:   { bg: '#FEF3C7', fg: '#B45309' },
  violet:  { bg: '#EDE9FE', fg: '#7C3AED' },
  emerald: { bg: '#D1FAE5', fg: '#047857' },
  rose:    { bg: '#FFE4E6', fg: '#BE123C' },
};

interface SettingRowProps {
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  label: string;
  value?: string;
  chevron?: boolean;
  destructive?: boolean;
  isLast?: boolean;
  /** When set, renders a 32×32 rounded-xl colored square instead of the plain circle */
  iconVariant?: keyof typeof ICON_BG;
  /** When > 0, renders a red dot badge with the count to the right of the label */
  badge?: number;
  onPress?: () => void;
}

function SettingRow({ icon: Icon, label, value, chevron = true, destructive = false, isLast = false, iconVariant, badge, onPress }: SettingRowProps) {
  const iconColors = iconVariant ? ICON_BG[iconVariant] : null;
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
        !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
      }`}
    >
      {iconColors ? (
        <View
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            backgroundColor: iconColors.bg,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <Icon size={16} color={iconColors.fg} strokeWidth={2.2} />
        </View>
      ) : (
        <View className="w-9 h-9 rounded-full bg-bg-secondary dark:bg-bg-d-tertiary items-center justify-center mr-3">
          <Icon size={16} color={destructive ? '#DC2626' : '#4E5968'} strokeWidth={2} />
        </View>
      )}
      <Text className={`text-base font-semibold flex-1 ${destructive ? 'text-danger' : 'text-fg-primary dark:text-fg-d-primary'}`}>
        {label}
      </Text>
      {badge != null && badge > 0 ? (
        <View
          style={{
            backgroundColor: '#DC2626',
            borderRadius: 10,
            minWidth: 20,
            height: 20,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 5,
            marginRight: 6,
          }}
          accessibilityLabel={`변경 ${badge}건`}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700', lineHeight: 14 }}>
            {badge > 99 ? '99+' : String(badge)}
          </Text>
        </View>
      ) : null}
      {value ? (
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mr-1">{value}</Text>
      ) : null}
      {chevron ? (
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      ) : null}
    </Pressable>
  );
}

/**
 * SettingsGroup — collapsible category wrapper for the profile screen.
 *
 * Round 207: replaces the old `SectionLabel` (Eyebrow) + bordered-View pairing.
 * Each settings category is now a tappable `ExpandableSection` so the screen
 * collapses into a short, scannable outline. `SettingRow` carries its own
 * `px-4` padding and dividers, so we cancel ExpandableSection's inner
 * horizontal padding with a negative-margin container to keep rows flush.
 *
 * `hint` renders the old per-section helper caption below the rows, inside the
 * section so it only shows when expanded.
 */
function SettingsGroup({
  title,
  count,
  defaultOpen = false,
  hint,
  testID,
  children,
}: {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  hint?: string;
  testID?: string;
  children: React.ReactNode;
}) {
  return (
    <ExpandableSection title={title} count={count} defaultOpen={defaultOpen} testID={testID}>
      {/* Cancel ExpandableSection's px-4/pt-1 so rows reach the card edges. */}
      <View style={{ marginHorizontal: -16, marginTop: -4 }}>{children}</View>
      {hint ? (
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3">{hint}</Text>
      ) : null}
    </ExpandableSection>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const lang = useSettingsStore((s) => s.lang);
  const theme = useSettingsStore((s) => s.theme);
  const fontScale = useSettingsStore((s) => s.fontScale);
  const emrVisionEnabled = useSettingsStore((s) => s.emrVisionEnabled);
  const setEmrVisionEnabled = useSettingsStore((s) => s.setEmrVisionEnabled);
  const aiSummaryEnabled = useSettingsStore((s) => s.aiSummaryEnabled);

  // Round 33+: real counts (was hard-coded "25개"/"0개")
  const guidelinesQ = useGuidelinesIndex();
  const guidelinesTotal = guidelinesQ.data?.guidelines.length ?? 0;
  const bookmarkCount = useBookmarksStore((s) => Object.keys(s.entriesById).length);
  const readLaterCount = useReadLaterStore((s) => Object.keys(s.byId).length);
  const recentCount = useRecentSearchesStore((s) => s.queries.length);
  // 루프 안전: primitive 길이만 셀렉트.
  const logbookCount = useLogbookStore((s) => s.entries.length);
  // 복습 큐 — 후보 개수(로그북 기록 → 간격 반복 학습 후보). 루프 안전: 배열 참조 셀렉트.
  const logbookEntries = useLogbookStore((s) => s.entries);
  const reviewCandidateCount = useMemo(
    () => selectReviewCandidates(logbookEntries, Date.now()).length,
    [logbookEntries],
  );
  const callLogCount = useCallLogStore((s) => s.events.length);
  // 수련 D-day — 임박(미래/오늘, 남은 일수 ≥ 0) 일정 개수. 루프 안전: 배열 참조 셀렉트.
  const ddayEvents = useDdayEventsStore((s) => s.events);
  const ddayUpcomingCount = useMemo(() => {
    const today = Date.now();
    return ddayEvents.filter((e) => {
      const d = daysUntil(e.dateYmd, today);
      return d !== null && d >= 0;
    }).length;
  }, [ddayEvents]);
  const notifCount = useNotificationsStore((s) => Object.keys(s.subscriptions).length);
  const unreadUpdates = useNotificationsStore((s) => s.unreadCount(GUIDELINE_UPDATES));
  const guidelineChangesUnread = useGuidelineChangesReadStore((s) =>
    s.getUnreadCount(GUIDELINE_CHANGES, user?.segment),
  );
  const { isTablet, isWide } = useResponsive();
  const isTwoCol = isTablet || isWide;

  // Round 132 — hospital protocols access gate + count
  const hospitalSelection = useHospitalConfigStore((s) => s.selection);
  const protocolCount = useHospitalProtocolsStore((s) =>
    hospitalSelection.hospitalCode
      ? s.listForHospital(hospitalSelection.hospitalCode).length
      : 0,
  );
  const protocolsAccessible = canAccessProtocols(user, hospitalSelection);

  // R169d — Show rounds-dashboard settings only for clinical segments
  // (researcher/private/student have roundsLayout=undefined → tab hidden)
  const roundsSettingsAccessible =
    user?.segment ? getRoleFeatureGate(user.segment).roundsLayout !== undefined : false;

  // R211 — 비밀번호 변경 row: real Supabase password change runs against the
  // current session, so only surface it when Supabase is configured AND a user
  // is signed in. Demo mode + guests never see it (uses local/no auth).
  const showChangePassword = isSupabaseConfigured && Boolean(user);

  // Round 136 — Tutorial restart from "앱 사용 가이드" row in 도움말 section
  const resetTutorial = useTutorialStore((s) => s.resetTutorial);
  const startTutorial = useTutorialStore((s) => s.startTutorial);

  function handleRestartTutorial() {
    resetTutorial();
    // Small delay so the store clears before startTutorial fires, then
    // navigate home so the tutorial shows on the correct screen.
    setTimeout(() => {
      startTutorial();
      router.replace('/(tabs)');
    }, 80);
  }

  // Round 131 — API key mask for the Labs row (loaded async from secureStorage).
  const [apiKeyMask, setApiKeyMask] = useState<string | null>(null);
  useEffect(() => {
    getAnthropicKey()
      .then((v) => setApiKeyMask(v ? maskKey(v) : null))
      .catch(() => setApiKeyMask(null));
  }, []);

  // Demo user fallback
  const displayName = user?.displayName ?? 'Darren';
  const segmentText = user ? segmentLabel(lang, user.segment) : segmentLabel(lang, 'student');
  const university = user?.university ?? 'CNU';
  const email = user?.email ?? 'demo@local';

  // Round 33 fix — 탭 → toggle 즉시 변경 X. detail 화면 진입 → 옵션 선택.

  function confirmSignOut() {
    Alert.alert(
      t(lang, 'profile.signOutTitle'),
      t(lang, 'profile.signOutConfirm'),
      [
        { text: t(lang, 'common.cancel'), style: 'cancel' },
        { text: t(lang, 'profile.signOut'), style: 'destructive', onPress: signOut },
      ],
    );
  }

  function comingSoon(feature: string) {
    Alert.alert(feature, t(lang, 'profile.comingSoon'));
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* Top row: DEMO badge + bell */}
          <View className="px-5 pt-3 pb-2 flex-row items-center justify-between">
            <View className="bg-accent-50 border border-accent-100 px-2.5 py-1 rounded-full flex-row items-center">
              <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5" />
              <Text className="text-accent-700 text-2xs font-bold tracking-wide">
                {t(lang, 'profile.demo')}
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/profile/subscriptions')}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'a11y.notifications')}
              className="active:opacity-60"
            >
              <Bell size={22} color="#4E5968" strokeWidth={1.8} />
            </Pressable>
          </View>

          {/* User identity card */}
          <View className="px-5 pt-4 pb-1">
            {user ? (
              <View className="flex-row items-center">
                <View className="w-16 h-16 rounded-full bg-brand-100 items-center justify-center mr-4">
                  <Text className="text-brand-700 text-3xl font-extrabold">
                    {displayName[0]}
                  </Text>
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight">
                    {displayName}{t(lang, 'profile.greetingSuffix')}
                  </Text>
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1">
                    {segmentText} · {university}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">{email}</Text>
                </View>
              </View>
            ) : (
              /* Guest state — show sign-in CTA in hero */
              <Pressable
                onPress={() => router.push('/auth')}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'profile.signIn')}
                className="flex-row items-center active:opacity-70"
              >
                <View className="w-16 h-16 rounded-full bg-bg-secondary dark:bg-bg-d-secondary items-center justify-center mr-4 border-2 border-dashed border-bg-tertiary dark:border-bg-d-tertiary">
                  <LogIn size={24} color="#8B95A1" strokeWidth={2} />
                </View>
                <View className="flex-1">
                  <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
                    {t(lang, 'profile.signIn')}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mt-1">
                    {t(lang, 'profile.demoNote')}
                  </Text>
                </View>
              </Pressable>
            )}
          </View>

          {/* Hero — 누적 활동 (accent stats card, mirror of Home but cumulative) */}
          <View className="mt-6 px-5">
            <View className="bg-accent-500 rounded-3xl p-6 overflow-hidden">
              <View className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-accent-400 opacity-50" />
              <View className="absolute -right-2 -bottom-10 w-24 h-24 rounded-full bg-accent-600 opacity-30" />

              <Text className="text-accent-50 text-2xs font-extrabold tracking-widest uppercase">
                {t(lang, 'profile.cumulativeStats')}
              </Text>
              <Text className="text-white text-sm mt-1 font-semibold">
                {t(lang, 'profile.cumulativeSubtitle')}
              </Text>

              {/* Round 131 — replaced hardcoded 47/23/8 with real store counts.
                  Cards-opened has no dedicated tracking store yet (Phase 1 will
                  add a view-history log); show guidelines total as a proxy. */}
              <View className="flex-row mt-6">
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">{recentCount}</Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">{t(lang, 'profile.statSearches')}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">
                    {guidelinesQ.isLoading ? '…' : guidelinesTotal}
                  </Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">{t(lang, 'profile.statCards')}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-white text-3xl font-extrabold tabular-nums">{bookmarkCount}</Text>
                  <Text className="text-accent-50 text-2xs mt-1 font-semibold">{t(lang, 'profile.statBookmarks')}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Settings body — 2-col side-by-side on tablet+
              Left col: 계정 / 내 분과·병원 / 앱 설정
              Right col: 콘텐츠 / 알림 / 실험실 / 약관 */}
          <View
            style={
              isTwoCol
                ? { flexDirection: 'row', alignItems: 'flex-start', gap: 16, paddingHorizontal: 20, marginTop: 24 }
                : undefined
            }
          >
            {/* LEFT column */}
            <View style={isTwoCol ? { flex: 1 } : undefined}>
              {/* 계정 — open by default (most-used entry point) */}
              <View className={isTwoCol ? '' : 'mt-7 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.account')}
                  defaultOpen
                  testID="profile-group-account"
                  hint={!user ? t(lang, 'profile.demoNote') : undefined}
                >
                  {user ? (
                    <>
                      <SettingRow
                        icon={UserRound}
                        label={t(lang, 'profile.accountInfo')}
                        iconVariant="brand"
                        onPress={() => router.push('/profile/edit')}
                      />
                      <SettingRow
                        icon={Mail}
                        label={t(lang, 'accountEmail.title')}
                        value={user.email ? `${user.email.slice(0, 3)}***` : undefined}
                        iconVariant="sky"
                        isLast
                        onPress={() => router.push('/profile/account/email' as never)}
                      />
                    </>
                  ) : (
                    <SettingRow
                      icon={LogIn}
                      label={t(lang, 'profile.signIn')}
                      value={t(lang, 'profile.demoMode')}
                      isLast
                      onPress={() => router.push('/auth')}
                    />
                  )}
                </SettingsGroup>
              </View>

              {/* 내 분과 / 병원 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.specialty')}
                  testID="profile-group-specialty"
                  hint={t(lang, 'profile.specialtyHint')}
                >
                  <SettingRow
                    icon={HeartPulse}
                    label={t(lang, 'profile.specialty')}
                    value={user?.specialty || t(lang, 'profile.unset')}
                    iconVariant="brand"
                    onPress={() => router.push('/profile/specialty')}
                  />
                  <SettingRow
                    icon={Building2}
                    label={t(lang, 'profile.hospital')}
                    value={user?.hospital || t(lang, 'profile.unset')}
                    iconVariant="sky"
                    isLast={!protocolsAccessible && !roundsSettingsAccessible}
                    onPress={() => router.push('/profile/hospital')}
                  />
                  {protocolsAccessible ? (
                    <SettingRow
                      icon={ScrollText}
                      label="의국 프로토콜"
                      value={protocolCount > 0 ? `${protocolCount}건` : '없음'}
                      iconVariant="brand"
                      isLast={!roundsSettingsAccessible}
                      onPress={() => router.push('/profile/protocols')}
                    />
                  ) : null}
                  {roundsSettingsAccessible ? (
                    <SettingRow
                      icon={LayoutGrid}
                      label="회진 대시보드 설정"
                      value="블록 on/off"
                      iconVariant="brand"
                      isLast
                      onPress={() =>
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        router.push('/settings/rounds-dashboard' as any)
                      }
                    />
                  ) : null}
                </SettingsGroup>
              </View>

              {/* 앱 설정 — open by default (frequent: 언어 · 테마 · 글자 크기) */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.appSettings')}
                  defaultOpen
                  testID="profile-group-app-settings"
                  hint={t(lang, 'profile.appSettingsHint')}
                >
                  <SettingRow icon={Globe} label={t(lang, 'profile.lang')} value={langLabel(lang, lang)} onPress={() => router.push('/profile/language')} />
                  <SettingRow icon={Moon} label={t(lang, 'profile.theme')} value={themeLabel(lang, theme)} onPress={() => router.push('/profile/theme')} />
                  <SettingRow
                    icon={Type}
                    label={t(lang, 'profile.fontScale')}
                    value={`${fontScale.toFixed(1)}x`}
                    isLast
                    onPress={() => router.push('/profile/font-scale')}
                  />
                </SettingsGroup>
              </View>
            </View>

            {/* RIGHT column */}
            <View style={isTwoCol ? { flex: 1 } : undefined}>
              {/* 콘텐츠 */}
              <View className={isTwoCol ? '' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.content')}
                  count={10}
                  testID="profile-group-content"
                >
                  <SettingRow
                    icon={ClipboardList}
                    label={t(lang, 'profile.checklist')}
                    value={t(lang, 'profile.checklistValue')}
                    onPress={() => router.push('/checklist')}
                  />
                  <SettingRow
                    icon={BookOpen}
                    label={t(lang, 'profile.viewAllGuidelines')}
                    value={guidelinesQ.isLoading ? '…' : t(lang, 'profile.bookmarksCount').replace('{count}', String(guidelinesTotal))}
                    onPress={() => router.push('/guidelines')}
                  />
                  <SettingRow
                    icon={Star}
                    label={t(lang, 'profile.bookmarks')}
                    value={t(lang, 'profile.bookmarksCount').replace('{count}', String(bookmarkCount))}
                    onPress={() => router.push('/bookmarks')}
                  />
                  <SettingRow
                    icon={Bookmark}
                    label={t(lang, 'profile.readLater')}
                    value={readLaterCount > 0 ? t(lang, 'profile.bookmarksCount').replace('{count}', String(readLaterCount)) : t(lang, 'common.none')}
                    onPress={() => router.push('/read-later' as never)}
                  />
                  <SettingRow
                    icon={BookmarkPlus}
                    label={t(lang, 'profile.searchHistory')}
                    value={recentCount > 0 ? t(lang, 'profile.bookmarksCount').replace('{count}', String(recentCount)) : t(lang, 'common.none')}
                    onPress={() => router.push('/profile/search-history')}
                  />
                  <SettingRow
                    icon={Activity}
                    label="내 활동"
                    value={logbookCount > 0 ? t(lang, 'profile.bookmarksCount').replace('{count}', String(logbookCount)) : t(lang, 'common.none')}
                    iconVariant="emerald"
                    onPress={() => router.push('/logbook' as never)}
                  />
                  <SettingRow
                    icon={BrainCircuit}
                    label="복습 큐"
                    value={reviewCandidateCount > 0 ? `${reviewCandidateCount}개 후보` : t(lang, 'common.none')}
                    iconVariant="violet"
                    onPress={() => router.push('/review-queue' as never)}
                  />
                  <SettingRow
                    icon={BellRing}
                    label="당직 콜 기록"
                    value={callLogCount > 0 ? t(lang, 'profile.bookmarksCount').replace('{count}', String(callLogCount)) : t(lang, 'common.none')}
                    iconVariant="amber"
                    onPress={() => router.push('/call-log' as never)}
                  />
                  <SettingRow
                    icon={CalendarClock}
                    label="수련 일정 D-day"
                    value={ddayUpcomingCount > 0 ? `${ddayUpcomingCount}개 예정` : t(lang, 'common.none')}
                    iconVariant="rose"
                    onPress={() => router.push('/dday' as never)}
                  />
                  <SettingRow icon={Download} label={t(lang, 'profile.dataExport')} isLast onPress={() => router.push('/data-export')} />
                </SettingsGroup>
              </View>

              {/* 알림 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.alerts')}
                  testID="profile-group-alerts"
                  hint={t(lang, 'profile.alertsHint')}
                >
                  <SettingRow
                    icon={Bell}
                    label={t(lang, 'profile.alertsLabel')}
                    value={
                      unreadUpdates > 0
                        ? t(lang, 'profile.alertsValueUnread').replace('{count}', String(unreadUpdates))
                        : notifCount > 0
                          ? t(lang, 'profile.alertsValueSubs').replace('{count}', String(notifCount))
                          : t(lang, 'profile.alertsValueOff')
                    }
                    isLast
                    onPress={() => router.push('/profile/subscriptions')}
                  />
                </SettingsGroup>
              </View>

              {/* 보안 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.security')}
                  count={showChangePassword ? 3 : 2}
                  testID="profile-group-security"
                >
                  <SettingRow
                    icon={Lock}
                    label={t(lang, 'profile.autolock')}
                    value={t(lang, 'profile.autolockValue')}
                    onPress={() => router.push('/profile/security' as never)}
                  />
                  <SettingRow
                    icon={Shield}
                    label={t(lang, 'profile.pinBio')}
                    value={t(lang, 'profile.autolockValue')}
                    isLast={!showChangePassword}
                    onPress={() => router.push('/profile/pin-setup')}
                  />
                  {/* R211 — Change password. Supabase-only (current session);
                      hidden in demo mode and for guests. */}
                  {showChangePassword ? (
                    <SettingRow
                      icon={KeyRound}
                      label={t(lang, 'profile.changePassword')}
                      iconVariant="brand"
                      isLast
                      onPress={() => router.push('/change-password' as never)}
                    />
                  ) : null}
                </SettingsGroup>
              </View>

              {/* 실험실 (Labs) */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.labs')}
                  count={3}
                  testID="profile-group-labs"
                  hint={t(lang, 'profile.labsHint')}
                >
                  <SettingRow
                    icon={ScanEye}
                    label={t(lang, 'profile.emrVision')}
                    value={emrVisionEnabled ? t(lang, 'common.on') : t(lang, 'common.off')}
                    onPress={() => {
                      if (emrVisionEnabled) {
                        router.push('/emr/capture');
                      } else {
                        Alert.alert(
                          t(lang, 'profile.emrVisionTitle'),
                          t(lang, 'profile.emrVisionBody'),
                          [
                            { text: t(lang, 'common.cancel'), style: 'cancel' },
                            {
                              text: t(lang, 'common.activate'),
                              onPress: () => {
                                setEmrVisionEnabled(true);
                                router.push('/emr/capture');
                              },
                            },
                          ],
                        );
                      }
                    }}
                  />
                  <SettingRow
                    icon={Sparkles}
                    label={t(lang, 'profile.aiSummary')}
                    value={aiSummaryEnabled ? t(lang, 'common.on') : t(lang, 'common.off')}
                    onPress={() => router.push('/profile/ai-features')}
                  />
                  <SettingRow
                    icon={KeyRound}
                    label={t(lang, 'profile.apiKey')}
                    value={apiKeyMask ?? t(lang, 'profile.unset')}
                    isLast
                    onPress={() => router.push('/profile/anthropic-key')}
                  />
                </SettingsGroup>
              </View>

              {/* 도움말 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title="도움말"
                  count={4}
                  testID="profile-group-help"
                  hint="튜토리얼은 언제든지 다시 볼 수 있어요"
                >
                  <SettingRow
                    icon={PlayCircle}
                    label="앱 사용 가이드"
                    value="5단계 튜토리얼"
                    iconVariant="emerald"
                    onPress={handleRestartTutorial}
                  />
                  <SettingRow
                    icon={BellRing}
                    label="가이드 변경 reference"
                    value="2024-2025 학회 개정"
                    iconVariant="amber"
                    badge={guidelineChangesUnread}
                    onPress={() => router.push('/discover/changes' as never)}
                  />
                  <SettingRow
                    icon={HelpCircle}
                    label="자주 묻는 질문 (FAQ)"
                    iconVariant="sky"
                    onPress={() => router.push('/faq')}
                  />
                  <SettingRow
                    icon={MessageSquare}
                    label="문의하기"
                    iconVariant="violet"
                    isLast
                    onPress={() =>
                      Linking.openURL(
                        'mailto:bokeumi03@gmail.com?subject=GuideOne%20문의',
                      ).catch(() => {})
                    }
                  />
                </SettingsGroup>
              </View>

              {/* 약관 · 면책 */}
              <View className={isTwoCol ? 'mt-6' : 'mt-6 px-5'}>
                <SettingsGroup
                  title={t(lang, 'profile.section.legal')}
                  count={3}
                  testID="profile-group-legal"
                >
                  <SettingRow icon={FileText} label={t(lang, 'profile.legalPrivacy')} onPress={() => router.push('/legal/privacy')} />
                  <SettingRow icon={FileText} label={t(lang, 'profile.legalTerms')} onPress={() => router.push('/legal/terms')} />
                  <SettingRow icon={AlertCircle} label={t(lang, 'profile.legalDisclaimer')} isLast onPress={() => router.push('/legal/disclaimer')} />
                </SettingsGroup>
              </View>
            </View>
          </View>{/* end 2-col settings grid */}

          {/* 위험 영역 — user 가 있을 때만 노출. 로그아웃/탈퇴는 짧고 자주 찾는
              동작이라 기본 펼침 (collapse 시 1차 동작이 숨겨지는 것 방지). */}
          {user ? (
            <View className="mt-6 px-5">
              <SettingsGroup
                title={t(lang, 'profile.section.dangerZone')}
                defaultOpen
                testID="profile-group-danger"
                hint={t(lang, 'deleteAccount.pipaNote')}
              >
                <SettingRow
                  icon={LogOut}
                  label={t(lang, 'profile.signOut')}
                  destructive
                  onPress={confirmSignOut}
                />
                <SettingRow
                  icon={UserMinus}
                  label={t(lang, 'profile.dangerZoneAccountDelete')}
                  destructive
                  isLast
                  onPress={() => router.push('/profile/delete-account' as never)}
                />
              </SettingsGroup>
            </View>
          ) : null}

          {/* Version footer */}
          <View className="mt-8 px-5">
            <View className="items-center">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wide">
                {t(lang, 'profile.appName')}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1">
                {t(lang, 'profile.versionRelease')}
              </Text>
              <View className="flex-row gap-3 mt-3">
                <Pressable onPress={() => router.push('/updates')}>
                  <Text className="text-accent-600 text-2xs font-bold">{t(lang, 'profile.changelog')}</Text>
                </Pressable>
                <Text className="text-bg-tertiary">·</Text>
                <Pressable onPress={() => Linking.openURL('https://github.com/ingo-lab/Guideone').catch(() => {})}>
                  <Text className="text-accent-600 text-2xs font-bold">{t(lang, 'profile.sourceCode')}</Text>
                </Pressable>
                <Text className="text-bg-tertiary">·</Text>
                <Pressable onPress={() => Linking.openURL('mailto:bokeumi03@gmail.com?subject=GuideOne%20feedback').catch(() => {})}>
                  <Text className="text-accent-600 text-2xs font-bold">{t(lang, 'profile.sendFeedback')}</Text>
                </Pressable>
              </View>
            </View>
          </View>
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
