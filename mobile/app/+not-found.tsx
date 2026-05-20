/**
 * Round 138 — Korean not-found page with cache recovery UX.
 * Round 196 — R196 Fix 2: deep link guard with friendly message for
 *             `guideone://` deep links that hit unknown paths.
 *
 * Replaces expo-router's default English "Unmatched Route / Page could not
 * be found" page. Triggered when:
 *   - Browser cache holds stale entry.js that doesn't know newer routes
 *   - Direct visit to a route that was renamed/removed
 *   - Typo in URL bar
 *   - `guideone://` deep link resolves to an unknown path
 *
 * UX:
 *   - Detects `guideone://` deep link origin and shows specific message
 *   - Korean copy explaining the situation
 *   - Primary CTA: "홈으로" (router.replace)
 *   - Secondary CTA: "검색으로" for deep-link variants; "새로고침" for web
 *   - Auto-redirect to home after 5 seconds (user can cancel by tapping)
 */

import * as Linking from 'expo-linking';
import { Link, Stack, useRouter } from 'expo-router';
import { Home, RefreshCw, Search } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [autoRedirectCancelled, setAutoRedirectCancelled] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // R196 Fix 2 — detect guideone:// deep link origin
  const [isDeepLink, setIsDeepLink] = useState(false);
  useEffect(() => {
    Linking.getInitialURL().then((url) => {
      if (url && url.startsWith('guideone://')) {
        setIsDeepLink(true);
      }
    }).catch(() => {
      // Silently ignore — Linking.getInitialURL may fail in Expo Go
    });
  }, []);

  useEffect(() => {
    if (autoRedirectCancelled) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          router.replace('/');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [router, autoRedirectCancelled]);

  function cancelAutoRedirect() {
    setAutoRedirectCancelled(true);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  function handleHardReload() {
    cancelAutoRedirect();
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // Force-bust browser cache + service worker
      // @ts-expect-error — location.reload(forcedReload) signature varies
      window.location.reload(true);
    } else {
      router.replace('/');
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: isDeepLink ? '잘못된 링크' : '페이지를 찾을 수 없어요',
        }}
      />
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.emoji}>{isDeepLink ? '🔗' : '🔍'}</Text>
          <Text style={styles.title}>
            {isDeepLink ? '잘못된 링크' : '페이지를 찾을 수 없어요'}
          </Text>
          <Text style={styles.subtitle}>
            {isDeepLink
              ? '이 링크는 더 이상 사용되지 않거나 주소가 잘못되었어요.'
              : '요청하신 화면이 이동되었거나 일시적인 문제일 수 있어요.'}
          </Text>
          <Text style={styles.hint}>
            {isDeepLink
              ? '홈 화면에서 검색으로 원하시는 내용을 찾아보세요.'
              : '앱을 최근에 업데이트했다면 새로고침이 필요할 수 있어요.'}
          </Text>

          <View style={styles.buttons}>
            <Link href="/" asChild>
              <Pressable
                style={styles.primaryBtn}
                onPress={cancelAutoRedirect}
                accessibilityRole="button"
                accessibilityLabel="홈으로 이동"
              >
                <Home size={18} color="#FFFFFF" strokeWidth={2.4} />
                <Text style={styles.primaryBtnText}>홈으로</Text>
              </Pressable>
            </Link>

            {isDeepLink ? (
              <Link href="/search" asChild>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={cancelAutoRedirect}
                  accessibilityRole="button"
                  accessibilityLabel="검색으로 이동"
                >
                  <Search size={16} color="#0B5C5C" strokeWidth={2.2} />
                  <Text style={styles.secondaryBtnText}>검색으로</Text>
                </Pressable>
              </Link>
            ) : Platform.OS === 'web' ? (
              <Pressable
                style={styles.secondaryBtn}
                onPress={handleHardReload}
                accessibilityRole="button"
                accessibilityLabel="앱 새로고침"
              >
                <RefreshCw size={16} color="#0B5C5C" strokeWidth={2.2} />
                <Text style={styles.secondaryBtnText}>새로고침</Text>
              </Pressable>
            ) : null}
          </View>

          {!autoRedirectCancelled && secondsLeft > 0 ? (
            <Pressable onPress={cancelAutoRedirect} style={styles.countdownTouchTarget}>
              <Text style={styles.countdown}>
                {secondsLeft}초 후 홈으로 자동 이동 · 탭하여 취소
              </Text>
            </Pressable>
          ) : null}
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#191F28',
    letterSpacing: -0.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#4E5968',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 8,
  },
  hint: {
    fontSize: 12,
    color: '#8B95A1',
    lineHeight: 18,
    textAlign: 'center',
    marginBottom: 32,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0B5C5C',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#E6F4F4',
    borderWidth: 1,
    borderColor: '#BFE3E3',
  },
  secondaryBtnText: {
    color: '#0B5C5C',
    fontSize: 13,
    fontWeight: '700',
  },
  countdownTouchTarget: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  countdown: {
    fontSize: 12,
    color: '#8B95A1',
    fontWeight: '500',
  },
});
