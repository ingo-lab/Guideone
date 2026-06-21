/**
 * /dday — "수련 D-day 카운터" 화면 (idea-collider #12).
 *
 * 수련 라이프사이클의 개인 일정(전문의 시험·학회 초록 마감·로테이션 종료·당직·
 * 휴가 등)까지 남은 일수를 D-7 / D-DAY / D+3 으로 표시. 임박순 정렬.
 *
 * 구성:
 *   - 임박순 목록: 일정마다 D-day 배지(근접도별 색, 디자인 토큰). 미래 먼저, 과거 뒤.
 *   - 추가 폼: 일정 이름(자유 텍스트) + 날짜(연/월/일 숫자 3-field, 신규 dep 없음)
 *     + 분류 칩(시험/학회/로테이션/당직/휴가/기타). 수정·삭제.
 *   - 빈 상태 + PHI 입력 금지 안내 + useSafeBack + DisclaimerFooter(F120).
 *
 * 환자 데이터 아님 — 사용자 본인의 개인 일정. PHI 0:
 *   - label 은 추가/수정 시 store 의 looksLikePhi 가드 → 감지 시 차단 + 안내.
 *   - 날짜는 isValidYmd 통과분만 저장.
 * SaMD 비접촉: 달력/카운터. F250: 모든 라벨 명사형(일정·남은 일수·D-day·분류).
 *
 * 루프 안전: `events` 셀렉터는 add/edit/remove 시점에만 새 배열 참조 → 안정적.
 */

import { Stack } from 'expo-router';
import {
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  daysUntil,
  formatDday,
  isValidYmd,
  sortEventsByUpcoming,
} from '@/features/dday/ddayCalc';
import { t } from '@/i18n/strings';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import { useDdayEventsStore, type DdayEvent } from '@/stores/ddayEvents';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

const BRAND = '#0F7575';

/**
 * 일정 분류 칩(명사형). 값은 store 에 저장되는 canonical 한국어 — 표시만 i18n.
 * 저장 값을 바꾸면 기존 기록과 desync 되므로 한국어 canonical 유지.
 */
const DDAY_CATEGORIES = ['시험', '학회', '로테이션', '당직', '휴가', '기타'] as const;

/** canonical 분류 값 → i18n 표시 키. 표시 전용(저장 값 불변). */
const DDAY_CATEGORY_LABEL_KEYS: Record<string, string> = {
  시험: 'dday.cat.exam',
  학회: 'dday.cat.conference',
  로테이션: 'dday.cat.rotation',
  당직: 'dday.cat.oncall',
  휴가: 'dday.cat.leave',
  기타: 'dday.cat.other',
};

/** 분류 canonical 값의 현지화 라벨. 미매핑 시 원본 값 반환. */
function categoryLabel(lang: Lang, category: string): string {
  const key = DDAY_CATEGORY_LABEL_KEYS[category];
  return key ? t(lang, key) : category;
}

/**
 * D-day 배지 근접도별 색(디자인 토큰 hex).
 *   - 오늘/임박(≤7일): danger-600   — 가장 강조
 *   - 30일 이내      : warning-600
 *   - 그 외 미래      : brand-500
 *   - 과거           : fg-tertiary  — 흐리게
 *   - 잘못된 날짜      : fg-tertiary
 */
function ddayColor(days: number | null): string {
  if (days === null) return '#8B95A1'; // fg-tertiary
  if (days < 0) return '#8B95A1'; // 과거 — fg-tertiary
  if (days <= 7) return '#DC2626'; // danger-600
  if (days <= 30) return '#D97706'; // warning-600
  return BRAND; // brand-500
}

/** D-day 배지의 옅은 배경색(색상 hex + 투명도). */
function ddayBgColor(days: number | null): string {
  return `${ddayColor(days)}14`; // ~8% alpha
}

/** 두 자리 zero-pad. */
function pad2(n: string): string {
  return n.padStart(2, '0');
}

