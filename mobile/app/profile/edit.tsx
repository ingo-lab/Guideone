/**
 * profile/edit.tsx — 프로필 편집
 *
 * Fields: 닉네임 (editable), 이메일 (disabled Phase 0), 직종/연차 (picker).
 *
 * F120: DisclaimerFooter at bottom.
 * Phase 1: enable email field + wire to Supabase Auth updateUser().
 */

import { Stack, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Check, ChevronLeft } from 'lucide-react-native';
import { useRef, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { ALL_SEGMENTS, type Segment, useAuthStore } from '@/stores/auth';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Segment chip row
// ---------------------------------------------------------------------------
function SegmentPicker({ value, onChange, lang }: { value: Segment; onChange: (s: Segment) => void; lang: Lang }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
      accessibilityLabel={t(lang, 'auth.segmentLabel')}
    >
      {ALL_SEGMENTS.map((seg) => {
        const selected = seg === value;
        return (
          <Pressable
            key={seg}
            onPress={() => onChange(seg)}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: selected ? '#0F7575' : '#F2F4F6',
              borderWidth: selected ? 0 : 1,
              borderColor: '#E0E5EB',
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: selected ? '#FFFFFF' : '#4E5968',
              }}
            >
              {t(lang, `segment.${seg}`)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function ProfileEditScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const user = useAuthStore((s) => s.user);
  const setDisplayName = useAuthStore((s) => s.setDisplayName);
  const setSegment = useAuthStore((s) => s.setSegment);

  const [name, setName] = useState(user?.displayName ?? '');
  const [nameError, setNameError] = useState('');
  const [segment, setSegmentLocal] = useState<Segment>(user?.segment ?? 'student');
  const [saved, setSaved] = useState(false);

  const nameRef = useRef<TextInput>(null);

  function handleSave() {
    setNameError('');
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(t(lang, 'profileEdit.errorNameEmpty'));
      nameRef.current?.focus();
      return;
    }
    if (trimmed.length > 20) {
      setNameError(t(lang, 'profileEdit.errorNameTooLong'));
      nameRef.current?.focus();
      return;
    }
    setDisplayName(trimmed);
    setSegment(segment);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSaved(true);
    setTimeout(() => {
      router.back();
    }, 800);
  }

  const email = user?.email ?? '';

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen
        options={{
          headerShown: false,
        }}
      />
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
                  color: '#191F28',
                  textAlign: 'center',
                  marginRight: 48,
                }}
              >
                {t(lang, 'profileEdit.title')}
              </Text>
            </View>

            <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
              {/* 닉네임 */}
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: '#4E5968',
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                  }}
                >
                  {t(lang, 'profileEdit.displayName')}
                </Text>
                <TextInput
                  ref={nameRef}
                  value={name}
                  onChangeText={(v) => { setName(v); setNameError(''); setSaved(false); }}
                  maxLength={20}
                  returnKeyType="done"
                  onSubmitEditing={handleSave}
                  accessibilityLabel={t(lang, 'profileEdit.displayName')}
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderWidth: nameError ? 2 : 1,
                    borderColor: nameError ? '#DC2626' : '#E0E5EB',
                    borderRadius: 14,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    fontSize: 16,
                    color: '#191F28',
                  }}
                />
                {nameError ? (
                  <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{nameError}</Text>
                ) : (
                  <Text style={{ fontSize: 11, color: '#8B95A1', marginTop: 4 }}>
                    {t(lang, 'profileEdit.displayNameHint')}
                  </Text>
                )}
              </View>

              {/* 이메일 (disabled Phase 0) */}
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: '#4E5968',
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                  }}
                >
                  {t(lang, 'profileEdit.emailLabel')}
                </Text>
                <View
                  style={{
                    backgroundColor: '#F2F4F6',
                    borderWidth: 1,
                    borderColor: '#E0E5EB',
                    borderRadius: 14,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                  }}
                >
                  <Text style={{ fontSize: 16, color: '#8B95A1' }}>{email || '—'}</Text>
                </View>
                <Text style={{ fontSize: 11, color: '#8B95A1', marginTop: 4 }}>
                  {t(lang, 'profileEdit.emailDisabled')}
                </Text>
              </View>

              {/* 직종 / 연차 */}
              <View style={{ marginBottom: 28 }}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '700',
                    color: '#4E5968',
                    marginBottom: 8,
                    textTransform: 'uppercase',
                    letterSpacing: 0.6,
                  }}
                >
                  {t(lang, 'profileEdit.segmentLabel')}
                </Text>
                <SegmentPicker
                  value={segment}
                  onChange={(s) => { setSegmentLocal(s); setSaved(false); }}
                  lang={lang}
                />
              </View>

              {/* Save button */}
              <Pressable
                onPress={handleSave}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'profileEdit.saveCta')}
                style={{
                  backgroundColor: saved ? '#047857' : '#0F7575',
                  borderRadius: 16,
                  paddingVertical: 16,
                  alignItems: 'center',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                {saved ? <Check size={18} color="#FFFFFF" strokeWidth={3} /> : null}
                <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>
                  {saved ? t(lang, 'profileEdit.saved') : t(lang, 'profileEdit.saveCta')}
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
