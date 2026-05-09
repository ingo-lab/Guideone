/**
 * PG02 — OncallWidget
 *
 * Compact card showing today's on-call doctor for a given department.
 * Includes shift badge, phone + paging CTAs, and ±1 day navigation.
 *
 * F120 compliant: no recommendation verbs.
 * No PHI stored or transmitted — phone numbers device-local only.
 */

import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Phone } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import type { DepartmentCode } from '@/data/departmentPresets';
import { DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import type { OncallEntry, Shift } from '@/stores/oncall';
import { todayStr, useOncallStore } from '@/stores/oncall';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SHIFT_LABEL: Record<Shift, string> = {
  day: '주간',
  night: '야간',
  overnight: '24시간',
};

const SHIFT_BADGE_CLASS: Record<Shift, { bg: string; text: string }> = {
  day: { bg: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-700 dark:text-blue-300' },
  night: { bg: 'bg-indigo-100 dark:bg-indigo-900', text: 'text-indigo-700 dark:text-indigo-300' },
  overnight: { bg: 'bg-purple-100 dark:bg-purple-900', text: 'text-purple-700 dark:text-purple-300' },
};

function dateOffsetFromToday(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatDisplayDate(dateStr: string, offsetDays: number): string {
  if (offsetDays === 0) return '오늘';
  if (offsetDays === 1) return '내일';
  if (offsetDays === -1) return '어제';
  // Format as M월 D일
  const [, m, d] = dateStr.split('-');
  return `${parseInt(m, 10)}월 ${parseInt(d, 10)}일`;
}

// ---------------------------------------------------------------------------
// Sub-component: single on-call entry row
// ---------------------------------------------------------------------------

interface EntryRowProps {
  entry: OncallEntry;
}

function EntryRow({ entry }: EntryRowProps) {
  const router = useRouter();
  const badge = SHIFT_BADGE_CLASS[entry.shift];

  function handlePhonePress() {
    if (entry.doctorPhone) {
      const tel = `tel:${entry.doctorPhone.replace(/[^0-9+]/g, '')}`;
      Linking.openURL(tel).catch(() => null);
    }
  }

  function handlePagePress() {
    if (entry.doctorPagingUserId) {
      router.push(`/paging/compose?to=${entry.doctorPagingUserId}` as never);
    }
  }

  return (
    <View className="flex-row items-center py-2 border-b border-bg-tertiary dark:border-bg-d-tertiary last:border-0">
      {/* Shift badge */}
      <View className={`${badge.bg} px-2 py-0.5 rounded mr-3`}>
        <Text className={`${badge.text} text-2xs font-bold`}>
          {SHIFT_LABEL[entry.shift]}
        </Text>
      </View>

      {/* Doctor name + notes */}
      <View className="flex-1 mr-2">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
          accessibilityLabel={`당직 의사: ${entry.doctorName}`}
        >
          {entry.doctorName}
        </Text>
        {entry.notes ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
            {entry.notes}
          </Text>
        ) : null}
      </View>

      {/* CTA buttons */}
      <View className="flex-row gap-2">
        {entry.doctorPhone ? (
          <Pressable
            onPress={handlePhonePress}
            className="bg-green-100 dark:bg-green-900 px-3 py-1.5 rounded-lg active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel={`${entry.doctorName}에게 전화`}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <View className="flex-row items-center gap-1">
              <Phone size={12} color="#16A34A" />
              <Text className="text-green-700 dark:text-green-300 text-2xs font-bold">
                전화
              </Text>
            </View>
          </Pressable>
        ) : null}

        {entry.doctorPagingUserId ? (
          <Pressable
            onPress={handlePagePress}
            className="bg-brand-100 dark:bg-brand-900 px-3 py-1.5 rounded-lg active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel={`${entry.doctorName}에게 페이지`}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Text className="text-brand-700 dark:text-brand-300 text-2xs font-bold">
              페이지
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main OncallWidget
// ---------------------------------------------------------------------------

interface OncallWidgetProps {
  department: DepartmentCode;
  /** If true, renders in a more compact form suitable for home widget */
  compact?: boolean;
}

export function OncallWidget({ department, compact = false }: OncallWidgetProps) {
  const router = useRouter();
  const forDate = useOncallStore((s) => s.forDate);

  const [offsetDays, setOffsetDays] = useState(0);
  const displayDate = dateOffsetFromToday(offsetDays);
  const dateStr = offsetDays === 0 ? todayStr() : displayDate.includes('월') ? dateOffsetFromToday(offsetDays) : dateOffsetFromToday(offsetDays);

  // Compute target date string directly
  const targetDate = dateOffsetFromToday(offsetDays);
  const entries = forDate(department, targetDate);

  const preset = DEPARTMENT_PRESETS[department];
  const deptName = preset?.name_ko ?? department;

  const dateLabel = formatDisplayDate(targetDate, offsetDays);

  function handleSchedulePress() {
    router.push('/oncall' as never);
  }

  return (
    <View
      className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm"
      accessibilityLabel={`${deptName} 당직표`}
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <View className="flex-1">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
            오늘 당직
          </Text>
          <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold mt-0.5">
            {deptName}
          </Text>
        </View>

        {/* Date navigator */}
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => setOffsetDays((d) => d - 1)}
            className="p-1.5 rounded-lg bg-bg-secondary dark:bg-bg-d-elevated active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel="이전 날"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft size={14} color="#6B7280" />
          </Pressable>

          <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs font-semibold min-w-[36px] text-center">
            {dateLabel}
          </Text>

          <Pressable
            onPress={() => setOffsetDays((d) => d + 1)}
            className="p-1.5 rounded-lg bg-bg-secondary dark:bg-bg-d-elevated active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel="다음 날"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronRight size={14} color="#6B7280" />
          </Pressable>
        </View>
      </View>

      {/* Entries */}
      <View className="px-4 py-2">
        {entries.length === 0 ? (
          <View className="py-4 items-center">
            <Text
              className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center"
              accessibilityLabel="당직 일정 없음"
            >
              {dateLabel} 당직 일정이 없습니다
            </Text>
            {!compact ? (
              <Pressable
                onPress={handleSchedulePress}
                className="mt-2 active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="당직표 추가"
              >
                <Text className="text-accent-600 text-xs font-semibold">
                  당직표 추가 →
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          entries.map((entry) => <EntryRow key={entry.id} entry={entry} />)
        )}
      </View>

      {/* Footer link to full schedule (compact mode) */}
      {compact ? (
        <Pressable
          onPress={handleSchedulePress}
          className="flex-row items-center justify-center px-4 pb-3 pt-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="전체 당직표 보기"
        >
          <Text className="text-accent-600 text-xs font-semibold">
            전체 당직표 보기
          </Text>
          <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
        </Pressable>
      ) : null}
    </View>
  );
}
