/**
 * R174 — 외래 탭 (private = 개원의 segment 전용) — 풀 구현.
 *
 * Layout (top → bottom):
 *   1. Header
 *   2. Visit type chips strip (4 type × 오늘 카운트)
 *   3. 오늘 방문 환자 list (visit type chip + alias + chief complaint snippet)
 *   4. 다음 진료 예약 (within 7 days)
 *   5. 팔로우업 진입 (기존 followup screen)
 *   6. 보험 코드 빠른 참조 (category chips + search + result list)
 *   7. F120 disclaimer
 *
 * F250: 모든 UI 텍스트 명사형. 동사 (처방·투여·권고·시행·진단) 사용 X.
 * PHI: store 가 redactPhi 적용 — 화면은 그대로 렌더.
 */

import { useRouter } from 'expo-router';
import {
  CalendarCheck,
  CalendarClock,
  ExternalLink,
  Search,
  Stethoscope,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  type InsuranceCategory,
  INSURANCE_CATEGORIES,
  getCategoryCounts,
  getCodesByCategory,
  searchCodes,
} from '@/data/insuranceCodesKr';
import { useOpdStore } from '@/features/opd/store';
import {
  type OpdVisit,
  type VisitType,
  VISIT_TYPE_COLOR,
  VISIT_TYPES,
} from '@/features/opd/types';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTime(ms: number): string {
  const d = new Date(ms);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
}

