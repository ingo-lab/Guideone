/**
 * auth.tsx — Login / Sign-up screen (Phase 0 demo + Phase 1 Supabase dual-mode)
 *
 * Phase 0: single-device local persistence via secureStorage.
 *   - Password + SSO fields hidden; only email required.
 * Phase 1 (isSupabaseConfigured): email + password required;
 *   SSO buttons (카카오 / Apple / Google) shown; 비밀번호 찾기 link shown.
 *
 * F250: no action verbs.
 * PIPA: 14세 미만 등록 불가 notice in fine print.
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
import { getResetRedirectUrl } from '@/lib/passwordReset';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { ALL_SEGMENTS, type Segment, useAuthStore } from '@/stores/auth';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

/** R211 — seconds the "확인 메일 다시 보내기" button stays disabled after a press. */
const RESEND_COOLDOWN_SECONDS = 30;

// ---------------------------------------------------------------------------
// Segment picker — scrollable horizontal row
// ---------------------------------------------------------------------------
function SegmentPicker({
  value,
  onChange,
  lang,
}: {
  value: Segment;
  onChange: (s: Segment) => void;
  lang: Lang;
}) {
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
// Field label + input wrapper
// ---------------------------------------------------------------------------
function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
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
        {label}
      </Text>
      {children}
      {hint ? (
        <Text style={{ fontSize: 11, color: '#8B95A1', marginTop: 4 }}>{hint}</Text>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// SSO button
// ---------------------------------------------------------------------------
function SsoButton({
  label,
  onPress,
  disabled,
  bgColor,
  textColor,
}: {
  label: string;
  onPress: () => void;
  disabled: boolean;
  bgColor: string;
  textColor: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        backgroundColor: bgColor,
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E0E5EB',
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Text style={{ fontSize: 15, fontWeight: '700', color: textColor }}>{label}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Shared input style helper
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

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
type Tab = 'signIn' | 'signUp';

export default function AuthScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const socialSignIn = useAuthStore((s) => s.socialSignIn);

  const [tab, setTab] = useState<Tab>('signIn');
  const [loading, setLoading] = useState(false);

  // R211 — Email-confirmation pending state (signup returned no session).
  const [confirmPendingEmail, setConfirmPendingEmail] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Sign-in fields
  const [siEmail, setSiEmail] = useState('');
  const [siEmailError, setSiEmailError] = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siPasswordError, setSiPasswordError] = useState('');

  // Sign-up fields
  const [suEmail, setSuEmail] = useState('');
  const [suEmailError, setSuEmailError] = useState('');
  const [suName, setSuName] = useState('');
  const [suNameError, setSuNameError] = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suPasswordError, setSuPasswordError] = useState('');
  const [suPasswordConfirm, setSuPasswordConfirm] = useState('');
  const [suPasswordConfirmError, setSuPasswordConfirmError] = useState('');
  const [suSegment, setSuSegment] = useState<Segment>('student');

  const siEmailRef = useRef<TextInput>(null);
  const siPasswordRef = useRef<TextInput>(null);
  const suEmailRef = useRef<TextInput>(null);
  const suNameRef = useRef<TextInput>(null);
  const suPasswordRef = useRef<TextInput>(null);
  const suPasswordConfirmRef = useRef<TextInput>(null);

  // ── Resend-confirmation cooldown countdown ───────────────────────────────
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [resendCooldown]);

  // ── Sign-in handler ──────────────────────────────────────────────────────

  async function handleSignIn() {
    setSiEmailError('');
    setSiPasswordError('');
    const email = siEmail.trim();
    let hasError = false;

    if (!email) {
      setSiEmailError(t(lang, 'auth.errorEmailEmpty'));
      hasError = true;
    } else if (!EMAIL_RE.test(email)) {
      setSiEmailError(t(lang, 'auth.errorEmailInvalid'));
      hasError = true;
    }

    if (isSupabaseConfigured) {
      if (!siPassword) {
        setSiPasswordError(t(lang, 'auth.errorPasswordEmpty'));
        hasError = true;
      } else if (siPassword.length < MIN_PASSWORD_LENGTH) {
        setSiPasswordError(t(lang, 'auth.errorPasswordTooShort'));
        hasError = true;
      }
    }

    if (hasError) {
      if (!email || !EMAIL_RE.test(email)) siEmailRef.current?.focus();
      else if (isSupabaseConfigured && !siPassword) siPasswordRef.current?.focus();
      return;
    }

    setLoading(true);
    try {
      const user = await signIn(email, isSupabaseConfigured ? siPassword : undefined);
      if (!user) {
        setSiEmailError(t(lang, 'auth.signInNotFound'));
        return;
      }
      router.back();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t(lang, 'common.errorGeneric');
      setSiEmailError(message);
    } finally {
      setLoading(false);
    }
  }

  // ── Sign-up handler ──────────────────────────────────────────────────────

  async function handleSignUp() {
    setSuEmailError('');
    setSuNameError('');
    setSuPasswordError('');
    setSuPasswordConfirmError('');
    let hasError = false;

    const email = suEmail.trim();
    if (!email) {
      setSuEmailError(t(lang, 'auth.errorEmailEmpty'));
      hasError = true;
    } else if (!EMAIL_RE.test(email)) {
      setSuEmailError(t(lang, 'auth.errorEmailInvalid'));
      hasError = true;
    }

    const name = suName.trim();
    if (!name) {
      setSuNameError(t(lang, 'auth.errorNameEmpty'));
      hasError = true;
    } else if (name.length > 20) {
      setSuNameError(t(lang, 'auth.errorNameTooLong'));
      hasError = true;
    }

    if (isSupabaseConfigured) {
      if (!suPassword) {
        setSuPasswordError(t(lang, 'auth.errorPasswordEmpty'));
        hasError = true;
      } else if (suPassword.length < MIN_PASSWORD_LENGTH) {
        setSuPasswordError(t(lang, 'auth.errorPasswordTooShort'));
        hasError = true;
      }
      if (suPassword && suPasswordConfirm && suPassword !== suPasswordConfirm) {
        setSuPasswordConfirmError(t(lang, 'auth.errorPasswordMismatch'));
        hasError = true;
      }
    }

    if (hasError) return;

    setLoading(true);
    try {
      await signUp({
        email,
        password: isSupabaseConfigured ? suPassword : '',
        displayName: name,
        segment: suSegment,
      });

      // R211 — Supabase signup with email confirmation enabled returns a user
      // but no active session. Detect that case and surface a "확인 메일 다시
      // 보내기" affordance instead of routing straight in. Demo mode (no
      // Supabase) always has an immediate local session → never pending.
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setConfirmPendingEmail(email);
          setResendCooldown(RESEND_COOLDOWN_SECONDS);
          return;
        }
      }

      Alert.alert('', t(lang, 'auth.signUpSuccess'), [
        { text: t(lang, 'common.ok'), onPress: () => router.back() },
      ]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t(lang, 'common.errorGeneric');
      setSuEmailError(message);
    } finally {
      setLoading(false);
    }
  }

  // ── Resend-confirmation handler ──────────────────────────────────────────

  async function handleResendConfirm() {
    if (!isSupabaseConfigured || !supabase || !confirmPendingEmail) return;
    if (resendCooldown > 0) return;
    setResendCooldown(RESEND_COOLDOWN_SECONDS);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: confirmPendingEmail,
      });
      Alert.alert(
        '',
        error ? t(lang, 'common.errorGeneric') : t(lang, 'auth.resendConfirmSent'),
      );
    } catch {
      Alert.alert('', t(lang, 'common.errorGeneric'));
    }
  }

  // ── Password reset handler ───────────────────────────────────────────────

  async function handleForgotPassword() {
    const email = siEmail.trim();
    if (!email || !EMAIL_RE.test(email)) {
      setSiEmailError(t(lang, 'auth.errorEmailInvalid'));
      siEmailRef.current?.focus();
      return;
    }
    if (!isSupabaseConfigured || !supabase) return;
    setLoading(true);
    try {
      // R211 — include a redirect so the recovery email re-opens the app/SPA on
      // /reset-password where the user sets a new password. The redirect URL
      // must be allowlisted in Supabase Auth → URL Configuration.
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: getResetRedirectUrl(),
      });
      if (error) {
        Alert.alert('', t(lang, 'common.errorGeneric'));
      } else {
        Alert.alert('', t(lang, 'auth.resetPasswordSent'));
      }
    } finally {
      setLoading(false);
    }
  }

  // ── Guest handler ────────────────────────────────────────────────────────

  function handleGuest() {
    router.back();
  }

  // ── SSO handler ──────────────────────────────────────────────────────────

  async function handleSso(provider: 'kakao' | 'apple' | 'google') {
    setLoading(true);
    try {
      await socialSignIn(provider);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t(lang, 'common.errorGeneric');
      Alert.alert('', message);
    } finally {
      setLoading(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'modal',
          animation: 'slide_from_bottom',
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
            </View>

            {/* DEMO banner — only shown when Supabase is NOT configured */}
            {!isSupabaseConfigured && (
              <View
                style={{
                  marginHorizontal: 20,
                  backgroundColor: 'rgba(245,158,11,0.08)',
                  borderWidth: 1,
                  borderColor: 'rgba(245,158,11,0.3)',
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                }}
              >
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '800',
                    letterSpacing: 1.2,
                    color: '#B45309',
                    textTransform: 'uppercase',
                  }}
                >
                  {t(lang, 'auth.demoBadge')}
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#191F28', marginTop: 4, lineHeight: 20 }}>
                  {t(lang, 'auth.demoBody')}
                </Text>
              </View>
            )}

            {/* Hero title */}
            <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
              <Text
                style={{
                  fontSize: 28,
                  fontWeight: '800',
                  color: '#191F28',
                  letterSpacing: -0.5,
                  lineHeight: 36,
                }}
              >
                {t(lang, 'auth.heroTitle')}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  color: '#4E5968',
                  marginTop: 10,
                  lineHeight: 24,
                }}
              >
                {t(lang, 'auth.heroSubtitle')}
              </Text>
            </View>

            {/* Tab switcher */}
            <View
              style={{
                flexDirection: 'row',
                marginHorizontal: 20,
                marginTop: 28,
                backgroundColor: '#F2F4F6',
                borderRadius: 14,
                padding: 4,
              }}
            >
              {(['signIn', 'signUp'] as Tab[]).map((t_) => (
                <Pressable
                  key={t_}
                  onPress={() => setTab(t_)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: tab === t_ }}
                  style={{
                    flex: 1,
                    paddingVertical: 10,
                    borderRadius: 11,
                    backgroundColor: tab === t_ ? '#FFFFFF' : 'transparent',
                    alignItems: 'center',
                    shadowColor: tab === t_ ? '#000' : 'transparent',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: tab === t_ ? 0.08 : 0,
                    shadowRadius: 4,
                    elevation: tab === t_ ? 2 : 0,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: '700',
                      color: tab === t_ ? '#0F7575' : '#8B95A1',
                    }}
                  >
                    {t_ === 'signIn' ? t(lang, 'auth.tabSignIn') : t(lang, 'auth.tabSignUp')}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Form */}
            <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
              {tab === 'signIn' ? (
                <>
                  {/* Email */}
                  <Field label={t(lang, 'auth.emailLabel')}>
                    <TextInput
                      ref={siEmailRef}
                      value={siEmail}
                      onChangeText={(v) => { setSiEmail(v); setSiEmailError(''); }}
                      placeholder={t(lang, 'auth.emailPlaceholder')}
                      placeholderTextColor={fg.tertiary}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType={isSupabaseConfigured ? 'next' : 'go'}
                      onSubmitEditing={() => {
                        if (isSupabaseConfigured) siPasswordRef.current?.focus();
                        else handleSignIn();
                      }}
                      accessibilityLabel={t(lang, 'auth.emailLabel')}
                      style={inputStyle(Boolean(siEmailError))}
                    />
                    {siEmailError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {siEmailError}
                      </Text>
                    ) : null}
                  </Field>

                  {/* Password — only when Supabase configured */}
                  {isSupabaseConfigured && (
                    <Field label={t(lang, 'auth.passwordLabel')}>
                      <TextInput
                        ref={siPasswordRef}
                        value={siPassword}
                        onChangeText={(v) => { setSiPassword(v); setSiPasswordError(''); }}
                        placeholder={t(lang, 'auth.passwordPlaceholder')}
                        placeholderTextColor={fg.tertiary}
                        secureTextEntry
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="go"
                        onSubmitEditing={handleSignIn}
                        accessibilityLabel={t(lang, 'auth.passwordLabel')}
                        style={inputStyle(Boolean(siPasswordError))}
                      />
                      {siPasswordError ? (
                        <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                          {siPasswordError}
                        </Text>
                      ) : null}
                    </Field>
                  )}

                  <Pressable
                    onPress={handleSignIn}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel={t(lang, 'auth.signInCta')}
                    style={{
                      backgroundColor: loading ? '#8B95A1' : '#0F7575',
                      borderRadius: 16,
                      paddingVertical: 16,
                      alignItems: 'center',
                      marginTop: 4,
                    }}
                  >
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>
                      {loading ? t(lang, 'auth.signInLoading') : t(lang, 'auth.signInCta')}
                    </Text>
                  </Pressable>

                  {/* 비밀번호 찾기 — only when Supabase configured */}
                  {isSupabaseConfigured && (
                    <Pressable
                      onPress={handleForgotPassword}
                      disabled={loading}
                      accessibilityRole="button"
                      accessibilityLabel={t(lang, 'auth.forgotPassword')}
                      style={{ alignItems: 'center', marginTop: 14, paddingVertical: 6 }}
                    >
                      <Text style={{ fontSize: 13, color: '#0F7575', fontWeight: '600' }}>
                        {t(lang, 'auth.forgotPassword')}
                      </Text>
                    </Pressable>
                  )}
                </>
              ) : (
                <>
                  {/* Email */}
                  <Field label={t(lang, 'auth.emailLabel')}>
                    <TextInput
                      ref={suEmailRef}
                      value={suEmail}
                      onChangeText={(v) => { setSuEmail(v); setSuEmailError(''); }}
                      placeholder={t(lang, 'auth.emailPlaceholder')}
                      placeholderTextColor={fg.tertiary}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                      onSubmitEditing={() => suNameRef.current?.focus()}
                      accessibilityLabel={t(lang, 'auth.emailLabel')}
                      style={inputStyle(Boolean(suEmailError))}
                    />
                    {suEmailError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {suEmailError}
                      </Text>
                    ) : null}
                  </Field>

                  {/* Display name */}
                  <Field
                    label={t(lang, 'auth.displayNameLabel')}
                    hint={t(lang, 'profileEdit.displayNameHint')}
                  >
                    <TextInput
                      ref={suNameRef}
                      value={suName}
                      onChangeText={(v) => { setSuName(v); setSuNameError(''); }}
                      placeholder={t(lang, 'auth.displayNamePlaceholder')}
                      placeholderTextColor={fg.tertiary}
                      maxLength={20}
                      returnKeyType={isSupabaseConfigured ? 'next' : 'done'}
                      onSubmitEditing={() => {
                        if (isSupabaseConfigured) suPasswordRef.current?.focus();
                        else handleSignUp();
                      }}
                      accessibilityLabel={t(lang, 'auth.displayNameLabel')}
                      style={inputStyle(Boolean(suNameError))}
                    />
                    {suNameError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {suNameError}
                      </Text>
                    ) : null}
                  </Field>

                  {/* Password fields — only when Supabase configured */}
                  {isSupabaseConfigured && (
                    <>
                      <Field label={t(lang, 'auth.passwordLabel')}>
                        <TextInput
                          ref={suPasswordRef}
                          value={suPassword}
                          onChangeText={(v) => { setSuPassword(v); setSuPasswordError(''); }}
                          placeholder={t(lang, 'auth.passwordPlaceholder')}
                          placeholderTextColor={fg.tertiary}
                          secureTextEntry
                          autoCapitalize="none"
                          autoCorrect={false}
                          returnKeyType="next"
                          onSubmitEditing={() => suPasswordConfirmRef.current?.focus()}
                          accessibilityLabel={t(lang, 'auth.passwordLabel')}
                          style={inputStyle(Boolean(suPasswordError))}
                        />
                        {suPasswordError ? (
                          <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                            {suPasswordError}
                          </Text>
                        ) : null}
                      </Field>

                      <Field label={t(lang, 'auth.passwordConfirmLabel')}>
                        <TextInput
                          ref={suPasswordConfirmRef}
                          value={suPasswordConfirm}
                          onChangeText={(v) => { setSuPasswordConfirm(v); setSuPasswordConfirmError(''); }}
                          placeholder={t(lang, 'auth.passwordConfirmPlaceholder')}
                          placeholderTextColor={fg.tertiary}
                          secureTextEntry
                          autoCapitalize="none"
                          autoCorrect={false}
                          returnKeyType="done"
                          onSubmitEditing={handleSignUp}
                          accessibilityLabel={t(lang, 'auth.passwordConfirmLabel')}
                          style={inputStyle(Boolean(suPasswordConfirmError))}
                        />
                        {suPasswordConfirmError ? (
                          <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                            {suPasswordConfirmError}
                          </Text>
                        ) : null}
                      </Field>
                    </>
                  )}

                  {/* Segment picker */}
                  <Field label={t(lang, 'auth.segmentLabel')}>
                    <SegmentPicker value={suSegment} onChange={setSuSegment} lang={lang} />
                  </Field>

                  <Pressable
                    onPress={handleSignUp}
                    disabled={loading}
                    accessibilityRole="button"
                    accessibilityLabel={t(lang, 'auth.signUpCta')}
                    style={{
                      backgroundColor: loading ? '#8B95A1' : '#0F7575',
                      borderRadius: 16,
                      paddingVertical: 16,
                      alignItems: 'center',
                      marginTop: 4,
                    }}
                  >
                    <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>
                      {loading ? t(lang, 'auth.signUpLoading') : t(lang, 'auth.signUpCta')}
                    </Text>
                  </Pressable>

                  {/* R211 — Email-confirmation pending notice + resend button.
                      Only shown after a Supabase signup that returned no session. */}
                  {isSupabaseConfigured && confirmPendingEmail ? (
                    <View
                      style={{
                        marginTop: 16,
                        backgroundColor: 'rgba(15,117,117,0.06)',
                        borderWidth: 1,
                        borderColor: 'rgba(15,117,117,0.2)',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                      }}
                    >
                      <Text style={{ fontSize: 13, color: '#191F28', lineHeight: 20, fontWeight: '600' }}>
                        {t(lang, 'auth.confirmPending')}
                      </Text>
                      <Pressable
                        onPress={handleResendConfirm}
                        disabled={resendCooldown > 0}
                        accessibilityRole="button"
                        accessibilityLabel={t(lang, 'auth.resendConfirm')}
                        style={{ marginTop: 10, alignSelf: 'flex-start', opacity: resendCooldown > 0 ? 0.5 : 1 }}
                      >
                        <Text style={{ fontSize: 13, color: '#0F7575', fontWeight: '700' }}>
                          {resendCooldown > 0
                            ? t(lang, 'auth.resendConfirmCooldown').replace('{sec}', String(resendCooldown))
                            : t(lang, 'auth.resendConfirm')}
                        </Text>
                      </Pressable>
                    </View>
                  ) : null}
                </>
              )}

              {/* SSO buttons — only when Supabase configured */}
              {isSupabaseConfigured && (
                <View style={{ marginTop: 24 }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 20,
                      gap: 12,
                    }}
                  >
                    <View style={{ flex: 1, height: 1, backgroundColor: '#E0E5EB' }} />
                    <Text style={{ fontSize: 12, color: '#8B95A1', fontWeight: '600' }}>
                      {t(lang, 'auth.or')}
                    </Text>
                    <View style={{ flex: 1, height: 1, backgroundColor: '#E0E5EB' }} />
                  </View>

                  <SsoButton
                    label={t(lang, 'auth.kakao')}
                    onPress={() => handleSso('kakao')}
                    disabled={loading}
                    bgColor="#FEE500"
                    textColor="#191F28"
                  />
                  <SsoButton
                    label={t(lang, 'auth.apple')}
                    onPress={() => handleSso('apple')}
                    disabled={loading}
                    bgColor="#000000"
                    textColor="#FFFFFF"
                  />
                  <SsoButton
                    label={t(lang, 'auth.google')}
                    onPress={() => handleSso('google')}
                    disabled={loading}
                    bgColor="#FFFFFF"
                    textColor="#191F28"
                  />
                </View>
              )}

              {/* Guest / skip */}
              <Pressable
                onPress={handleGuest}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'auth.guestCta')}
                style={{ alignItems: 'center', marginTop: 20, paddingVertical: 8 }}
              >
                <Text style={{ fontSize: 14, color: '#4E5968', fontWeight: '600' }}>
                  {t(lang, 'auth.guestCta')}
                </Text>
              </Pressable>
            </View>

            {/* Fine print */}
            <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
              <Text
                style={{
                  fontSize: 11,
                  color: '#8B95A1',
                  textAlign: 'center',
                  lineHeight: 16,
                }}
              >
                {t(lang, 'auth.finePrint')}
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Sticky disclaimer */}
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
        <Text
          style={{
            fontSize: 11,
            color: '#8B95A1',
            textAlign: 'center',
            lineHeight: 16,
          }}
        >
          {t(lang, 'disclaimer.short')}
        </Text>
      </View>
    </View>
  );
}
