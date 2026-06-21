/**
 * /concept-atlas — 개념 도감 화면 (본과 시험 학습 OS).
 *
 * 시험 종류 선택 → 과목 리스트 → 과목 탭 시 임상 가이드라인 검색(/search?q=과목)으로 deep-link.
 * 시험 공부 ↔ 임상 레퍼런스를 한 앱에서 잇는 GuideOne 만의 다리.
 * 저작권 0: 과목명(공개) + 검색 deep-link뿐(기출/해설 본문 0). PHI 0 · SaMD 비접촉 · F250.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react-native';

import { buildSubjectAtlas } from '@/features/examPrep/conceptAtlas';
import { EXAM_TYPES, type ExamTypeId } from '@/features/examPrep/examTaxonomy';
import { subjectTextbooks } from '@/features/examPrep/subjectTextbooks';
import { subjectSubspecialties } from '@/features/examPrep/subjectSubspecialties';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export default function ConceptAtlasScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const [examId, setExamId] = useState<ExamTypeId>(EXAM_TYPES[0]!.id);
  const atlas = buildSubjectAtlas(examId);

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'common.back')}
            className="p-2"
          >
            <ChevronLeft size={24} color={fg.secondary} strokeWidth={2} />
          </Pressable>
          <Text className="text-lg font-extrabold text-fg-primary dark:text-fg-d-primary">
            {t(lang, 'conceptatlas.title')}
          </Text>
        </View>

        <ScrollView contentContainerClassName="px-5 pb-32" showsVerticalScrollIndicator={false}>
          {/* 시험 종류 선택 칩 */}
          <View className="mb-3 flex-row" style={{ gap: 8 }}>
            {EXAM_TYPES.map((e) => {
              const active = e.id === examId;
              return (
                <Pressable
                  key={e.id}
                  onPress={() => setExamId(e.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={e.labelKo}
                  className={`rounded-full border px-3.5 py-1.5 ${
                    active
                      ? 'border-accent-500 bg-accent-500'
                      : 'border-bg-tertiary bg-white dark:border-bg-d-tertiary dark:bg-bg-d-secondary'
                  }`}
                >
                  <Text
                    className={`text-2xs font-bold ${
                      active ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                    }`}
                  >
                    {e.shortKo}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Eyebrow>{t(lang, 'conceptatlas.eyebrow')}</Eyebrow>

          {/* 과목 리스트 → 가이드라인 검색 deep-link */}
          <View className="mt-1 rounded-2xl border border-bg-tertiary bg-bg-primary dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            {atlas.map((entry, idx) => {
              const tbs = subjectTextbooks(entry.subject);
              const subs = subjectSubspecialties(entry.subject);
              return (
              <View
                key={entry.subject}
                className={
                  idx > 0 ? 'border-t border-bg-tertiary dark:border-bg-d-tertiary' : ''
                }
              >
              <View className="flex-row items-center px-4 py-2.5">
                {/* 과목 → 가이드라인 검색 */}
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/search', params: { q: entry.query } })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'conceptatlas.searchA11y').replace(
                    '{subject}',
                    entry.subject,
                  )}
                  className="flex-1 flex-row items-center py-1"
                >
                  <Search size={16} color={fg.tertiary} strokeWidth={2} />
                  <Text className="ml-3 flex-1 text-sm font-semibold text-fg-primary dark:text-fg-d-primary">
                    {entry.subject}
                  </Text>
                </Pressable>
                {/* AI 개념 해설 → 기존 튜터(토픽 prefill) */}
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/learn/tutor',
                      params: { prefill: entry.subject },
                    } as never)
                  }
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'conceptatlas.explainA11y').replace(
                    '{subject}',
                    entry.subject,
                  )}
                  className="ml-2 rounded-full bg-accent-50 px-3 py-1.5 dark:bg-bg-d-secondary"
                >
                  <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                    {t(lang, 'conceptatlas.aiExplain')}
                  </Text>
                </Pressable>
                {/* 과목 → 정전 교과서 챕터(택소노미 연결) */}
                {tbs[0] ? (
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: '/learn/textbook',
                        params: { textbook: tbs[0]!.id },
                      } as never)
                    }
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={t(lang, 'conceptatlas.textbookA11y').replace(
                      '{subject}',
                      entry.subject,
                    )}
                    className="ml-2 rounded-full bg-bg-secondary px-3 py-1.5 dark:bg-bg-d-tertiary"
                  >
                    <Text className="text-2xs font-bold text-fg-secondary dark:text-fg-d-secondary">
                      {t(lang, 'conceptatlas.textbook')}
                    </Text>
                  </Pressable>
                ) : null}
                <ChevronRight size={18} color={fg.tertiary} strokeWidth={2} />
              </View>
              {/* 세부분과 드릴다운(전공의 입도) → 과목+분과 검색 */}
              {subs.length > 0 ? (
                <View
                  className="flex-row flex-wrap px-4 pb-2.5 pl-12"
                  style={{ gap: 6 }}
                >
                  {subs.map((s) => (
                    <Pressable
                      key={s.labelKo}
                      onPress={() =>
                        router.push({ pathname: '/search', params: { q: s.query } })
                      }
                      hitSlop={6}
                      accessibilityRole="button"
                      accessibilityLabel={t(lang, 'conceptatlas.subSearchA11y').replace(
                        '{q}',
                        s.query,
                      )}
                      className="rounded-full bg-bg-secondary px-2.5 py-1 dark:bg-bg-d-tertiary"
                    >
                      <Text className="text-2xs font-semibold text-fg-secondary dark:text-fg-d-secondary">
                        {s.labelKo}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              </View>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
