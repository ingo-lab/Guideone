/**
 * Round 114 — Screen 07: 회진 종료 + Summary 화면
 * Round 116 — POST /sessions/{id}/end to backend when synced (fire-and-forget).
 *
 * Route: /rounds/end (params: sessionId)
 *
 * Flow:
 *   1. SessionSummaryCard — session stats + incomplete items
 *   2. "이어서 마저 하기" → back to patient list
 *   3. "종료 확인" → session status=completed, navigate home (3s undo)
 *      → background: POST /api/v1/rounds/sessions/{id}/end if synced
 *
 * F120: DisclaimerFooter.
 * F250: No action verbs in button labels.
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useRoundsStore } from '@/features/rounds/store';
import { useRoundsEndSession } from '@/lib/queries/useRoundsSync';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';
import { useSettingsStore } from '@/stores/settings';
import { useStudyCardsStore } from '@/stores/studyCards';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { SessionSummaryCard } from '@/ui/organisms/SessionSummaryCard';

// ---------------------------------------------------------------------------
// Undo toast
// ---------------------------------------------------------------------------

interface UndoToastProps {
  visible: boolean;
  onUndo: () => void;
  countdown: number;
}

function UndoToast({ visible, onUndo, countdown }: UndoToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  return (
    <Animated.View
      style={{ opacity }}
      pointerEvents={visible ? 'auto' : 'none'}
      className="absolute bottom-24 left-4 right-4 flex-row items-center bg-fg-primary dark:bg-fg-d-primary px-4 py-3 rounded-xl shadow-lg"
    >
      <Text className="flex-1 text-sm text-white font-medium">
        회진이 종료되었습니다
      </Text>
      <Pressable
        onPress={onUndo}
        accessibilityRole="button"
        accessibilityLabel="종료 취소"
        className="px-3 py-1.5 bg-white/20 active:bg-white/30 rounded-lg"
      >
        <Text className="text-white text-sm font-bold">취소 ({countdown})</Text>
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RoundsEndScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ sessionId?: string }>();
  const lang = useSettingsStore((s) => s.lang);

  const getSession = useRoundsStore((s) => s.getSession);
  const getActiveSession = useRoundsStore((s) => s.getActiveSession);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);
  const endSession = useRoundsStore((s) => s.endSession);
  // Round 152 — 실제 undo (이전 라운드의 stub 대체)
  const resumeSession = useRoundsStore((s) => s.resumeSession);
  // Round 116: sync state for backend end-session call
  const syncMode = useRoundsStore((s) => s.syncMode);
  const backendSessionId = useRoundsStore((s) => s.backendSessionId);
  const endSessionMutation = useRoundsEndSession();

  const sessionId = params.sessionId ?? getActiveSession()?.id ?? null;
  const session = sessionId ? getSession(sessionId) : null;
  const patients = sessionId ? getPatientsForSession(sessionId) : [];
  const allLookups = patients.flatMap((p) => p.guidelineLookups);

  const [undoVisible, setUndoVisible] = useState(false);
  const [undoCountdown, setUndoCountdown] = useState(3);
  const [confirmed, setConfirmed] = useState(false);
  /** Number of study cards auto-extracted on session end. 0 = not yet extracted. */
  const [studyCardsExtracted, setStudyCardsExtracted] = useState(0);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  // If session already completed (came back from elsewhere), show read-only
  const isCompleted = session?.status === 'completed';

  function handleContinue() {
    router.replace({
      pathname: '/rounds',
      params: { sessionId: sessionId ?? '' },
    });
  }

  function _createRoundsNote() {
    if (!session) return;
    const dateStr = new Date(session.startedAt).toISOString().slice(0, 10);
    const patientCount = patients.length;
    const lookupCount = allLookups.length;

    // Dedupe lookups by guidelineId
    const seenIds = new Set<string>();
    const deduped = allLookups.filter((l) => {
      if (seenIds.has(l.guidelineId)) return false;
      seenIds.add(l.guidelineId);
      return true;
    });

    // Build per-patient lines
    const patientLines = patients.map((p) => {
      const total = p.checklist.length;
      const checked = p.checklist.filter((c) => c.checked).length;
      const bedPart = p.alias ?? '(별칭 없음)';
      return `- ${bedPart}: 체크리스트 ${checked}/${total}`;
    });

    const body =
      `## 회진 요약\n` +
      `- 환자 ${patientCount}명 · 가이드라인 조회 ${lookupCount}건\n` +
      `- 미완 항목: ${incompleteCount}건\n\n` +
      `## 환자별 메모\n` +
      (patientLines.length > 0 ? patientLines.join('\n') : '- (없음)') +
      `\n\n## Follow-up\n- [ ] (회진 후 추가)`;

    useCaseNotesStore.getState().upsert({
      id: newCaseNoteId(),
      title: `회진 기록 — ${dateStr}`,
      body,
      caseType: 'rounds',
      caseAlias: `회진 · ${patientCount}명`,
      links: deduped.map((l) => ({
        kind: 'guideline' as const,
        id: l.guidelineId,
        label: l.guidelineNameKo,
      })),
    });
  }

  function handleConfirmEnd() {
    if (!sessionId || confirmed) return;
    setConfirmed(true);
    // 1. Local end (immediate, synchronous)
    endSession(sessionId);
    // 2. Background: POST /sessions/{id}/end to backend if synced
    if (syncMode === 'network-first' && backendSessionId) {
      void endSessionMutation.mutateAsync({ backendSessionId });
    }
    // 3. Auto-create rounds case note
    _createRoundsNote();
    // 4. R168 — auto-extract study cards (one per patient, fire-and-forget)
    if (session) {
      let extracted = 0;
      const { createFromRoundsPatient } = useStudyCardsStore.getState();
      for (const patient of patients) {
        createFromRoundsPatient(patient, session);
        extracted += 1;
      }
      if (extracted > 0) setStudyCardsExtracted(extracted);
    }
    setUndoVisible(true);
    setUndoCountdown(3);

    // Countdown
    countdownTimer.current = setInterval(() => {
      setUndoCountdown((c) => {
        if (c <= 1) {
          clearInterval(countdownTimer.current!);
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    // Auto-navigate after 3s
    undoTimer.current = setTimeout(() => {
      setUndoVisible(false);
      router.replace('/(tabs)');
    }, 3000);
  }

  /**
   * Round 152 — 실제 undo.
   *
   * 사용자 보고: "회진 모드 종료 등도 제대로 작동하지 않는 것 같네".
   * R114 stub 코멘트 ("Undo not truly implemented") 를 진짜 구현으로 대체.
   *
   * 동작:
   *  1. 타이머 정리 (countdown + auto-navigate)
   *  2. resumeSession(sessionId) → status='active' + endedAt 제거 + activeSessionId 복원
   *  3. UI 상태 reset
   *  4. /rounds 로 navigate (active 세션 재개)
   */
  function handleUndo() {
    if (undoTimer.current) clearTimeout(undoTimer.current);
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    if (sessionId) {
      resumeSession(sessionId);
    }
    setUndoVisible(false);
    setConfirmed(false);
    router.replace({
      pathname: '/rounds',
      params: { sessionId: sessionId ?? '' },
    });
  }

  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
      if (countdownTimer.current) clearInterval(countdownTimer.current);
    };
  }, []);

  if (!session) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center px-8">
        <Text className="text-fg-secondary dark:text-fg-d-secondary text-center mb-4">
          세션 정보를 찾을 수 없습니다.
        </Text>
        <Pressable
          onPress={() => router.replace('/(tabs)')}
          accessibilityRole="button"
          accessibilityLabel="홈으로 이동"
          className="px-6 py-3 bg-accent-500 rounded-xl active:bg-accent-600"
        >
          <Text className="text-white font-bold">홈으로</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const incompleteCount = patients
    .flatMap((p) => p.checklist)
    .filter((item) => !item.checked).length;

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <ScrollView
        contentContainerClassName="pb-40"
        showsVerticalScrollIndicator={false}
      >
        <SessionSummaryCard
          session={session}
          patients={patients}
          lookups={allLookups}
        />
      </ScrollView>

      {/*
        Bottom action bar.
        Round 120 lesson: no border-t above CTAs — DisclaimerFooter renders its
        own separator. Adding border-t here creates a double-line visual stack.
      */}
      {!confirmed && !isCompleted ? (
        <View className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-bg-primary/95 dark:bg-bg-d-primary/95">
          <View className="flex-row gap-x-3">
            <Pressable
              onPress={handleContinue}
              accessibilityRole="button"
              accessibilityLabel="이어서 마저 하기"
              className="flex-1 py-4 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl items-center active:opacity-70"
            >
              <Text className="text-sm font-bold text-fg-primary dark:text-fg-d-primary">
                이어서 마저 하기
              </Text>
            </Pressable>
            <Pressable
              onPress={handleConfirmEnd}
              accessibilityRole="button"
              accessibilityLabel={
                incompleteCount > 0
                  ? `종료 확인 — 미완 항목 ${incompleteCount}건 있음`
                  : '종료 확인'
              }
              className="flex-1 py-4 bg-accent-500 active:bg-accent-600 rounded-2xl items-center"
            >
              <Text className="text-sm font-bold text-white">종료 확인</Text>
            </Pressable>
          </View>
          {incompleteCount > 0 ? (
            <Text className="text-xs text-amber-600 dark:text-amber-400 text-center mt-2">
              미완 항목 {incompleteCount}건이 있습니다
            </Text>
          ) : null}
        </View>
      ) : null}

      {isCompleted ? (
        <View className="absolute bottom-0 left-0 right-0 px-4 pb-8 pt-4 bg-bg-primary/95 dark:bg-bg-d-primary/95">
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            accessibilityRole="button"
            accessibilityLabel="홈으로"
            className="py-4 bg-accent-500 active:bg-accent-600 rounded-2xl items-center"
          >
            <Text className="text-sm font-bold text-white">홈으로</Text>
          </Pressable>
        </View>
      ) : null}

      {/* R168 — 학습 카드 추출 안내 (F250: 정보형 문구, 액션 동사 없음) */}
      {studyCardsExtracted > 0 && confirmed ? (
        <View
          className="absolute bottom-36 left-4 right-4 flex-row items-center gap-x-2 bg-accent-50 dark:bg-accent-900/30 border border-accent-200 dark:border-accent-700 px-4 py-2.5 rounded-xl"
          accessibilityLabel={`학습 카드 ${studyCardsExtracted}개 저장됨`}
        >
          <Text className="text-accent-700 dark:text-accent-300 text-xs font-medium flex-1">
            학습 카드 {studyCardsExtracted}개 저장됨
          </Text>
        </View>
      ) : null}

      {/* Undo toast */}
      <UndoToast
        visible={undoVisible}
        onUndo={handleUndo}
        countdown={undoCountdown}
      />

      <DisclaimerFooter lang={lang} />
    </SafeAreaView>
  );
}
