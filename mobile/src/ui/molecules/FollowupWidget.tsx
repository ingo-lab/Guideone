/**
 * FollowupWidget — Home screen widget for follow-up reminders.
 *
 * Shows "오늘 확인할 것 (N)" header.
 * Lists overdue (red dot) + due today (orange dot).
 * Each item: patient label + followup type + D+N days overdue/due.
 * Tap → navigate to the note.
 * Empty state: "오늘은 확인할 것이 없어요"
 *
 * PHI guard: renders patientLabel as-is (already validated on write).
 * DisclaimerFooter is on the parent screen — not repeated here.
 *
 * Area 2 — FU01.
 */

import { useRouter } from 'expo-router';
import { Bell, Check, ChevronRight } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import {
  FOLLOWUP_TYPE_LABELS,
  useFollowupStore,
  type FollowupNote,
} from '@/stores/followup';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysDiff(isoDate: string): number {
  const today = new Date(todayIso());
  const due = new Date(isoDate);
  return Math.round((today.getTime() - due.getTime()) / 86400000);
}

// ---------------------------------------------------------------------------
// Single item row
// ---------------------------------------------------------------------------

function FollowupRow({
  item,
  onPress,
}: {
  item: FollowupNote;
  onPress: () => void;
}) {
  const today = todayIso();
  const isOverdue = item.followupDueAt < today;
  const diff = daysDiff(item.followupDueAt);
  const typeLabel = FOLLOWUP_TYPE_LABELS[item.followupType];

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center px-4 py-3 active:bg-bg-secondary border-b border-bg-tertiary last:border-0"
      accessibilityRole="button"
      accessibilityLabel={`${item.patientLabel} ${typeLabel} 확인 — ${isOverdue ? `${diff}일 경과` : '오늘 예정'}`}
    >
      {/* Dot indicator */}
      <View
        className={`w-2 h-2 rounded-full mr-3 flex-shrink-0 ${
          isOverdue ? 'bg-red-500' : 'bg-orange-400'
        }`}
      />

      <View className="flex-1 mr-2">
        <Text className="text-fg-primary text-sm font-semibold" numberOfLines={1}>
          {item.patientLabel}
        </Text>
        <Text className="text-fg-tertiary text-xs mt-0.5">
          {typeLabel} · {isOverdue ? `D+${diff}` : '오늘 예정'}
        </Text>
      </View>

      <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Widget
// ---------------------------------------------------------------------------

export function FollowupWidget() {
  const router = useRouter();
  const getPendingToday = useFollowupStore((s) => s.getPendingToday);
  const getOverdue = useFollowupStore((s) => s.getOverdue);

  const overdue = getOverdue();
  const today = getPendingToday();
  const combined: FollowupNote[] = [...overdue, ...today];
  const count = combined.length;

  return (
    <View className="mx-5 mb-5">
      <View className="flex-row items-center mb-3">
        <Bell size={14} color="#059669" strokeWidth={2.4} />
        <Text className="text-fg-primary text-sm font-extrabold ml-2">
          오늘 확인할 것
          {count > 0 ? (
            <Text className="text-accent-600"> ({count})</Text>
          ) : null}
        </Text>
        <View className="flex-1" />
        {count > 0 ? (
          <Pressable
            onPress={() => router.push('/notes/followups' as never)}
            className="active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="팔로업 전체 보기"
          >
            <Text className="text-accent-600 text-xs font-bold">전체 보기</Text>
          </Pressable>
        ) : null}
      </View>

      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
        {count === 0 ? (
          <View className="flex-row items-center px-4 py-4">
            <Check size={16} color="#059669" strokeWidth={2.4} />
            <Text className="text-fg-secondary text-sm ml-2">
              오늘은 확인할 것이 없어요
            </Text>
          </View>
        ) : (
          combined.slice(0, 3).map((item) => (
            <FollowupRow
              key={item.noteId}
              item={item}
              onPress={() => router.push(`/notes/${item.noteId}` as never)}
            />
          ))
        )}
        {count > 3 ? (
          <Pressable
            onPress={() => router.push('/notes/followups' as never)}
            className="px-4 py-3 items-center border-t border-bg-tertiary active:bg-bg-secondary"
            accessibilityRole="button"
            accessibilityLabel={`${count - 3}건 더 보기`}
          >
            <Text className="text-accent-600 text-xs font-bold">
              {count - 3}건 더 보기 →
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
