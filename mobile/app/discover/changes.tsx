/**
 * R166a — 분과 학회 가이드 변경 feed.
 *
 * Route: /discover/changes
 * 진입: profile.tsx 의 "가이드 변경 reference" 행
 *
 * Layout:
 *   - 헤더 (back + 타이틀 "가이드 변경 reference")
 *   - 분과 chip 필터 (9개 분과 + 전체)
 *   - 학회 chip 필터 (학회 목록 + 전체)
 *   - 변경 카드 목록 (publishedDate 내림차순)
 *   - 빈 상태 처리
 *   - F120 DisclaimerFooter
 *
 * F250: summary / scopeTopics 는 명사형 정보 출력만. 액션 동사 없음.
 */

import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, ExternalLink } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DepartmentCode } from '@/data/departmentPresets';
import {
  GUIDELINE_CHANGES,
  getSortedChanges,
  getUniqueSocieties,
  type GuidelineChange,
  type RelevantSegment,
} from '@/data/guidelineChanges';
import type { Segment } from '@/stores/auth';
import { useAuthStore } from '@/stores/auth';
import { useGuidelineChangesReadStore } from '@/stores/guidelineChangesRead';
import { useSettingsStore } from '@/stores/settings';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Segment → RelevantSegment mapping
// ---------------------------------------------------------------------------

/**
 * Maps the auth Segment to the RelevantSegment union used in
 * GuidelineChange.relevantSegments. 'student' has no counterpart — returns null
 * (no "내 관심 분야" badge shown for students).
 */
function toRelevantSegment(seg: Segment | undefined): RelevantSegment | null {
  if (!seg) return null;
  const map: Partial<Record<Segment, RelevantSegment>> = {
    intern: 'intern',
    r1: 'r1',
    r2: 'r2',
    r3: 'r3',
    r4: 'r4',
    fellow: 'attending',
    attending: 'attending',
    researcher: 'researcher',
    private: 'private',
  };
  return map[seg] ?? null;
}

// ---------------------------------------------------------------------------
// Filter chip types
// ---------------------------------------------------------------------------

type DeptFilter = 'all' | DepartmentCode;
type SocietyFilter = 'all' | string;

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