function formatDateShort(ms: number): string {
  const d = new Date(ms);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

// ---------------------------------------------------------------------------
// Visit type chip strip
// ---------------------------------------------------------------------------

interface VisitTypeChipProps {
  type: VisitType;
  count: number;
}

function VisitTypeChip({ type, count }: VisitTypeChipProps) {
  return (
    <View
      accessibilityLabel={`${type} ${count}명`}
      className={`flex-1 items-center py-2.5 rounded-xl border ${VISIT_TYPE_COLOR[type]}`}
    >
      <Text className="text-xs font-semibold">{type}</Text>
      <Text className="text-base font-bold mt-0.5">{count}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Visit row
// ---------------------------------------------------------------------------

interface VisitRowProps {
  visit: OpdVisit;
  onPress: (id: string) => void;
  isLast: boolean;
}

function VisitRow({ visit, onPress, isLast }: VisitRowProps) {
  const isCompleted = visit.completedAt !== undefined;
  const isArrived = visit.arrivedAt !== undefined;

  return (
    <Pressable
      onPress={() => onPress(visit.id)}
      accessibilityRole="button"
      accessibilityLabel={`${visit.patientAlias} ${visit.visitType} ${formatTime(visit.scheduledAt)}`}
      className={`flex-row items-center py-3 px-3${
        isLast ? '' : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
      } active:opacity-70`}
    >
      <View className="w-12 items-start">
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs font-mono">
          {formatTime(visit.scheduledAt)}
        </Text>
      </View>
      <View
        className={`px-2 py-0.5 rounded border mr-2 ${VISIT_TYPE_COLOR[visit.visitType]}`}
      >
        <Text className="text-2xs font-bold">{visit.visitType}</Text>
      </View>
      <View className="flex-1">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
          numberOfLines={1}
        >
          {visit.patientAlias}
        </Text>
        {visit.chiefComplaint ? (
          <Text
            className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5"
            numberOfLines={1}
          >
            {visit.chiefComplaint}
          </Text>
        ) : null}
      </View>
      <Text
        className={`text-2xs font-semibold ml-2 ${
          isCompleted
            ? 'text-fg-tertiary dark:text-fg-d-tertiary'
            : isArrived
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-accent-600 dark:text-accent-400'
        }`}
      >
        {isCompleted ? '완료' : isArrived ? '도착' : '대기'}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Insurance code panel
// ---------------------------------------------------------------------------

interface InsuranceCategoryChipProps {
  category: InsuranceCategory | 'all';
  count: number;
  active: boolean;
  onPress: (c: InsuranceCategory | 'all') => void;
}

function InsuranceCategoryChip({ category, count, active, onPress }: InsuranceCategoryChipProps) {
  return (
    <Pressable
      onPress={() => onPress(category)}
      accessibilityRole="button"
      accessibilityLabel={`${category === 'all' ? '전체' : category} ${count}건`}
      className={`px-3 py-1.5 rounded-full border ${
        active
          ? 'bg-accent-500 border-accent-500'
          : 'bg-bg-secondary dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
      } active:opacity-70`}
    >
      <Text
        className={`text-xs font-semibold ${
          active ? 'text-white' : 'text-fg-primary dark:text-fg-d-primary'
        }`}
      >
        {category === 'all' ? '전체' : category} · {count}
      </Text>
    </Pressable>
  );
}

function InsurancePanel() {
  const [category, setCategory] = useState<InsuranceCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const counts = useMemo(() => getCategoryCounts(), []);
  const totalCount = useMemo(
    () => INSURANCE_CATEGORIES.reduce((acc, c) => acc + counts[c], 0),
    [counts],
  );

  const filtered = useMemo(() => {
    const base = category === 'all' ? searchCodes(query) : getCodesByCategory(category);
    if (category === 'all') return base;
    if (query.trim().length === 0) return base;
    const q = query.trim().toLowerCase();
    return base.filter(
      (c) => c.nameKo.toLowerCase().includes(q) || c.code.toLowerCase().startsWith(q),
    );
  }, [category, query]);

  return (
    <View>
      <View className="flex-row flex-wrap gap-2 mb-3">
        <InsuranceCategoryChip
          category="all"
          count={totalCount}
          active={category === 'all'}
          onPress={setCategory}
        />
        {INSURANCE_CATEGORIES.map((c) => (
          <InsuranceCategoryChip
            key={c}
            category={c}
            count={counts[c]}
            active={category === c}
            onPress={setCategory}
          />
        ))}
      </View>

      <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-3 py-2 mb-3">
        <Search size={14} color="#8B95A1" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="코드/명칭 검색 (예: HbA1c, AA100, 당뇨)"
          placeholderTextColor="#8B95A1"
          accessibilityLabel="보험 코드 검색"
          className="flex-1 ml-2 text-sm text-fg-primary dark:text-fg-d-primary"
        />
      </View>

      {filtered.length === 0 ? (
        <View className="py-6 items-center">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">
            검색 결과 없음
          </Text>
        </View>
      ) : (
        <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden">
          {filtered.slice(0, 8).map((c, idx, arr) => (
            <Pressable
              key={c.code}
              onPress={() => Linking.openURL(c.sourceUrl)}
              accessibilityRole="link"
              accessibilityLabel={`${c.code} ${c.nameKo}`}
              className={`px-3 py-3 flex-row items-center active:opacity-70${
                idx === arr.length - 1
                  ? ''
                  : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'
              }`}
            >
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-mono">
                    {c.code}
                  </Text>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                    {c.category}
                    {c.tierKo ? ` · ${c.tierKo}` : ''}
                  </Text>
                </View>
                <Text
                  className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold mt-0.5"
                  numberOfLines={1}
                >
                  {c.nameKo}
                </Text>
                {c.notesKo ? (
                  <Text
                    className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5"
                    numberOfLines={1}
                  >
                    {c.notesKo}
                  </Text>
                ) : null}
              </View>
              <ExternalLink size={14} color="#8B95A1" />
            </Pressable>
          ))}
          {filtered.length > 8 ? (
            <View className="px-3 py-2 border-t border-bg-tertiary dark:border-bg-d-tertiary">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center">
                {filtered.length - 8}건 더 — 검색으로 좁히기
              </Text>
            </View>
          ) : null}
        </View>
      )}

      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 px-1">
        점수·요율 변동 — 정확한 청구는 HIRA 공식 lookup 사용
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function OpdTabScreen() {
  const router = useRouter();

  // Subscribe to the stable `visits` slice (array reference is stable until
  // an action mutates it). Derive selector-equivalent views via useMemo so
  // each render doesn't allocate fresh arrays/objects that trigger Zustand
  // re-render loops.
  const visits = useOpdStore((s) => s.visits);

  const todayVisits = useMemo(() => {
    const now = Date.now();
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    const start = d.getTime();
    d.setHours(23, 59, 59, 999);
    const end = d.getTime();
    return visits
      .filter((v) => v.scheduledAt >= start && v.scheduledAt <= end)
      .sort((a, b) => a.scheduledAt - b.scheduledAt);
  }, [visits]);

  const nextScheduled = useMemo(() => {
    const now = Date.now();
    const horizon = now + 7 * 24 * 60 * 60 * 1000;
    return visits
      .filter(
        (v) =>
          v.nextScheduledAt !== undefined &&
          v.nextScheduledAt >= now &&
          v.nextScheduledAt <= horizon,
      )
      .sort((a, b) => (a.nextScheduledAt ?? 0) - (b.nextScheduledAt ?? 0));
  }, [visits]);

  const countsByType = useMemo(() => {
    const counts: Record<VisitType, number> = {
      초진: 0,
      재진: 0,
      만성관리: 0,
      검사결과: 0,
    };
    for (const v of todayVisits) counts[v.visitType] += 1;
    return counts;
  }, [todayVisits]);

  const handleVisitPress = useCallback((id: string) => {
    const visit = useOpdStore.getState().getById(id);
    if (!visit) return;
    if (visit.completedAt) return;
    if (!visit.arrivedAt) {
      useOpdStore.getState().markArrived(id);
    } else {
      useOpdStore.getState().markCompleted(id);
    }
  }, []);

  const handleFollowup = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    router.push('/profile/followup' as any);
  }, [router]);

  return (
    <SafeAreaView
      className="flex-1 bg-bg-primary dark:bg-bg-d-primary"
      accessibilityLabel="외래 탭"
    >
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 96 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="mb-6">
          <Eyebrow>외래</Eyebrow>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-2xl font-bold"
            accessibilityRole="header"
          >
            외래 모드
          </Text>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-2">
            오늘 방문 · 만성관리 · 보험 코드 참조
          </Text>
        </View>

        {/* Visit type chips */}
        <View className="mb-5">
          <View className="flex-row gap-2">
            {VISIT_TYPES.map((t) => (
              <VisitTypeChip key={t} type={t} count={countsByType[t]} />
            ))}
          </View>
        </View>

        {/* Today's visit list */}
        <View className="mb-6">
          <Eyebrow>오늘 방문</Eyebrow>
          {todayVisits.length === 0 ? (
            <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-6 items-center mt-2">
              <Stethoscope size={24} color="#8B95A1" />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm mt-2 text-center">
                오늘 방문 환자 없음
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-1 text-center">
                EMR 연동 또는 수동 입력 (예정)
              </Text>
            </View>
          ) : (
            <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden mt-2">
              {todayVisits.map((v, idx, arr) => (
                <VisitRow
                  key={v.id}
                  visit={v}
                  onPress={handleVisitPress}
                  isLast={idx === arr.length - 1}
                />
              ))}
            </View>
          )}
        </View>

        {/* Next 7 days */}
        {nextScheduled.length > 0 ? (
          <View className="mb-6">
            <Eyebrow>다음 7일 예약</Eyebrow>
            <View className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-2xl p-3 mt-2">
              {nextScheduled.slice(0, 5).map((v) => (
                <View
                  key={v.id}
                  accessibilityLabel={`${v.patientAlias} ${formatDateShort(v.nextScheduledAt ?? 0)} 예약`}
                  className="flex-row items-center py-1.5"
                >
                  <CalendarClock size={14} color="#D97706" />
                  <Text className="ml-2 text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
                    {formatDateShort(v.nextScheduledAt ?? 0)}
                  </Text>
                  <Text className="ml-3 text-fg-secondary dark:text-fg-d-secondary text-sm">
                    {v.patientAlias}
                  </Text>
                  <View
                    className={`ml-auto px-2 py-0.5 rounded border ${VISIT_TYPE_COLOR[v.visitType]}`}
                  >
                    <Text className="text-2xs font-bold">{v.visitType}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Followup entry */}
        <Pressable
          onPress={handleFollowup}
          accessibilityRole="button"
          accessibilityLabel="팔로우업 환자 목록"
          className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-4 mb-6 flex-row items-center active:opacity-80"
        >
          <CalendarCheck size={20} color="#059669" />
          <View className="flex-1 ml-3">
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              팔로우업 환자
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
              만성질환 정기 방문 관리
            </Text>
          </View>
          <Text className="text-accent-500 dark:text-accent-400 text-xs font-semibold">{'›'}</Text>
        </Pressable>

        {/* Insurance code panel */}
        <View className="mb-6">
          <Eyebrow>보험 코드 빠른 참조</Eyebrow>
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-1 mb-3">
            HIRA 표준 청구 코드 · 검색·분류
          </Text>
          <InsurancePanel />
        </View>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center px-4">
          개원의 segment 전용 · 외래 워크플로
        </Text>
      </ScrollView>
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
