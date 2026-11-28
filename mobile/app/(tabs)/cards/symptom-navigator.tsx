/**
 * Round 208 — 증상 길잡이 (Symptom Navigator)
 *
 * 주소증(chief complaint) 하나를 고르면, 앱에 **이미 존재하는** 검수된 자료
 * (관련 가이드라인 + 임상 점수) 를 navigation link 로 모아 보여준다.
 *
 * ⚠️ SaMD / F250 SCOPE (필독):
 *   - 이 화면은 진단 엔진이 아니다. 진단을 생성·순위화·암시하지 않는다.
 *   - 치료/처방/투여/권고/시행 등 액션을 제시하지 않는다.
 *   - 오직 증상에 매핑된 기존 콘텐츠를 "관련 자료" link 로 surface 한다.
 *   - 모든 문구는 명사형/정보형. 헤더는 "진단" 이 아니라 "관련 자료".
 *
 * 데이터 (기존 것만 재사용):
 *   - src/data/symptomGuidelineMap.ts        : 증상 chip + 매핑
 *   - src/features/symptomNav/relatedContent : 순수 selector
 *   - src/lib/symptomMatcher                 : 자유 입력 검색
 *
 * 0 byte: 가이드라인 본문 저장 X — 메타데이터 + deep link 만.
 * F120: DisclaimerFooter 하단 고정.
 */

