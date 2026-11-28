/**
 * PG01 — Paging Detail + Acknowledge Screen
 *
 * Full view of a paging message with 3-state acknowledge buttons:
 *   - "처리 중" (working) with ETA picker: 5 / 15 / 30 min
 *   - "확인" (pending)
 *   - "거절" with reason modal
 *
 * Shows immutable audit trail: sent-at, acked-at, escalation status.
 * F120 DisclaimerFooter required (F350 lint rule).
 * PagingBanner required (R-PAGE-1 5-layer guard layer 2).
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle, ChevronLeft, Clock, Shield, XCircle } from 'lucide-react-native';
import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePagingStore } from '@/stores/paging';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PagingBanner } from '@/ui/molecules/PagingBanner';
import { urgencyBgClass, urgencyLabel, urgencyTextClass } from '@/ui/molecules/UrgencySelector';

// ---------------------------------------------------------------------------
// ETA options
// ---------------------------------------------------------------------------

const ETA_OPTIONS = [5, 15, 30] as const;
type EtaMin = (typeof ETA_OPTIONS)[number];

// ---------------------------------------------------------------------------
// Time formatting helpers
// ---------------------------------------------------------------------------

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hh = d.getHours().toString().padStart(2, '0');
  const mm = d.getMinutes().toString().padStart(2, '0');
  const ss = d.getSeconds().toString().padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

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
// Screen
// ---------------------------------------------------------------------------

export default function PagingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const acknowledge = usePagingStore((s) => s.acknowledge);
  const messages = usePagingStore((s) => s.messages);
  const auditLog = usePagingStore((s) => s.auditLog);

  const message = messages.find((m) => m.id === id);

  const [selectedEta, setSelectedEta] = useState<EtaMin>(5);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineReason, setDeclineReason] = useState('');

  const log = auditLog().filter((entry) => entry.messageId === id);

  if (!message) {
    return (
      <SafeAreaView className="flex-1 bg-bg-primary dark:bg-bg-d-primary" edges={['top']}>
        <PagingBanner />
        <View className="flex-1 items-center justify-center">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-base">
            페이지를 찾을 수 없습니다
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-4"
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
          >
            <Text className="text-brand-600 font-semibold">뒤로 가기</Text>
          </Pressable>
        </View>
        <DisclaimerFooter lang="ko" />
      </SafeAreaView>
    );
  }

  const isAcked = Boolean(message.ackState);

  function handleWorking() {
    acknowledge(message!.id, 'working', selectedEta);
  }

  function handlePending() {
    acknowledge(message!.id, 'pending');
  }

  function handleDeclineConfirm() {
    acknowledge(message!.id, 'declined', undefined, declineReason.trim() || '사유 미입력');
    setShowDeclineModal(false);
  }

  const uLabel = urgencyLabel(message.urgency);
  const uBg = urgencyBgClass(message.urgency);
  const uText = urgencyTextClass(message.urgency);

  return (
    <SafeAreaView className="flex-1 bg-bg-primary dark:bg-bg-d-primary" edges={['top']}>
      {/* Layer 2: Permanent PagingBanner */}
      <PagingBanner />

      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <Pressable
          onPress={() => router.back()}
          className="mr-3 p-1"
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={24} color="#6B7280" />
        </Pressable>
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-bold flex-1">
          페이지 상세
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 120 }}
      >
        {/* Urgency badge + metadata */}
        <View className="flex-row items-center mb-4">
          <View className={`px-3 py-1.5 rounded-full mr-3 ${uBg}`}>
            <Text className={`text-sm font-extrabold ${uText}`}>{uLabel}</Text>
          </View>
          {message.escalatedAt && (
            <View className="bg-red-100 px-2.5 py-1 rounded-full">
              <Text className="text-red-700 text-xs font-bold">Escalated</Text>
            </View>
          )}
        </View>

        {/* From / sent time */}
        <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 mb-4">
          <View className="flex-row justify-between mb-2">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">발신인</Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-semibold">
              {message.fromUserId}
            </Text>
          </View>
          <View className="flex-row justify-between mb-2">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">발신 시각</Text>
            <View className="flex-row items-center">
              <Clock size={12} color="#9CA3AF" />
              <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-semibold ml-1">
                {formatTime(message.createdAt)} ({timeAgo(message.createdAt)})
              </Text>
            </View>
          </View>
          {message.ackState && (
            <View className="flex-row justify-between">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">확인 시각</Text>
              <Text className="text-brand-600 text-xs font-semibold">
                {message.acknowledgedAt ? formatTime(message.acknowledgedAt) : '-'}
              </Text>
            </View>
          )}
        </View>

        {/* Message body */}
        <View className="mb-5">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold mb-2">
            내용
          </Text>
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6">
              {message.body}
            </Text>
          </View>
        </View>

        {/* Acknowledgement buttons (only if not yet acked) */}
        {!isAcked && (
          <View className="mb-5">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold mb-3">
              응답
            </Text>

            {/* Working + ETA */}
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4 mb-3">
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mb-3">
                처리 중 (ETA 선택)
              </Text>
              <View className="flex-row gap-2 mb-3">
                {ETA_OPTIONS.map((eta) => (
                  <Pressable
                    key={eta}
                    onPress={() => setSelectedEta(eta)}
                    className={[
                      'flex-1 py-2 rounded-xl items-center border-2',
                      selectedEta === eta
                        ? 'bg-brand-50 border-brand-600'
                        : 'bg-bg-primary dark:bg-bg-d-primary border-bg-tertiary dark:border-bg-d-tertiary',
                    ].join(' ')}
                    accessibilityRole="radio"
                    accessibilityLabel={`ETA ${eta}분`}
                    accessibilityState={{ checked: selectedEta === eta }}
                  >
                    <Text
                      className={[
                        'text-sm font-bold',
                        selectedEta === eta
                          ? 'text-brand-700'
                          : 'text-fg-secondary dark:text-fg-d-secondary',
                      ].join(' ')}
                    >
                      {eta}분
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                onPress={handleWorking}
                className="bg-brand-600 rounded-xl py-3 items-center active:bg-brand-700"
                accessibilityRole="button"
                accessibilityLabel={`처리 중, ETA ${selectedEta}분`}
              >
                <Text className="text-white font-bold text-sm">
                  처리 중 (ETA {selectedEta}분)
                </Text>
              </Pressable>
            </View>

            {/* Pending */}
            <Pressable
              onPress={handlePending}
              className="flex-row items-center justify-center bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl py-3.5 mb-3 active:bg-bg-tertiary"
              accessibilityRole="button"
              accessibilityLabel="확인"
            >
              <CheckCircle size={18} color="#10B981" />
              <Text className="text-fg-primary dark:text-fg-d-primary font-semibold text-sm ml-2">
                확인
              </Text>
            </Pressable>

            {/* Decline */}
            <Pressable
              onPress={() => setShowDeclineModal(true)}
              className="flex-row items-center justify-center border border-red-200 rounded-2xl py-3.5 active:bg-red-50"
              accessibilityRole="button"
              accessibilityLabel="거절"
            >
              <XCircle size={18} color="#EF4444" />
              <Text className="text-red-600 font-semibold text-sm ml-2">거절</Text>
            </Pressable>
          </View>
        )}

        {/* Already acked status */}
        {isAcked && (
          <View className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-2xl p-4 mb-5">
            <Text className="text-green-700 dark:text-green-400 font-semibold text-sm mb-1">
              {message.ackState === 'working'
                ? `처리 중 (ETA ${message.workingEtaMin}분)`
                : message.ackState === 'pending'
                  ? '확인됨'
                  : `거절됨: ${message.declineReason ?? '-'}`}
            </Text>
            <Text className="text-green-600 dark:text-green-500 text-xs">
              {message.acknowledgedAt ? formatTime(message.acknowledgedAt) : ''}에 응답
            </Text>
          </View>
        )}

        {/* Audit log */}
        {log.length > 0 && (
          <View>
            <View className="flex-row items-center mb-2">
              <Shield size={14} color="#9CA3AF" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-semibold ml-1.5">
                감사 기록 (Audit Log)
              </Text>
            </View>
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
              {log.map((entry, idx) => (
                <View
                  key={idx}
                  className="flex-row justify-between py-1.5 border-b border-bg-tertiary dark:border-bg-d-tertiary last:border-0"
                >
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
                    {entry.action} · {entry.actorUserId}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
                    {formatTime(entry.timestamp)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* F120 DisclaimerFooter */}
      <DisclaimerFooter lang="ko" />

      {/* Decline reason modal */}
      <Modal
        visible={showDeclineModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDeclineModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white dark:bg-bg-d-secondary rounded-t-3xl p-6 pb-10">
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mb-4">
              거절 사유 입력
            </Text>
            <TextInput
              className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-20 mb-4"
              multiline
              numberOfLines={Platform.OS === 'ios' ? undefined : 3}
              placeholder="거절 사유 (선택사항)"
              placeholderTextColor={fg.tertiary}
              value={declineReason}
              onChangeText={setDeclineReason}
              accessibilityLabel="거절 사유 입력"
              textAlignVertical="top"
            />
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setShowDeclineModal(false)}
                className="flex-1 border border-gray-300 dark:border-gray-600 rounded-xl py-3 items-center"
                accessibilityRole="button"
                accessibilityLabel="취소"
              >
                <Text className="text-fg-secondary dark:text-fg-d-secondary font-semibold">
                  취소
                </Text>
              </Pressable>
              <Pressable
                onPress={handleDeclineConfirm}
                className="flex-1 bg-red-600 rounded-xl py-3 items-center"
                accessibilityRole="button"
                accessibilityLabel="거절 확인"
              >
                <Text className="text-white font-bold">거절</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
