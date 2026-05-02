import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { BookOpen, ChevronRight, NotebookPen, ScanEye, ShieldCheck } from 'lucide-react-native';
import { useMemo } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { matchGuidelines, type MatchResult } from '@/features/emr-vision';
import { fetchGuidelinesIndex } from '@/lib/api';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';
import { useSettingsStore } from '@/stores/settings';

/**
 * /emr/match — receives a masked memo via ?memo=<encoded> and renders the
 * top guideline matches. Tap row → push /(tabs)/guidelines/[id].
 *
 * Gated behind useSettingsStore.emrVisionEnabled — matches capture screen.
 */
export default function EmrMatchScreen() {
  const router = useRouter();
  const enabled = useSettingsStore((s) => s.emrVisionEnabled);
  const params = useLocalSearchParams<{
    memo?: string;
    specialty?: string;
    icd?: string;
  }>();

  const memo = useMemo(() => {
    const raw = params.memo ?? '';
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }, [params.memo]);

  const specialtyHint = params.specialty || undefined;
  const icd10Hints = useMemo(
    () => (params.icd ? params.icd.split(',').filter(Boolean) : []),
    [params.icd],
  );

  const upsertNote = useCaseNotesStore((s) => s.upsert);

  const { data, isLoading, error } = useQuery({
    queryKey: ['guidelines-index'],
    queryFn: fetchGuidelinesIndex,
    enabled: enabled && memo.length > 0,
  });

  const matches: MatchResult[] = useMemo(() => {
    if (!data?.guidelines) return [];
    return matchGuidelines(memo, data.guidelines, {
      topK: 5,
      specialtyHint,
      icd10Hints,
    });
  }, [data, memo, specialtyHint, icd10Hints]);

  if (!enabled) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ title: 'EMR 매칭' }} />
        <View className="flex-1 items-center justify-center px-8">
          <ScanEye size={48} color="#8B95A1" strokeWidth={1.6} />
          <Text className="text-fg-primary text-lg font-extrabold mt-4 text-center">
            EMR Vision (베타)
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            설정 → 실험실에서 활성화 후 다시 시도해 주세요.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-6 bg-bg-secondary px-5 py-3 rounded-xl"
          >
            <Text className="text-fg-primary font-bold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Round 43 — BUG-003 fix: empty state for direct-URL navigation w/o memo.
  if (!memo || memo.trim().length === 0) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ title: 'EMR 매칭' }} />
        <View className="flex-1 items-center justify-center px-8">
          <ScanEye size={48} color="#8B95A1" strokeWidth={1.6} />
          <Text className="text-fg-primary text-lg font-extrabold mt-4 text-center">
            매칭할 메모가 없어요
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            EMR 촬영 화면에서 먼저 촬영하고{'\n'}추출된 메모로 매칭을 시작하세요.
          </Text>
          <Pressable
            onPress={() => router.replace('/emr/capture')}
            className="mt-6 bg-accent-500 px-5 py-3 rounded-xl active:opacity-90"
          >
            <Text className="text-white font-extrabold">EMR 촬영으로 가기</Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            className="mt-3 px-5 py-2.5"
          >
            <Text className="text-fg-tertiary font-bold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  function onSaveAsMemo() {
    if (!memo) return;
    const id = newCaseNoteId();
    upsertNote({
      id,
      title: 'EMR 추출 메모',
      body: memo,
      specialty: specialtyHint,
      links: matches.slice(0, 3).map((m) => ({
        kind: 'guideline',
        id: m.guideline.id,
        label: m.guideline.title_ko,
      })),
    });
    Alert.alert('저장됨', '메모로 저장했습니다.', [
      { text: '메모로 가기', onPress: () => router.push(`/notes/${id}`) },
      { text: '닫기', style: 'cancel' },
    ]);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ title: '관련 가이드라인' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-32">
          {/* Privacy banner */}
          <View className="m-5 p-4 bg-accent-50 border border-accent-100 rounded-2xl flex-row">
            <ShieldCheck size={20} color="#0B7285" strokeWidth={2} />
            <View className="ml-3 flex-1">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                마스킹된 메모만 사용
              </Text>
              <Text className="text-fg-primary text-sm mt-1 leading-5">
                PHI 는 디바이스에서 마스킹됐고, 매칭은 디바이스에서 수행됩니다. 메모는
                서버로 전송되지 않습니다.
              </Text>
            </View>
          </View>

          {/* Memo preview */}
          <View className="mx-5 bg-white border border-bg-tertiary rounded-2xl p-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
              마스킹된 메모
            </Text>
            <Text className="text-fg-primary text-sm mt-2 leading-5" selectable>
              {memo || '(메모 없음)'}
            </Text>
            {(specialtyHint || icd10Hints.length > 0) && (
              <View className="flex-row flex-wrap mt-3 gap-1.5">
                {specialtyHint ? (
                  <View className="bg-bg-secondary px-2 py-0.5 rounded-md">
                    <Text className="text-fg-secondary text-2xs font-bold">
                      #{specialtyHint}
                    </Text>
                  </View>
                ) : null}
                {icd10Hints.map((c) => (
                  <View key={c} className="bg-bg-secondary px-2 py-0.5 rounded-md">
                    <Text className="text-fg-secondary text-2xs font-bold">{c}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Matches */}
          <View className="mt-5 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                매칭 결과 {matches.length}건
              </Text>
              <View className="flex-row items-center">
                <BookOpen size={10} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary text-2xs ml-1">상위 5건</Text>
              </View>
            </View>

            {isLoading ? (
              <View className="bg-white border border-bg-tertiary rounded-2xl p-8 items-center">
                <ActivityIndicator />
                <Text className="text-fg-tertiary text-2xs mt-2">카탈로그 로딩 중…</Text>
              </View>
            ) : error ? (
              <View className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                <Text className="text-amber-900 text-xs font-bold">
                  카탈로그를 불러오지 못했어요. 네트워크를 확인해 주세요.
                </Text>
              </View>
            ) : matches.length === 0 ? (
              <View className="bg-bg-secondary rounded-2xl p-6 items-center">
                <Text className="text-fg-primary text-sm font-extrabold">
                  매칭된 가이드라인이 없어요
                </Text>
                <Text className="text-fg-tertiary text-2xs mt-1.5 text-center leading-5">
                  키워드 / ICD-10 신호가 부족합니다. 직접 검색을 이용해 주세요.
                </Text>
                <Pressable
                  onPress={() => router.push('/(tabs)/guidelines')}
                  className="mt-4 bg-bg-primary border border-bg-tertiary px-4 py-2 rounded-xl"
                >
                  <Text className="text-fg-primary text-xs font-bold">가이드라인 검색</Text>
                </Pressable>
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {matches.map((m, i) => (
                  <MatchRow
                    key={m.guideline.id}
                    match={m}
                    isLast={i === matches.length - 1}
                    onPress={() => router.push(`/(tabs)/guidelines/${m.guideline.id}`)}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Save button */}
          {memo ? (
            <View className="px-5 mt-5">
              <Pressable
                onPress={onSaveAsMemo}
                className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 flex-row items-center justify-center"
              >
                <NotebookPen size={16} color="#FFFFFF" strokeWidth={2.4} />
                <Text className="text-white text-sm font-extrabold ml-2">
                  메모로 저장
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Disclaimer */}
          <Text className="text-fg-tertiary text-2xs text-center mt-6 px-8 leading-4">
            참고용 매칭 — 진료 판단은 의료진 책임
          </Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function MatchRow({
  match,
  isLast,
  onPress,
}: {
  match: MatchResult;
  isLast: boolean;
  onPress: () => void;
}) {
  const { guideline: g, score, matchedTerms } = match;
  const lowConfidence = score < 3;
  return (
    <Pressable
      onPress={onPress}
      className={`px-4 py-3.5 active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View className="flex-row items-center mb-1 gap-2 flex-wrap">
        <Text className="text-brand-700 text-2xs font-extrabold">
          {g.specialty_ko}
        </Text>
        {g.region ? (
          <Text className="text-fg-tertiary text-2xs">· {g.region.toUpperCase()}</Text>
        ) : null}
        <Text className="text-fg-tertiary text-2xs">· {g.publication_year}</Text>
        <View
          className={`px-1.5 py-0.5 rounded ${
            lowConfidence ? 'bg-amber-100' : 'bg-accent-50'
          }`}
        >
          <Text
            className={`text-2xs font-extrabold ${
              lowConfidence ? 'text-amber-800' : 'text-accent-700'
            }`}
          >
            score {score}
          </Text>
        </View>
      </View>
      <Text className="text-fg-primary text-base font-bold leading-5" numberOfLines={2}>
        {g.title_ko}
      </Text>
      <Text className="text-fg-tertiary text-2xs mt-0.5">{g.society.name_ko}</Text>
      {matchedTerms.length > 0 ? (
        <View className="flex-row flex-wrap mt-2 gap-1">
          {matchedTerms.slice(0, 6).map((t) => (
            <View key={t} className="bg-bg-secondary px-1.5 py-0.5 rounded">
              <Text className="text-fg-secondary text-2xs">{t}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <View className="absolute right-3 top-1/2 -mt-2">
        <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}
