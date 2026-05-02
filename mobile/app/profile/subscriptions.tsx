// Server boundary: CLIENT (interactive — subscription toggles, mark-all-read)
import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import {
  Bell,
  BellOff,
  BookOpen,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Inbox,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GUIDELINE_UPDATES } from '@/data/guidelineUpdates';
import { useNotificationsStore, type UpdateEntry } from '@/stores/notifications';

/**
 * 가이드라인 구독 관리 화면.
 *
 * - 구독 중인 가이드라인 IDs 목록을 행으로 표시 (title_ko + society + 구독 해제 버튼)
 * - 구독된 가이드라인의 최근 업데이트 표시 (읽음/안 읽음 상태)
 * - 전체 읽음 처리 버튼
 * - 빈 상태: "아직 구독한 가이드라인이 없어요" + 가이드라인 탭으로 이동 CTA
 */

const KIND_LABEL: Record<UpdateEntry['kind'], string> = {
  new: '신규',
  revised: '개정',
  minor: '경미',
};

const KIND_COLOR: Record<UpdateEntry['kind'], string> = {
  new: '#0B7285',
  revised: '#1A6B8A',
  minor: '#8B95A1',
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

/** Derive unique subscribed guideline metadata from the UPDATES catalog */
interface SubscribedGuideline {
  id: string;
  titleKo: string;
  societyNameKo: string;
  subscribedAt: string;
  recentUpdates: UpdateEntry[];
}

export default function SubscriptionsScreen() {
  const router = useRouter();
  const subscriptions = useNotificationsStore((s) => s.subscriptions);
  const lastSeenAt = useNotificationsStore((s) => s.lastSeenAt);
  const unsubscribe = useNotificationsStore((s) => s.unsubscribe);
  const markAllSeen = useNotificationsStore((s) => s.markAllSeen);

  const subscribedIds = Object.keys(subscriptions);

  // Build per-guideline summary rows from updates catalog
  const subscribedGuidelines = useMemo<SubscribedGuideline[]>(() => {
    // collect metadata from GUIDELINE_UPDATES; fall back to bare ID for unseen guidelines
    const byId: Record<string, SubscribedGuideline> = {};
    for (const id of subscribedIds) {
      byId[id] = {
        id,
        titleKo: id, // placeholder if no update entry exists
        societyNameKo: '',
        subscribedAt: subscriptions[id]?.subscribedAt ?? '',
        recentUpdates: [],
      };
    }
    for (const u of GUIDELINE_UPDATES) {
      if (!byId[u.guidelineId]) continue;
      // populate title from first matching update entry
      if (byId[u.guidelineId].titleKo === u.guidelineId) {
        byId[u.guidelineId].titleKo = u.guidelineTitleKo;
        byId[u.guidelineId].societyNameKo = u.societyNameKo;
      }
      byId[u.guidelineId].recentUpdates.push(u);
    }
    // sort by subscribedAt desc
    return Object.values(byId).sort(
      (a, b) => new Date(b.subscribedAt).getTime() - new Date(a.subscribedAt).getTime(),
    );
  }, [subscribedIds, subscriptions]);

  // unread = updates published after lastSeenAt, for subscribed guidelines
  const unreadCount = useMemo(() => {
    if (!lastSeenAt) return subscribedGuidelines.reduce((sum, g) => sum + g.recentUpdates.length, 0);
    return subscribedGuidelines.reduce((sum, g) => {
      return (
        sum +
        g.recentUpdates.filter(
          (u) => new Date(u.publishedAt).getTime() > new Date(lastSeenAt).getTime(),
        ).length
      );
    }, 0);
  }, [subscribedGuidelines, lastSeenAt]);

  function isUnread(u: UpdateEntry): boolean {
    if (!lastSeenAt) return true;
    return new Date(u.publishedAt).getTime() > new Date(lastSeenAt).getTime();
  }

  function confirmUnsubscribe(id: string, titleKo: string) {
    Alert.alert(
      '구독 해제',
      `"${titleKo}" 개정 알림을 끄시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '해제',
          style: 'destructive',
          onPress: () => unsubscribe(id),
        },
      ],
    );
  }

  async function openExternal(url: string) {
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    else Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
        >
          {/* Navigation header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">
              알림 구독 관리
            </Text>
            <View className="flex-1" />
            {unreadCount > 0 ? (
              <Pressable
                onPress={markAllSeen}
                className="flex-row items-center mr-3 active:opacity-60 bg-bg-secondary px-3 py-1.5 rounded-full"
                accessibilityRole="button"
                accessibilityLabel="모두 읽음 처리"
              >
                <CheckCheck size={14} color="#4E5968" strokeWidth={2.2} />
                <Text className="text-fg-secondary text-2xs font-bold ml-1.5">모두 읽음</Text>
              </Pressable>
            ) : null}
          </View>

          {/* Hero */}
          <View className="px-5 pb-4">
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              구독 중인{'\n'}가이드라인 알림
            </Text>
            {subscribedIds.length > 0 ? (
              <View className="flex-row items-center mt-2 gap-2">
                <View className="bg-brand-50 px-2.5 py-1 rounded-full">
                  <Text className="text-brand-700 text-2xs font-extrabold">
                    {subscribedIds.length}개 구독 중
                  </Text>
                </View>
                {unreadCount > 0 ? (
                  <View className="bg-accent-50 px-2.5 py-1 rounded-full">
                    <Text className="text-accent-700 text-2xs font-extrabold">
                      {unreadCount}건 새 글
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : (
              <Text className="text-fg-secondary text-sm mt-2 leading-5">
                가이드라인 상세에서 🔔 알림 받기를 눌러 구독할 수 있어요.
              </Text>
            )}
          </View>

          {/* Empty state */}
          {subscribedIds.length === 0 ? (
            <View className="mx-5 mt-4 bg-white border border-bg-tertiary rounded-2xl p-8 items-center">
              <View className="w-16 h-16 rounded-full bg-bg-secondary items-center justify-center mb-4">
                <Inbox size={28} color="#8B95A1" strokeWidth={1.8} />
              </View>
              <Text className="text-fg-primary text-base font-extrabold text-center">
                아직 구독한 가이드라인이 없어요
              </Text>
              <Text className="text-fg-tertiary text-sm mt-2 text-center leading-5">
                관심 있는 가이드라인의 상세 화면에서{'\n'}🔔 알림 받기를 눌러보세요.
              </Text>
              <Pressable
                onPress={() => router.push('/(tabs)/guidelines')}
                className="mt-6 bg-accent-500 active:bg-accent-600 rounded-2xl px-6 py-3 flex-row items-center"
                accessibilityRole="button"
              >
                <BookOpen size={16} color="#ffffff" strokeWidth={2.2} />
                <Text className="text-white text-sm font-extrabold ml-2">
                  가이드라인 페이지에서 알림 켜기
                </Text>
              </Pressable>
            </View>
          ) : (
            <View className="px-5 gap-4">
              {subscribedGuidelines.map((g) => {
                const unreadInThis = g.recentUpdates.filter(isUnread).length;
                return (
                  <View
                    key={g.id}
                    className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                  >
                    {/* Guideline title row */}
                    <View className="px-4 pt-4 pb-3 flex-row items-start">
                      <View className="flex-1 mr-3">
                        <Text
                          className="text-fg-primary text-sm font-extrabold leading-5"
                          numberOfLines={2}
                        >
                          {g.titleKo}
                        </Text>
                        {g.societyNameKo ? (
                          <Text className="text-fg-tertiary text-2xs mt-1 font-semibold">
                            {g.societyNameKo}
                          </Text>
                        ) : null}
                        {unreadInThis > 0 ? (
                          <View className="mt-2 self-start bg-accent-50 px-2 py-0.5 rounded-full">
                            <Text className="text-accent-700 text-2xs font-extrabold">
                              {unreadInThis}건 새 글
                            </Text>
                          </View>
                        ) : (
                          <Text className="text-fg-tertiary text-2xs mt-1.5">최신 상태</Text>
                        )}
                      </View>
                      <Pressable
                        onPress={() => confirmUnsubscribe(g.id, g.titleKo)}
                        className="flex-row items-center bg-danger/10 px-3 py-2 rounded-xl active:opacity-70"
                        accessibilityRole="button"
                        accessibilityLabel={`${g.titleKo} 구독 해제`}
                      >
                        <BellOff size={13} color="#DC2626" strokeWidth={2.2} />
                        <Text className="text-danger text-2xs font-extrabold ml-1">구독 해제</Text>
                      </Pressable>
                    </View>

                    {/* Recent updates for this guideline */}
                    {g.recentUpdates.length > 0 ? (
                      <View className="border-t border-bg-tertiary">
                        {g.recentUpdates.map((u, i) => {
                          const unread = isUnread(u);
                          return (
                            <Pressable
                              key={u.id}
                              onPress={() =>
                                router.push({
                                  pathname: '/(tabs)/guidelines/[id]',
                                  params: { id: u.guidelineId },
                                })
                              }
                              className={`px-4 py-3 flex-row items-start active:bg-bg-secondary ${
                                i < g.recentUpdates.length - 1 ? 'border-b border-bg-tertiary' : ''
                              }`}
                            >
                              {/* Unread dot */}
                              <View className="w-5 items-center pt-1 mr-1">
                                {unread ? (
                                  <View className="w-2 h-2 rounded-full bg-accent-500" />
                                ) : (
                                  <View className="w-2 h-2 rounded-full bg-transparent" />
                                )}
                              </View>
                              <View className="flex-1 mr-2">
                                <View className="flex-row items-center gap-2 mb-1 flex-wrap">
                                  <View
                                    style={{ backgroundColor: KIND_COLOR[u.kind] + '18' }}
                                    className="px-2 py-0.5 rounded-md"
                                  >
                                    <Text
                                      style={{ color: KIND_COLOR[u.kind] }}
                                      className="text-2xs font-extrabold"
                                    >
                                      {KIND_LABEL[u.kind]}
                                    </Text>
                                  </View>
                                  <Text className="text-fg-tertiary text-2xs">
                                    {formatDate(u.publishedAt)}
                                  </Text>
                                </View>
                                <Text
                                  className={`text-xs leading-5 ${unread ? 'text-fg-primary font-semibold' : 'text-fg-secondary'}`}
                                  numberOfLines={2}
                                >
                                  {u.summaryKo}
                                </Text>
                                {u.url ? (
                                  <Pressable
                                    onPress={(e) => {
                                      e.stopPropagation();
                                      openExternal(u.url!);
                                    }}
                                    className="mt-1.5 flex-row items-center active:opacity-60"
                                    accessibilityRole="link"
                                  >
                                    <ExternalLink size={11} color="#8B95A1" strokeWidth={2.2} />
                                    <Text className="text-fg-tertiary text-2xs font-bold ml-1">
                                      학회 공지
                                    </Text>
                                  </Pressable>
                                ) : null}
                              </View>
                              <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                            </Pressable>
                          );
                        })}
                      </View>
                    ) : null}

                    {/* Go to guideline detail */}
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: '/(tabs)/guidelines/[id]',
                          params: { id: g.id },
                        })
                      }
                      className="border-t border-bg-tertiary px-4 py-2.5 flex-row items-center active:bg-bg-secondary"
                      accessibilityRole="button"
                    >
                      <Bell size={12} color="#0B7285" strokeWidth={2.2} />
                      <Text className="text-accent-700 text-2xs font-extrabold ml-1.5 flex-1">
                        가이드라인 상세 보기
                      </Text>
                      <ChevronRight size={13} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}

          {/* Phase notice */}
          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              Phase 1에서 Supabase + push token 연동 → 실제 푸시 알림으로 작동합니다.
              현재는 로컬 저장 전용입니다.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer (F120) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
