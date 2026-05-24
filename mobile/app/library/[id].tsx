/**
 * Personal Library — PDF Viewer screen (F011)
 *
 * Round 191 — wraps PdfViewer with library entry context.
 *
 * F120: DisclaimerFooter (clinical screen).
 * F250: no action verbs.
 * Copyright safety: displays local file only; no network calls.
 *
 * States: loading, not-found, viewer.
 * Sets lastOpenedAt on focus.
 * Bottom action sheet: "매칭 변경" / "라이브러리에서 제거"
 */

import * as Haptics from 'expo-haptics';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { AlertTriangle, ChevronLeft, MoreHorizontal } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { ActionSheetIOS, Alert, Platform, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLibraryStore } from '@/features/personalLibrary/store';
import { deletePdf } from '@/features/personalLibrary/storage';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { PdfViewer } from '@/ui/molecules/PdfViewer';

export default function LibraryViewerScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const { id } = useLocalSearchParams<{ id: string }>();

  const entry = useLibraryStore((s) => s.entries.find((e) => e.id === id) ?? null);
  const updateEntry = useLibraryStore((s) => s.updateEntry);
  const removeEntry = useLibraryStore((s) => s.removeEntry);

  const [showActions, setShowActions] = useState(false);

  // Set lastOpenedAt when screen gains focus
  useFocusEffect(
    useCallback(() => {
      if (id) {
        updateEntry(id, { lastOpenedAt: Date.now() });
      }
    }, [id, updateEntry]),
  );

  function handleRemove() {
    if (!entry) return;
    Alert.alert(
      t(lang, 'library.viewer.removeConfirmTitle'),
      t(lang, 'library.viewer.removeConfirmBody'),
      [
        { text: '취소', style: 'cancel' },
        {
          text: '제거',
          style: 'destructive',
          onPress: async () => {
            await deletePdf(entry.localUri);
            removeEntry(entry.id);
            router.back();
          },
        },
      ],
    );
  }

  function handleChangeMatch() {
    if (!entry) return;
    router.push(
      `/library/add?guidelineId=${entry.guidelineId ?? ''}` as never,
    );
  }

  function showActionSheet() {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: [
            t(lang, 'library.viewer.changeMatch'),
            t(lang, 'library.viewer.removeEntry'),
            '취소',
          ],
          destructiveButtonIndex: 1,
          cancelButtonIndex: 2,
        },
        (buttonIndex) => {
          if (buttonIndex === 0) handleChangeMatch();
          if (buttonIndex === 1) handleRemove();
        },
      );
    } else {
      setShowActions(true);
    }
  }

  if (!entry) {
    return (
      <View className="flex-1 bg-bg-primary">
        <SafeAreaView edges={['top']} className="flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로 가기"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="flex-1 items-center justify-center px-8">
            <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-5">
              <AlertTriangle size={28} color="#F59E0B" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold text-center">
              {t(lang, 'library.viewer.openError')}
            </Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로 가기"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text
            className="flex-1 text-fg-primary dark:text-fg-d-primary text-base font-bold mx-2"
            numberOfLines={1}
          >
            {entry.filename.replace(/\.pdf$/i, '')}
          </Text>
          <Pressable
            onPress={showActionSheet}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="더보기"
          >
            <MoreHorizontal size={22} color="#4E5968" strokeWidth={2} />
          </Pressable>
        </View>

        {/* PDF viewer */}
        <View className="flex-1 px-3 pb-20">
          <PdfViewer pdfUrl={entry.localUri} />
        </View>

        {/* Android action sheet fallback */}
        {showActions && Platform.OS !== 'ios' ? (
          <Pressable
            onPress={() => setShowActions(false)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.4)',
              justifyContent: 'flex-end',
            }}
          >
            <View className="bg-white dark:bg-bg-d-secondary rounded-t-3xl px-5 pt-5 pb-10">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-4 text-center">
                {entry.filename}
              </Text>
              <Pressable
                onPress={() => {
                  setShowActions(false);
                  handleChangeMatch();
                }}
                className="py-4 border-b border-bg-tertiary dark:border-bg-d-tertiary active:opacity-60"
                accessibilityRole="button"
              >
                <Text className="text-fg-primary text-base font-semibold text-center">
                  {t(lang, 'library.viewer.changeMatch')}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setShowActions(false);
                  handleRemove();
                }}
                className="py-4 active:opacity-60"
                accessibilityRole="button"
              >
                <Text className="text-danger text-base font-semibold text-center">
                  {t(lang, 'library.viewer.removeEntry')}
                </Text>
              </Pressable>
            </View>
          </Pressable>
        ) : null}
      </SafeAreaView>

      {/* F120: DisclaimerFooter */}
      <DisclaimerFooter lang={lang} />
    </View>
  );
}
