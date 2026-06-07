/**
 * R169c — 회진 탭 dashboard (real screen, replaces Redirect stub)
 *
 * Layout:
 *   - Header: "회진 모드" 타이틀 + Eyebrow ("회진")
 *   - Active session card (진행 중인 회진이 있을 때):
 *       시작 시간 / 경과 시간 / 환자 N명 / 체크리스트 진행률 / "이어서 보기" CTA
 *   - 시작 CTA (active session 없을 때):
 *       "오늘 회진 시작" → /rounds/start
 *   - 최근 회진 기록 (completed, newest first, max 5):
 *       날짜 + 환자 수 + 분과 / "기록 보기" → notes?filter=rounds
 *   - 학습 카드 quick link:
 *       "오늘 복습할 학습 카드 N장" → notes?filter=study
 *   - F120 DisclaimerFooter
 *
 * Segment fallback:
 *   - researcher / private: hideRoundsTab() 이 _layout.tsx 에서 이미 href:null 적용.
 *     이 화면에 도달했다면 임상 segment. 추가 fallback 불필요.
 *
 * F250: 액션 동사(처방·투여·권고·시행·진단) 없음.
 * PIPA: alias 표시 없음 — 환자 수·분과만.
 */

import { useRouter } from 'expo-router';
import { ClipboardList, Clock, Users } from 'lucide-react-native';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { elapsedLabel } from '@/features/rounds/lifecycle';
import type { RoundsSession } from '@/features/rounds/types';
import { useRoundsStore } from '@/features/rounds/store';
import { getRoleFeatureGate } from '@/data/roleFeatureGates';
import type { BlockId } from '@/data/roundsDashboardTypes';
import { resolveDashboard } from '@/lib/roundsDashboardResolver';
import { useAuthStore } from '@/stores/auth';
import { useRoundsDashboardPrefs } from '@/stores/roundsDashboardPrefs';
import { useStudyCardsStore } from '@/stores/studyCards';
import {
  RoundsBlockConsultOversight,
  RoundsBlockConsultQueue,
  RoundsBlockGuidelineChanges,
  RoundsBlockMissedItems,
  RoundsBlockNewAdmits,
  RoundsBlockScoreQuick,
  RoundsBlockStudyCardsRecent,
  RoundsBlockTeachingPrep,
  RoundsBlockTodoAggregate,
} from '@/ui/blocks/RoundsBlocks';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { SegmentBanner } from '@/ui/molecules/SegmentBanner';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatSessionDate(session: RoundsSession): string {
  const d = new Date(session.startedAt);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${month}/${day} ${hours}:${minutes}`;
}

function deptLabel(session: RoundsSession): string {
  if (!session.departmentCode) return '분과 미지정';
  return session.departmentCode;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ActiveSessionCardProps {
  session: RoundsSession;
  patientCount: number;
  checklistProgress: number; // 0-100 integer
  onPress: () => void;
}

function ActiveSessionCard({
  session,
  patientCount,
  checklistProgress,
  onPress,
}: ActiveSessionCardProps) {
  const elapsed = elapsedLabel(session);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="현재 진행 중인 회진 — 이어서 보기"
      className="bg-accent-50 dark:bg-accent-900/30 border border-accent-200 dark:border-accent-700 rounded-2xl p-4 mb-4"
    >
      {/* Status badge */}
      <View className="flex-row items-center gap-2 mb-3">
        <View className="w-2 h-2 rounded-full bg-accent-500" />
        <Eyebrow color="#059669">진행 중</Eyebrow>
      </View>

      {/* Stats row */}
      <View className="flex-row gap-5 mb-4">
        <View className="flex-row items-center gap-1.5">
          <Users size={14} color="#6B7280" />
          <Text
            className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold"
            accessibilityLabel={`환자 ${patientCount}명`}
          >
            {patientCount}명
          </Text>
        </View>
        <View className="flex-row items-center gap-1.5">
          <Clock size={14} color="#6B7280" />
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm">
            {elapsed}
          </Text>
        </View>
      </View>

      {/* Checklist progress bar */}
      <View className="mb-4">
        <View className="flex-row justify-between mb-1">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
            체크리스트 진행률
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold">
            {checklistProgress}%
          </Text>
        </View>
        <View className="h-1.5 bg-bg-tertiary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
          <View
            className="h-full bg-accent-500 rounded-full"
            style={{ width: `${checklistProgress}%` }}
          />
        </View>
      </View>

      {/* CTA */}
      <View className="bg-accent-500 rounded-xl py-3 items-center">
        <Text className="text-white font-bold text-sm">
          이어서 보기
        </Text>
      </View>
    </Pressable>
  );
}

interface StartCTAProps {
  onPress: () => void;
}

function StartCTA({ onPress }: StartCTAProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="오늘 회진 시작"
      className="bg-accent-500 rounded-2xl py-5 items-center mb-6"
    >
      <ClipboardList size={24} color="#FFFFFF" />
      <Text className="text-white font-bold text-base mt-2">
        오늘 회진 시작
      </Text>
    </Pressable>
  );
}

interface HistoryRowProps {
  session: RoundsSession;
  patientCount: number;
  onPress: () => void;
}

function HistoryRow({ session, patientCount, onPress }: HistoryRowProps) {
  const dateLabel = formatSessionDate(session);
  const dept = deptLabel(session);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${dateLabel} 회진 기록 보기`}
      className="flex-row items-center justify-between py-3.5 border-b border-bg-tertiary dark:border-bg-d-tertiary"
    >
      <View className="flex-1 gap-0.5">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
          {dateLabel}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
          {dept} · 환자 {patientCount}명
        </Text>
      </View>
      <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">
        {'기록 보기 ›'}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function RoundsDashboardScreen() {
  const router = useRouter();

  // Segment-aware feature gate (R171) — falls back to intern+im for demo /
  // visitor mode so unauthed Cloudflare preview shows a populated dashboard.
  const rawSegment = useAuthStore((s) => s.user?.segment ?? null);
  const rawDepartment = useAuthStore((s) =>
    s.user && 'department' in s.user ? (s.user.department ?? null) : null,
  );
  const segment = rawSegment ?? 'intern';
  const department = rawDepartment ?? 'im';
  const gate = getRoleFeatureGate(segment);

  // R169d — User dashboard prefs (Zustand persist)
  const prefsEnabled = useRoundsDashboardPrefs((s) => s.enabled);
  const markSeeded = useRoundsDashboardPrefs((s) => s.markSeeded);
  const lastSeededSegment = useRoundsDashboardPrefs((s) => s.lastSeededSegment);
  const lastSeededDept = useRoundsDashboardPrefs((s) => s.lastSeededDept);

  // R169d — Resolve dashboard layout from catalog + dept + user prefs
  const resolved = useMemo(
    () =>
      resolveDashboard({
        segment,
        department,
        prefs: { enabled: prefsEnabled, lastSeededSegment, lastSeededDept },
      }),
    [segment, department, prefsEnabled, lastSeededSegment, lastSeededDept],
  );

  // Track last-seeded for soft-merge affordance in settings
  useEffect(() => {
    if (lastSeededSegment !== segment || lastSeededDept !== department) {
      markSeeded(segment, department);
    }
  }, [segment, department, lastSeededSegment, lastSeededDept, markSeeded]);

  // Rounds store selectors
  const activeSessionId = useRoundsStore((s) => s.activeSessionId);
  const sessions = useRoundsStore((s) => s.sessions);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);

  // Study cards due count
  const dueCount = useStudyCardsStore((s) => s.getDueCount());

  // Derived: active session data
  const activeSession = useMemo(() => {
    if (!activeSessionId) return null;
    return sessions.find((s) => s.id === activeSessionId) ?? null;
  }, [activeSessionId, sessions]);

  const activePatients = useMemo(() => {
    if (!activeSession) return [];
    return getPatientsForSession(activeSession.id);
  }, [activeSession, getPatientsForSession]);

  const checklistProgress = useMemo(() => {
    if (activePatients.length === 0) return 0;
    const totalItems = activePatients.reduce((acc, p) => acc + p.checklist.length, 0);
    if (totalItems === 0) return 0;
    const doneItems = activePatients.reduce(
      (acc, p) => acc + p.checklist.filter((c) => c.checked).length,
      0,
    );
    return Math.round((doneItems / totalItems) * 100);
  }, [activePatients]);

  // Derived: completed sessions history (newest first, max 5)
  const recentSessions = useMemo(() => {
    return sessions
      .filter((s) => s.status === 'completed')
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, 5);
  }, [sessions]);

  // Navigation handlers
  const handleContinueSession = useCallback(() => {
    router.push('/rounds');
  }, [router]);

  const handleStartSession = useCallback(() => {
    router.push('/rounds/start');
  }, [router]);

  const handleViewHistory = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router.push('/(tabs)/notes?filter=rounds' as any);
  }, [router]);

  const handleStudyCards = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router.push('/(tabs)/notes?filter=study' as any);
  }, [router]);

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="회진 모드 대시보드"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>회진</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            회진 모드
          </Text>
        </View>

        {/* R171 — Segment banner */}
        {gate && segment ? (
          <View className="mb-4">
            <SegmentBanner
              titleKo={gate.dashboardBanner.titleKo}
              subtitleKo={gate.dashboardBanner.subtitleKo}
              segment={segment}
            />
          </View>
        ) : null}

        {/* R169d — Resolver-driven block rendering */}
        {resolved.visibleBlocks.map((id: BlockId) => {
          switch (id) {
            case 'active-session':
              return activeSession ? (
                <ActiveSessionCard
                  key="active-session"
                  session={activeSession}
                  patientCount={activePatients.length}
                  checklistProgress={checklistProgress}
                  onPress={handleContinueSession}
                />
              ) : null;

            case 'start-cta':
              return !activeSession ? (
                <StartCTA key="start-cta" onPress={handleStartSession} />
              ) : null;

            case 'missed-items':
              return <RoundsBlockMissedItems key="missed-items" />;
            case 'todo-aggregate':
              return <RoundsBlockTodoAggregate key="todo-aggregate" />;
            case 'new-admits':
              return <RoundsBlockNewAdmits key="new-admits" />;
            case 'guideline-changes':
              return <RoundsBlockGuidelineChanges key="guideline-changes" />;
            case 'score-quick':
              return <RoundsBlockScoreQuick key="score-quick" />;
            case 'study-cards-recent':
              return <RoundsBlockStudyCardsRecent key="study-cards-recent" />;

            // R215 — senior-role differentiation blocks
            case 'consult-queue':
              return <RoundsBlockConsultQueue key="consult-queue" />;
            case 'consult-oversight':
              return <RoundsBlockConsultOversight key="consult-oversight" />;
            case 'teaching-prep':
              return <RoundsBlockTeachingPrep key="teaching-prep" />;

            case 'study-cards-due':
              return dueCount > 0 ? (
                <Pressable
                  key="study-cards-due"
                  onPress={handleStudyCards}
                  accessibilityRole="button"
                  accessibilityLabel={`오늘 복습할 학습 카드 ${dueCount}장`}
                  className="flex-row items-center justify-between bg-bg-secondary dark:bg-bg-d-secondary rounded-xl px-4 py-3.5 mb-6"
                >
                  <View>
                    <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mb-0.5">
                      학습 카드
                    </Text>
                    <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                      오늘 복습할 카드 {dueCount}장
                    </Text>
                  </View>
                  <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">
                    {'복습하기 ›'}
                  </Text>
                </Pressable>
              ) : null;

            case 'recent-history':
              return (
                <View key="recent-history" className="mb-4">
                  <View className="flex-row items-center justify-between mb-3">
                    <Eyebrow>최근 회진</Eyebrow>
                    {recentSessions.length > 0 && (
                      <Pressable
                        onPress={handleViewHistory}
                        accessibilityRole="button"
                        accessibilityLabel="전체 회진 내역"
                      >
                        <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">
                          전체 보기
                        </Text>
                      </Pressable>
                    )}
                  </View>

                  {recentSessions.length > 0 ? (
                    recentSessions.map((session) => (
                      <HistoryRow
                        key={session.id}
                        session={session}
                        patientCount={getPatientsForSession(session.id).length}
                        onPress={handleViewHistory}
                      />
                    ))
                  ) : (
                    <View
                      className="items-center py-10"
                      accessibilityLabel="아직 완료된 회진 기록이 없습니다"
                    >
                      <ClipboardList size={32} color="#8B95A1" />
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mt-3 text-center">
                        아직 완료된 회진 기록이 없습니다
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-1 text-center">
                        회진을 마치면 기록이 쌓입니다
                      </Text>
                    </View>
                  )}
                </View>
              );

            default:
              return null;
          }
        })}
      </ScrollView>

      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
