/**
 * /wrong-notes — 오답노트 작성 화면 (본과 시험 학습 OS, 브리지 활성화).
 *
 * 루프 키스톤: 오답노트를 *쓰는 순간* 그것이 곧 FSRS 복습 카드가 된다(wrongNoteToCardPayload
 * → srCards.addCard). 그 카드는 시험 정조준 스케줄이 자동 관리 — educere 오답노트(보관함,
 * write-only)와 달리 "노트가 곧 복습 단위".
 *
 * 저작권 0: front/back 은 *사용자 본인 작성* 텍스트(틀린 개념·정답 정리)뿐 — 기출/문항 본문 0.
 * 카드 저장은 srCards(device-local persist). PHI 0 · SaMD 비접촉 · F250(명사형 라벨).
 */
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import {
  makeWrongNoteId,
  selectWrongNoteCards,
  wrongNoteToCardPayload,
} from '@/features/examPrep/wrongNoteBridge';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { useSrCardsStore } from '@/stores/srCards';
import { fg } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export default function WrongNotesScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const addCard = useSrCardsStore((s) => s.addCard);
  const cards = useSrCardsStore((s) => s.cards);

  const [front, setFront] = useState('');
  const [back, setBack] = useState('');

  const canSave = front.trim().length > 0 && back.trim().length > 0;
  const noteCards = useMemo(() => selectWrongNoteCards(cards), [cards]);

  const onSave = () => {
    const payload = wrongNoteToCardPayload({
      noteId: makeWrongNoteId(Date.now()),
      front,
      back,
    });
    if (!payload) return;
    addCard(payload); // → FSRS 카드로 승격, 시험 정조준이 자동 관리
    setFront('');
    setBack('');
  };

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
            {t(lang, 'wrongnote.title')}
          </Text>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-32"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Composer */}
          <View className="rounded-2xl border border-bg-tertiary bg-bg-primary px-5 py-5 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            <Eyebrow>{t(lang, 'wrongnote.eyebrow')}</Eyebrow>

            <Text className="mt-1 mb-1.5 text-sm font-bold text-fg-primary dark:text-fg-d-primary">
              {t(lang, 'wrongnote.frontLabel')}
            </Text>
            <TextInput
              value={front}
              onChangeText={setFront}
              placeholder={t(lang, 'wrongnote.frontPlaceholder')}
              placeholderTextColor={fg.tertiary}
              multiline
              accessibilityLabel={t(lang, 'wrongnote.frontA11y')}
              className="min-h-[44px] rounded-xl border border-bg-tertiary bg-bg-secondary px-3 py-2.5 text-sm text-fg-primary dark:border-bg-d-tertiary dark:bg-bg-d-tertiary dark:text-fg-d-primary"
            />

            <Text className="mt-3 mb-1.5 text-sm font-bold text-fg-primary dark:text-fg-d-primary">
              {t(lang, 'wrongnote.backLabel')}
            </Text>
            <TextInput
              value={back}
              onChangeText={setBack}
              placeholder={t(lang, 'wrongnote.backPlaceholder')}
              placeholderTextColor={fg.tertiary}
              multiline
              accessibilityLabel={t(lang, 'wrongnote.backA11y')}
              className="min-h-[44px] rounded-xl border border-bg-tertiary bg-bg-secondary px-3 py-2.5 text-sm text-fg-primary dark:border-bg-d-tertiary dark:bg-bg-d-tertiary dark:text-fg-d-primary"
            />

            <Pressable
              onPress={onSave}
              disabled={!canSave}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              accessibilityLabel={t(lang, 'wrongnote.save')}
              className={`mt-4 items-center rounded-xl px-4 py-3 ${
                canSave ? 'bg-brand-500' : 'bg-bg-tertiary dark:bg-bg-d-tertiary'
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  canSave
                    ? 'text-white'
                    : 'text-fg-tertiary dark:text-fg-d-tertiary'
                }`}
              >
                {t(lang, 'wrongnote.save')}
              </Text>
            </Pressable>

            <Text className="mt-2 text-2xs font-medium text-fg-tertiary dark:text-fg-d-tertiary">
              {t(lang, 'wrongnote.savedHint')}
            </Text>
          </View>

          {/* 내 오답노트 카드 목록 */}
          <Text className="mb-2 mt-6 text-xs font-bold uppercase tracking-wide text-fg-tertiary dark:text-fg-d-tertiary">
            {t(lang, 'wrongnote.listHeading')}
          </Text>

          {noteCards.length === 0 ? (
            <Text className="text-sm font-medium text-fg-secondary dark:text-fg-d-secondary">
              {t(lang, 'wrongnote.empty')}
            </Text>
          ) : (
            <View className="rounded-2xl border border-bg-tertiary bg-bg-primary dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
              {noteCards.map((c, idx) => (
                <View
                  key={c.id}
                  className={`px-4 py-3 ${
                    idx > 0
                      ? 'border-t border-bg-tertiary dark:border-bg-d-tertiary'
                      : ''
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text
                      numberOfLines={1}
                      className="flex-1 text-sm font-semibold text-fg-primary dark:text-fg-d-primary"
                    >
                      {c.front}
                    </Text>
                    <View className="ml-2 rounded-full bg-accent-50 px-2 py-0.5 dark:bg-bg-d-tertiary">
                      <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                        {t(lang, 'wrongnote.badge')}
                      </Text>
                    </View>
                  </View>
                  <Text
                    numberOfLines={2}
                    className="mt-1 text-2xs font-medium text-fg-secondary dark:text-fg-d-secondary"
                  >
                    {c.back}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
