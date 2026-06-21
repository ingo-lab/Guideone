/**
 * profile/delete-account.tsx — 계정 탈퇴 (PIPA §39)
 *
 * Double-confirm flow:
 *   1. Lists data that will be deleted (bookmarks N, notes N, score history N, searches N).
 *   2. User must type "삭제" to unlock the CTA.
 *   3. PIPA note: 30-day grace period notice.
 *
 * Phase 0: calls useAuthStore.deleteAccount() which purges all local stores.
 * Phase 1: additionally calls DELETE /users/:id (Supabase cascades RLS rows).
 *
 * F120: DisclaimerFooter at bottom.
 * F250: no action verbs.
 */

import { Stack, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { AlertTriangle, ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { useAuthStore } from '@/stores/auth';
import { useBookmarksStore } from '@/stores/bookmarks';
import { useCaseNotesStore } from '@/stores/caseNotes';
import { useRecentSearchesStore } from '@/stores/recentSearches';
import { useScoreHistoryStore } from '@/stores/scoreHistory';
import { useSettingsStore } from '@/stores/settings';

const CONFIRM_WORD = '삭제';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);

  // Real counts for the "data to be deleted" list
  const bookmarkCount = useBookmarksStore((s) => Object.keys(s.entriesById).length);
  const noteCount = useCaseNotesStore((s) => Object.keys(s.byId).length);
  const scoreCount = useScoreHistoryStore((s) => s.records.length);
  const searchCount = useRecentSearchesStore((s) => s.queries.length);

  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);

  const canDelete = confirmText.trim() === CONFIRM_WORD;

  async function handleDelete() {
    if (!canDelete) return;
    Alert.alert(
      t(lang, 'deleteAccount.confirmTitle'),
      t(lang, 'deleteAccount.pipaNote'),
      [
        { text: t(lang, 'deleteAccount.cancel'), style: 'cancel' },
        {
          text: t(lang, 'deleteAccount.ctaLabel'),
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await deleteAccount();
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
              // Navigate to root — user is now signed out
              router.dismissAll();
              router.replace('/');
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  }

  const dataRows: { label: string; count: number }[] = [
    { label: lang === 'ko' ? '즐겨찾기' : 'Bookmarks', count: bookmarkCount },
    { label: lang === 'ko' ? '케이스 메모' : 'Case notes', count: noteCount },
    { label: lang === 'ko' ? '점수 기록' : 'Score history', count: scoreCount },
    { label: lang === 'ko' ? '검색 기록' : 'Search history', count: searchCount },
    { label: lang === 'ko' ? '커뮤니티 반응 · 게시물' : 'Community reactions & posts', count: -1 },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Header */}
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 8,
                paddingTop: 4,
                paddingBottom: 8,
              }}
            >
              <Pressable
                onPress={() => router.back()}
                style={{ padding: 12 }}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'a11y.back')}
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
              <Text
                style={{
                  flex: 1,
                  fontSize: 18,
                  fontWeight: '800',
                  color: '#DC2626',
                  textAlign: 'center',
                  marginRight: 48,
                }}
              >
                {t(lang, 'deleteAccount.title')}
              </Text>
            </View>

            <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
              {/* Warning card */}
              <View
                style={{
                  backgroundColor: '#FFF1F2',
                  borderRadius: 16,
                  padding: 20,
                  borderWidth: 1,
                  borderColor: '#FECDD3',
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                  gap: 12,
                  marginBottom: 28,
                }}
              >
                <AlertTriangle size={22} color="#BE123C" strokeWidth={2} style={{ marginTop: 2 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '700', color: '#BE123C', marginBottom: 6 }}>
                    {t(lang, 'deleteAccount.confirmTitle')}
                  </Text>
                  <Text style={{ fontSize: 13, color: '#4E5968', lineHeight: 20 }}>
                    {t(lang, 'deleteAccount.pipaNote')}
                  </Text>
                </View>
              </View>

              {/* Data that will be deleted */}
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: '#4E5968',
                  textTransform: 'uppercase',
                  letterSpacing: 0.6,
                  marginBottom: 12,
                }}
              >
                {t(lang, 'deleteAccount.dataWillBeDeleted')}
              </Text>
              <View
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: '#E0E5EB',
                  overflow: 'hidden',
                  marginBottom: 28,
                }}
              >
                {dataRows.map((row, idx) => (
                  <View
                    key={row.label}
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingHorizontal: 16,
                      paddingVertical: 13,
                      borderBottomWidth: idx < dataRows.length - 1 ? 1 : 0,
                      borderBottomColor: '#F2F4F6',
                    }}
                  >
                    <Text style={{ fontSize: 14, color: '#191F28', fontWeight: '500' }}>
                      {row.label}
                    </Text>
                    <Text style={{ fontSize: 14, color: '#8B95A1', fontWeight: '600' }}>
                      {row.count >= 0 ? `${row.count}${lang === 'ko' ? '개' : ''}` : (lang === 'ko' ? '전체' : 'All')}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Confirm input */}
              <Text
                style={{
                  fontSize: 14,
                  color: '#4E5968',
                  lineHeight: 22,
                  marginBottom: 12,
                }}
              >
                {t(lang, 'deleteAccount.typeToConfirm')}
              </Text>
              <TextInput
                value={confirmText}
                onChangeText={setConfirmText}
                placeholder={t(lang, 'deleteAccount.typeHint')}
                placeholderTextColor={fg.tertiary}
                autoCorrect={false}
                autoCapitalize="none"
                accessibilityLabel={t(lang, 'deleteAccount.typeHint')}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1.5,
                  borderColor: canDelete ? '#DC2626' : '#E0E5EB',
                  borderRadius: 14,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 18,
                  fontWeight: '700',
                  color: canDelete ? '#DC2626' : '#191F28',
                  textAlign: 'center',
                  marginBottom: 20,
                }}
              />

              {/* CTA */}
              <Pressable
                onPress={handleDelete}
                disabled={!canDelete || loading}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'deleteAccount.ctaLabel')}
                style={{
                  backgroundColor: canDelete && !loading ? '#DC2626' : '#E0E5EB',
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '800',
                    color: canDelete && !loading ? '#FFFFFF' : '#8B95A1',
                  }}
                >
                  {loading
                    ? t(lang, 'deleteAccount.ctaLoading')
                    : t(lang, 'deleteAccount.ctaLabel')}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'deleteAccount.cancel')}
                style={{ alignItems: 'center', paddingVertical: 16, marginTop: 4 }}
              >
                <Text style={{ fontSize: 14, color: '#4E5968', fontWeight: '600' }}>
                  {t(lang, 'deleteAccount.cancel')}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* F120 — sticky disclaimer */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(250,251,252,0.97)',
          borderTopWidth: 1,
          borderTopColor: '#E0E5EB',
          paddingHorizontal: 20,
          paddingTop: 10,
          paddingBottom: 16,
        }}
      >
        <Text style={{ fontSize: 11, color: '#8B95A1', textAlign: 'center', lineHeight: 16 }}>
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}
