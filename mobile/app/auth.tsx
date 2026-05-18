/**
 * auth.tsx — Login / Sign-up screen
 *
 * R190 (F001): Wired to Supabase email auth.
 *   - Sign-up: email + password + displayName + birthdate + segment + 3 consents
 *   - Sign-in: email + password + forgot-password link
 *   - Verification-sent state after successful sign-up
 *   - Guest / browse-without-login path preserved
 *
 * F120: DisclaimerFooter at bottom.
 * F250: No action verbs.
 * PIPA: 14세 미만 차단 notice.
 */

import { Stack, useRouter } from 'expo-router';
import { Check, ChevronLeft, Eye, EyeOff } from 'lucide-react-native';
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
// Email validation helper
// ---------------------------------------------------------------------------
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
// Field label + input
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
// Consent checkbox row
// ---------------------------------------------------------------------------
function ConsentRow({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}
    >
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          borderWidth: checked ? 0 : 1.5,
          borderColor: '#C5CDD6',
          backgroundColor: checked ? '#0F7575' : '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 10,
        }}
      >
        {checked ? <Check size={13} color="#FFFFFF" strokeWidth={3} /> : null}
      </View>
      <Text style={{ fontSize: 13, color: '#4E5968', flex: 1, lineHeight: 20 }}>
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Verification-sent screen (shown after successful sign-up)
// ---------------------------------------------------------------------------
function VerificationSentScreen({
  email,
  lang,
  onResend,
  onBack,
}: {
  email: string;
  lang: Lang;
  onResend: () => Promise<void>;
  onBack: () => void;
}) {
  const [resending, setResending] = useState(false);

  async function handleResend() {
    setResending(true);
    try {
      await onResend();
      Alert.alert('', t(lang, 'auth.resendEmailSent'));
    } finally {
      setResending(false);
    }
  }

  return (
    <View style={{ flex: 1, paddingHorizontal: 28, paddingTop: 60, alignItems: 'center' }}>
      {/* Envelope icon block */}
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: '#E6F4F4',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 28,
        }}
      >
        <Text style={{ fontSize: 32 }}>✉️</Text>
      </View>

      <Text
        style={{
          fontSize: 24,
          fontWeight: '800',
          color: '#191F28',
          textAlign: 'center',
          letterSpacing: -0.4,
          lineHeight: 32,
          marginBottom: 12,
        }}
      >
        {t(lang, 'auth.verificationSent')}
      </Text>
      <Text
        style={{
          fontSize: 14,
          color: '#4E5968',
          textAlign: 'center',
          lineHeight: 22,
          marginBottom: 8,
        }}
      >
        {t(lang, 'auth.verificationBody')}
      </Text>
      <Text
        style={{
          fontSize: 13,
          fontWeight: '700',
          color: '#0F7575',
          textAlign: 'center',
          marginBottom: 36,
        }}
      >
        {email}
      </Text>

      <Pressable
        onPress={handleResend}
        disabled={resending}
        accessibilityRole="button"
        style={{
          backgroundColor: resending ? '#8B95A1' : '#0F7575',
          borderRadius: 16,
          paddingVertical: 14,
          paddingHorizontal: 28,
          alignItems: 'center',
          width: '100%',
          marginBottom: 16,
        }}
      >
        <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>
          {resending ? '보내는 중…' : t(lang, 'auth.resendEmail')}
        </Text>
      </Pressable>

      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        style={{ paddingVertical: 8 }}
      >
        <Text style={{ fontSize: 14, color: '#8B95A1' }}>돌아가기</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------
type Tab = 'signIn' | 'signUp';

