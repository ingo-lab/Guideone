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
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import type { OncallEntry, Shift } from '@/stores/oncall';
import { useOncallStore } from '@/stores/oncall';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SHIFT_I18N_KEY: Record<Shift, string> = {
  day: 'oncall.shift.day',
  night: 'oncall.shift.night',
  overnight: 'oncall.shift.overnight',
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

function formatDisplayDate(dateStr: string, offsetDays: number, lang: Lang): string {
  if (offsetDays === 0) return t(lang, 'oncall.date.today');
  if (offsetDays === 1) return t(lang, 'oncall.date.tomorrow');
  if (offsetDays === -1) return t(lang, 'oncall.date.yesterday');
  // Format as M월 D일 (ko) / M/D (en)
  const [, m, d] = dateStr.split('-');
  return t(lang, 'oncall.date.monthDay')
    .replace('{m}', String(parseInt(m, 10)))
    .replace('{d}', String(parseInt(d, 10)));
}

// ---------------------------------------------------------------------------
// Sub-component: single on-call entry row
// ---------------------------------------------------------------------------

interface EntryRowProps {
  entry: OncallEntry;
  lang: Lang;
}

function EntryRow({ entry, lang }: EntryRowProps) {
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
          {t(lang, SHIFT_I18N_KEY[entry.shift])}
        </Text>
      </View>

      {/* Doctor name + notes */}
      <View className="flex-1 mr-2">
        <Text
          className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold"
          accessibilityLabel={t(lang, 'oncall.a11yDoctor').replace('{name}', entry.doctorName)}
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
            accessibilityLabel={t(lang, 'oncall.a11yPhone').replace('{name}', entry.doctorName)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <View className="flex-row items-center gap-1">
              <Phone size={12} color="#16A34A" />
              <Text className="text-green-700 dark:text-green-300 text-2xs font-bold">
                {t(lang, 'oncall.phone')}
              </Text>
            </View>
          </Pressable>
        ) : null}

        {entry.doctorPagingUserId ? (
          <Pressable
            onPress={handlePagePress}
            className="bg-brand-100 dark:bg-brand-900 px-3 py-1.5 rounded-lg active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'oncall.a11yPage').replace('{name}', entry.doctorName)}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Text className="text-brand-700 dark:text-brand-300 text-2xs font-bold">
              {t(lang, 'oncall.page')}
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
  const lang = useSettingsStore((s) => s.lang);
  const forDate = useOncallStore((s) => s.forDate);

  const [offsetDays, setOffsetDays] = useState(0);

  // Compute target date string directly
  const targetDate = dateOffsetFromToday(offsetDays);
  const entries = forDate(department, targetDate);

  const preset = DEPARTMENT_PRESETS[department];
  const deptName = preset?.name_ko ?? department;

  const dateLabel = formatDisplayDate(targetDate, offsetDays, lang);

  function handleSchedulePress() {
    router.push('/oncall' as never);
  }

  return (
    <View
      className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm"
      accessibilityLabel={t(lang, 'oncall.a11yWidget').replace('{dept}', deptName)}
    >
      {/* Header */}
      <View className="flex-row items-center px-4 pt-4 pb-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <View className="flex-1">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
            {t(lang, 'oncall.eyebrow')}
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
            accessibilityLabel={t(lang, 'oncall.a11yPrevDay')}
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
            accessibilityLabel={t(lang, 'oncall.a11yNextDay')}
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
              accessibilityLabel={t(lang, 'oncall.a11yEmpty')}
            >
              {t(lang, 'oncall.empty').replace('{date}', dateLabel)}
            </Text>
            {!compact ? (
              <Pressable
                onPress={handleSchedulePress}
                className="mt-2 active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'oncall.a11yAddSchedule')}
              >
                <Text className="text-accent-600 text-xs font-semibold">
                  {t(lang, 'oncall.addSchedule')}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          entries.map((entry) => <EntryRow key={entry.id} entry={entry} lang={lang} />)
        )}
      </View>

      {/* Footer link to full schedule (compact mode) */}
      {compact ? (
        <Pressable
          onPress={handleSchedulePress}
          className="flex-row items-center justify-center px-4 pb-3 pt-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel={t(lang, 'oncall.a11yViewAll')}
        >
          <Text className="text-accent-600 text-xs font-semibold">
            {t(lang, 'oncall.viewAll')}
          </Text>
          <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
        </Pressable>
      ) : null}
    </View>
  );
}
