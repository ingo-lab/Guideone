/**
 * PG02 — 당직표 화면
 *
 * Full weekly schedule view with department picker, 7-day grid,
 * CSV import, and single-entry add form.
 *
 * F120 DisclaimerFooter required (F350 lint rule).
 * No recommendation verbs (F350 ESLint).
 */

import { useRouter } from 'expo-router';
import { ChevronLeft, Plus, Upload } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DepartmentCode } from '@/data/departmentPresets';
import { ALL_DEPARTMENT_CODES, DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import type { OncallEntry, Shift } from '@/stores/oncall';
import { distinctDoctorNames, todayStr, useOncallStore } from '@/stores/oncall';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

const SHIFT_LABEL: Record<Shift, string> = {
  day: '주간',
  night: '야간',
  overnight: '24시간',
};

const SHIFT_BADGE_BG: Record<Shift, string> = {
  day: 'bg-blue-100',
  night: 'bg-indigo-100',
  overnight: 'bg-purple-100',
};

const SHIFT_BADGE_TEXT: Record<Shift, string> = {
  day: 'text-blue-700',
  night: 'text-indigo-700',
  overnight: 'text-purple-700',
};

// ---------------------------------------------------------------------------
// Date helpers
// ---------------------------------------------------------------------------

function dateOffsetStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatShortDate(dateStr: string): string {
  const [, m, d] = dateStr.split('-');
  return `${parseInt(m, 10)}/${parseInt(d, 10)}`;
}

function formatDayOfWeek(dateStr: string): string {
  const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const d = new Date(dateStr + 'T00:00:00');
  return DAYS[d.getDay()];
}

// ---------------------------------------------------------------------------
// Cell detail modal
// ---------------------------------------------------------------------------

interface DetailModalProps {
  entries: OncallEntry[];
  dateStr: string;
  onClose: () => void;
  onRemove: (id: string) => void;
}

function DetailModal({ entries, dateStr, onClose, onRemove }: DetailModalProps) {
  const [, m, d] = dateStr.split('-');
  const dateLabel = `${parseInt(m, 10)}월 ${parseInt(d, 10)}일`;

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/40 justify-end">
        <View className="bg-white dark:bg-bg-d-secondary rounded-t-3xl p-5 pb-10">
          <Text className="text-fg-primary dark:text-fg-d-primary text-base font-bold mb-4">
            {dateLabel} 당직
          </Text>
          <ScrollView style={{ maxHeight: 320 }}>
            {entries.length === 0 ? (
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center py-6">
                당직 일정 없음
              </Text>
            ) : (
              entries.map((entry) => (
                <View
                  key={entry.id}
                  className="flex-row items-start py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary"
                >
                  <View className={`${SHIFT_BADGE_BG[entry.shift]} px-2 py-0.5 rounded mr-3 mt-0.5`}>
                    <Text className={`${SHIFT_BADGE_TEXT[entry.shift]} text-2xs font-bold`}>
                      {SHIFT_LABEL[entry.shift]}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-fg-primary dark:text-fg-d-primary font-semibold text-sm">
                      {entry.doctorName}
                    </Text>
                    {entry.doctorPhone ? (
                      <Pressable
                        onPress={() =>
                          Linking.openURL(`tel:${entry.doctorPhone!.replace(/[^0-9+]/g, '')}`).catch(
                            () => null,
                          )
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`${entry.doctorName}에게 전화`}
                      >
                        <Text className="text-accent-600 text-xs mt-0.5">
                          {entry.doctorPhone}
                        </Text>
                      </Pressable>
                    ) : null}
                    {entry.notes ? (
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {entry.notes}
                      </Text>
                    ) : null}
                  </View>
                  <Pressable
                    onPress={() => {
                      Alert.alert('삭제', '이 당직 항목을 삭제하시겠습니까?', [
                        { text: '취소', style: 'cancel' },
                        {
                          text: '삭제',
                          style: 'destructive',
                          onPress: () => onRemove(entry.id),
                        },
                      ]);
                    }}
                    className="px-2 py-1 active:opacity-70"
                    accessibilityRole="button"
                    accessibilityLabel="삭제"
                  >
                    <Text className="text-red-500 text-xs font-semibold">삭제</Text>
                  </Pressable>
                </View>
              ))
            )}
          </ScrollView>
          <Pressable
            onPress={onClose}
            className="mt-5 py-3 items-center bg-bg-secondary dark:bg-bg-d-elevated rounded-2xl active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel="닫기"
          >
            <Text className="text-fg-secondary dark:text-fg-d-secondary font-semibold">닫기</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Week grid
// ---------------------------------------------------------------------------

interface WeekGridProps {
  department: DepartmentCode;
}

function WeekGrid({ department }: WeekGridProps) {
  const forDate = useOncallStore((s) => s.forDate);
  const today = todayStr();

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const remove = useOncallStore((s) => s.remove);

  const dates = Array.from({ length: 7 }, (_, i) => dateOffsetStr(i));

  function handleCellPress(date: string) {
    setSelectedDate(date);
    setDetailOpen(true);
  }

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
        <View className="flex-row gap-2 px-5">
          {dates.map((date) => {
            const entries = forDate(department, date);
            const isToday = date === today;

            return (
              <Pressable
                key={date}
                onPress={() => handleCellPress(date)}
                className={[
                  'rounded-2xl p-3 min-w-[88px] border active:opacity-80',
                  isToday
                    ? 'bg-accent-50 dark:bg-accent-900/30 border-accent-200 dark:border-accent-700'
                    : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary',
                ].join(' ')}
                accessibilityRole="button"
                accessibilityLabel={`${formatShortDate(date)} 당직${entries.length > 0 ? `, ${entries.length}명` : ', 없음'}`}
              >
                {/* Date header */}
                <View className="flex-row items-baseline justify-between mb-2">
                  <Text
                    className={`text-xs font-bold ${isToday ? 'text-accent-700 dark:text-accent-300' : 'text-fg-tertiary dark:text-fg-d-tertiary'}`}
                  >
                    {formatShortDate(date)}
                  </Text>
                  <Text
                    className={`text-2xs ${isToday ? 'text-accent-600 dark:text-accent-400 font-bold' : 'text-fg-tertiary dark:text-fg-d-tertiary'}`}
                  >
                    {isToday ? '오늘' : formatDayOfWeek(date)}
                  </Text>
                </View>

                {/* Entry chips */}
                {entries.length === 0 ? (
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">-</Text>
                ) : (
                  entries.slice(0, 3).map((entry) => (
                    <View key={entry.id} className={`${SHIFT_BADGE_BG[entry.shift]} rounded px-1.5 py-0.5 mb-1`}>
                      <Text className={`${SHIFT_BADGE_TEXT[entry.shift]} text-2xs font-semibold`} numberOfLines={1}>
                        {SHIFT_LABEL[entry.shift]} {entry.doctorName}
                      </Text>
                    </View>
                  ))
                )}
                {entries.length > 3 ? (
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                    +{entries.length - 3}
                  </Text>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {detailOpen && selectedDate ? (
        <DetailModal
          entries={forDate(department, selectedDate)}
          dateStr={selectedDate}
          onClose={() => setDetailOpen(false)}
          onRemove={(id) => {
            remove(id);
          }}
        />
      ) : null}
    </>
  );
}

// ---------------------------------------------------------------------------
// Department picker
// ---------------------------------------------------------------------------

interface DeptPickerProps {
  value: DepartmentCode;
  onChange: (v: DepartmentCode) => void;
}

function DeptPicker({ value, onChange }: DeptPickerProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-5"
      contentContainerStyle={{ gap: 8 }}
    >
      {ALL_DEPARTMENT_CODES.map((code) => {
        const preset = DEPARTMENT_PRESETS[code];
        const isSelected = value === code;
        return (
          <Pressable
            key={code}
            onPress={() => onChange(code)}
            className={[
              'px-3 py-2 rounded-xl border active:opacity-70',
              isSelected
                ? 'bg-accent-500 border-accent-500'
                : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary',
            ].join(' ')}
            accessibilityRole="button"
            accessibilityLabel={preset.name_ko}
            accessibilityState={{ selected: isSelected }}
          >
            <Text
              className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
            >
              {preset.emoji} {preset.name_ko}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// MyNameSection (R288) — 당직표 "내 이름" 1회 식별 → roster bridge 자동 충전.
// 이름 매칭(rosterBridge)으로 본인 야간/24시간 당직이 스파인에 자동 연결.
// 동명이인은 한계(행 선택은 R289 후보). PHI 0(본인 이름). F250 명사형.
// ---------------------------------------------------------------------------

function MyNameSection() {
  const entries = useOncallStore((s) => s.entries);
  const myRosterName = useOncallStore((s) => s.myRosterName);
  const setMyRosterName = useOncallStore((s) => s.setMyRosterName);
  const names = distinctDoctorNames(entries);
  if (names.length === 0) return null;

  return (
    <View className="pt-4">
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase px-5 mb-3">
        내 이름
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-5" contentContainerStyle={{ gap: 8 }}>
        {names.map((name) => {
          const selected = name === myRosterName;
          return (
            <Pressable
              key={name}
              onPress={() => setMyRosterName(selected ? null : name)}
              className={[
                'px-3 py-2 rounded-xl border active:opacity-70',
                selected
                  ? 'bg-accent-500 border-accent-500'
                  : 'bg-white dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary',
              ].join(' ')}
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ selected }}
            >
              <Text
                className={`text-xs font-semibold ${selected ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'}`}
              >
                {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs leading-5 px-5 mt-2">
        당직표에서 본인 이름을 선택하면 내 당직 일정이 예보·다음 당직에 자동으로 연결됩니다.
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function OncallIndexScreen() {
  const router = useRouter();
  const [department, setDepartment] = useState<DepartmentCode>('er');

  function handleImport() {
    router.push('/oncall/import' as never);
  }

  function handleAdd() {
    // Simple single-entry add via Alert prompt (full form would be /oncall/add)
    Alert.alert('당직 추가', '당직표 화면에서 직접 추가하거나 CSV 가져오기를 사용하세요.', [
      { text: 'CSV 가져오기', onPress: handleImport },
      { text: '취소', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg-primary dark:bg-bg-d-primary" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
        <Pressable
          onPress={() => router.back()}
          className="mr-3 p-1"
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={24} color="#6B7280" />
        </Pressable>
        <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-bold flex-1">
          당직표
        </Text>
        <Pressable
          onPress={handleImport}
          className="mr-3 p-1 flex-row items-center gap-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="CSV 가져오기"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Upload size={18} color="#0F7575" />
          <Text className="text-accent-600 text-sm font-semibold">CSV</Text>
        </Pressable>
        <Pressable
          onPress={handleAdd}
          className="p-1 active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="당직 추가"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Plus size={22} color="#0F7575" />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Department picker */}
        <View className="pt-4 pb-3">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase px-5 mb-3">
            분과 선택
          </Text>
          <DeptPicker value={department} onChange={setDepartment} />
        </View>

        {/* Week grid label */}
        <View className="px-5 pt-3 pb-1">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase">
            주간 당직표 (7일)
          </Text>
        </View>

        {/* Week grid */}
        <WeekGrid department={department} />

        {/* R288 — 당직표 "내 이름" 식별 (roster bridge fill) */}
        <MyNameSection />

        {/* Instructions */}
        <View className="px-5 mt-6">
          <View className="bg-bg-secondary dark:bg-bg-d-elevated rounded-2xl p-4">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-2">
              당직표 등록 방법
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs leading-5">
              1. Excel / KakaoTalk 당직표를 CSV 형식으로 붙여넣기{'\n'}
              2. 형식: 날짜,분과,Shift,당직,연락처{'\n'}
              3. 예시: 2026-05-09,응급의학과,day,김OO 교수,010-XXXX-XXXX
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* F120 DisclaimerFooter */}
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
