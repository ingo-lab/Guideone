import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import {
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
  Sparkles,
} from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { useNotificationsStore, type UpdateEntry } from '@/stores/notifications';

/**
 * 가이드라인 개정 알림 feed (Round 17 / UQ-5).
 *
 * 두 가지 view:
 *   - 구독 중 (filtered): 사용자가 알림 켠 가이드라인의 업데이트만
 *   - 전체 (all): 학회별 모든 최근 변경 — discovery 용도
 *
 * 화면 진입 시 markAllSeen() 호출 → 홈 bell badge clear.
 */

const KIND_META: Record<
  UpdateEntry['kind'],
  { labelKo: string; tone: { bg: string; text: string; dot: string } }
> = {
  new: { labelKo: '신규', tone: { bg: 'bg-accent-50', text: 'text-accent-700', dot: 'bg-accent-500' } },
  revised: { labelKo: '개정', tone: { bg: 'bg-brand-50', text: 'text-brand-700', dot: 'bg-brand-500' } },
  minor: { labelKo: '경미', tone: { bg: 'bg-bg-secondary', text: 'text-fg-secondary', dot: 'bg-fg-tertiary' } },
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

  // mark seen on first mount — clears bell badge
  useEffect(() => {
    markAllSeen();
  }, [markAllSeen]);

  const subscribed = useMemo(
    () => GUIDELINE_UPDATES.filter((u) => subscriptions[u.guidelineId]),
    [subscriptions],
  );
  const all = GUIDELINE_UPDATES;
  const unreadBefore = lastSeenAt
    ? subscribed.filter((u) => new Date(u.publishedAt).getTime() > new Date(lastSeenAt).getTime())
        .length
    : subscribed.length;

  async function openExternal(url: string) {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    else Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
  }

  function renderItem(u: UpdateEntry, i: number, total: number) {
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
        className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
          i < total - 1 ? 'border-b border-bg-tertiary' : ''
        }`}
      >
        <View className={`w-1 self-stretch rounded-full ${meta.tone.dot} mr-3`} />
        <View className="flex-1 mr-2">
          <View className="flex-row items-center gap-2 mb-1.5 flex-wrap">
            <View className={`${meta.tone.bg} px-2 py-0.5 rounded-md`}>
              <Text className={`${meta.tone.text} text-2xs font-extrabold tracking-wide`}>
                {meta.labelKo}
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs font-bold">{u.societyNameKo}</Text>
            <Text className="text-fg-tertiary text-2xs">·</Text>
            <Text className="text-fg-tertiary text-2xs">{formatDate(u.publishedAt)}</Text>
          </View>
          <Text className="text-fg-primary text-sm font-semibold leading-5" numberOfLines={2}>
            {u.guidelineTitleKo}
          </Text>
          <Text className="text-fg-secondary text-xs mt-1 leading-5" numberOfLines={3}>
            {u.summaryKo}
          </Text>
          <View className="flex-row items-center mt-2 gap-3">
            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                const wasOn = subscriptions[u.guidelineId];
                toggle(u.guidelineId);
                if (!wasOn) {
                  // confirmation toast — Alert is the cross-platform fallback
                  // until we ship a proper Snackbar component
                }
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
        <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">개정 알림</Text>
            <View className="flex-1" />
          </View>

          {/* Eyebrow + Hero */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center mb-3">
              <Sparkles size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Phase 0 — 데모 feed
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              학회가 바꾸면{'\n'}먼저 알려드려요.
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 leading-5">
              가이드라인 상세에서 🔔 알림 받기 누르면 여기에 변경사항이 올라옵니다.
            </Text>
          </View>

          {/* Subscribed feed */}
          <View className="mt-6 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center">
                <Bell size={12} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  구독 중
                </Text>
              </View>
              {subscribed.length > 0 ? (
                <View className="bg-accent-50 px-2 py-0.5 rounded-full">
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
                  관심 있는 가이드라인 상세에서{'\n'}🔔 알림 받기를 눌러보세요.
                </Text>
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {subscribed.map((u, i) => renderItem(u, i, subscribed.length))}
              </View>
            )}
          </View>

          {/* All updates feed */}
          <View className="mt-8 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                모든 학회 업데이트
              </Text>
              <Text className="text-fg-tertiary text-2xs">{all.length}건</Text>
            </View>
            <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
              {all.map((u, i) => renderItem(u, i, all.length))}
            </View>
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              Phase 1에서 Supabase + push token 등록 → 진짜 푸시 알림으로 작동합니다. 현재는
              7개 데모 entries 입니다.
            </Text>
          </View>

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