export default function DdayScreen() {
  const onBack = useSafeBack();
  const lang = useSettingsStore((s) => s.lang);

  // 루프 안전: primitive 배열 참조 / 안정 메서드.
  const events = useDdayEventsStore((s) => s.events);
  const add = useDdayEventsStore((s) => s.add);
  const edit = useDdayEventsStore((s) => s.edit);
  const remove = useDdayEventsStore((s) => s.remove);

  const now = Date.now();
  const sorted = useMemo(() => sortEventsByUpcoming(events, now), [events, now]);

  // 추가/수정 폼 상태.
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [category, setCategory] = useState<string>(DDAY_CATEGORIES[0]);
  const [phiBlocked, setPhiBlocked] = useState(false);

  const composedYmd = `${year.padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
  const dateReady = year.length === 4 && month.length >= 1 && day.length >= 1;
  const dateValid = dateReady && isValidYmd(composedYmd);
  const labelReady = label.trim().length > 0;
  const canSubmit = labelReady && dateValid;

  function resetForm() {
    setEditingId(null);
    setLabel('');
    setYear('');
    setMonth('');
    setDay('');
    setCategory(DDAY_CATEGORIES[0]);
    setPhiBlocked(false);
  }

  function onSubmit() {
    if (!canSubmit) return;
    const ok = editingId
      ? edit(editingId, label, composedYmd, category)
      : add(label, composedYmd, category);
    if (!ok) {
      // store 가 거부 — PHI label 가능성 안내(날짜는 dateValid 로 이미 통과).
      setPhiBlocked(true);
      return;
    }
    resetForm();
  }

  function onStartEdit(event: DdayEvent) {
    setEditingId(event.id);
    setLabel(event.label);
    setYear(event.dateYmd.slice(0, 4));
    setMonth(String(Number(event.dateYmd.slice(5, 7))));
    setDay(String(Number(event.dateYmd.slice(8, 10))));
    setCategory(event.category);
    setPhiBlocked(false);
  }

  const total = events.length;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable
            onPress={onBack}
            hitSlop={ICON_HIT_SLOP}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'a11y.back')}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
            {t(lang, 'dday.title')}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Title block */}
          <View className="px-5 pt-1 pb-2">
            <View className="flex-row items-center mb-2">
              <CalendarClock size={12} color={BRAND} strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                {t(lang, 'dday.eyebrow')}
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              {t(lang, 'dday.title')}
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              {t(lang, 'dday.subtitle')}
            </Text>
          </View>

          {/* 추가/수정 폼 */}
          <View className="mx-5 mt-2 bg-white dark:bg-bg-d-secondary border border-brand-100 dark:border-bg-d-tertiary rounded-2xl p-4 shadow-sm">
            <View className="flex-row items-center mb-3">
              <View className="w-7 h-7 rounded-lg bg-brand-50 items-center justify-center mr-2.5">
                <Plus size={16} color={BRAND} strokeWidth={2.6} />
              </View>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold flex-1">
                {editingId ? t(lang, 'dday.formEdit') : t(lang, 'dday.formAdd')}
              </Text>
              {editingId ? (
                <Pressable
                  onPress={resetForm}
                  hitSlop={ICON_HIT_SLOP}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'dday.cancelEdit')}
                  className="p-1 active:opacity-60"
                >
                  <X size={18} color="#8B95A1" strokeWidth={2.4} />
                </Pressable>
              ) : null}
            </View>

            {/* 일정 이름 */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-1.5">
              {t(lang, 'dday.labelField')}
            </Text>
            <TextInput
              value={label}
              onChangeText={(v) => {
                setLabel(v);
                if (phiBlocked) setPhiBlocked(false);
              }}
              placeholder={t(lang, 'dday.labelPlaceholder')}
              placeholderTextColor={fg.tertiary}
              className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm"
              accessibilityLabel={t(lang, 'dday.labelA11y')}
              maxLength={60}
            />

            {/* 날짜 (연/월/일 숫자 3-field, 신규 dep 없음) */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-4 mb-1.5">
              {t(lang, 'dday.dateField')}
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-[1.4]">
                <TextInput
                  value={year}
                  onChangeText={(v) => setYear(v.replace(/[^0-9]/g, '').slice(0, 4))}
                  placeholder={t(lang, 'dday.yearPlaceholder')}
                  placeholderTextColor={fg.tertiary}
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel={t(lang, 'dday.yearA11y')}
                  maxLength={4}
                />
              </View>
              <View className="flex-1">
                <TextInput
                  value={month}
                  onChangeText={(v) => setMonth(v.replace(/[^0-9]/g, '').slice(0, 2))}
                  placeholder={t(lang, 'dday.monthPlaceholder')}
                  placeholderTextColor={fg.tertiary}
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel={t(lang, 'dday.monthA11y')}
                  maxLength={2}
                />
              </View>
              <View className="flex-1">
                <TextInput
                  value={day}
                  onChangeText={(v) => setDay(v.replace(/[^0-9]/g, '').slice(0, 2))}
                  placeholder={t(lang, 'dday.dayPlaceholder')}
                  placeholderTextColor={fg.tertiary}
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel={t(lang, 'dday.dayA11y')}
                  maxLength={2}
                />
              </View>
            </View>
            {dateReady && !dateValid ? (
              <Text
                className="text-danger-600 text-2xs mt-1.5"
                accessibilityLiveRegion="polite"
              >
                {t(lang, 'dday.dateInvalid')}
              </Text>
            ) : null}

            {/* 분류 칩 */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-4 mb-2">
              {t(lang, 'dday.categoryField')}
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {DDAY_CATEGORIES.map((cat) => {
                const active = category === cat;
                const catLabel = categoryLabel(lang, cat);
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    hitSlop={{ top: 11, bottom: 11, left: 4, right: 4 }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={t(lang, 'dday.categoryChipA11y').replace('{cat}', catLabel)}
                    className={`rounded-full px-3.5 py-1.5 border ${
                      active
                        ? 'bg-brand-50 border-brand-300'
                        : 'bg-bg-secondary dark:bg-bg-d-tertiary border-bg-tertiary dark:border-bg-d-tertiary'
                    } active:opacity-70`}
                  >
                    <Text
                      className={`text-2xs font-bold ${
                        active ? 'text-brand-700' : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {catLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* PHI 차단 안내 */}
            {phiBlocked ? (
              <View
                className="mt-3 bg-danger-50 border border-danger-100 rounded-xl px-3 py-2.5"
                accessibilityLiveRegion="polite"
              >
                <Text className="text-danger-700 text-2xs font-bold leading-4">
                  {t(lang, 'dday.phiBlocked')}
                </Text>
              </View>
            ) : null}

            {/* PHI 정적 안내(항상 노출) */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 leading-4">
              {t(lang, 'dday.phiNotice')}
            </Text>

            {/* 제출 */}
            <Pressable
              onPress={onSubmit}
              disabled={!canSubmit}
              accessibilityRole="button"
              accessibilityLabel={editingId ? t(lang, 'dday.submitSaveA11y') : t(lang, 'dday.submitAddA11y')}
              accessibilityState={{ disabled: !canSubmit }}
              className={`mt-4 rounded-xl py-3.5 flex-row items-center justify-center ${
                canSubmit ? 'bg-brand-500 active:opacity-80' : 'bg-bg-tertiary dark:bg-bg-d-tertiary'
              }`}
            >
              <Text
                className={`text-base font-extrabold ${
                  canSubmit ? 'text-white' : 'text-fg-tertiary dark:text-fg-d-tertiary'
                }`}
              >
                {editingId ? t(lang, 'dday.submitSave') : t(lang, 'dday.submitAdd')}
              </Text>
            </Pressable>
          </View>

          {/* 목록 */}
          {total === 0 ? (
            <View className="mx-5 mt-6 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <CalendarDays size={28} color="#8B95A1" strokeWidth={1.8} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold mt-3">
                {t(lang, 'dday.emptyTitle')}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center leading-5">
                {t(lang, 'dday.emptyBody')}
              </Text>
            </View>
          ) : (
            <View className="mt-6 px-5">
              <View className="flex-row items-center mb-3">
                <CalendarClock size={13} color={BRAND} strokeWidth={2.2} />
                <View className="ml-1.5">
                  <Eyebrow color={BRAND}>{t(lang, 'dday.listHeader')}</Eyebrow>
                </View>
              </View>
              <View className="gap-3">
                {sorted.map((event) => {
                  const days = daysUntil(event.dateYmd, now);
                  const color = ddayColor(days);
                  const isEditing = editingId === event.id;
                  return (
                    <View
                      key={event.id}
                      className={`bg-white dark:bg-bg-d-secondary border rounded-2xl px-4 py-3.5 flex-row items-center shadow-sm ${
                        isEditing
                          ? 'border-brand-300'
                          : 'border-bg-tertiary dark:border-bg-d-tertiary'
                      }`}
                    >
                      {/* D-day 배지 — 값은 아래 묶음 라벨에 포함(중복 낭독 방지) */}
                      <View
                        style={{ backgroundColor: ddayBgColor(days) }}
                        className="rounded-xl px-3 py-2 items-center justify-center min-w-[64px]"
                        importantForAccessibility="no-hide-descendants"
                      >
                        <Text
                          style={{ color }}
                          className="text-base font-extrabold tabular-nums"
                        >
                          {days === null ? '—' : formatDday(days)}
                        </Text>
                      </View>

                      {/* 내용 — 배지·이름·분류·날짜를 한 묶음으로 낭독 */}
                      <View
                        className="flex-1 ml-3.5"
                        accessible
                        accessibilityLabel={`${event.label}, ${categoryLabel(lang, event.category)}, ${event.dateYmd}, ${
                          days === null ? t(lang, 'dday.dateUnset') : formatDday(days)
                        }`}
                      >
                        <Text
                          className="text-fg-primary dark:text-fg-d-primary text-sm font-bold"
                          numberOfLines={1}
                        >
                          {event.label}
                        </Text>
                        <View className="flex-row items-center mt-1">
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mr-2">
                            {categoryLabel(lang, event.category)}
                          </Text>
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs tabular-nums">
                            {event.dateYmd}
                          </Text>
                        </View>
                      </View>

                      {/* 수정 */}
                      <Pressable
                        onPress={() => onStartEdit(event)}
                        hitSlop={ICON_HIT_SLOP}
                        accessibilityRole="button"
                        accessibilityLabel={t(lang, 'dday.editA11y').replace('{label}', event.label)}
                        className="p-2 active:opacity-60"
                      >
                        <Pencil size={16} color="#8B95A1" strokeWidth={2.2} />
                      </Pressable>
                      {/* 삭제 */}
                      <Pressable
                        onPress={() => {
                          remove(event.id);
                          if (editingId === event.id) resetForm();
                        }}
                        hitSlop={ICON_HIT_SLOP}
                        accessibilityRole="button"
                        accessibilityLabel={t(lang, 'dday.deleteA11y').replace('{label}', event.label)}
                        className="p-2 active:opacity-60"
                      >
                        <Trash2 size={16} color="#8B95A1" strokeWidth={2.2} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

        {/* F120 — Disclaimer footer */}
        <DisclaimerFooter lang={lang} />
      </SafeAreaView>
    </View>
  );
}
