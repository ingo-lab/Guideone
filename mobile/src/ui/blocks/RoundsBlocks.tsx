/**
 * R169d — 6 신규 회진 대시보드 block renderer 컴포넌트 (Track D).
 *
 * 모두 self-rendering: 데이터 없으면 null 반환 (no empty placeholder).
 * rounds.tsx 의 BLOCK_RENDERERS 레지스트리에서 사용.
 *
 * F250: UI text 명사형. 동사 (처방·투여·권고·시행·진단) 없음.
 * a11y: Pressable + accessibilityRole + accessibilityLabel 명시.
 * 디자인 토큰: NativeWind 클래스만 — hex 금지 (단 lucide color prop 은 예외).
 */

import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookOpen,
  Calculator,
  ListChecks,
  Sparkles,
  UserPlus,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { GUIDELINE_CHANGES } from '@/data/guidelineChanges';
import { matchSymptom } from '@/lib/symptomMatcher';
import { useRoundsStore } from '@/features/rounds/store';
import { useAuthStore } from '@/stores/auth';
import { useGuidelineChangesReadStore } from '@/stores/guidelineChangesRead';
import { useScoreHistoryStore } from '@/stores/scoreHistory';
import { useStudyCardsStore } from '@/stores/studyCards';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// 1. RoundsBlockMissedItems — 활성 세션 환자 진단별 missed items 합계 (R170)
// ---------------------------------------------------------------------------

