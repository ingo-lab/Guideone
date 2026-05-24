/**
 * auth/callback.tsx — Deep-link handler for Supabase auth flows.
 *
 * Handles two URL patterns:
 *   Email verification (magic-link):
 *     guideone://auth/callback#access_token=...&refresh_token=...&type=signup
 *   OAuth (Google / Kakao / Apple):
 *     guideone://auth/callback?access_token=...&refresh_token=...
 *
 * Both flows carry tokens in the URL. We normalise hash-params (# → ?) so
 * URLSearchParams can parse them uniformly, then call supabase.auth.setSession.
 *
 * On success  → replace to /(tabs) home.
 * On failure  → show error state with "로그인 화면으로" CTA.
 *
 * F120: DisclaimerFooter rendered at bottom.
 * F250: no action-verb copy in user-visible text.
 * PIPA: token strings are never stored beyond the Supabase session layer.
 */

import * as Linking from 'expo-linking';
import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import type { DemoUser, Segment } from '@/stores/auth';

// ---------------------------------------------------------------------------
// Supabase client — Phase 1 only; guarded so Phase 0 builds don't error.
// If EXPO_PUBLIC_SUPABASE_URL is missing, the callback degrades gracefully.
// ---------------------------------------------------------------------------
let supabaseClient: {
  auth: {
    setSession: (params: { access_token: string; refresh_token: string }) => Promise<{
      data: { session: { user: { id: string; email?: string; user_metadata?: Record<string, unknown> } } | null };
      error: { message: string } | null;
    }>;
  };
} | null = null;

