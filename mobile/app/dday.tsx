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
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  daysUntil,
  formatDday,
  isValidYmd,
  sortEventsByUpcoming,
} from '@/features/dday/ddayCalc';
import { useSafeBack } from '@/lib/useSafeBack';
import { ICON_HIT_SLOP } from '@/theme/spacing';
import { useSettingsStore } from '@/stores/settings';
import { useDdayEventsStore, type DdayEvent } from '@/stores/ddayEvents';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

const BRAND = '#0F7575';

/** 일정 분류 칩(명사형). */
const DDAY_CATEGORIES = ['시험', '학회', '로테이션', '당직', '휴가', '기타'] as const;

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
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1">
            수련 D-day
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
                수련 일정 카운터
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              수련 D-day
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1.5 leading-5">
              전문의 시험·학회 초록 마감·로테이션 종료·당직·휴가까지 남은 일수를 한눈에.
              가장 임박한 일정이 위로 정렬됩니다.
            </Text>
          </View>

          {/* 추가/수정 폼 */}
          <View className="mx-5 mt-2 bg-white dark:bg-bg-d-secondary border border-brand-100 dark:border-bg-d-tertiary rounded-2xl p-4 shadow-sm">
            <View className="flex-row items-center mb-3">
              <View className="w-7 h-7 rounded-lg bg-brand-50 items-center justify-center mr-2.5">
                <Plus size={16} color={BRAND} strokeWidth={2.6} />
              </View>
              <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold flex-1">
                {editingId ? '일정 수정' : '일정 추가'}
              </Text>
              {editingId ? (
                <Pressable
                  onPress={resetForm}
                  hitSlop={ICON_HIT_SLOP}
                  accessibilityRole="button"
                  accessibilityLabel="수정 취소"
                  className="p-1 active:opacity-60"
                >
                  <X size={18} color="#8B95A1" strokeWidth={2.4} />
                </Pressable>
              ) : null}
            </View>

            {/* 일정 이름 */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mb-1.5">
              일정 이름
            </Text>
            <TextInput
              value={label}
              onChangeText={(v) => {
                setLabel(v);
                if (phiBlocked) setPhiBlocked(false);
              }}
              placeholder="예: 전문의 시험, 학회 초록 마감"
              placeholderTextColor="#8B95A1"
              className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm"
              accessibilityLabel="일정 이름 입력"
              maxLength={60}
            />

            {/* 날짜 (연/월/일 숫자 3-field, 신규 dep 없음) */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-4 mb-1.5">
              날짜
            </Text>
            <View className="flex-row items-center gap-2">
              <View className="flex-[1.4]">
                <TextInput
                  value={year}
                  onChangeText={(v) => setYear(v.replace(/[^0-9]/g, '').slice(0, 4))}
                  placeholder="연 (YYYY)"
                  placeholderTextColor="#8B95A1"
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel="연도 입력"
                  maxLength={4}
                />
              </View>
              <View className="flex-1">
                <TextInput
                  value={month}
                  onChangeText={(v) => setMonth(v.replace(/[^0-9]/g, '').slice(0, 2))}
                  placeholder="월"
                  placeholderTextColor="#8B95A1"
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel="월 입력"
                  maxLength={2}
                />
              </View>
              <View className="flex-1">
                <TextInput
                  value={day}
                  onChangeText={(v) => setDay(v.replace(/[^0-9]/g, '').slice(0, 2))}
                  placeholder="일"
                  placeholderTextColor="#8B95A1"
                  keyboardType="number-pad"
                  className="bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm tabular-nums"
                  accessibilityLabel="일 입력"
                  maxLength={2}
                />
              </View>
            </View>
            {dateReady && !dateValid ? (
              <Text
                className="text-danger-600 text-2xs mt-1.5"
                accessibilityLiveRegion="polite"
              >
                날짜 형식이 올바르지 않습니다 (예: 2026 / 9 / 1).
              </Text>
            ) : null}

            {/* 분류 칩 */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold mt-4 mb-2">
              분류
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {DDAY_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setCategory(cat)}
                    hitSlop={{ top: 11, bottom: 11, left: 4, right: 4 }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`분류 ${cat}`}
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
                      {cat}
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
                  환자 식별정보로 보이는 텍스트는 저장되지 않습니다. 일정 이름에서 환자
                  성명·번호 등을 빼고 다시 입력해 주세요.
                </Text>
              </View>
            ) : null}

            {/* PHI 정적 안내(항상 노출) */}
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-3 leading-4">
              환자 식별정보 입력 금지 — 본인 일정 이름만. 환자 성명·번호 등은 저장되지 않습니다.
            </Text>

            {/* 제출 */}
            <Pressable
              onPress={onSubmit}
              disabled={!canSubmit}
              accessibilityRole="button"
              accessibilityLabel={editingId ? '일정 수정 저장' : '일정 추가'}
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
                {editingId ? '저장' : '추가'}
              </Text>
            </Pressable>
          </View>

          {/* 목록 */}
          {total === 0 ? (
            <View className="mx-5 mt-6 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-8 items-center">
              <CalendarDays size={28} color="#8B95A1" strokeWidth={1.8} />
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold mt-3">
                아직 등록된 일정이 없습니다
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-2 text-center leading-5">
                전문의 시험·학회 마감·로테이션 종료·당직·휴가 등 본인 일정을 추가하면 남은
                일수가 D-day 로 정렬됩니다.
              </Text>
            </View>
          ) : (
            <View className="mt-6 px-5">
              <View className="flex-row items-center mb-3">
                <CalendarClock size={13} color={BRAND} strokeWidth={2.2} />
                <View className="ml-1.5">
                  <Eyebrow color={BRAND}>임박순 일정</Eyebrow>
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
                        accessibilityLabel={`${event.label}, ${event.category}, ${event.dateYmd}, ${
                          days === null ? '날짜 미정' : formatDday(days)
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
                            {event.category}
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
                        accessibilityLabel={`${event.label} 수정`}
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
                        accessibilityLabel={`${event.label} 삭제`}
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