import { useRouter } from 'expo-router';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Search,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SPECIALTY_COLOR,
  SYMPTOM_GUIDELINE_MAP,
  getSymptomEntry,
  type SymptomEntry,
} from '@/data/symptomGuidelineMap';
import { relatedContentForSymptom } from '@/features/symptomNav/relatedContent';
import { matchSymptom } from '@/lib/symptomMatcher';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function SymptomNavigatorScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Chip 목록은 map 키에서 그대로 파생 — 실제 커버되는 증상만 노출.
  const allSymptoms = SYMPTOM_GUIDELINE_MAP;

  // 자유 입력 검색 → 기존 matchSymptom 재사용 (증상 keyword 필터).
  const searchResults = useMemo<readonly SymptomEntry[]>(() => {
    const q = query.trim();
    return q ? matchSymptom(q) : [];
  }, [query]);

  const selected = selectedId ? getSymptomEntry(selectedId) : undefined;
  const related = selected ? relatedContentForSymptom(selected) : null;
  const hasRelated =
    related !== null &&
    (related.guidelines.length > 0 || related.scores.length > 0);

  function selectSymptom(id: string) {
    setSelectedId(id);
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* ---------------------------------------------------------------- */}
        {/* Header                                                           */}
        {/* ---------------------------------------------------------------- */}
        <View className="px-5 pt-2 pb-3 flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            className="w-9 h-9 items-center justify-center -ml-1.5 mr-1"
          >
            <ChevronLeft size={24} color="#4E5968" strokeWidth={2.2} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold tracking-tight">
              증상 길잡이
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-xs mt-0.5">
              증상으로 관련 자료를 모아 보기 · 증상 {allSymptoms.length}개
            </Text>
          </View>
          <Compass size={22} color="#0891B2" strokeWidth={2} />
        </View>

        {/* ---------------------------------------------------------------- */}
        {/* Search input                                                     */}
        {/* ---------------------------------------------------------------- */}
        <View className="px-5 pb-2">
          <View className="flex-row items-center bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 h-11">
            <Search size={18} color="#8B95A1" strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="증상 검색 (예: 흉통, 호흡곤란, fever)"
              placeholderTextColor={fg.tertiary}
              className="flex-1 ml-2 text-fg-primary dark:text-fg-d-primary text-sm"
              accessibilityLabel="증상 검색"
            />
            {query.length > 0 ? (
              <Pressable
                onPress={() => setQuery('')}
                accessibilityRole="button"
                accessibilityLabel="검색어 지우기"
              >
                <X size={18} color="#8B95A1" strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-28"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* -------------------------------------------------------------- */}
          {/* Symptom chips (search results or full common-complaint set)    */}
          {/* -------------------------------------------------------------- */}
          <Eyebrow className="mt-3">주소증 선택</Eyebrow>

          {query.trim().length > 0 && searchResults.length === 0 ? (
            <View className="items-center py-6">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">
                관련 자료를 찾지 못했어요
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1">
                다른 증상 키워드로 검색해 보세요
              </Text>
            </View>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {(query.trim().length > 0 ? searchResults : allSymptoms).map(
                (entry) => {
                  const active = selectedId === entry.id;
                  const color = SPECIALTY_COLOR[entry.specialty] ?? '#6B7280';
                  return (
                    <Pressable
                      key={entry.id}
                      onPress={() => selectSymptom(entry.id)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`${entry.symptomKo} 관련 자료 보기`}
                      className="rounded-full px-3.5 h-9 items-center justify-center border"
                      style={{
                        backgroundColor: active ? color : color + '14',
                        borderColor: active ? color : color + '33',
                      }}
                    >
                      <Text
                        className="text-sm font-bold"
                        style={{ color: active ? '#FFFFFF' : color }}
                      >
                        {entry.symptomKo}
                      </Text>
                    </Pressable>
                  );
                },
              )}
            </View>
          )}

          {/* -------------------------------------------------------------- */}
          {/* Related content for the selected symptom                       */}
          {/* -------------------------------------------------------------- */}
          {selected ? (
            <View className="mt-7">
              <Eyebrow color="#0891B2">{selected.symptomKo} · 관련 자료</Eyebrow>
              <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs mb-3 leading-4">
                진단 결과가 아니라, 이 증상과 연관된 기존 자료를 모은 거예요.
              </Text>

              {!hasRelated ? (
                <View className="items-center py-8">
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm">
                    관련 자료를 찾지 못했어요
                  </Text>
                </View>
              ) : (
                <>
                  {/* Guideline links */}
                  {related && related.guidelines.length > 0 ? (
                    <View className="mb-5">
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                        관련 가이드라인 {related.guidelines.length}건
                      </Text>
                      {related.guidelines.map((g) => (
                        <Pressable
                          key={g.id}
                          onPress={() =>
                            router.push({
                              pathname: g.route,
                              params: { id: g.id },
                            })
                          }
                          accessibilityRole="button"
                          accessibilityLabel={`가이드라인 ${g.titleKo} 자료 열기`}
                          className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl px-4 py-3.5 mb-2 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated"
                        >
                          <View className="w-9 h-9 rounded-xl bg-info/10 items-center justify-center mr-3">
                            <BookOpen size={18} color="#2563EB" strokeWidth={2} />
                          </View>
                          <Text
                            className="flex-1 text-fg-primary dark:text-fg-d-primary text-sm font-bold"
                            numberOfLines={1}
                          >
                            {g.titleKo}
                          </Text>
                          <ChevronRight size={18} color="#8B95A1" strokeWidth={2.2} />
                        </Pressable>
                      ))}
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1">
                        메타데이터 + 학회 링크만 제공 — 본문 저장 없음
                      </Text>
                    </View>
                  ) : null}

                  {/* Score links */}
                  {related && related.scores.length > 0 ? (
                    <View>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                        관련 점수 {related.scores.length}개
                      </Text>
                      <View className="flex-row flex-wrap gap-2">
                        {related.scores.map((s) => (
                          <Pressable
                            key={s.code}
                            onPress={() =>
                              router.push({
                                pathname: s.route,
                                params: { code: s.code },
                              })
                            }
                            accessibilityRole="button"
                            accessibilityLabel={`${s.nameKo} 점수 참고 자료 열기`}
                            className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-full px-3.5 py-2 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated"
                          >
                            <Text className="text-fg-primary dark:text-fg-d-primary text-xs font-bold">
                              {s.nameKo}
                            </Text>
                            <ChevronRight size={14} color="#0891B2" strokeWidth={2.4} />
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  ) : null}
                </>
              )}
            </View>
          ) : (
            <View className="mt-8 items-center">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center leading-5">
                증상을 고르면{'\n'}관련 가이드라인과 점수를 모아 보여드려요
              </Text>
            </View>
          )}

          {/* -------------------------------------------------------------- */}
          {/* SaMD one-line note (always visible)                            */}
          {/* -------------------------------------------------------------- */}
          <View className="mt-7 bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-4 py-3">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs leading-4">
              증상으로 관련 자료를 모아 보여줄 뿐, 진단·판단은 의료진의 몫이에요.
            </Text>
          </View>
        </ScrollView>

        {/* F120 — 면책 footer (하단 고정) */}
        <DisclaimerFooter lang="ko" />
      </SafeAreaView>
    </View>
  );
}
