/**
 * auth.tsx — Login / Sign-up screen (Phase 0 local auth)
 *
 * Phase 0: single-device local persistence via secureStorage.
 * Phase 1: swap signUp / signIn store actions for Supabase Auth calls —
 *   the UI + validation layer stays identical.
 *
 * F120: DisclaimerFooter shown at bottom.
 * F250: no action verbs.
 * PIPA: 14세 미만 등록 불가 notice in fine print.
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
// Main screen
// ---------------------------------------------------------------------------
type Tab = 'signIn' | 'signUp';

export default function AuthScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const signIn = useAuthStore((s) => s.signIn);
  const signUp = useAuthStore((s) => s.signUp);
  const startGuestSession = useAuthStore((s) => s.startGuestSession);

  const [tab, setTab] = useState<Tab>('signIn');
  const [loading, setLoading] = useState(false);

  // Round 198 — network-error banner state. When set, surfaces an inline
  // 안내 + 게스트 시작 CTA. Cleared whenever the user retries.
  const [networkBanner, setNetworkBanner] = useState(false);

  // Sign-in fields
  const [siEmail, setSiEmail] = useState('');
  const [siEmailError, setSiEmailError] = useState('');

  // Sign-up fields
  const [suEmail, setSuEmail] = useState('');
  const [suEmailError, setSuEmailError] = useState('');
  const [suName, setSuName] = useState('');
  const [suNameError, setSuNameError] = useState('');
  const [suSegment, setSuSegment] = useState<Segment>('student');

  const siEmailRef = useRef<TextInput>(null);
  const suEmailRef = useRef<TextInput>(null);
  const suNameRef = useRef<TextInput>(null);

  // ── Sign-in handler ──────────────────────────────────────────────────────

  async function handleSignIn() {
    setSiEmailError('');
    setNetworkBanner(false);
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
    setLoading(true);
    try {
      const user = await signIn(email);
      if (!user) {
        setSiEmailError(t(lang, 'auth.signInNotFound'));
        return;
      }
      router.back();
    } catch {
      // Round 198 — Phase 0 signIn cannot throw, but the Phase 1 Supabase
      // implementation will. A thrown error here = network / server problem
      // (NOT a credential miss → that path returns null). Surface the inline
      // banner with the guest CTA.
      setNetworkBanner(true);
    } finally {
      setLoading(false);
    }
  }

  // ── Sign-up handler ──────────────────────────────────────────────────────

  async function handleSignUp() {
    setSuEmailError('');
    setSuNameError('');
    setNetworkBanner(false);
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

    if (hasError) return;

    setLoading(true);
    try {
      await signUp({ email, displayName: name, segment: suSegment });
      Alert.alert('', t(lang, 'auth.signUpSuccess'), [
        { text: t(lang, 'common.ok'), onPress: () => router.back() },
      ]);
    } catch {
      // Round 198 — Phase 1 Supabase signUp throws on network/server failure.
      setNetworkBanner(true);
    } finally {
      setLoading(false);
    }
  }

  // ── Guest handler ────────────────────────────────────────────────────────

  function handleGuest() {
    // Round 198 — explicit guest entry. Lazy-creates a visitor-tier demo user
    // when none exists (Supabase outage fallback path). Idempotent.
    startGuestSession();
    router.back();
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

            {/* DEMO banner */}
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

            {/* Round 198 — Network-down banner with guest fallback CTA. */}
            {networkBanner ? (
              <View
                accessibilityRole="alert"
                accessibilityLabel={t(lang, 'auth.networkDown')}
                style={{
                  marginHorizontal: 20,
                  marginTop: 20,
                  backgroundColor: 'rgba(244,162,97,0.10)',
                  borderWidth: 1,
                  borderColor: 'rgba(244,162,97,0.40)',
                  borderRadius: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '700', color: '#9A5A1F', lineHeight: 20 }}>
                  {t(lang, 'auth.networkDown')}
                </Text>
                <Text style={{ fontSize: 12, color: '#4E5968', lineHeight: 18, marginTop: 6 }}>
                  {t(lang, 'auth.guestFallbackHint')}
                </Text>
                <Pressable
                  onPress={handleGuest}
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'auth.guestFallbackCta')}
                  style={({ pressed }) => ({
                    marginTop: 12,
                    backgroundColor: pressed ? '#0A5F5F' : '#0F7575',
                    borderRadius: 12,
                    paddingVertical: 12,
                    alignItems: 'center' as const,
                  })}
                >
                  <Text style={{ fontSize: 14, fontWeight: '700', color: '#FFFFFF' }}>
                    {t(lang, 'auth.guestFallbackCta')}
                  </Text>
                </Pressable>
              </View>
            ) : null}

            {/* Form */}
            <View style={{ paddingHorizontal: 20, paddingTop: 28 }}>
              {tab === 'signIn' ? (
                <>
                  <Field label={t(lang, 'auth.emailLabel')}>
                    <TextInput
                      ref={siEmailRef}
                      value={siEmail}
                      onChangeText={(v) => { setSiEmail(v); setSiEmailError(''); }}
                      placeholder={t(lang, 'auth.emailPlaceholder')}
                      placeholderTextColor="#B0B9C5"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      returnKeyType="go"
                      onSubmitEditing={handleSignIn}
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
                    {siEmailError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {siEmailError}
                      </Text>
                    ) : null}
                  </Field>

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
                      onSubmitEditing={() => suNameRef.current?.focus()}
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
                    {suEmailError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {suEmailError}
                      </Text>
                    ) : null}
                  </Field>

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
                      returnKeyType="done"
                      onSubmitEditing={handleSignUp}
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
                    {suNameError ? (
                      <Text style={{ fontSize: 12, color: '#DC2626', marginTop: 4 }}>
                        {suNameError}
                      </Text>
                    ) : null}
                  </Field>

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