try {
  // Dynamic require so Metro doesn't bundle @supabase/supabase-js in Phase 0
  // builds where the package may not be installed.
  // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-explicit-any
  const mod = require('@supabase/supabase-js') as any;
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key && typeof mod.createClient === 'function') {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    supabaseClient = mod.createClient(url, key) as typeof supabaseClient;
  }
} catch {
  // @supabase/supabase-js not installed (Phase 0) — callback will show error
  supabaseClient = null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Parse tokens from a deep-link URL.
 * Normalises both `?param` (OAuth) and `#param` (magic-link) shapes.
 */
function extractTokens(url: string): {
  accessToken: string | null;
  refreshToken: string | null;
  type: string | null;
} {
  // Replace the first `#` with `?` so URLSearchParams handles it uniformly.
  const normalised = url.includes('#') ? url.replace('#', '?') : url;
  let params: URLSearchParams;
  try {
    const questionIdx = normalised.indexOf('?');
    if (questionIdx === -1) {
      return { accessToken: null, refreshToken: null, type: null };
    }
    params = new URLSearchParams(normalised.slice(questionIdx + 1));
  } catch {
    return { accessToken: null, refreshToken: null, type: null };
  }

  return {
    accessToken: params.get('access_token'),
    refreshToken: params.get('refresh_token'),
    type: params.get('type'),
  };
}

/**
 * Build a DemoUser-compatible object from Supabase session user metadata.
 * Maps Supabase user → local store shape (Phase 1 bridge).
 */
function buildAuthedUser(supabaseUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): DemoUser {
  const meta = supabaseUser.user_metadata ?? {};
  const rawSegment = typeof meta['segment'] === 'string' ? meta['segment'] : 'student';
  const knownSegments: Segment[] = [
    'student', 'intern', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending', 'researcher', 'private',
  ];
  const segment: Segment = knownSegments.includes(rawSegment as Segment)
    ? (rawSegment as Segment)
    : 'student';

  return {
    kind: 'demo',
    email: supabaseUser.email ?? (typeof meta['email'] === 'string' ? meta['email'] : ''),
    displayName: typeof meta['display_name'] === 'string' ? meta['display_name'] : undefined,
    segment,
    specialty: typeof meta['specialty'] === 'string' ? meta['specialty'] : undefined,
    hospital: typeof meta['hospital'] === 'string' ? meta['hospital'] : undefined,
  };
}

// ---------------------------------------------------------------------------
// Screen state type
// ---------------------------------------------------------------------------

type ScreenState = 'processing' | 'error';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AuthCallbackScreen() {
  const router = useRouter();

  const [state, setState] = useState<ScreenState>('processing');
  const [errorMsg, setErrorMsg] = useState('');

  // ── Core handler ──────────────────────────────────────────────────────────

  async function handleUrl(url: string | null) {
    if (!url) {
      setErrorMsg('인증 링크 정보를 읽을 수 없습니다.');
      setState('error');
      return;
    }

    const { accessToken, refreshToken } = extractTokens(url);

    if (!accessToken || !refreshToken) {
      setErrorMsg('인증 토큰이 링크에 포함되어 있지 않습니다.');
      setState('error');
      return;
    }

    if (!supabaseClient) {
      // Phase 0: Supabase not configured — inform user, offer back-to-login.
      setErrorMsg('인증 서비스가 아직 연결되지 않았습니다. (데모 모드)');
      setState('error');
      return;
    }

    try {
      const { data, error } = await supabaseClient.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error || !data.session?.user) {
        setErrorMsg(error?.message ?? '세션 설정 중 오류가 발생했습니다.');
        setState('error');
        return;
      }

      const authedUser = buildAuthedUser(data.session.user);
      useAuthStore.setState({ user: authedUser });

      // Replace so back-navigation cannot return to the callback screen.
      router.replace('/(tabs)' as never);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '알 수 없는 오류';
      setErrorMsg(message);
      setState('error');
    }
  }

  // ── Mount: read initial URL + subscribe to subsequent deep-links ──────────

  useEffect(() => {
    let mounted = true;

    Linking.getInitialURL().then((url) => {
      if (mounted) {
        void handleUrl(url);
      }
    });

    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (mounted) {
        void handleUrl(url);
      }
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFBFC' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1 }}>

        {/* Main content area */}
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 32,
          }}
        >
          {state === 'processing' ? (
            <>
              <ActivityIndicator
                size="large"
                color="#0F7575"
                accessibilityLabel="인증 확인 중"
              />
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: '#191F28',
                  marginTop: 20,
                  textAlign: 'center',
                  lineHeight: 24,
                }}
                accessibilityRole="text"
              >
                인증 정보를 확인하고 있습니다
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: '#8B95A1',
                  marginTop: 8,
                  textAlign: 'center',
                  lineHeight: 20,
                }}
              >
                잠시만 기다려 주세요.
              </Text>
            </>
          ) : (
            <>
              {/* Error indicator */}
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: 'rgba(220,38,38,0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 20,
                }}
                accessibilityRole="image"
                accessibilityLabel="오류 아이콘"
              >
                <Text style={{ fontSize: 28, color: '#DC2626' }}>✕</Text>
              </View>

              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '800',
                  color: '#191F28',
                  textAlign: 'center',
                  lineHeight: 26,
                  letterSpacing: -0.3,
                }}
              >
                인증 링크 오류
              </Text>

              <Text
                style={{
                  fontSize: 14,
                  color: '#4E5968',
                  marginTop: 10,
                  textAlign: 'center',
                  lineHeight: 22,
                }}
                accessibilityRole="text"
              >
                {errorMsg || '인증 링크가 만료되었거나 올바르지 않습니다.'}
              </Text>

              <Text
                style={{
                  fontSize: 12,
                  color: '#8B95A1',
                  marginTop: 8,
                  textAlign: 'center',
                  lineHeight: 18,
                }}
              >
                링크는 24시간 동안 유효합니다. 새 링크를 요청해 주세요.
              </Text>

              {/* Back-to-login CTA */}
              <Pressable
                onPress={() => router.replace('/auth' as never)}
                accessibilityRole="button"
                accessibilityLabel="로그인 화면으로 이동"
                style={({ pressed }) => ({
                  marginTop: 32,
                  backgroundColor: pressed ? '#0A5F5F' : '#0F7575',
                  borderRadius: 16,
                  paddingVertical: 16,
                  paddingHorizontal: 32,
                  alignItems: 'center' as const,
                  minWidth: 200,
                })}
              >
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '700',
                    color: '#FFFFFF',
                  }}
                >
                  로그인 화면으로
                </Text>
              </Pressable>
            </>
          )}
        </View>

        {/* F120 — DisclaimerFooter: required on every clinical screen */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: 16,
            paddingTop: 10,
            borderTopWidth: 1,
            borderTopColor: '#E0E5EB',
          }}
        >
          <Text
            style={{
              fontSize: 11,
              color: '#8B95A1',
              textAlign: 'center',
              lineHeight: 16,
            }}
            accessibilityRole="text"
          >
            본 앱의 정보는 의료 전문가를 위한 참고 자료이며 진단·치료 결정을 대체하지 않습니다.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
