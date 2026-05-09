/**
 * HO04 — 받은 의뢰서 detail screen.
 *
 * Three info layers:
 *   1. Patient + sender summary (anonymized fields)
 *   2. Reason + briefStatus + complaintTags (the clinical narrative)
 *   3. Symptom → Guideline overlap matches (top 5)
 *
 * Status state machine UI:
 *   new → reviewing (auto on mount)
 *   reviewing → awaiting_response (user taps "응답 작성 시작")
 *   any → completed (user taps "처리 완료")
 *
 * F120 DisclaimerFooter required (F350).
 * SaMD avoidance: Action buttons are noun-phrased ("응답 작성 시작",
 * "처리 완료" — not "응답 시행" or "처리 권고").
 */

import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ClipboardList,
  ExternalLink,
  FileText,
  PauseCircle,
  Stethoscope,
  User,
} from 'lucide-react-native';
import { useEffect, useMemo } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { extractSymptomKeywords } from '@/features/handoff/receive/symptomMatcher';
import type { SymptomMatch } from '@/features/handoff/receive/types';
import { STATUS_COLOR, STATUS_LABEL_KO } from '@/features/handoff/receive/types';
import { useHandoffReceivedStore } from '@/stores/handoffReceived';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function scoreColor(score: number): { bg: string; text: string; label: string } {
  if (score >= 0.7) {
    return { bg: 'bg-emerald-500', text: 'text-white', label: '강한 일치' };
  }
  if (score >= 0.5) {
    return { bg: 'bg-blue-500', text: 'text-white', label: '중간 일치' };
  }
  return { bg: 'bg-amber-500', text: 'text-white', label: '약한 일치' };
}