export function RoundsBlockMissedItems() {
  const router = useRouter();
  const activeSessionId = useRoundsStore((s) => s.activeSessionId);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);

  const missedCount = useMemo(() => {
    if (!activeSessionId) return 0;
    const patients = getPatientsForSession(activeSessionId);
    const itemSet = new Set<string>();
    for (const p of patients) {
      if (!p.diagnosis) continue;
      const matches = matchSymptom(p.diagnosis);
      for (const m of matches) {
        for (const item of m.missedItems ?? []) {
          itemSet.add(`${m.id}::${item.id}`);
        }
      }
    }
    return itemSet.size;
  }, [activeSessionId, getPatientsForSession]);

  if (missedCount === 0) return null;

  return (
    <Pressable
      onPress={() => router.push('/rounds')}
      accessibilityRole="button"
      accessibilityLabel={`놓친 항목 ${missedCount}건 보기`}
      className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl px-4 py-3 mb-4 flex-row items-center active:opacity-80"
    >
      <AlertTriangle size={18} color="#D97706" />
      <View className="flex-1 ml-3">
        <Text className="text-amber-800 dark:text-amber-200 text-sm font-bold">
          {`놓친 항목 ${missedCount}건`}
        </Text>
        <Text className="text-amber-700 dark:text-amber-300 text-xs mt-0.5">
          증상 입력 환자별 가이드 미확인
        </Text>
      </View>
      <Text className="text-amber-700 dark:text-amber-300 text-xs font-semibold">{'›'}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 2. RoundsBlockTodoAggregate — 활성 세션 체크리스트 미완료 합계
// ---------------------------------------------------------------------------

export function RoundsBlockTodoAggregate() {
  const router = useRouter();
  const activeSessionId = useRoundsStore((s) => s.activeSessionId);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);

  const undoneCount = useMemo(() => {
    if (!activeSessionId) return 0;
    const patients = getPatientsForSession(activeSessionId);
    let n = 0;
    for (const p of patients) {
      for (const c of p.checklist) {
        if (!c.checked) n++;
      }
    }
    return n;
  }, [activeSessionId, getPatientsForSession]);

  if (undoneCount === 0) return null;

  return (
    <Pressable
      onPress={() => router.push('/rounds')}
      accessibilityRole="button"
      accessibilityLabel={`TODO 잔량 ${undoneCount}개 보기`}
      className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3 mb-4 flex-row items-center active:opacity-80"
    >
      <ListChecks size={18} color="#4E5968" />
      <View className="flex-1 ml-3">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
          {`TODO 잔량 ${undoneCount}개`}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          미완료 체크리스트
        </Text>
      </View>
      <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 3. RoundsBlockNewAdmits — 최근 24h 추가 환자
// ---------------------------------------------------------------------------

export function RoundsBlockNewAdmits() {
  const router = useRouter();
  const activeSessionId = useRoundsStore((s) => s.activeSessionId);
  const getPatientsForSession = useRoundsStore((s) => s.getPatientsForSession);

  const newCount = useMemo(() => {
    if (!activeSessionId) return 0;
    const cutoff = Date.now() - ONE_DAY_MS;
    const patients = getPatientsForSession(activeSessionId);
    return patients.filter((p) => p.createdAt >= cutoff).length;
  }, [activeSessionId, getPatientsForSession]);

  if (newCount === 0) return null;

  return (
    <Pressable
      onPress={() => router.push('/rounds')}
      accessibilityRole="button"
      accessibilityLabel={`새 입원 ${newCount}명 보기`}
      className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3 mb-4 flex-row items-center active:opacity-80"
    >
      <UserPlus size={18} color="#4E5968" />
      <View className="flex-1 ml-3">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
          {`새 입원 ${newCount}명`}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          최근 24시간 추가
        </Text>
      </View>
      <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 4. RoundsBlockGuidelineChanges — 분과 학회 변경 미확인 (R166)
// ---------------------------------------------------------------------------

export function RoundsBlockGuidelineChanges() {
  const router = useRouter();
  const segment = useAuthStore((s) =>
    s.user && 'segment' in s.user ? s.user.segment : undefined,
  );
  const getUnreadCount = useGuidelineChangesReadStore((s) => s.getUnreadCount);

  const unread = useMemo(
    () => getUnreadCount(GUIDELINE_CHANGES, segment),
    [getUnreadCount, segment],
  );

  if (unread === 0) return null;

  return (
    <Pressable
      onPress={() => router.push('/guidelines')}
      accessibilityRole="button"
      accessibilityLabel={`가이드 변경 ${unread}건 보기`}
      className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3 mb-4 flex-row items-center active:opacity-80"
    >
      <BookOpen size={18} color="#4E5968" />
      <View className="flex-1 ml-3">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
          {`가이드 변경 ${unread}건`}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          분과 학회 최근 변경 미확인
        </Text>
      </View>
      <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// 5. RoundsBlockScoreQuick — 최근 사용 점수 chip row (R165)
// ---------------------------------------------------------------------------

export function RoundsBlockScoreQuick() {
  const router = useRouter();
  const records = useScoreHistoryStore((s) => s.records);

  const recent = useMemo(() => {
    if (records.length === 0) return [];
    return records.slice(0, 3).map((r) => ({
      code: r.scoreCode,
      nameKo: r.scoreNameKo,
      color: r.tierColorHex,
    }));
  }, [records]);

  if (recent.length === 0) return null;

  return (
    <View className="mb-4">
      <View className="flex-row items-center mb-2">
        <Calculator size={14} color="#8B95A1" />
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-1.5 font-semibold uppercase tracking-wider">
          최근 점수
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        {recent.map((r) => (
          <Pressable
            key={r.code}
            onPress={() => router.push('/scores')}
            accessibilityRole="button"
            accessibilityLabel={`${r.nameKo} 점수 보기`}
            className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-full px-3 py-1.5 flex-row items-center active:opacity-70"
          >
            <View
              className="w-2 h-2 rounded-full mr-2"
              style={{ backgroundColor: r.color }}
            />
            <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-semibold">
              {r.nameKo}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// 6. RoundsBlockStudyCardsRecent — 어제 회진 자동 생성 카드 (R168)
// ---------------------------------------------------------------------------

export function RoundsBlockStudyCardsRecent() {
  const router = useRouter();
  const byId = useStudyCardsStore((s) => s.byId);

  const recentCount = useMemo(() => {
    const cutoff = Date.now() - ONE_DAY_MS;
    let n = 0;
    for (const id in byId) {
      if (new Date(byId[id].createdAt).getTime() >= cutoff) n++;
    }
    return n;
  }, [byId]);

  if (recentCount === 0) return null;

  return (
    <Pressable
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      onPress={() => router.push('/(tabs)/notes?filter=study' as any)}
      accessibilityRole="button"
      accessibilityLabel={`어제 회진 카드 ${recentCount}장 보기`}
      className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3 mb-4 flex-row items-center active:opacity-80"
    >
      <Sparkles size={18} color="#4E5968" />
      <View className="flex-1 ml-3">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
          {`어제 회진 카드 ${recentCount}장`}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
          회진 종료 후 자동 생성
        </Text>
      </View>
      <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
    </Pressable>
  );
}
