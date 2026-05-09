/**
 * Round 106 — Templates picker screen.
 *
 * Lists 10 templates grouped by category (회진 / 문진 / 동의서 / 노트).
 * Tap → create draft → fill screen.
 *
 * F120 DisclaimerFooter required (F350).
 */

import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, FileText, Plus } from 'lucide-react-native';
import { useEffect } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ALL_TEMPLATES } from '@/features/notes/templates/library';
import {
  CATEGORY_COLOR,
  CATEGORY_ICON,
  CATEGORY_LABEL_KO,
  type TemplateCategory,
} from '@/features/notes/templates/types';
import { useNotesTemplatesStore } from '@/stores/notesTemplates';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

const CATEGORY_ORDER: TemplateCategory[] = ['rounds', 'history', 'consent', 'note'];

export default function NotesTemplatesIndexScreen() {
  const router = useRouter();
  const { createDraft, count, purgeOld } = useNotesTemplatesStore();
  const stats = count();

  useEffect(() => {
    purgeOld();
  }, [purgeOld]);

  function handleStartTemplate(templateId: string) {
    const draftId = createDraft(templateId);
    router.push(`/notes/templates/${templateId}?draftId=${draftId}` as never);
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 pt-2 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 items-center justify-center -ml-1"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            hitSlop={8}
          >
            <ChevronLeft size={24} color="#6B7280" strokeWidth={2.4} />
          </Pressable>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold flex-1"
            accessibilityRole="header"
          >
            노트 템플릿
          </Text>
          {stats.drafts > 0 ? (
            <Pressable
              onPress={() => router.push('/notes/templates/drafts' as never)}
              className="bg-amber-500 rounded-full px-2.5 py-1"
              accessibilityRole="button"
              accessibilityLabel={`작성 중 ${stats.drafts}건`}
            >
              <Text className="text-white text-xs font-extrabold">
                작성 중 {stats.drafts}
              </Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          contentContainerClassName="pb-24 px-5"
          showsVerticalScrollIndicator={false}
        >
          {/* Intro */}
          <View className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 mb-4">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs leading-5">
              회진 / 문진 / 동의서 / 노트 템플릿 — 빠른 입력 + 필수 항목 체크리스트
              + phrase 라이브러리 (말로 입력 기능은 다음 라운드).
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] leading-4 mt-1.5">
              · 모든 입력은 기기 로컬 저장 (서버 전송 0건) · PHI 필드 익명화 권고
            </Text>
          </View>

          {/* Templates grouped by category */}
          {CATEGORY_ORDER.map((cat) => {
            const templates = ALL_TEMPLATES.filter((t) => t.category === cat);
            if (templates.length === 0) return null;

            return (
              <View key={cat} className="mb-5">
                <View className="flex-row items-center gap-2 mb-2 px-1">
                  <View className={`${CATEGORY_COLOR[cat]} rounded-md px-2 py-0.5`}>
                    <Text className="text-white text-[10px] font-extrabold">
                      {CATEGORY_ICON[cat]} {CATEGORY_LABEL_KO[cat]}
                    </Text>
                  </View>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] font-bold">
                    {templates.length}개
                  </Text>
                </View>

                {templates.map((t) => (
                  <Pressable
                    key={t.id}
                    onPress={() => handleStartTemplate(t.id)}
                    className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-2 active:opacity-85"
                    accessibilityRole="button"
                    accessibilityLabel={`${t.nameKo} 시작`}
                  >
                    <View className="flex-row items-center gap-3">
                      <Text className="text-2xl">{t.icon}</Text>
                      <View className="flex-1">
                        <Text
                          className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold"
                          numberOfLines={1}
                        >
                          {t.nameKo}
                        </Text>
                        <Text
                          className="text-fg-tertiary dark:text-fg-d-tertiary text-[11px] mt-0.5 leading-4"
                          numberOfLines={2}
                        >
                          {t.description}
                        </Text>
                        <View className="flex-row items-center gap-2 mt-1.5">
                          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-[10px] font-bold">
                            {t.fields.length} 항목 · 약 {t.estimatedMin}분
                          </Text>
                          {t.fields.some((f) => f.phi) ? (
                            <View className="bg-amber-100 dark:bg-amber-900/30 rounded-md px-1.5 py-0.5">
                              <Text className="text-amber-700 dark:text-amber-400 text-[9px] font-extrabold">
                                PHI
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                      <ChevronRight size={16} color="#9CA3AF" strokeWidth={2.4} />
                    </View>
                  </Pressable>
                ))}
              </View>
            );
          })}

          {/* Voice + Live binding promo (Round 107) */}
          <View className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-2xl px-4 py-3 mt-2">
            <Text className="text-blue-700 dark:text-blue-400 text-xs font-extrabold mb-1">
              🎤 다음 업데이트
            </Text>
            <Text className="text-blue-600 dark:text-blue-300 text-[11px] leading-4.5">
              말로 입력 + 입력 시 필수 항목 자동 체크 + speech keyword
              field 자동 매칭 — Round 107 (다음 세션) 추가 예정.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