interface ChipProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function Chip({ label, active, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={`px-3 py-1.5 rounded-full mr-2 border ${
        active
          ? 'bg-accent-500 border-accent-500'
          : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      }`}
    >
      <Text
        className={`text-xs font-semibold ${
          active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Department filter chip definitions
// ---------------------------------------------------------------------------

const DEPT_CHIPS: { key: DeptFilter; label: string }[] = [
  { key: 'all', label: '전체 분과' },
  { key: 'im', label: '내과' },
  { key: 'er', label: '응급의학' },
  { key: 'sx', label: '외과' },
  { key: 'anesth', label: '마취과' },
  { key: 'peds', label: '소아과' },
  { key: 'psych', label: '정신과' },
  { key: 'fm', label: '가정의학' },
  { key: 'intern', label: '인턴' },
];

// ---------------------------------------------------------------------------
// Change card
// ---------------------------------------------------------------------------

interface ChangeCardProps {
  entry: GuidelineChange;
  isMySegment: boolean;
  isUnread: boolean;
}

function ChangeCard({ entry, isMySegment, isUnread }: ChangeCardProps) {
  const displayTopics = entry.scopeTopics.slice(0, 3);
  const extraCount = entry.scopeTopics.length - 3;

  return (
    <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 mb-3 shadow-sm">
      {/* Top row: 학회 chip + 분과 chip + "내 관심 분야" badge + "신규" badge */}
      <View className="flex-row items-center flex-wrap gap-2 mb-2">
        <View className="bg-accent-50 dark:bg-accent-900/30 border border-accent-100 dark:border-accent-800 px-2 py-0.5 rounded-full">
          <Text className="text-accent-700 dark:text-accent-300 text-2xs font-bold">
            {entry.society}
          </Text>
        </View>
        <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-full">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
            {entry.departmentKo}
          </Text>
        </View>
        {isMySegment ? (
          <View className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
            <Text className="text-emerald-700 dark:text-emerald-300 text-2xs font-bold">
              내 관심 분야
            </Text>
          </View>
        ) : null}
        {isUnread ? (
          <View className="bg-red-500 px-2 py-0.5 rounded-full">
            <Text className="text-white text-2xs font-bold">신규</Text>
          </View>
        ) : null}
      </View>

      {/* Version label + published date */}
      <View className="flex-row items-baseline justify-between mb-2">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold flex-1 mr-2"
          accessibilityRole="header"
        >
          {entry.versionLabel}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-medium tabular-nums">
          {entry.publishedDate}
        </Text>
      </View>

      {/* Summary */}
      <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5 mb-3">
        {entry.summary}
      </Text>

      {/* Scope topic pills (max 3 visible) */}
      <View className="flex-row flex-wrap gap-1.5 mb-3">
        {displayTopics.map((topic) => (
          <View
            key={topic}
            className="bg-bg-secondary dark:bg-bg-d-tertiary px-2.5 py-1 rounded-lg"
          >
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
              {topic}
            </Text>
          </View>
        ))}
        {extraCount > 0 ? (
          <View className="bg-bg-secondary dark:bg-bg-d-tertiary px-2.5 py-1 rounded-lg">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold">
              +{extraCount}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Source deep link */}
      <Pressable
        onPress={() => Linking.openURL(entry.sourceUrl).catch(() => {})}
        accessibilityRole="link"
        accessibilityLabel={`${entry.versionLabel} 원문 보기`}
        className="flex-row items-center self-start active:opacity-60"
      >
        <ExternalLink size={13} color="#0F7575" strokeWidth={2.2} />
        <Text className="text-accent-600 dark:text-accent-400 text-xs font-semibold ml-1">
          원문 보기
        </Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <View className="items-center justify-center py-20">
      <Text className="text-4xl mb-3" accessibilityElementsHidden>
        📋
      </Text>
      <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mb-1">
        해당 조건의 변경 사항 없음
      </Text>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center px-8">
        다른 분과 또는 학회 필터를 선택해보세요
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function GuidelineChangesScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const userSegment = useAuthStore((s) => s.user?.segment);

  const myRelevantSegment = toRelevantSegment(userSegment);

  const markAllAsRead = useGuidelineChangesReadStore((s) => s.markAllAsRead);
  const isUnreadFn = useGuidelineChangesReadStore((s) => s.isUnread);

  const [deptFilter, setDeptFilter] = useState<DeptFilter>('all');
  const [societyFilter, setSocietyFilter] = useState<SocietyFilter>('all');

  const sorted = useMemo(() => getSortedChanges(), []);
  const societies = useMemo(() => getUniqueSocieties(), []);

  // Mark all visible changes as read when screen mounts
  useEffect(() => {
    markAllAsRead(GUIDELINE_CHANGES.map((c) => c.id));
  }, [markAllAsRead]);

  const filtered = useMemo<GuidelineChange[]>(() => {
    return sorted.filter((entry) => {
      if (deptFilter !== 'all' && entry.department !== deptFilter) return false;
      if (societyFilter !== 'all' && entry.society !== societyFilter) return false;
      return true;
    });
  }, [sorted, deptFilter, societyFilter]);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />

      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="w-9 h-9 items-center justify-center rounded-full active:bg-bg-secondary dark:active:bg-bg-d-tertiary mr-2"
          >
            <ChevronLeft size={22} color="#4E5968" strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold tracking-tight">
              가이드 변경 reference
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
              {GUIDELINE_CHANGES.length}건 · 2024-2025 주요 학회 개정
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerClassName="pb-32"
          showsVerticalScrollIndicator={false}
        >
          {/* 분과 chip row */}
          <View className="pt-4 pb-1">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wide uppercase px-4 mb-2">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-4"
            >
              {DEPT_CHIPS.map((chip) => (
                <Chip
                  key={chip.key}
                  label={chip.label}
                  active={deptFilter === chip.key}
                  onPress={() => setDeptFilter(chip.key)}
                />
              ))}
            </ScrollView>
          </View>

          {/* 학회 chip row */}
          <View className="pt-3 pb-1">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold tracking-wide uppercase px-4 mb-2">
              학회
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-4"
            >
              <Chip
                label="전체 학회"
                active={societyFilter === 'all'}
                onPress={() => setSocietyFilter('all')}
              />
              {societies.map((soc) => (
                <Chip
                  key={soc}
                  label={soc}
                  active={societyFilter === soc}
                  onPress={() => setSocietyFilter(soc)}
                />
              ))}
            </ScrollView>
          </View>

          {/* Result count */}
          <View className="px-4 pt-4 pb-2">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-semibold">
              {filtered.length}건 표시 중
            </Text>
          </View>

          {/* Cards or empty state */}
          <View className="px-4">
            {filtered.length === 0 ? (
              <EmptyState />
            ) : (
              filtered.map((entry) => (
                <ChangeCard
                  key={entry.id}
                  entry={entry}
                  isMySegment={
                    myRelevantSegment !== null &&
                    entry.relevantSegments.includes(myRelevantSegment)
                  }
                  isUnread={isUnreadFn(entry.id)}
                />
              ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120 — DisclaimerFooter required on all clinical screens */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
