/**
 * app/auth/callback.tsx — Email verification deep-link handler
 *
 * Handles:
 *   guideone://auth/callback#access_token=...&refresh_token=...&type=signup
 *   https://guideone.pages.dev/auth/callback (universal link, same params)
 *
 * Flow:
 *   1. Expo Linking delivers the URL on launch or foreground.
 *   2. This screen reads the URL hash fragment (Supabase appends tokens there).
 *   3. Calls supabase.auth.setSession({ access_token, refresh_token }) to
 *      activate the verified session without a second network call.
 *   4. On success, routes to /(tabs) home.
 *   5. On failure, shows an error with a back-to-login link.
 *
 * R190 (F001) — Phase 1 email auth wire.
 * F120: DisclaimerFooter retained.
 */

import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { t } from '@/i18n/strings';
import { type AuthedUser, useAuthStore, type Segment } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';
import { supabase } from '@/lib/supabase';

type CallbackState = 'verifying' | 'success' | 'error';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const [state, setState] = useState<CallbackState>('verifying');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function handleUrl(rawUrl: string) {
      if (!supabase) {
        router.replace('/(tabs)' as never);
        return;
      }

      try {
        // Supabase appends tokens in the URL fragment for email links:
        // guideone://auth/callback#access_token=...&refresh_token=...&type=signup
        // We normalise the fragment into query params by replacing '#' with '?'.
        const normalised = rawUrl.includes('#')
          ? rawUrl.replace('#', '?')
          : rawUrl;
        const url = new URL(normalised);

        const accessToken = url.searchParams.get('access_token');
        const refreshToken = url.searchParams.get('refresh_token');
        const errorParam = url.searchParams.get('error');
        const errorDescription = url.searchParams.get('error_description');

        if (errorParam) {
          const decoded = errorDescription
            ? decodeURIComponent(errorDescription.replace(/\+/g, ' '))
            : t(lang, 'auth.callbackFailed');
          setErrorMessage(decoded);
          setState('error');
          return;
        }

        if (!accessToken || !refreshToken) {
          setErrorMessage(t(lang, 'auth.callbackFailed'));
          setState('error');
          return;
        }

        const { data, error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });

        if (error || !data.session) {
          setErrorMessage(t(lang, 'auth.callbackFailed'));
          setState('error');
          return;
        }

        const sbUser = data.session.user;
        const meta = sbUser.user_metadata as Record<string, unknown> | undefined;
        const segment = (meta?.segment as Segment | undefined) ?? 'student';

        const authedUser: AuthedUser = {
          kind: 'authed',
          supabaseId: sbUser.id,
          email: sbUser.email ?? '',
          emailVerified: true,
          segment,
          displayName: (meta?.display_name as string | undefined) ?? undefined,
        };

        useAuthStore.setState({ user: authedUser });
        setState('success');

        setTimeout(() => {
          router.replace('/(tabs)' as never);
        }, 1200);
      } catch {
        setErrorMessage(t(lang, 'auth.callbackFailed'));
        setState('error');
      }
    }

    // Check if the app was cold-launched with the callback URL
    Linking.getInitialURL().then((url) => {
      if (url && (url.includes('auth/callback') || url.includes('access_token'))) {
        void handleUrl(url);
      }
    });

    // Also handle URLs when the app is already open (foreground)
    const sub = Linking.addEventListener('url', ({ url }) => {
      if (url && (url.includes('auth/callback') || url.includes('access_token'))) {
        void handleUrl(url);
      }
    });

    return () => sub.remove();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView
        edges={['top', 'bottom']}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 }}
      >
        {state === 'verifying' ? (
          <>
            <ActivityIndicator size="large" color="#0F7575" style={{ marginBottom: 20 }} />
            <Text style={{ fontSize: 17, fontWeight: '600', color: '#191F28', textAlign: 'center' }}>
              {t(lang, 'auth.callbackVerifying')}
            </Text>
          </>
        ) : state === 'success' ? (
          <>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: '#E6F4F4',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <Text style={{ fontSize: 28, color: '#0F7575', fontWeight: '700' }}>✓</Text>
            </View>
            <Text style={{ fontSize: 20, fontWeight: '800', color: '#191F28', textAlign: 'center', marginBottom: 8 }}>
              {t(lang, 'auth.callbackSuccess')}
            </Text>
          </>
        ) : (
          <>
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: '#FEF2F2',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <Text style={{ fontSize: 28, color: '#DC2626', fontWeight: '700' }}>✗</Text>
            </View>
            <Text style={{ fontSize: 17, fontWeight: '700', color: '#191F28', textAlign: 'center', marginBottom: 10 }}>
              인증 오류
            </Text>
            <Text
              style={{ fontSize: 14, color: '#4E5968', textAlign: 'center', lineHeight: 22, marginBottom: 28 }}
            >
              {errorMessage || t(lang, 'auth.callbackFailed')}
            </Text>
            <Pressable
              onPress={() => router.replace('/auth' as never)}
              accessibilityRole="button"
              style={{ backgroundColor: '#0F7575', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 28 }}
            >
              <Text style={{ fontSize: 15, fontWeight: '700', color: '#FFFFFF' }}>로그인 화면으로</Text>
            </Pressable>
          </>
        )}
      </SafeAreaView>

      {/* F120 */}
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