export default function AuthScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const signIn = useAuthStore((s) => s.signIn);
  const signUpEmail = useAuthStore((s) => s.signUpEmail);
  const signInEmail = useAuthStore((s) => s.signInEmail);
  const sendPasswordReset = useAuthStore((s) => s.sendPasswordReset);
  const signInWithOAuth = useAuthStore((s) => s.signInWithOAuth);

  const [tab, setTab] = useState<Tab>('signIn');
  const [loading, setLoading] = useState(false);

  // After successful sign-up — show verification-sent screen
  const [verificationSentTo, setVerificationSentTo] = useState<string | null>(null);

  // Sign-in fields
  const [siEmail, setSiEmail] = useState('');
  const [siPassword, setSiPassword] = useState('');
  const [siEmailError, setSiEmailError] = useState('');
  const [siPasswordError, setSiPasswordError] = useState('');
  const [siShowPassword, setSiShowPassword] = useState(false);
  const [siGeneralError, setSiGeneralError] = useState('');

  // Sign-up fields
  const [suEmail, setSuEmail] = useState('');
  const [suEmailError, setSuEmailError] = useState('');
  const [suPassword, setSuPassword] = useState('');
  const [suPasswordError, setSuPasswordError] = useState('');
  const [suShowPassword, setSuShowPassword] = useState(false);
  const [suName, setSuName] = useState('');
  const [suNameError, setSuNameError] = useState('');
  const [suBirthdate, setSuBirthdate] = useState('');
  const [suBirthdateError, setSuBirthdateError] = useState('');
  const [suSegment, setSuSegment] = useState<Segment>('student');

  // Consent checkboxes
  const [consentTerms, setConsentTerms] = useState(false);
  const [consentPrivacy, setConsentPrivacy] = useState(false);
  const [consentDisclaimer, setConsentDisclaimer] = useState(false);
  const [consentError, setConsentError] = useState('');

  const siEmailRef = useRef<TextInput>(null);
  const siPasswordRef = useRef<TextInput>(null);
  const suEmailRef = useRef<TextInput>(null);
  const suPasswordRef = useRef<TextInput>(null);
  const suNameRef = useRef<TextInput>(null);
  const suBirthdateRef = useRef<TextInput>(null);

  // ── Forgot password state ────────────────────────────────────────────────
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [fpEmail, setFpEmail] = useState('');
  const [fpError, setFpError] = useState('');
  const [fpSent, setFpSent] = useState(false);
  const [fpLoading, setFpLoading] = useState(false);

  // ── Sign-in handler ──────────────────────────────────────────────────────

  async function handleSignIn() {
    setSiEmailError('');
    setSiPasswordError('');
    setSiGeneralError('');

    const email = siEmail.trim();
    if (!email) {
      setSiEmailError(t(lang, 'auth.errorEmailEmpty'));
      siEmailRef.current?.focus();
      return;
    }
    if (!EMAIL_RE.test(email)) {
      setSiEmailError(t(lang, 'auth.errorEmailInvalid'));
      siEmailRef.current?.focus();
      return;
    }
    if (!siPassword) {
      setSiPasswordError(t(lang, 'auth.errorPasswordTooShort'));
      siPasswordRef.current?.focus();
      return;
    }

    setLoading(true);
    try {
      const result = await signInEmail(email, siPassword);
      if (!result.success) {
        const code = result.error;
        if (code === 'email_invalid') {
          setSiEmailError(result.message ?? t(lang, 'auth.errorEmailInvalid'));
        } else if (code === 'email_not_confirmed') {
          setSiGeneralError(result.message ?? t(lang, 'auth.errorEmailNotConfirmed'));
        } else {
          setSiGeneralError(result.message ?? t(lang, 'auth.errorInvalidCredentials'));
        }
        return;
      }
      router.back();
    } finally {
      setLoading(false);
    }
  }

  // ── Sign-up handler ──────────────────────────────────────────────────────

  async function handleSignUp() {
    setSuEmailError('');
    setSuPasswordError('');
    setSuNameError('');
    setSuBirthdateError('');
    setConsentError('');
    let hasError = false;

    const email = suEmail.trim();
    if (!email) {
      setSuEmailError(t(lang, 'auth.errorEmailEmpty'));
      hasError = true;
    } else if (!EMAIL_RE.test(email)) {
      setSuEmailError(t(lang, 'auth.errorEmailInvalid'));
      hasError = true;
    }

    if (suPassword.length < 8) {
      setSuPasswordError(t(lang, 'auth.errorPasswordTooShort'));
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

    const birthdateIso = suBirthdate.trim();
    if (!birthdateIso || !/^\d{4}-\d{2}-\d{2}$/.test(birthdateIso)) {
      setSuBirthdateError('생년월일을 YYYY-MM-DD 형식으로 입력해주세요.');
      hasError = true;
    } else {
      const birthMs = new Date(birthdateIso).getTime();
      if (Number.isNaN(birthMs)) {
        setSuBirthdateError('올바른 날짜 형식으로 입력해주세요.');
        hasError = true;
      } else {
        const ageYears = (Date.now() - birthMs) / (365.25 * 24 * 60 * 60 * 1000);
        if (ageYears < 14) {
          setSuBirthdateError(t(lang, 'auth.errorAgeTooYoung'));
          hasError = true;
        }
      }
    }

    if (!consentTerms || !consentPrivacy || !consentDisclaimer) {
      setConsentError(t(lang, 'auth.errorConsentsIncomplete'));
      hasError = true;
    }

    if (hasError) return;

    setLoading(true);
    try {
      const result = await signUpEmail({
        email,
        password: suPassword,
        segment: suSegment,
        displayName: name,
        birthdateIso,
        consentsAllChecked: consentTerms && consentPrivacy && consentDisclaimer,
      });

      if (!result.success) {
        const code = result.error;
        if (code === 'email_invalid') setSuEmailError(result.message ?? t(lang, 'auth.errorEmailInvalid'));
        else if (code === 'password_too_short') setSuPasswordError(result.message ?? t(lang, 'auth.errorPasswordTooShort'));
        else if (code === 'age_too_young') setSuBirthdateError(result.message ?? t(lang, 'auth.errorAgeTooYoung'));
        else if (code === 'consents_incomplete') setConsentError(result.message ?? t(lang, 'auth.errorConsentsIncomplete'));
        else if (code === 'email_taken') setSuEmailError(result.message ?? t(lang, 'auth.errorEmailTaken'));
        else Alert.alert('', result.message ?? '오류가 발생했어요. 다시 시도해주세요.');
        return;
      }

      setVerificationSentTo(email);
    } finally {
      setLoading(false);
    }
  }

  // ── Guest handler ────────────────────────────────────────────────────────

  function handleGuest() {
    router.back();
  }

  // ── OAuth handler (R190.2 — Google live, Apple/Kakao stubs) ─────────────

  async function handleOAuth(provider: 'google' | 'apple' | 'kakao') {
    setLoading(true);
    setSiGeneralError('');
    try {
      const result = await signInWithOAuth(provider);
      if (!result.success) {
        // Surface a friendly inline message; for Apple/Kakao this is the
        // "coming soon" notice, for Google it's the actual auth failure.
        setSiGeneralError(result.message ?? '로그인 중 오류가 발생했어요. 다시 시도해주세요.');
        return;
      }
      // onAuthStateChange listener will also navigate, but we route immediately
      // to avoid a perceptible delay after the browser closes.
      router.replace('/(tabs)' as never);
    } finally {
      setLoading(false);
    }
  }

  // ── Forgot password handler ──────────────────────────────────────────────

  async function handleForgotPassword() {
    setFpError('');
    const email = fpEmail.trim();
    if (!email || !EMAIL_RE.test(email)) {
      setFpError(t(lang, 'auth.errorEmailInvalid'));
      return;
    }
    setFpLoading(true);
    try {
      const result = await sendPasswordReset(email);
      if (!result.success) {
        setFpError(result.message ?? '오류가 발생했어요. 다시 시도해주세요.');
        return;
      }
      setFpSent(true);
    } finally {
      setFpLoading(false);
    }
  }

  // ── Resend verification email ────────────────────────────────────────────

  async function handleResendVerification() {
    if (!verificationSentTo) return;
    // Supabase auth.resend() re-sends the signup confirmation email.
    const { supabase: sbClient } = await import('@/lib/supabase');
    if (sbClient) {
      await sbClient.auth.resend({ type: 'signup', email: verificationSentTo });
    }
  }

  // ---------------------------------------------------------------------------
  // Forgot password inline screen
  // ---------------------------------------------------------------------------

  if (forgotPasswordOpen) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
        <Stack.Screen options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }} />
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 4, paddingBottom: 8 }}>
                <Pressable
                  onPress={() => setForgotPasswordOpen(false)}
                  style={{ padding: 12 }}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'a11y.back')}
                >
                  <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
                </Pressable>
              </View>
              <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
                <Text style={{ fontSize: 26, fontWeight: '800', color: '#191F28', letterSpacing: -0.4, lineHeight: 34, marginBottom: 10 }}>
                  {t(lang, 'auth.resetPasswordTitle')}
                </Text>
                <Text style={{ fontSize: 14, color: '#4E5968', lineHeight: 22, marginBottom: 28 }}>
                  {t(lang, 'auth.resetPasswordBody')}
                </Text>

                {fpSent ? (
                  <View style={{ backgroundColor: '#E6F4F4', borderRadius: 14, padding: 16 }}>
                    <Text style={{ fontSize: 14, color: '#0F7575', fontWeight: '600', lineHeight: 22 }}>
                      {t(lang, 'auth.resetPasswordSent')}
                    </Text>
                  </View>
                ) : (
                  <>
                    <Field label={t(lang, 'auth.emailLabel')}>
                      <TextInput
                        value={fpEmail}
                        onChangeText={(v) => { setFpEmail(v); setFpError(''); }}
                        placeholder={t(lang, 'auth.emailPlaceholder')}
                        placeholderTextColor="#B0B9C5"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="go"
                        onSubmitEditing={handleForgotPassword}
                        accessibilityLabel={t(lang, 'auth.emailLabel')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderWidth: fpError ? 2 : 1,
                          borderColor: fpError ? '#DC2626' : '#E0E5EB',
                          borderRadius: 14,
                          paddingHorizontal: 16,
                          paddingVertical: 14,
                          fontSize: 16,
                          color: '#191F28',
                        }}
                      />
                      {fpError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{fpError}</Text> : null}
                    </Field>

                    <Pressable
                      onPress={handleForgotPassword}
                      disabled={fpLoading}
                      accessibilityRole="button"
                      style={{
                        backgroundColor: fpLoading ? '#8B95A1' : '#0F7575',
                        borderRadius: 16,
                        paddingVertical: 16,
                        alignItems: 'center',
                        marginTop: 4,
                      }}
                    >
                      <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }}>
                        {fpLoading ? '보내는 중…' : t(lang, 'auth.resetPasswordCta')}
                      </Text>
                    </Pressable>
                  </>
                )}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
        {/* F120 */}
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(250,251,252,0.97)', borderTopWidth: 1, borderTopColor: '#E0E5EB', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 }}>
          <Text style={{ fontSize: 11, color: '#8B95A1', textAlign: 'center', lineHeight: 16 }}>{t(lang, 'disclaimer.short')}</Text>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // Verification-sent state
  // ---------------------------------------------------------------------------

  if (verificationSentTo) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
        <Stack.Screen options={{ headerShown: false, presentation: 'modal', animation: 'slide_from_bottom' }} />
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <VerificationSentScreen
            email={verificationSentTo}
            lang={lang}
            onResend={handleResendVerification}
            onBack={() => setVerificationSentTo(null)}
          />
        </SafeAreaView>
        {/* F120 */}
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(250,251,252,0.97)', borderTopWidth: 1, borderTopColor: '#E0E5EB', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 16 }}>
          <Text style={{ fontSize: 11, color: '#8B95A1', textAlign: 'center', lineHeight: 16 }}>{t(lang, 'disclaimer.short')}</Text>
        </View>
      </View>
    );
  }

  // ---------------------------------------------------------------------------
  // Render main form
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

            {/* Hero title */}
            <View style={{ paddingHorizontal: 20, paddingTop: 12 }}>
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

            {/* OAuth row — Google live, Apple/Kakao coming soon (R190.2) */}
            <View style={{ paddingHorizontal: 20, marginTop: 28 }}>
              <Pressable
                onPress={() => handleOAuth('google')}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel={t(lang, 'auth.oauthGoogleCta')}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderWidth: 1,
                  borderColor: '#E0E5EB',
                  borderRadius: 14,
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 10,
                }}
              >
                {/* Google "G" mark — simple coloured circle (avoid bundling
                    a remote SVG; keeps offline-first guarantee) */}
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1.5,
                    borderColor: '#4285F4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 10,
                  }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '800', color: '#4285F4' }}>G</Text>
                </View>
                <Text style={{ fontSize: 15, fontWeight: '700', color: '#191F28' }}>
                  {t(lang, 'auth.oauthGoogleCta')}
                </Text>
              </Pressable>

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Pressable
                  onPress={() => handleOAuth('apple')}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'auth.oauthAppleCta')}
                  style={{
                    flex: 1,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1,
                    borderColor: '#E0E5EB',
                    borderRadius: 14,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0.6,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: '#191F28' }}>
                    {t(lang, 'auth.oauthAppleCta')}
                  </Text>
                  <Text style={{ fontSize: 10, color: '#8B95A1', marginLeft: 6 }}>
                    {t(lang, 'auth.oauthComingSoon')}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => handleOAuth('kakao')}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'auth.oauthKakaoCta')}
                  style={{
                    flex: 1,
                    backgroundColor: '#FFFFFF',
                    borderWidth: 1,
                    borderColor: '#E0E5EB',
                    borderRadius: 14,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0.6,
                  }}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: '#191F28' }}>
                    {t(lang, 'auth.oauthKakaoCta')}
                  </Text>
                  <Text style={{ fontSize: 10, color: '#8B95A1', marginLeft: 6 }}>
                    {t(lang, 'auth.oauthComingSoon')}
                  </Text>
                </Pressable>
              </View>

              {/* Divider */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 22, marginBottom: 6 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: '#E0E5EB' }} />
                <Text style={{ fontSize: 12, color: '#8B95A1', marginHorizontal: 12, fontWeight: '600' }}>
                  {t(lang, 'auth.oauthOrEmail')}
                </Text>
                <View style={{ flex: 1, height: 1, backgroundColor: '#E0E5EB' }} />
              </View>
            </View>

            {/* Tab switcher */}
            <View
              style={{
                flexDirection: 'row',
                marginHorizontal: 20,
                marginTop: 14,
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
                  {/* Sign-in: email */}
                  <Field label={t(lang, 'auth.emailLabel')}>
                    <TextInput
                      ref={siEmailRef}
                      value={siEmail}
                      onChangeText={(v) => { setSiEmail(v); setSiEmailError(''); setSiGeneralError(''); }}
                      placeholder={t(lang, 'auth.emailPlaceholder')}
                      placeholderTextColor="#B0B9C5"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                      onSubmitEditing={() => siPasswordRef.current?.focus()}
                      accessibilityLabel={t(lang, 'auth.emailLabel')}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderWidth: siEmailError ? 2 : 1,
                        borderColor: siEmailError ? '#DC2626' : '#E0E5EB',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        fontSize: 16,
                        color: '#191F28',
                      }}
                    />
                    {siEmailError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{siEmailError}</Text> : null}
                  </Field>

                  {/* Sign-in: password */}
                  <Field label={t(lang, 'auth.passwordLabel')}>
                    <View style={{ position: 'relative' }}>
                      <TextInput
                        ref={siPasswordRef}
                        value={siPassword}
                        onChangeText={(v) => { setSiPassword(v); setSiPasswordError(''); setSiGeneralError(''); }}
                        placeholder={t(lang, 'auth.passwordPlaceholder')}
                        placeholderTextColor="#B0B9C5"
                        secureTextEntry={!siShowPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="go"
                        onSubmitEditing={handleSignIn}
                        accessibilityLabel={t(lang, 'auth.passwordLabel')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderWidth: siPasswordError ? 2 : 1,
                          borderColor: siPasswordError ? '#DC2626' : '#E0E5EB',
                          borderRadius: 14,
                          paddingHorizontal: 16,
                          paddingRight: 48,
                          paddingVertical: 14,
                          fontSize: 16,
                          color: '#191F28',
                        }}
                      />
                      <Pressable
                        onPress={() => setSiShowPassword((v) => !v)}
                        style={{ position: 'absolute', right: 14, top: 14 }}
                        accessibilityRole="button"
                        accessibilityLabel={siShowPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                      >
                        {siShowPassword
                          ? <EyeOff size={20} color="#8B95A1" />
                          : <Eye size={20} color="#8B95A1" />}
                      </Pressable>
                    </View>
                    {siPasswordError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{siPasswordError}</Text> : null}
                  </Field>

                  {/* Forgot password link */}
                  <Pressable
                    onPress={() => { setFpEmail(siEmail.trim()); setFpSent(false); setFpError(''); setForgotPasswordOpen(true); }}
                    accessibilityRole="button"
                    style={{ alignSelf: 'flex-end', marginTop: -8, marginBottom: 16 }}
                  >
                    <Text style={{ fontSize: 13, color: '#0F7575', fontWeight: '600' }}>
                      {t(lang, 'auth.forgotPassword')}
                    </Text>
                  </Pressable>

                  {/* General error banner (not-confirmed, invalid credentials) */}
                  {siGeneralError ? (
                    <View style={{ backgroundColor: '#FEF2F2', borderRadius: 10, padding: 12, marginBottom: 16 }}>
                      <Text style={{ fontSize: 13, color: '#DC2626', lineHeight: 20 }}>{siGeneralError}</Text>
                    </View>
                  ) : null}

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
                </>
              ) : (
                <>
                  {/* Sign-up: email */}
                  <Field label={t(lang, 'auth.emailLabel')}>
                    <TextInput
                      ref={suEmailRef}
                      value={suEmail}
                      onChangeText={(v) => { setSuEmail(v); setSuEmailError(''); }}
                      placeholder={t(lang, 'auth.emailPlaceholder')}
                      placeholderTextColor="#B0B9C5"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="next"
                      onSubmitEditing={() => suPasswordRef.current?.focus()}
                      accessibilityLabel={t(lang, 'auth.emailLabel')}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderWidth: suEmailError ? 2 : 1,
                        borderColor: suEmailError ? '#DC2626' : '#E0E5EB',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        fontSize: 16,
                        color: '#191F28',
                      }}
                    />
                    {suEmailError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{suEmailError}</Text> : null}
                  </Field>

                  {/* Sign-up: password */}
                  <Field label={t(lang, 'auth.passwordLabel')} hint={t(lang, 'auth.passwordPlaceholder')}>
                    <View style={{ position: 'relative' }}>
                      <TextInput
                        ref={suPasswordRef}
                        value={suPassword}
                        onChangeText={(v) => { setSuPassword(v); setSuPasswordError(''); }}
                        placeholder={t(lang, 'auth.passwordPlaceholder')}
                        placeholderTextColor="#B0B9C5"
                        secureTextEntry={!suShowPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        returnKeyType="next"
                        onSubmitEditing={() => suNameRef.current?.focus()}
                        accessibilityLabel={t(lang, 'auth.passwordLabel')}
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderWidth: suPasswordError ? 2 : 1,
                          borderColor: suPasswordError ? '#DC2626' : '#E0E5EB',
                          borderRadius: 14,
                          paddingHorizontal: 16,
                          paddingRight: 48,
                          paddingVertical: 14,
                          fontSize: 16,
                          color: '#191F28',
                        }}
                      />
                      <Pressable
                        onPress={() => setSuShowPassword((v) => !v)}
                        style={{ position: 'absolute', right: 14, top: 14 }}
                        accessibilityRole="button"
                        accessibilityLabel={suShowPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                      >
                        {suShowPassword
                          ? <EyeOff size={20} color="#8B95A1" />
                          : <Eye size={20} color="#8B95A1" />}
                      </Pressable>
                    </View>
                    {suPasswordError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{suPasswordError}</Text> : null}
                  </Field>

                  {/* Sign-up: display name */}
                  <Field
                    label={t(lang, 'auth.displayNameLabel')}
                    hint={t(lang, 'profileEdit.displayNameHint')}
                  >
                    <TextInput
                      ref={suNameRef}
                      value={suName}
                      onChangeText={(v) => { setSuName(v); setSuNameError(''); }}
                      placeholder={t(lang, 'auth.displayNamePlaceholder')}
                      placeholderTextColor="#B0B9C5"
                      maxLength={20}
                      returnKeyType="next"
                      onSubmitEditing={() => suBirthdateRef.current?.focus()}
                      accessibilityLabel={t(lang, 'auth.displayNameLabel')}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderWidth: suNameError ? 2 : 1,
                        borderColor: suNameError ? '#DC2626' : '#E0E5EB',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        fontSize: 16,
                        color: '#191F28',
                      }}
                    />
                    {suNameError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{suNameError}</Text> : null}
                  </Field>

                  {/* Sign-up: birthdate */}
                  <Field label={t(lang, 'auth.birthdateLabel')} hint={t(lang, 'auth.birthdateHint')}>
                    <TextInput
                      ref={suBirthdateRef}
                      value={suBirthdate}
                      onChangeText={(v) => { setSuBirthdate(v); setSuBirthdateError(''); }}
                      placeholder={t(lang, 'auth.birthdatePlaceholder')}
                      placeholderTextColor="#B0B9C5"
                      keyboardType="numbers-and-punctuation"
                      returnKeyType="done"
                      accessibilityLabel={t(lang, 'auth.birthdateLabel')}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderWidth: suBirthdateError ? 2 : 1,
                        borderColor: suBirthdateError ? '#DC2626' : '#E0E5EB',
                        borderRadius: 14,
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        fontSize: 16,
                        color: '#191F28',
                      }}
                    />
                    {suBirthdateError ? <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{suBirthdateError}</Text> : null}
                  </Field>

                  {/* Sign-up: segment picker */}
                  <Field label={t(lang, 'auth.segmentLabel')}>
                    <SegmentPicker value={suSegment} onChange={setSuSegment} lang={lang} />
                  </Field>

                  {/* Consent checkboxes */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#4E5968', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                      동의 사항
                    </Text>
                    <ConsentRow
                      checked={consentTerms}
                      onToggle={() => { setConsentTerms((v) => !v); setConsentError(''); }}
                      label={t(lang, 'auth.consentTerms')}
                    />
                    <ConsentRow
                      checked={consentPrivacy}
                      onToggle={() => { setConsentPrivacy((v) => !v); setConsentError(''); }}
                      label={t(lang, 'auth.consentPrivacy')}
                    />
                    <ConsentRow
                      checked={consentDisclaimer}
                      onToggle={() => { setConsentDisclaimer((v) => !v); setConsentError(''); }}
                      label={t(lang, 'auth.consentDisclaimer')}
                    />
                    {consentError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>{consentError}</Text>
                    ) : null}
                  </View>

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
                </>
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

// signIn kept for backward compat — screens that used the old Phase 0 path
// still call useAuthStore(s => s.signIn) for guest/demo fallback.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const _keepSignIn = true;
