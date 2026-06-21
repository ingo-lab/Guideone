/**
 * PG02 — CSV 가져오기 화면
 *
 * Paste Korean Excel/CSV format → preview parsed entries → confirm batch add.
 *
 * F120 DisclaimerFooter required (F350 lint rule).
 * No recommendation verbs (F350 ESLint).
 */

import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DepartmentCode } from '@/data/departmentPresets';
import { DEPARTMENT_PRESETS } from '@/data/departmentPresets';
import type { CSVParseResult, OncallEntry, Shift } from '@/stores/oncall';
import { parseCSV, useOncallStore } from '@/stores/oncall';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const SHIFT_LABEL: Record<Shift, string> = {
  day: '주간',
  night: '야간',
  overnight: '24시간',
};

const EXAMPLE_CSV = `날짜,분과,Shift,당직,연락처,pagingUserId,메모
2026-05-09,응급의학과,day,김OO 교수,010-XXXX-XXXX,,응급실 전담
2026-05-09,응급의학과,night,이OO 전공의,,,
2026-05-09,내과,overnight,박OO 교수,010-YYYY-YYYY,,24시간 당직`;

// ---------------------------------------------------------------------------
// Entry preview row
// ---------------------------------------------------------------------------

function EntryPreviewRow({ entry }: { entry: OncallEntry }) {
  const deptName = DEPARTMENT_PRESETS[entry.department as DepartmentCode]?.name_ko ?? entry.department;
  return (
    <View className="flex-row items-center py-2 border-b border-bg-tertiary dark:border-bg-d-tertiary">
      <View className="flex-1">
        <View className="flex-row items-center gap-2 mb-0.5">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
            {entry.date}
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
            {deptName}
          </Text>
          <View className="bg-blue-100 dark:bg-blue-900 px-1.5 py-0.5 rounded">
            <Text className="text-blue-700 dark:text-blue-300 text-2xs font-bold">
              {SHIFT_LABEL[entry.shift]}
            </Text>
          </View>
        </View>
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-semibold">
          {entry.doctorName}
        </Text>
        {entry.doctorPhone ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs">
            {entry.doctorPhone}
          </Text>
        ) : null}
        {entry.notes ? (
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs italic">
            {entry.notes}
          </Text>
        ) : null}
      </View>
      <View className="w-2 h-2 rounded-full bg-green-400" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Error row
// ---------------------------------------------------------------------------

function ErrorRow({ error }: { error: CSVParseResult['errors'][number] }) {
  return (
    <View className="flex-row items-start py-2 border-b border-bg-tertiary dark:border-bg-d-tertiary">
      <Text className="text-red-500 text-xs font-bold mr-2 w-12">
        {error.line}줄
      </Text>
      <View className="flex-1">
        <Text className="text-red-600 dark:text-red-400 text-xs font-semibold">
          {error.reason}
        </Text>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5" numberOfLines={1}>
          {error.raw}
        </Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function OncallImportScreen() {
  const router = useRouter();
  const importFromCSV = useOncallStore((s) => s.importFromCSV);

  const [csvText, setCsvText] = useState('');
  const [parseResult, setParseResult] = useState<CSVParseResult | null>(null);
  const [committed, setCommitted] = useState(false);

  function handleParse() {
    if (!csvText.trim()) {
      Alert.alert('CSV 내용을 입력하세요');
      return;
    }
    const result = parseCSV(csvText);
    setParseResult(result);
    setCommitted(false);
  }

  function handleCommit() {
    if (!parseResult || parseResult.entries.length === 0) {
      Alert.alert('가져올 항목이 없습니다');
      return;
    }
    importFromCSV(csvText);
    setCommitted(true);
    Alert.alert(
      '완료',
      `${parseResult.entries.length}개 당직 항목이 추가되었습니다.`,
      [{ text: '확인', onPress: () => router.back() }],
    );
  }

  function handleUseExample() {
    setCsvText(EXAMPLE_CSV);
    setParseResult(null);
    setCommitted(false);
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
          CSV 가져오기
        </Text>
      </View>

      <ScrollView
        className="flex-1 px-5"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Format guide */}
        <View className="mb-4">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-1">
            CSV 형식 안내
          </Text>
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs leading-5">
            날짜,분과,Shift,당직,연락처[,pagingUserId][,메모]{'\n'}
            Shift: day (주간) / night (야간) / overnight (24시간){'\n'}
            첫 줄이 헤더이면 자동으로 건너뜁니다.
          </Text>
          <Pressable
            onPress={handleUseExample}
            className="mt-2 active:opacity-70"
            accessibilityRole="button"
            accessibilityLabel="예시 붙여넣기"
          >
            <Text className="text-accent-600 text-xs font-semibold">예시 붙여넣기 →</Text>
          </Pressable>
        </View>

        {/* Textarea */}
        <View className="mb-4">
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold mb-2">
            CSV 내용 붙여넣기
          </Text>
          <TextInput
            className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-4 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-40"
            multiline
            placeholder={`날짜,분과,Shift,당직,연락처\n2026-05-09,응급의학과,day,김OO 교수,010-XXXX-XXXX`}
            placeholderTextColor={fg.tertiary}
            value={csvText}
            onChangeText={(text) => {
              setCsvText(text);
              setParseResult(null);
              setCommitted(false);
            }}
            accessibilityLabel="CSV 내용 입력"
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Parse button */}
        <Pressable
          onPress={handleParse}
          disabled={!csvText.trim()}
          className={[
            'rounded-2xl py-3.5 items-center mb-6',
            csvText.trim() ? 'bg-accent-500 active:bg-accent-600' : 'bg-gray-200 dark:bg-gray-700',
          ].join(' ')}
          accessibilityRole="button"
          accessibilityLabel="미리보기"
          accessibilityState={{ disabled: !csvText.trim() }}
        >
          <Text
            className={`font-bold text-sm ${csvText.trim() ? 'text-white' : 'text-gray-400'}`}
          >
            미리보기
          </Text>
        </Pressable>

        {/* Parse results */}
        {parseResult ? (
          <>
            {/* Valid entries */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
                  유효한 항목 ({parseResult.entries.length}개)
                </Text>
                <View className="w-2 h-2 rounded-full bg-green-400" />
              </View>
              {parseResult.entries.length === 0 ? (
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">없음</Text>
              ) : (
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4">
                  {parseResult.entries.map((entry) => (
                    <EntryPreviewRow key={entry.id} entry={entry} />
                  ))}
                </View>
              )}
            </View>

            {/* Errors */}
            {parseResult.errors.length > 0 ? (
              <View className="mb-4">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
                    오류 ({parseResult.errors.length}줄)
                  </Text>
                  <View className="w-2 h-2 rounded-full bg-red-400" />
                </View>
                <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4">
                  {parseResult.errors.map((err) => (
                    <ErrorRow key={`${err.line}-${err.raw}`} error={err} />
                  ))}
                </View>
                <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-2">
                  오류 줄은 건너뛰고 유효한 항목만 가져옵니다.
                </Text>
              </View>
            ) : null}

            {/* Commit button */}
            {parseResult.entries.length > 0 && !committed ? (
              <Pressable
                onPress={handleCommit}
                className="bg-brand-600 rounded-2xl py-4 items-center active:bg-brand-700"
                accessibilityRole="button"
                accessibilityLabel={`${parseResult.entries.length}개 항목 추가 확정`}
              >
                <Text className="text-white font-bold text-sm">
                  {parseResult.entries.length}개 항목 추가 확정
                </Text>
              </Pressable>
            ) : null}

            {committed ? (
              <View className="bg-green-100 dark:bg-green-900/30 rounded-2xl py-4 items-center">
                <Text className="text-green-700 dark:text-green-300 font-bold text-sm">
                  추가 완료
                </Text>
              </View>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      {/* F120 DisclaimerFooter */}
      <DisclaimerFooter lang="ko" />
    </SafeAreaView>
  );
}
