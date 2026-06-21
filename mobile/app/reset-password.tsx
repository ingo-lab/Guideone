/**
 * reset-password.tsx — Set a new password from a recovery deep link (R211).
 *
 * Reached via the link in the Supabase password-reset email
 * (`resetPasswordForEmail(email, { redirectTo: getResetRedirectUrl() })`).
 *
 * Web: the Supabase client (detectSessionInUrl=true) parses the URL hash on
 *   load and establishes a recovery session, emitting PASSWORD_RECOVERY.
 * Native: the deep link re-opens the app here; we also subscribe to
 *   onAuthStateChange for PASSWORD_RECOVERY and check getSession() so the form
 *   only enables once a recovery session exists.
 *
 * Demo mode (!isSupabaseConfigured): the form is hidden and we show a
 * "데모 모드에서는 사용할 수 없어요" notice + back link so demo builds are
 * completely unaffected.
 *
 * No PHI. F250: no action verbs. DisclaimerFooter is intentionally omitted
 * (auth surfaces don't carry the clinical disclaimer — matches app/auth.tsx).
 */

import { Stack, useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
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
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Shared input style helper — mirrors app/auth.tsx
// ---------------------------------------------------------------------------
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

export default function ResetPasswordScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  /**
   * Whether a recovery session is present. Starts true so the form is usable
   * immediately on web (where detectSessionInUrl resolves synchronously enough);
   * flips to false only if we confirm there is no session, surfacing the
   * "expired link" message.
   */
  const [hasRecoverySession, setHasRecoverySession] = useState(true);

  const confirmRef = useRef<TextInput>(null);

  // ── Establish / observe the recovery session ─────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    let mounted = true;
    client.auth.getSession().then(({ data }) => {
      if (mounted) setHasRecoverySession(Boolean(data.session));
    });

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY' || session) {
        setHasRecoverySession(true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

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
    if (!hasRecoverySession) {
      setError(t(lang, 'auth.resetPassword.expired'));
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        const lower = updateError.message.toLowerCase();
        if (lower.includes('should be at least') || lower.includes('weak password')) {
          setError(t(lang, 'auth.resetPassword.weak'));
        } else if (lower.includes('session') || lower.includes('expired') || lower.includes('jwt')) {
          setError(t(lang, 'auth.resetPassword.expired'));
        } else {
          setError(t(lang, 'common.errorGeneric'));
        }
        return;
      }
      Alert.alert('', t(lang, 'auth.resetPassword.success'), [
        { text: t(lang, 'common.ok'), onPress: () => router.replace('/(tabs)') },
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
                {t(lang, 'auth.resetPassword.title')}
              </Text>
              <Text style={{ fontSize: 15, color: '#4E5968', marginTop: 10, lineHeight: 24 }}>
                {t(lang, 'auth.resetPassword.subtitle')}
              </Text>
            </View>

            {!isSupabaseConfigured ? (
              /* Demo mode — flow disabled, offer a way back */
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
                {/* Expired-link notice */}
                {!hasRecoverySession ? (
                  <View
                    style={{
                      backgroundColor: 'rgba(220,38,38,0.06)',
                      borderWidth: 1,
                      borderColor: 'rgba(220,38,38,0.25)',
                      borderRadius: 14,
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      marginBottom: 20,
                    }}
                  >
                    <Text style={{ fontSize: 13, color: '#B91C1C', lineHeight: 20, fontWeight: '600' }}>
                      {t(lang, 'auth.resetPassword.expired')}
                    </Text>
                  </View>
                ) : null}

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
