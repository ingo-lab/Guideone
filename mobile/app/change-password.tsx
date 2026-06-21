/**
 * change-password.tsx — Change password for a logged-in user (R211).
 *
 * Reached from the 설정 → 보안 "비밀번호 변경" row (only rendered when
 * isSupabaseConfigured AND a user is signed in). Supabase `updateUser` operates
 * on the current session, so no old password is required.
 *
 * Gated entirely behind `isSupabaseConfigured` + a signed-in user: in demo mode
 * the profile row is never shown, and if reached directly this screen shows a
 * "데모 모드에서는 사용할 수 없어요" notice. Demo builds are unaffected.
 *
 * No PHI. F250: no action verbs. Matches app/auth.tsx styling.
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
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
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { validateNewPassword } from '@/lib/passwordReset';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

function inputStyle(hasError: boolean) {
  return {
    backgroundColor: '#FFFFFF',
    borderWidth: hasError ? 2 : 1,
    borderColor: hasError ? '#DC2626' : '#E0E5EB',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#191F28',
  } as const;
}

export default function ChangePasswordScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const user = useAuthStore((s) => s.user);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const confirmRef = useRef<TextInput>(null);

  // Demo mode OR not signed in → flow unavailable.
  const available = isSupabaseConfigured && Boolean(user);

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }

  async function handleSave() {
    setError('');
    const reason = validateNewPassword(password, confirm);
    if (reason) {
      setError(t(lang, `auth.resetPassword.${reason}`));
      return;
    }
    if (!isSupabaseConfigured || !supabase) return;

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const lower = updateError.message.toLowerCase();
        if (lower.includes('should be at least') || lower.includes('weak password')) {
          setError(t(lang, 'auth.resetPassword.weak'));
        } else {
          setError(t(lang, 'common.errorGeneric'));
        }
        return;
      }
      Alert.alert('', t(lang, 'auth.changePassword.success'), [
        { text: t(lang, 'common.ok'), onPress: goBack },
      ]);
    } catch {
      setError(t(lang, 'common.errorGeneric'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ paddingBottom: 80 }}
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
                onPress={goBack}
                style={{ padding: 12 }}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'a11y.back')}
              >
                <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
              </Pressable>
            </View>

            {/* Hero title */}
            <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
              <Text
                style={{
                  fontSize: 26,
                  fontWeight: '800',
                  color: '#191F28',
                  letterSpacing: -0.5,
                  lineHeight: 34,
                }}
              >
                {t(lang, 'auth.changePassword.title')}
              </Text>
              <Text style={{ fontSize: 15, color: '#4E5968', marginTop: 10, lineHeight: 24 }}>
                {t(lang, 'auth.changePassword.subtitle')}
              </Text>
            </View>

            {!available ? (
              <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
                <View
                  style={{
                    backgroundColor: 'rgba(245,158,11,0.08)',
                    borderWidth: 1,
                    borderColor: 'rgba(245,158,11,0.3)',
                    borderRadius: 16,
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '600', color: '#191F28', lineHeight: 22 }}>
                    {t(lang, 'auth.resetPassword.demoUnavailable')}
                  </Text>
                </View>
                <Pressable
                  onPress={goBack}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'auth.resetPassword.back')}
                  style={{ alignItems: 'center', marginTop: 20, paddingVertical: 8 }}
                >
                  <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '700' }}>
                    {t(lang, 'auth.resetPassword.back')}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
                {/* New password */}
                <View style={{ marginBottom: 20 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: '#4E5968',
                      marginBottom: 8,
                      textTransform: 'uppercase',
                      letterSpacing: 0.6,
                    }}
                  >
                    {t(lang, 'auth.resetPassword.newPassword')}
                  </Text>
                  <TextInput
                    value={password}
                    onChangeText={(v) => { setPassword(v); setError(''); }}
                    placeholder={t(lang, 'auth.passwordPlaceholder')}
                    placeholderTextColor={fg.tertiary}
                    secureTextEntry
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="next"
                    onSubmitEditing={() => confirmRef.current?.focus()}
                    accessibilityLabel={t(lang, 'auth.resetPassword.newPassword')}
                    style={inputStyle(Boolean(error))}
                  />
                </View>

                {/* Confirm password */}
                <View style={{ marginBottom: 8 }}>
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: '#4E5968',
                      marginBottom: 8,
                      textTransform: 'uppercase',
                      letterSpacing: 0.6,
                    }}
                  >
                    {t(lang, 'auth.resetPassword.confirmPassword')}
                  </Text>
                  <TextInput
                    ref={confirmRef}
                    value={confirm}
                    onChangeText={(v) => { setConfirm(v); setError(''); }}
                    placeholder={t(lang, 'auth.passwordConfirmPlaceholder')}
                    placeholderTextColor={fg.tertiary}
                    secureTextEntry
                    autoComplete="new-password"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="go"
                    onSubmitEditing={handleSave}
                    accessibilityLabel={t(lang, 'auth.resetPassword.confirmPassword')}
                    style={inputStyle(Boolean(error))}
                  />
                  {error ? (
                    <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 6 }}>{error}</Text>
                  ) : null}
                </View>

                <Pressable
                  onPress={handleSave}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'auth.resetPassword.save')}
                  style={{
                    backgroundColor: loading ? '#8B95A1' : '#0F7575',
                    borderRadius: 16,
                    paddingVertical: 16,
                    alignItems: 'center',
                    marginTop: 16,
                  }}
                >
                  <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>
                    {loading ? t(lang, 'auth.resetPassword.saving') : t(lang, 'auth.resetPassword.save')}
                  </Text>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
