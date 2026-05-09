/**
 * HO04 — 받은 의뢰서 inbox screen.
 *
 * Lists transferred patient packets. Status badges show urgency + state.
 * Time-since-arrival makes stale packets visible at a glance.
 *
 * F120 DisclaimerFooter required (F350 lint).
 * SaMD avoidance: status labels are noun-form (검토 중 / 응답 작성 중),
 * never action verbs.
 */

import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
} from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { PacketStatus, ReceivedPacket } from '@/features/handoff/receive/types';
import { STATUS_COLOR, STATUS_LABEL_KO } from '@/features/handoff/receive/types';
import { seedHandoffReceivedIfEmpty, useHandoffReceivedStore } from '@/stores/handoffReceived';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Display helpers (no business logic)
// ---------------------------------------------------------------------------

function formatTimeAgo(receivedAt: number, now: number): string {
  const ms = now - receivedAt;
  const min = Math.floor(ms / 60000);
  if (min < 1) return '방금';
  if (min < 60) return `${min}분 전`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}시간 전`;
  const day = Math.floor(hour / 24);
  return `${day}일 전`;
}

function urgencyBadgeColor(urgency: ReceivedPacket['urgency']): string {
  switch (urgency) {
    case 'stat':
      return 'bg-red-500';
    case 'urgent':
      return 'bg-orange-500';
    case 'callback':
      return 'bg-blue-500';
    case 'fyi':
      return 'bg-gray-500';
  }
}

const URGENCY_LABEL: Record<ReceivedPacket['urgency'], string> = {
  stat: 'STAT',
  urgent: '긴급',
  callback: '콜부탁',
  fyi: 'FYI',
};

const KIND_LABEL: Record<ReceivedPacket['kind'], string> = {
  inter_hospital: '전원',
  inter_department: '타과 이전',
};

// ---------------------------------------------------------------------------
// Row component
// ---------------------------------------------------------------------------

function PacketRow({
  packet,
  onPress,
  now,
}: {
  packet: ReceivedPacket;
  onPress: () => void;
  now: number;
}) {
  const matchesCount = packet.matches?.length ?? 0;
  const topMatch = packet.matches?.[0];

  return (
    <Pressable
      onPress={onPress}
      className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-2.5 active:opacity-85"
      accessibilityRole="button"
      accessibilityLabel={`${KIND_LABEL[packet.kind]} ${packet.patient.nameMasked} 의뢰서, 상태: ${STATUS_LABEL_KO[packet.status]}`}
    >
      {/* Top row: badges */}
      <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
        <View className={`${urgencyBadgeColor(packet.urgency)} rounded-md px-1.5 py-0.5`}>
          <Text className="text-white text-[10px] font-extrabold tracking-wide">
            {URGENCY_LABEL[packet.urgency]}
          </Text>
        </View>
        <View className={`${STATUS_COLOR[packet.status]} rounded-md px-1.5 py-0.5`}>
          <Text className="text-white text-[10px] font-extrabold">
            {STATUS_LABEL_KO[packet.status]}
          </Text>
        </View>
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-md px-1.5 py-0.5">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-[10px] font-bold">
            {KIND_LABEL[packet.kind]}
          </Text>
        </View>
        <View className="ml-auto flex-row items-center gap-1">
          <Clock size={10} color="#9CA3AF" strokeWidth={2.4} />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-semibold">
            {formatTimeAgo(packet.receivedAt, now)}
          </Text>
        </View>
      </View>

      {/* Patient + sender */}
      <View className="mb-1.5">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold"
          numberOfLines={1}
        >
          {packet.patient.nameMasked} · {packet.patient.sex} · {packet.patient.birthMasked}
        </Text>
        <Text
          className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5"
          numberOfLines={1}
        >
          {packet.sender.facility} · {packet.sender.doctorNameKoMasked}
        </Text>
      </View>

      {/* Reason preview */}
      <Text
        className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5"
        numberOfLines={2}
      >
        {packet.reason}
      </Text>

      {/* Matches preview */}
      {topMatch ? (
        <View className="mt-2 flex-row items-center gap-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-2 py-1.5">
          <ClipboardList size={11} color="#059669" strokeWidth={2.4} />
          <Text
            className="text-emerald-700 dark:text-emerald-400 text-[11px] font-bold flex-1"
            numberOfLines={1}
          >
            {matchesCount}개 가이드 · {topMatch.societyNameKo} {topMatch.publicationYear}
          </Text>
          <ChevronRight size={11} color="#059669" strokeWidth={2.4} />
        </View>
      ) : null}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function HandoffReceiveIndexScreen() {
  const router = useRouter();
  const { list, count, ackStaleness, purgeExpired } = useHandoffReceivedStore();

  // Run staleness check + demo seed on mount
  useEffect(() => {
    seedHandoffReceivedIfEmpty();
    ackStaleness();
    purgeExpired();
  }, [ackStaleness, purgeExpired]);

  const now = Date.now();
  const allPackets = list();
  const stats = count();

  // Group by status for clearer UX
  const grouped = useMemo(() => {
    const newAndStale: ReceivedPacket[] = [];
    const inProgress: ReceivedPacket[] = [];
    const closed: ReceivedPacket[] = [];
    for (const p of allPackets) {
      if (p.status === 'new' || p.status === 'stale') newAndStale.push(p);
      else if (p.status === 'reviewing' || p.status === 'awaiting_response') inProgress.push(p);
      else closed.push(p);
    }
    return { newAndStale, inProgress, closed };
  }, [allPackets]);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 items-center justify-center -ml-1"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            hitSlop={8}
          >
            <ChevronLeft size={24} color="#6B7280" strokeWidth={2.4} />
          </Pressable>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold"
            accessibilityRole="header"
          >
            받은 의뢰서
          </Text>
          {stats.needsAttention > 0 ? (
            <View className="ml-auto bg-blue-500 rounded-full px-2 py-0.5">
              <Text className="text-white text-xs font-extrabold">{stats.needsAttention}</Text>
            </View>
          ) : null}
        </View>

        <ScrollView
          contentContainerClassName="pb-24 px-5"
          showsVerticalScrollIndicator={false}
        >
          {/* Empty state */}
          {allPackets.length === 0 ? (
            <View className="items-center justify-center py-12">
              <View className="w-12 h-12 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl items-center justify-center mb-3">
                <FileText size={20} color="#9CA3AF" strokeWidth={2} />
              </View>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold mb-1">
                받은 의뢰서가 없습니다
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs text-center px-8">
                전원 또는 타과 이전 의뢰서가 도착하면 여기에 표시됩니다.
              </Text>
            </View>
          ) : null}

          {/* Section: New + Stale */}
          {grouped.newAndStale.length > 0 ? (
            <View className="mb-4">
              <View className="flex-row items-center gap-1.5 mb-2 px-1">
                <AlertCircle size={12} color="#3B82F6" strokeWidth={2.4} />
                <Text className="text-blue-600 dark:text-blue-400 text-[11px] font-extrabold tracking-widest uppercase">
                  새 도착 + 시간 경과 ({grouped.newAndStale.length})
                </Text>
              </View>
              {grouped.newAndStale.map((p) => (
                <PacketRow
                  key={p.id}
                  packet={p}
                  now={now}
                  onPress={() =>
                    router.push(`/handoff/receive/${p.id}` as never)
                  }
                />
              ))}
            </View>
          ) : null}

          {/* Section: In progress */}
          {grouped.inProgress.length > 0 ? (
            <View className="mb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] font-extrabold tracking-widest uppercase mb-2 px-1">
                진행 중 ({grouped.inProgress.length})
              </Text>
              {grouped.inProgress.map((p) => (
                <PacketRow
                  key={p.id}
                  packet={p}
                  now={now}
                  onPress={() =>
                    router.push(`/handoff/receive/${p.id}` as never)
                  }
                />
              ))}
            </View>
          ) : null}

          {/* Section: Closed */}
          {grouped.closed.length > 0 ? (
            <View className="mb-4">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] font-extrabold tracking-widest uppercase mb-2 px-1">
                완료 + 만료 ({grouped.closed.length})
              </Text>
              {grouped.closed.map((p) => (
                <PacketRow
                  key={p.id}
                  packet={p}
                  now={now}
                  onPress={() =>
                    router.push(`/handoff/receive/${p.id}` as never)
                  }
                />
              ))}
            </View>
          ) : null}

          {/* Privacy notice */}
          <View className="mt-2 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] leading-4.5">
              · 모든 환자 정보는 송신 측에서 익명화되어 도착합니다
              {'\n'}· 기기 로컬 저장 (서버 전송 0건) — PIPA 23조
              {'\n'}· 30일 후 자동 삭제 (수동 삭제 가능)
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
