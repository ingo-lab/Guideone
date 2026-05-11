/**
 * Notes — Full follow-up queue screen.
 *
 * Filter tabs: 전체 | 대기 | 완료 | 무시
 * Swipe actions: 완료 (green) | 무시 (gray)
 * Sort by due date (overdue first).
 *
 * PHI guard: patientLabel rendered as-is (validated on write by followup store).
 * DisclaimerFooter mandatory (F120).
 *
 * Area 2 — FU02.
 */

import { Stack, useRouter } from 'expo-router';
import {
  Bell,
  BellOff,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FOLLOWUP_TYPE_LABELS,
  useFollowupStore,
  type FollowupNote,
  type FollowupStatus,
} from '@/stores/followup';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { EmptyState } from '@/ui/atoms/EmptyState';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FilterTab = 'all' | 'pending' | 'done' | 'dismissed';

const TABS: { key: FilterTab; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'pending', label: '대기' },
  { key: 'done', label: '완료' },
  { key: 'dismissed', label: '무시' },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDueDate(isoDate: string): string {
  const today = todayIso();
  if (isoDate === today) return '오늘';
  const diff = Math.round(
    (new Date(today).getTime() - new Date(isoDate).getTime()) / 86400000,
  );
  if (diff > 0) return `D+${diff} (${diff}일 경과)`;
  const ahead = Math.abs(diff);
  return `D-${ahead} (${ahead}일 후)`;
}

function statusDotColor(status: FollowupStatus, dueAt: string): string {
  if (status === 'done') return 'bg-accent-500';
  if (status === 'dismissed') return 'bg-bg-tertiary';
  const today = todayIso();
  if (dueAt < today) return 'bg-red-500';
  return 'bg-orange-400';
}

// ---------------------------------------------------------------------------
// Swipeable row
// ---------------------------------------------------------------------------

function FollowupRow({
  item,
  onMarkDone,
  onDismiss,
  onPress,
}: {
  item: FollowupNote;
  onMarkDone: () => void;
  onDismiss: () => void;
  onPress: () => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const typeLabel = FOLLOWUP_TYPE_LABELS[item.followupType];
  const dotClass = statusDotColor(item.followupStatus, item.followupDueAt);
  const dueLabel = formatDueDate(item.followupDueAt);

  return (
    <View className="border-b border-bg-tertiary last:border-0">
      {/* Main row */}
      <Pressable
        onPress={onPress}
        onLongPress={() => setShowActions((v) => !v)}
        className="flex-row items-center px-4 py-3.5 active:bg-bg-secondary"
        accessibilityRole="button"
        accessibilityLabel={`${item.patientLabel} ${typeLabel} — ${dueLabel}`}
        accessibilityHint="길게 눌러 빠른 작업"
      >
        <View className={`w-2.5 h-2.5 rounded-full mr-3 flex-shrink-0 ${dotClass}`} />
        <View className="flex-1 mr-2">
          <Text className="text-fg-primary text-sm font-semibold" numberOfLines={1}>
            {item.patientLabel}
          </Text>
          <View className="flex-row items-center mt-0.5">
            <Text className="text-fg-tertiary text-xs">{typeLabel}</Text>
            <Text className="text-fg-tertiary text-xs mx-1">·</Text>
            <Text
              className={`text-xs font-semibold ${
                item.followupStatus === 'pending' && item.followupDueAt < todayIso()
                  ? 'text-red-600'
                  : item.followupStatus === 'done'
                  ? 'text-accent-600'
                  : 'text-fg-tertiary'
              }`}
            >
              {dueLabel}
            </Text>
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          {item.followupStatus === 'done' ? (
            <View className="bg-accent-50 px-2 py-0.5 rounded-full">
              <Text className="text-accent-700 text-2xs font-bold">완료</Text>
            </View>
          ) : item.followupStatus === 'dismissed' ? (
            <View className="bg-bg-secondary px-2 py-0.5 rounded-full">
              <Text className="text-fg-tertiary text-2xs font-bold">무시</Text>
            </View>
          ) : null}
          <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
        </View>
      </Pressable>

      {/* Quick action bar (shown on long-press) */}
      {showActions ? (
        <View className="flex-row px-4 py-2 bg-bg-secondary gap-2">
          <Pressable
            onPress={() => {
              onMarkDone();
              setShowActions(false);
            }}
            className="flex-1 flex-row items-center justify-center bg-accent-500 rounded-xl py-2.5 active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="완료로 표시"
          >
            <Check size={14} color="#FFFFFF" strokeWidth={2.6} />
            <Text className="text-white text-xs font-extrabold ml-1.5">완료</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              onDismiss();
              setShowActions(false);
            }}
            className="flex-1 flex-row items-center justify-center bg-bg-tertiary rounded-xl py-2.5 active:opacity-80"
            accessibilityRole="button"
            accessibilityLabel="무시"
          >
            <BellOff size={14} color="#4E5968" strokeWidth={2.2} />
            <Text className="text-fg-secondary text-xs font-extrabold ml-1.5">무시</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function FollowupsScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const listAll = useFollowupStore((s) => s.listAll);
  const updateStatus = useFollowupStore((s) => s.updateStatus);

  const allItems = listAll();

  const filtered = useMemo(() => {
    const today = todayIso();
    let items: FollowupNote[] = allItems;
    if (activeTab === 'pending') items = items.filter((i) => i.followupStatus === 'pending');
    else if (activeTab === 'done') items = items.filter((i) => i.followupStatus === 'done');
    else if (activeTab === 'dismissed') items = items.filter((i) => i.followupStatus === 'dismissed');

    // Sort: overdue pending first, then due today, then future, then done/dismissed
    return [...items].sort((a, b) => {
      const aOverdue = a.followupStatus === 'pending' && a.followupDueAt < today;
      const bOverdue = b.followupStatus === 'pending' && b.followupDueAt < today;
      if (aOverdue && !bOverdue) return -1;
      if (!aOverdue && bOverdue) return 1;
      return a.followupDueAt.localeCompare(b.followupDueAt);
    });
  }, [allItems, activeTab]);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">Follow-up</Text>
          </View>

          {/* Info strip */}
          <View className="px-5 mb-4">
            <View className="flex-row items-center mb-1">
              <Bell size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widests uppercase ml-1.5">
                anonymous alias · PHI 제외
              </Text>
            </View>
            <Text className="text-fg-secondary text-sm leading-5">
              케이스 별칭 + Follow-up 관리. 길게 눌러 빠른 완료/무시.
            </Text>
          </View>

          {/* Filter tabs */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingHorizontal: 20, paddingBottom: 12 }}
          >
            {TABS.map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-full border ${
                  activeTab === tab.key
                    ? 'bg-accent-500 border-accent-500'
                    : 'bg-white border-bg-tertiary'
                }`}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: activeTab === tab.key }}
              >
                <Text
                  className={`text-sm font-bold ${
                    activeTab === tab.key ? 'text-white' : 'text-fg-secondary'
                  }`}
                >
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* List */}
          <View className="px-5">
            {filtered.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title="확인사항이 없습니다"
                body="메모 편집 화면에서 Follow-up 날짜을 설정할 수 있습니다."
              />
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {filtered.map((item) => (
                  <FollowupRow
                    key={item.noteId}
                    item={item}
                    onMarkDone={() => updateStatus(item.noteId, 'done')}
                    onDismiss={() => updateStatus(item.noteId, 'dismissed')}
                    onPress={() => router.push(`/notes/${item.noteId}` as never)}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