function MatchCard({ match }: { match: SymptomMatch }) {
  const c = scoreColor(match.score);
  return (
    <Pressable
      onPress={() => Linking.openURL(match.officialUrl)}
      className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-2.5 active:opacity-85"
      accessibilityRole="button"
      accessibilityLabel={`${match.titleKo}, 일치도 ${(match.score * 100).toFixed(0)}%`}
    >
      <View className="flex-row items-center gap-2 mb-2">
        <View className={`${c.bg} rounded-md px-1.5 py-0.5`}>
          <Text className={`${c.text} text-[10px] font-extrabold`}>
            {(match.score * 100).toFixed(0)}%
          </Text>
        </View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold">
          {c.label}
        </Text>
        <View className="ml-auto">
          <ExternalLink size={12} color="#9CA3AF" strokeWidth={2.4} />
        </View>
      </View>
      <Text
        className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold leading-snug mb-1"
        numberOfLines={2}
      >
        {match.titleKo}
      </Text>
      <Text
        className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] font-bold mb-2"
        numberOfLines={1}
      >
        {match.societyNameKo} · {match.publicationYear}
      </Text>
      {/* Matched keywords */}
      {match.matchedKeywords.length > 0 ? (
        <View className="flex-row flex-wrap gap-1">
          {match.matchedKeywords.slice(0, 6).map((kw) => (
            <View
              key={kw}
              className="bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-1.5 py-0.5"
            >
              <Text className="text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                {kw}
              </Text>
            </View>
          ))}
          {match.matchedKeywords.length > 6 ? (
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] py-0.5">
              +{match.matchedKeywords.length - 6}
            </Text>
          ) : null}
        </View>
      ) : null}
      {match.matchReason ? (
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] mt-1.5 italic">
          {match.matchReason}
        </Text>
      ) : null}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function HandoffReceiveDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { packets, markReviewing, markAwaitingResponse, markCompleted, refreshMatches } =
    useHandoffReceivedStore();

  const packet = id ? packets[id] : undefined;

  // Auto-mark reviewing on mount (idempotent — only fires for 'new' or 'stale')
  useEffect(() => {
    if (packet && (packet.status === 'new' || packet.status === 'stale')) {
      markReviewing(packet.id);
    }
  }, [packet, markReviewing]);

  // Extract symptom keywords for display (memoized)
  const extractedKeywords = useMemo(() => {
    if (!packet) return [];
    return extractSymptomKeywords(`${packet.reason} ${packet.briefStatus}`);
  }, [packet]);

  if (!packet) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center">
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
          의뢰서를 찾을 수 없습니다
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-3 bg-accent-500 rounded-xl px-4 py-2"
        >
          <Text className="text-white text-sm font-bold">뒤로</Text>
        </Pressable>
      </View>
    );
  }

  const matches = packet.matches ?? [];

  function handleStartResponse() {
    markAwaitingResponse(packet!.id);
    Alert.alert('응답 작성 시작', '응답 의뢰서 작성 화면으로 이동합니다 (Phase 1).');
  }

  function handleComplete() {
    Alert.alert(
      '처리 완료',
      '이 의뢰서를 완료 상태로 변경하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '완료',
          style: 'default',
          onPress: () => {
            markCompleted(packet!.id);
            router.back();
          },
        },
      ],
    );
  }

  function handleRefreshMatches() {
    refreshMatches(packet!.id);
  }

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
            className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold flex-1"
            accessibilityRole="header"
          >
            의뢰서 상세
          </Text>
          <View className={`${STATUS_COLOR[packet.status]} rounded-full px-2.5 py-1`}>
            <Text className="text-white text-[10px] font-extrabold">
              {STATUS_LABEL_KO[packet.status]}
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerClassName="pb-32 px-5"
          showsVerticalScrollIndicator={false}
        >
          {/* Patient summary */}
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-3">
            <View className="flex-row items-center gap-2 mb-2.5">
              <User size={14} color="#6B7280" strokeWidth={2.4} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase">
                환자 (익명화)
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold mb-1">
              {packet.patient.nameMasked} · {packet.patient.sex} · {packet.patient.birthMasked}
            </Text>
            {packet.patient.addressMasked ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
                지역: {packet.patient.addressMasked}
              </Text>
            ) : null}
          </View>

          {/* Sender + receiving */}
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-3">
            <View className="flex-row items-center gap-2 mb-2">
              <Stethoscope size={14} color="#6B7280" strokeWidth={2.4} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase">
                의뢰 정보
              </Text>
            </View>
            <View className="mb-2">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold">
                보낸 측
              </Text>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                {packet.sender.facility}
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs">
                {packet.sender.doctorNameKoMasked}
              </Text>
            </View>
            <View>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold">
                받는 측
              </Text>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
                {packet.receiving.name}
              </Text>
              {packet.receiving.department ? (
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs">
                  {packet.receiving.department}
                </Text>
              ) : null}
            </View>
          </View>

          {/* Reason */}
          <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-3">
            <View className="flex-row items-center gap-2 mb-2.5">
              <FileText size={14} color="#6B7280" strokeWidth={2.4} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase">
                의뢰 사유
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-6 mb-3">
              {packet.reason}
            </Text>
            <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary pt-3">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase mb-1.5">
                현 상태 요약
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
                {packet.briefStatus}
              </Text>
            </View>
            {packet.complaintTags.length > 0 ? (
              <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary pt-3 mt-3">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase mb-1.5">
                  주 호소
                </Text>
                <View className="flex-row flex-wrap gap-1">
                  {packet.complaintTags.map((t) => (
                    <View
                      key={t}
                      className="bg-blue-50 dark:bg-blue-900/20 rounded-md px-2 py-0.5"
                    >
                      <Text className="text-blue-700 dark:text-blue-400 text-[11px] font-bold">
                        {t}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </View>

          {/* Extracted symptom keywords (transparency for matcher) */}
          {extractedKeywords.length > 0 ? (
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 mb-3">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase mb-1.5">
                추출된 증상 키워드 ({extractedKeywords.length})
              </Text>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-[11px] leading-5">
                {extractedKeywords.join(' · ')}
              </Text>
            </View>
          ) : null}

          {/* Guideline overlap section */}
          <View className="mb-3">
            <View className="flex-row items-center gap-2 mb-2 px-1">
              <ClipboardList size={14} color="#059669" strokeWidth={2.4} />
              <Text className="text-emerald-700 dark:text-emerald-400 text-[11px] font-extrabold tracking-widest uppercase flex-1">
                관련 가이드라인 ({matches.length})
              </Text>
              <Pressable
                onPress={handleRefreshMatches}
                className="bg-emerald-50 dark:bg-emerald-900/20 rounded-md px-2 py-0.5"
                accessibilityRole="button"
                accessibilityLabel="가이드라인 다시 매칭"
              >
                <Text className="text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                  다시 매칭
                </Text>
              </Pressable>
            </View>
            {matches.length === 0 ? (
              <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-4 items-center">
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
                  관련 가이드라인이 없습니다
                </Text>
              </View>
            ) : (
              matches.map((m) => <MatchCard key={m.guidelineId} match={m} />)
            )}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] mt-1.5 px-1">
              · 일치도는 키워드 + ICD-10 + 분과 가중 점수 기반 (참고용)
              {'\n'}· 표시는 학회 가이드라인 메타데이터만 — 본문은 학회 사이트로 이동
            </Text>
          </View>

          {/* Attachments */}
          {packet.attachmentRefs.length > 0 ? (
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 mb-3">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-extrabold tracking-widest uppercase mb-1.5">
                첨부 자료 ({packet.attachmentRefs.length})
              </Text>
              {packet.attachmentRefs.map((a) => (
                <Text
                  key={a}
                  className="text-fg-secondary dark:text-fg-d-secondary text-[11px] leading-5"
                >
                  · {a}
                </Text>
              ))}
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] mt-1.5 italic">
                첨부 파일은 송신측 기기에 보관 — 직접 요청 필요
              </Text>
            </View>
          ) : null}

          {/* Actions */}
          {packet.status !== 'completed' && packet.status !== 'expired' ? (
            <View className="gap-2 mt-2">
              {packet.status !== 'awaiting_response' ? (
                <Pressable
                  onPress={handleStartResponse}
                  className="bg-accent-500 rounded-2xl px-4 py-3.5 active:opacity-85"
                  accessibilityRole="button"
                  accessibilityLabel="응답 작성 시작"
                >
                  <View className="flex-row items-center justify-center gap-2">
                    <PauseCircle size={16} color="#fff" strokeWidth={2.4} />
                    <Text className="text-white text-sm font-extrabold">
                      응답 작성 시작
                    </Text>
                  </View>
                </Pressable>
              ) : null}
              <Pressable
                onPress={handleComplete}
                className="bg-emerald-500 rounded-2xl px-4 py-3.5 active:opacity-85"
                accessibilityRole="button"
                accessibilityLabel="처리 완료"
              >
                <View className="flex-row items-center justify-center gap-2">
                  <CheckCircle2 size={16} color="#fff" strokeWidth={2.4} />
                  <Text className="text-white text-sm font-extrabold">처리 완료</Text>
                </View>
              </Pressable>
            </View>
          ) : null}

          {/* Stale warning */}
          {packet.status === 'stale' ? (
            <View className="mt-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-2xl px-3.5 py-3">
              <View className="flex-row items-start gap-2">
                <AlertCircle size={14} color="#EA580C" strokeWidth={2.4} className="mt-0.5" />
                <Text className="text-orange-700 dark:text-orange-300 text-xs leading-5 flex-1">
                  도착 24시간 경과. 빠른 응답 또는 처리 완료 권장.
                </Text>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
