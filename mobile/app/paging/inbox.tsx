/**
 * PG01 — Paging Inbox Screen
 *
 * Lists all unacknowledged pages for the current user.
 * Sort order: STAT first → urgent → callback → FYI, then by timestamp desc.
 *
 * F120 DisclaimerFooter required (F350 lint rule).
 * PagingBanner required (R-PAGE-1 5-layer guard layer 2).
 */

import { useRouter } from 'expo-router';
import { Clock, Plus } from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePagingStore } from '@/stores/paging';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PagingBanner } from '@/ui/molecules/PagingBanner';
import { urgencyBgClass, urgencyLabel, urgencyTextClass } from '@/ui/molecules/UrgencySelector';

// ---------------------------------------------------------------------------
// Time-ago helper
// ---------------------------------------------------------------------------

function timeAgo(ts: number): string {
  const diffMs = Date.now() - ts;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}시간 전`;
  return `${Math.floor(diffH / 24)}일 전`;
}

// ---------------------------------------------------------------------------
// Inbox item
// ---------------------------------------------------------------------------

interface InboxItemProps {
  id: string;
  urgencyLabel: string;
  urgencyBg: string;
  urgencyText: string;
  fromUserId: string;
  bodyPreview: string;
  createdAt: number;
  onPress: () => void;
}

function InboxItem({
  urgencyLabel: uLabel,
  urgencyBg,
  urgencyText,
  fromUserId,
  bodyPreview,
  createdAt,
  onPress,
}: InboxItemProps) {
  const age = timeAgo(createdAt);

  return (
    <Pressable
      onPress={onPress}
      className="bg-bg-primary dark:bg-bg-d-primary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 mb-3 active:opacity-80"
      accessibilityRole="button"
      accessibilityLabel={`${uLabel} 페이지 from ${fromUserId}. ${age}`}
    >
      <View className="flex-row items-start justify-between mb-2">
        <View className={`px-2.5 py-1 rounded-full ${urgencyBg}`}>
          <Text className={`text-xs font-bold ${urgencyText}`}>{uLabel}</Text>
        </View>
        <View className="flex-row items-center">
          <Clock size={12} color="#9CA3AF" />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-1">{age}</Text>
        </View>
      </View>

      <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold mb-1">
        발신: {fromUserId}
      </Text>
      <Text
        className="text-fg-primary dark:text-fg-d-primary text-sm leading-5"
        numberOfLines={2}
      >
        {bodyPreview}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function PagingInboxScreen() {
  const router = useRouter();
  const inboxFor = usePagingStore((s) => s.inboxFor);

  // Use 'current-user' as the current user ID (mock until auth is wired)
  const pages = inboxFor('current-user');

  return (
    <SafeAreaView className="flex-1 bg-bg-primary dark:bg-bg-d-primary" edges={['top']}>
      {/* Layer 2: Permanent PagingBanner */}
      <PagingBanner />

      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold flex-1">
          페이지 수신함
        </Text>
        <Pressable
          onPress={() => router.push('/paging/compose')}
          className="bg-brand-600 rounded-full p-2 active:bg-brand-700"
          accessibilityRole="button"
          accessibilityLabel="새 페이지 보내기"
        >
          <Plus size={20} color="#FFFFFF" />
        </Pressable>
      </View>

      {pages.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-5xl mb-4">
          </Text>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-semibold text-center mb-2">
            미확인 페이지 없음
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center">
            새 페이지가 도착하면 여기에 표시됩니다
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4"
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 100 }}
        >
          {pages.map((page) => (
            <InboxItem
              key={page.id}
              id={page.id}
              urgencyLabel={urgencyLabel(page.urgency)}
              urgencyBg={urgencyBgClass(page.urgency)}
              urgencyText={urgencyTextClass(page.urgency)}
              fromUserId={page.fromUserId}
              bodyPreview={page.body}
              createdAt={page.createdAt}
              onPress={() => router.push(`/paging/${page.id}`)}
            />
          ))}
        </ScrollView>
      )}

      {/* F120 DisclaimerFooter */}
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
