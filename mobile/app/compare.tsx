/**
 * /compare — Pattern B side-by-side guideline comparison screen.
 *
 * Route: /compare?ids=C01,INT_ACC01,INT_NICE01 (comma-separated, up to 3 IDs)
 *
 * Server component: no — requires hooks + router.
 * Client boundary: yes (all interactive).
 *
 * Layout:
 *   - Header: nav back + "비교 저장" button
 *   - Body: ComparisonView (wide = N-column, narrow = tab)
 *
 * Data loading:
 *   - Guidelines metadata: from the in-memory catalog (fetchGuidelinesIndex).
 *   - Bodies: parallel fetchGuidelineBody per ID (TanStack Query).
 *     If a body fails (404/forbidden) we pass null — ComparisonView shows
 *     the graceful "본문 대기 중" stub for that column.
 *
 * Error states:
 *   - No ids param → friendly redirect back to catalog.
 *   - One or more IDs not found in catalog → column marked "unknown".
 *
 * "비교 저장":
 *   - Saves to useComparisonsStore.
 *   - Toast-style feedback via a brief visible "저장됨" state on the button.
 *
 * A11y:
 *   - Main <ScrollView> has role="main".
 *   - "비교 저장" button announces state change via accessibilityLiveRegion.
 *
 * Stack.Screen options: headerShown: false, registered in _layout.tsx.
 */

import { useQueries } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  GitCompareArrows,
  BookmarkPlus,
  Check,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { type GuidelineIndexEntry } from '@/lib/api';
import { fetchGuidelineBody, type GuidelineBodyDoc } from '@/lib/guidelineBody';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useComparisonsStore } from '@/stores/comparisons';
import { useSettingsStore } from '@/stores/settings';
import { useTimeout } from '@/lib/hooks/useTimeout';
import { ComparisonView } from '@/ui/molecules/ComparisonView';
import { TimeoutOverlay } from '@/ui/molecules/TimeoutOverlay';
import { ICON_HIT_SLOP } from '@/theme/spacing';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseIds(raw: string | string[] | undefined): string[] {
  if (!raw) return [];
  const str = Array.isArray(raw) ? raw[0] : raw;
  return str
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3);
}

// ---------------------------------------------------------------------------
// Loading / error states
// ---------------------------------------------------------------------------

function LoadingScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color="#0F7575" size="large" />
      <Text style={{ color: '#6B7280', fontSize: 13, marginTop: 12 }}>비교 데이터 불러오는 중…</Text>
    </View>
  );
}

