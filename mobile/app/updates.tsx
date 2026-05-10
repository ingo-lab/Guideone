import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import {
  Bell,
  BellOff,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GraduationCap,
  Inbox,
  MessageCircle,
  Newspaper,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { useNotificationsStore, type UpdateEntry } from '@/stores/notifications';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

/**
 * 가이드라인 개정 알림 feed (Round 17 / UQ-5).
 *
 * Round 126 design sync — NotificationsScreen.jsx:
 *   - Tab filter bar: 전체 / 가이드 / 커뮤니티 / 학회  (matches design lines 30-39)
 *   - Sticky header with "읽지 않은 알림 N건" subtitle + "모두 읽음" pill button
 *   - Unread dot (rose-500 absolute) per item
 *   - Eyebrow section headers for grouped sections
 *   - Per-type icon squares with colored tint (matching design icon-col logic)
 *
 * 두 가지 view:
 *   - 구독 중 (filtered): 사용자가 알림 켠 가이드라인의 업데이트만
 *   - 전체 (all): 학회별 모든 최근 변경 — discovery 용도
 *
 * 화면 진입 시 markAllSeen() 호출 → 홈 bell badge clear.
 */

// Design reference: NotificationsScreen.jsx tabs = ['전체','가이드','커뮤니티','학회']
type NotifTab = '전체' | '가이드' | '커뮤니티' | '학회';
const NOTIF_TABS: NotifTab[] = ['전체', '가이드', '커뮤니티', '학회'];

// Design: NotificationsScreen.jsx icon colors per type (line 49-50)
const KIND_META: Record<
  UpdateEntry['kind'],
  { labelKo: string; iconColor: string; tone: { bg: string; text: string; dot: string } }
> = {
  new: { labelKo: '신규', iconColor: '#047857', tone: { bg: 'bg-accent-50', text: 'text-accent-700', dot: 'bg-accent-500' } },
  revised: { labelKo: '개정', iconColor: '#084848', tone: { bg: 'bg-brand-50', text: 'text-brand-700', dot: 'bg-brand-500' } },
  minor: { labelKo: '경미', iconColor: '#8B95A1', tone: { bg: 'bg-bg-secondary', text: 'text-fg-secondary', dot: 'bg-fg-tertiary' } },
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = Date.now();
  const diffDays = Math.floor((now - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return '오늘';
  if (diffDays === 1) return '어제';
  if (diffDays < 7) return `${diffDays}일 전`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)}주 전`;
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function UpdatesScreen() {
  const router = useRouter();
  const subscriptions = useNotificationsStore((s) => s.subscriptions);
  const lastSeenAt = useNotificationsStore((s) => s.lastSeenAt);
  const markAllSeen = useNotificationsStore((s) => s.markAllSeen);
  const toggle = useNotificationsStore((s) => s.toggle);

  // Design: tab filter bar (NotificationsScreen.jsx line 31)
  const [activeTab, setActiveTab] = useState<NotifTab>('전체');

  // mark seen on first mount — clears bell badge
  useEffect(() => {
    markAllSeen();
  }, [markAllSeen]);

  const subscribed = useMemo(
    () => GUIDELINE_UPDATES.filter((u) => subscriptions[u.guidelineId]),
    [subscriptions],
  );
  const all = GUIDELINE_UPDATES;

  // Unread = entries published after lastSeenAt (before markAllSeen runs next visit)
  const unreadBefore = lastSeenAt
    ? subscribed.filter((u) => new Date(u.publishedAt).getTime() > new Date(lastSeenAt).getTime())
        .length
    : subscribed.length;

  // Tab filtering: '가이드' maps to guideline updates; '커뮤니티'/'학회' are empty (Phase 0)
  const filteredAll = useMemo(() => {
    if (activeTab === '전체') return all;
    if (activeTab === '가이드') return all;
    return []; // 커뮤니티 / 학회 — Phase 0 placeholder
  }, [all, activeTab]);

  const unreadCount = unreadBefore;

  async function openExternal(url: string) {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    else Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
  }

  // Design: NotificationsScreen.jsx line 49-58 — icon square + unread dot
  function renderItem(u: UpdateEntry, i: number, total: number, showUnreadDot = false) {
    const meta = KIND_META[u.kind];
    return (
      <Pressable
        key={u.id}
        onPress={() =>
          router.push({
            pathname: '/(tabs)/guidelines/[id]',
            params: { id: u.guidelineId },
          })
        }
        // Design: unread items get white bg, read items get bg-secondary (line 44)
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary relative ${
          showUnreadDot ? 'bg-white' : ''
        } ${i < total - 1 ? 'border-b border-bg-tertiary' : ''}`}
      >
        {/* Design: unread dot — absolute left-6 top-20 (line 48) */}
        {showUnreadDot ? (
          <View
            className="absolute rounded-full"
            style={{ left: 6, top: 20, width: 6, height: 6, backgroundColor: '#F43F5E' }}
          />
        ) : null}

        {/* Design: icon square 40×40 rounded-12 with colored tint (line 49) */}
        <View
          className={`w-10 h-10 rounded-xl items-center justify-center mr-3 flex-shrink-0 ${meta.tone.bg}`}
        >
          <Newspaper size={20} color={meta.iconColor} strokeWidth={2} />
        </View>

        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-2 mb-1.5 flex-wrap">
            <View className={`${meta.tone.bg} px-2 py-0.5 rounded-md`}>
              <Text className={`${meta.tone.text} text-2xs font-extrabold tracking-wide`}>
                {meta.labelKo}
              </Text>
            </View>
            {/* Design: society name bold, then · then time (line 53-54) */}
            <Text className="text-fg-tertiary text-2xs font-bold">{u.societyCode}</Text>
            <Text className="text-fg-tertiary text-2xs">·</Text>
            <Text className="text-fg-tertiary text-2xs">{formatDate(u.publishedAt)}</Text>
          </View>
          <Text className="text-fg-primary text-sm font-bold leading-5" numberOfLines={2}>
            {u.guidelineTitleKo}
          </Text>
          <Text className="text-fg-secondary text-xs mt-1 leading-5" numberOfLines={2}>
            {u.summaryKo}
          </Text>
          <View className="flex-row items-center mt-2 gap-3">
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                toggle(u.guidelineId);
              }}
              className="flex-row items-center active:opacity-60"
              accessibilityRole="switch"
              accessibilityState={{ checked: Boolean(subscriptions[u.guidelineId]) }}
            >
              {subscriptions[u.guidelineId] ? (
                <>
                  <Bell size={12} color="#0F7575" strokeWidth={2.4} fill="#0F7575" />
                  <Text className="text-brand-700 text-2xs font-extrabold ml-1">알림 켜짐</Text>
                </>
              ) : (
                <>
                  <BellOff size={12} color="#8B95A1" strokeWidth={2.2} />
                  <Text className="text-fg-tertiary text-2xs font-bold ml-1">알림 받기</Text>
                </>
              )}
            </Pressable>
            {u.url ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation();
                  openExternal(u.url!);
                }}
                className="flex-row items-center active:opacity-60"
              >
                <ExternalLink size={12} color="#8B95A1" strokeWidth={2.2} />
                <Text className="text-fg-tertiary text-2xs font-bold ml-1">학회 공지</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        {/* Design: guideline items get chevron-right (line 57) */}
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-secondary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-secondary flex-1">

        {/* Design: sticky header — title + subtitle "읽지 않은 알림 N건" + "모두 읽음" pill
            NotificationsScreen.jsx lines 21-28 */}
        <View className="bg-white border-b border-bg-tertiary px-3 py-2.5 flex-row items-center gap-2">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 items-center justify-center active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={22} color="#191F28" strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1 min-w-0">
            <Text className="text-fg-primary text-base font-extrabold tracking-tight">알림</Text>
            <Text className="text-fg-tertiary text-2xs mt-0.5">
              읽지 않은 알림 {unreadCount}건
            </Text>
          </View>
          {/* Design: "모두 읽음" pill button (line 27) */}
          <Pressable
            onPress={() => markAllSeen()}
            className="flex-row items-center bg-bg-secondary px-2.5 py-1.5 rounded-full active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel="모두 읽음 처리"
          >
            <CheckCheck size={12} color="#4E5968" strokeWidth={2.2} />
            <Text className="text-fg-secondary text-2xs font-bold ml-1">모두 읽음</Text>
          </Pressable>
        </View>

        {/* Design: category tab filter bar (NotificationsScreen.jsx lines 30-39) */}
        <View className="bg-white border-b border-bg-tertiary px-3 py-2 flex-row gap-1.5">
          {NOTIF_TABS.map((tab) => (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-full flex-shrink-0 ${
                activeTab === tab ? 'bg-fg-primary' : 'bg-bg-secondary'
              }`}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab }}
            >
              <Text
                className={`text-xs font-bold ${
                  activeTab === tab ? 'text-white' : 'text-fg-secondary'
                }`}
              >
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>

        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>

          {/* Design: items list with unread dots (lines 41-60) */}
          {activeTab === '커뮤니티' || activeTab === '학회' ? (
            /* Phase 0 placeholder for Community and Society tabs */
            <View className="flex-1 items-center pt-16 px-8">
              <View className="w-14 h-14 rounded-full bg-bg-secondary items-center justify-center mb-4">
                {activeTab === '커뮤니티' ? (
                  <MessageCircle size={22} color="#8B95A1" strokeWidth={2} />
                ) : (
                  <GraduationCap size={22} color="#8B95A1" strokeWidth={2} />
                )}
              </View>
              <Text className="text-fg-primary text-sm font-bold text-center">
                {activeTab} 알림 준비 중
              </Text>
              <Text className="text-fg-tertiary text-xs mt-2 text-center leading-5">
                Phase 1에서 커뮤니티 · 학회 알림이 연결됩니다.
              </Text>
            </View>
          ) : (
            <>
              {/* Subscribed feed */}
              <View className="mt-4 px-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Eyebrow color="#8B95A1">구독 중</Eyebrow>
                  {subscribed.length > 0 ? (
                    <View className="bg-accent-50 px-2 py-0.5 rounded-full" style={{ marginTop: -4 }}>
                      <Text className="text-accent-700 text-2xs font-extrabold tabular-nums">
                        {subscribed.length}건
                      </Text>
                    </View>
                  ) : null}
                </View>

                {subscribed.length === 0 ? (
                  <View className="bg-white border border-bg-tertiary rounded-2xl p-6 items-center">
                    <View className="w-12 h-12 rounded-full bg-bg-secondary items-center justify-center mb-3">
                      <Inbox size={20} color="#8B95A1" strokeWidth={2} />
                    </View>
                    <Text className="text-fg-primary text-sm font-bold">아직 구독한 가이드라인 없음</Text>
                    <Text className="text-fg-tertiary text-xs mt-1.5 text-center leading-5">
                      관심 있는 가이드라인 상세에서{'\n'}알림 받기를 눌러보세요.
                    </Text>
                  </View>
                ) : (
                  <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                    {subscribed.map((u, i) => renderItem(u, i, subscribed.length, true))}
                  </View>
                )}
              </View>

              {/* All updates feed */}
              <View className="mt-6 px-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Eyebrow color="#8B95A1">모든 학회 업데이트</Eyebrow>
                  <Text className="text-fg-tertiary text-2xs tabular-nums" style={{ marginTop: -4 }}>
                    {filteredAll.length}건
                  </Text>
                </View>
                <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {filteredAll.map((u, i) => renderItem(u, i, filteredAll.length, false))}
                </View>
              </View>

              <View className="mt-5 mx-4 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
                <Text className="text-fg-tertiary text-2xs leading-5">
                  Phase 1에서 Supabase + push token 등록 → 진짜 푸시 알림으로 작동합니다. 현재는
                  {all.length}개 데모 entries 입니다.
                </Text>
              </View>
            </>
          )}

          <View className="h-8" />
        </ScrollView>
      </SafeAreaView>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