function ErrorScreen({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
      <Text style={{ color: '#DC2626', fontSize: 16, fontWeight: '700', marginBottom: 8, textAlign: 'center' }}>
        비교 불가
      </Text>
      <Text style={{ color: '#6B7280', fontSize: 13, textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
        {message}
      </Text>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="돌아가기"
        style={({ pressed }) => ({
          backgroundColor: pressed ? '#0A5F5F' : '#0F7575',
          borderRadius: 10,
          paddingHorizontal: 20,
          paddingVertical: 10,
        })}
      >
        <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '700' }}>돌아가기</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function CompareScreen() {
  const router = useRouter();
  const { ids: rawIds } = useLocalSearchParams<{ ids: string }>();
  const lang = useSettingsStore((s) => s.lang);
  const isEn = lang === 'en';

  const ids = useMemo(() => parseIds(rawIds), [rawIds]);

  // Load catalog (shared query — see lib/queries/useGuidelinesIndex)
  const catalogQ = useGuidelinesIndex();

  // Resolve guideline metadata from catalog
  const guidelines = useMemo((): GuidelineIndexEntry[] => {
    if (!catalogQ.data) return [];
    return ids.flatMap((id) => {
      const g = catalogQ.data.guidelines.find((e) => e.id === id);
      return g ? [g] : [];
    });
  }, [catalogQ.data, ids]);

  // Load all bodies in parallel
  const bodyQueries = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['guideline-body', id],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchGuidelineBody(id, signal),
      staleTime: 5 * 60_000,
      retry: 1,
    })),
  });

  const isBodyLoading = bodyQueries.some((q) => q.isLoading);

  // Map bodies: kind:'body' → doc, others → null
  const bodies = useMemo((): Array<GuidelineBodyDoc | null> => {
    return bodyQueries.map((q) => {
      if (!q.data || q.data.kind !== 'body') return null;
      return q.data.body;
    });
  }, [bodyQueries]);

  // Save comparison
  const { save: saveComparison, isSaved } = useComparisonsStore();
  const [justSaved, setJustSaved] = useState(false);
  const alreadySaved = isSaved(ids);

  const handleSave = useCallback(() => {
    if (!guidelines.length) return;
    const titles = guidelines.map((g) => g.title_ko);
    saveComparison(ids, titles);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }, [guidelines, ids, saveComparison]);

  // Error states
  if (!rawIds || ids.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <ErrorScreen
            message="비교할 가이드라인 ID가 지정되지 않았습니다. 가이드라인 상세 화면의 '다른 학회와 비교' 버튼을 사용하세요."
            onBack={() => router.replace('/(tabs)/guidelines' as never)}
          />
        </SafeAreaView>
      </View>
    );
  }

  if (ids.length < 2) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} style={{ flex: 1 }}>
          <ErrorScreen
            message="비교를 위해 가이드라인을 2개 이상 선택해야 합니다."
            onBack={() => router.back()}
          />
        </SafeAreaView>
      </View>
    );
  }

  const isLoading = catalogQ.isLoading || isBodyLoading;

  // R188 Tier 1 #5 — 5s timeout on compare data loading
  const compareTimedOut = useTimeout(isLoading, 5000);

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>

        {/* Nav bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 8,
            paddingVertical: 6,
            borderBottomWidth: 1,
            borderBottomColor: '#F1F5F9',
            backgroundColor: '#FFFFFF',
          }}
        >
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="돌아가기"
            hitSlop={ICON_HIT_SLOP}
            style={({ pressed }) => ({
              padding: 10,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>

          <GitCompareArrows size={16} color="#0F7575" strokeWidth={2.4} style={{ marginRight: 6 }} />

          <Text style={{ flex: 1, color: '#191F28', fontSize: 15, fontWeight: '800', letterSpacing: -0.3 }}>
            가이드라인 비교
          </Text>

          {/* Save comparison */}
          <Pressable
            onPress={handleSave}
            disabled={alreadySaved || justSaved}
            accessibilityRole="button"
            accessibilityLabel={
              justSaved ? '비교가 저장됨' : alreadySaved ? '이미 저장된 비교' : '비교 저장'
            }
            // reason: accessibilityLiveRegion announces state change to screen readers
            accessibilityLiveRegion="polite"
            hitSlop={ICON_HIT_SLOP}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 12,
              paddingVertical: 7,
              borderRadius: 20,
              backgroundColor:
                justSaved || alreadySaved
                  ? '#E6F4F4'
                  : pressed
                  ? '#F0FAFA'
                  : '#F9FAFB',
              borderWidth: 1,
              borderColor:
                justSaved || alreadySaved ? '#0F7575' : '#E5E7EB',
              marginRight: 8,
              opacity: alreadySaved && !justSaved ? 0.6 : 1,
            })}
          >
            {justSaved || alreadySaved ? (
              <Check size={13} color="#0F7575" strokeWidth={2.8} />
            ) : (
              <BookmarkPlus size={13} color="#4E5968" strokeWidth={2.4} />
            )}
            <Text
              style={{
                fontSize: 11,
                fontWeight: '700',
                color: justSaved || alreadySaved ? '#0F7575' : '#4E5968',
              }}
            >
              {justSaved ? '저장됨' : alreadySaved ? '저장됨' : '비교 저장'}
            </Text>
          </Pressable>
        </View>

        {/* Guideline title pills */}
        {guidelines.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 8, gap: 6 }}
          >
            {guidelines.map((g) => {
              const isKr = g.region === 'kr';
              return (
                <View
                  key={g.id}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 20,
                    backgroundColor: isKr ? '#E6F4F4' : '#F5F3FF',
                    borderWidth: 1,
                    borderColor: isKr ? '#CCECEC' : '#E9D5FF',
                  }}
                >
                  <Text
                    style={{
                      color: isKr ? '#0F7575' : '#6D28D9',
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    {g.society.code.toUpperCase()} {g.version}
                  </Text>
                </View>
              );
            })}
          </ScrollView>
        ) : null}

        {/* Main content */}
        {isLoading ? (
          <View style={{ flex: 1 }}>
            <LoadingScreen />
            {/* R188 Tier 1 #5 — 5s timeout overlay */}
            <TimeoutOverlay
              visible={compareTimedOut}
              onRetry={() => {
                catalogQ.refetch();
                bodyQueries.forEach((q) => q.refetch());
              }}
              onCancel={() => router.back()}
              message={'비교 데이터 로딩이 지연되고 있어요.\n네트워크 상태를 확인하고 다시 시도해 주세요.'}
            />
          </View>
        ) : guidelines.length < ids.length ? (
          // Some IDs not found in catalog
          <ErrorScreen
            message={`가이드라인 ID를 찾지 못했습니다: ${ids.filter((id) => !guidelines.some((g) => g.id === id)).join(', ')}`}
            onBack={() => router.back()}
          />
        ) : (
          <View style={{ flex: 1 }}>
            <ComparisonView
              guidelines={guidelines}
              bodies={bodies}
            />
          </View>
        )}

      </SafeAreaView>
    </View>
  );
}
