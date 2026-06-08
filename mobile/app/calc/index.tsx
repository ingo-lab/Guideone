import { useRouter } from 'expo-router';
import {
  Activity,
  ArrowLeftRight,
  Beaker,
  Brain,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Droplet,
  HeartPulse,
  History,
  PillBottle,
  Sigma,
  Wind,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { filterCalculators, filterScores } from '@/features/calc/filterTools';
import {
  ALL_CALC_DEFS,
  CALC_GROUPS,
  type CalcCategoryGroup,
  getCalc,
} from '@/features/calc/registry';
import { categoryForCode } from '@/features/logbook/categoryForCode';
import { ALL_SCORE_DEFS, getScore } from '@/features/score/registry';
import { useSafeBack } from '@/lib/useSafeBack';
import { useAuthStore } from '@/stores/auth';
import { useLogbookStore } from '@/stores/logbook';
import { useRecentCalcsStore } from '@/stores/recentCalcs';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';

// Round 33+: specialty → calc category mapping
const SPECIALTY_TO_CALC_CAT: Record<string, string[]> = {
  cardiology: ['cardiology', 'electrolytes'],
  pulmonology: ['pulmonary', 'critical_care'],
  nephrology: ['nephrology', 'electrolytes'],
  endocrinology: ['electrolytes'],
  gastroenterology: ['hepatology'],
  hematology_oncology: ['drug_dosing'],
  neurology: ['neurology'],
  emergency: ['critical_care', 'cardiology'],
  critical_care: ['critical_care', 'pulmonary', 'electrolytes'],
  pediatrics: ['pediatrics'],
  general_surgery: ['critical_care', 'anesthesia'],
};

const GROUP_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  drug_dosing: PillBottle,
  nephrology: Droplet,
  electrolytes: Beaker,
  pulmonary: Wind,
  cardiology: HeartPulse,
  hepatology: Activity,
  neurology: Brain,
  pediatrics: HeartPulse,
  critical_care: HeartPulse,
  anesthesia: Sigma,
};

/**
 * /calc — 점수 + 계산기 통합 인덱스 (Round 28).
 *
 * 사용자 요청: "점수 계산기 모든 임상 관련 계산기에서 찾을 수 있도록".
 * 검색바 → 점수 + 계산기 동시 필터.
 */
export default function CalcIndexScreen() {
  const router = useRouter();
  const onBack = useSafeBack();
  const [query, setQuery] = useState('');
  const userSpecialty = useAuthStore((s) => s.user?.specialty);

  // 루프 안전: `recent` 배열은 set 시점에만 새 참조. `record` 는 안정 메서드.
  const recentCodes = useRecentCalcsStore((s) => s.recent);
  const recordRecent = useRecentCalcsStore((s) => s.record);
  const recordLog = useLogbookStore((s) => s.record);

  // 도구 열림 1건 = 최근 사용 + 자동 수련 로그북 동시 기록(passive). PHI 없음.
  const recordOpen = useCallback(
    (code: string) => {
      recordRecent(code);
      recordLog(code, categoryForCode(code));
    },
    [recordRecent, recordLog],
  );

  const totalCalcs = ALL_CALC_DEFS.length;
  const totalScores = ALL_SCORE_DEFS.length;

  // Round 34: 내 분과 우선 정렬. 분과 매핑된 카테고리를 맨 앞으로.
  const prioritizedGroupKeys = useMemo<string[] | null>(() => {
    if (!userSpecialty) return null;
    const cats = SPECIALTY_TO_CALC_CAT[userSpecialty];
    return cats && cats.length > 0 ? cats : null;
  }, [userSpecialty]);

  const isSearching = query.trim().length > 0;

  // Round 213: 검색 로직을 순수 helper (filterScores/filterCalculators) 로 통일.
  const filteredScores = useMemo(() => filterScores(ALL_SCORE_DEFS, query), [query]);

  const filteredCalcGroups = useMemo(() => {
    // 검색어로 매칭되는 calc code 집합을 한 번 계산 → 그룹별로 교집합.
    const matchedCodes = new Set(filterCalculators(ALL_CALC_DEFS, query).map((d) => d.code));
    const base = isSearching
      ? CALC_GROUPS.map((g) => ({
          ...g,
          codes: g.codes.filter((c) => matchedCodes.has(c)),
        })).filter((g) => g.codes.length > 0)
      : CALC_GROUPS;

    // 내 분과 매핑된 카테고리를 맨 앞으로 (Round 34)
    if (!prioritizedGroupKeys) return base;
    const priority = new Set(prioritizedGroupKeys);
    const head = prioritizedGroupKeys
      .map((k) => base.find((g) => g.key === k))
      .filter((g): g is CalcCategoryGroup => !!g);
    const tail = base.filter((g) => !priority.has(g.key));
    return [...head, ...tail];
  }, [query, isSearching, prioritizedGroupKeys]);

  // Round 213: 최근 사용 — 검색 중이 아닐 때만. score / calc 양쪽 registry 에서 해석.
  const recentItems = useMemo<
    Array<{ code: string; nameKo: string; sub: string; kind: 'score' | 'calc' }>
  >(() => {
    if (isSearching) return [];
    return recentCodes
      .map((code) => {
        const score = getScore(code);
        if (score) {
          return { code, nameKo: score.nameKo, sub: score.nameEn, kind: 'score' as const };
        }
        const calc = getCalc(code);
        if (calc) {
          return { code, nameKo: calc.nameKo, sub: calc.description, kind: 'calc' as const };
        }
        return null;
      })
      .filter((x): x is { code: string; nameKo: string; sub: string; kind: 'score' | 'calc' } =>
        Boolean(x),
      );
  }, [recentCodes, isSearching]);

  const showScoresSection = filteredScores.length > 0;
  const showCalcGroups = filteredCalcGroups.length > 0;

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-12" showsVerticalScrollIndicator={false}>
          {/* Back */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* Compact header */}
          <View className="px-5 pt-1 pb-2 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Calculator size={11} color="#0F7575" strokeWidth={2.6} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1">
                점수 · 계산기
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs tabular-nums">
              점수 {totalScores} · 계산기 {totalCalcs}
            </Text>
          </View>

          {/* Search */}
          <View className="px-5 mt-2">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder="이름 / 약어 / 약물 / 공식 (Wells, qSOFA, CHA2DS2-VASc, BSA…)"
              accessibilityLabel="점수 / 계산기 검색"
            />
          </View>

          {/* 도구 — 단위 변환기 진입 (검색 중이 아닐 때만) */}
          {!isSearching ? (
            <View className="mt-5 px-5">
              <View className="mb-3">
                <Eyebrow color="#0F7575">도구</Eyebrow>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                <Pressable
                  onPress={() => router.push('/calc/unit-convert')}
                  accessibilityRole="button"
                  accessibilityLabel="단위 변환, 검사 수치 단위 변환"
                  className="px-4 py-3.5 flex-row items-center active:bg-bg-secondary border-b border-bg-tertiary"
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      backgroundColor: '#E6F4F4',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      flexShrink: 0,
                    }}
                  >
                    <ArrowLeftRight size={15} color="#0F7575" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                      단위 변환
                    </Text>
                    <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                      검사 수치 단위 변환 (mg/dL ↔ mmol/L)
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
                <Pressable
                  onPress={() => router.push('/calc/ebm-stats')}
                  accessibilityRole="button"
                  accessibilityLabel="EBM 통계, 연구·저널클럽 통계"
                  className="px-4 py-3.5 flex-row items-center active:bg-bg-secondary"
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      backgroundColor: '#E6F4F4',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 12,
                      flexShrink: 0,
                    }}
                  >
                    <Sigma size={15} color="#0F7575" strokeWidth={2.2} />
                  </View>
                  <View className="flex-1 mr-2">
                    <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                      EBM 통계
                    </Text>
                    <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                      연구·저널클럽 통계 (NNT·민감도 등)
                    </Text>
                  </View>
                  <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* 최근 사용 — 검색 중이 아닐 때만 (Round 213) */}
          {recentItems.length > 0 ? (
            <View className="mt-5 px-5">
              <View className="flex-row items-center mb-3">
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    backgroundColor: '#E6F4F4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}
                >
                  <History size={12} color="#0F7575" strokeWidth={2.2} />
                </View>
                <Eyebrow color="#0F7575">최근 사용</Eyebrow>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {recentItems.map((item, i) => {
                  const RecentIcon = item.kind === 'score' ? Sigma : Calculator;
                  return (
                    <Pressable
                      key={`recent-${item.code}`}
                      onPress={() => {
                        recordOpen(item.code);
                        if (item.kind === 'score') {
                          router.push(`/scores/${item.code}`);
                        } else {
                          router.push(`/calc/${item.code}`);
                        }
                      }}
                      accessibilityRole="button"
                      accessibilityLabel={`${item.nameKo}, 최근 사용`}
                      className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                        i !== recentItems.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          backgroundColor: '#E6F4F4',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 12,
                          flexShrink: 0,
                        }}
                      >
                        <RecentIcon size={15} color="#0F7575" strokeWidth={2.2} />
                      </View>
                      <View className="flex-1 mr-2">
                        <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                          {item.nameKo}
                        </Text>
                        <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                          {item.sub}
                        </Text>
                      </View>
                      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}

          {/* 점수 (Round 28 — 통합) */}
          {showScoresSection ? (
            <View className="mt-5 px-5">
              <View className="flex-row items-center mb-3">
                <Eyebrow>
                  임상 점수
                </Eyebrow>
                <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums" style={{ marginTop: -8 }}>
                  · {filteredScores.length}개
                </Text>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {filteredScores.map((def, i) => (
                  <Pressable
                    key={def.code}
                    onPress={() => {
                      recordOpen(def.code);
                      router.push(`/scores/${def.code}`);
                    }}
                    className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
                      i !== filteredScores.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        backgroundColor: '#E6F4F4',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                        flexShrink: 0,
                      }}
                    >
                      <Sigma size={15} color="#0F7575" strokeWidth={2.2} />
                    </View>
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                        {def.nameKo}
                      </Text>
                      <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                        {def.nameEn}
                      </Text>
                    </View>
                    <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Calculator groups */}
          {filteredCalcGroups.map((group) => (
            <CalcGroup key={group.key} group={group} router={router} onOpen={recordOpen} />
          ))}

          {!showScoresSection && !showCalcGroups ? (
            <View className="mx-5 mt-8 bg-bg-secondary rounded-2xl p-8 items-center">
              <Text className="text-fg-tertiary text-sm">검색 결과 없음</Text>
              <Text className="text-fg-tertiary text-2xs mt-2 text-center">
                다른 키워드로 시도해보세요. 영문 약어 (Wells, qSOFA) 도 매칭.
              </Text>
            </View>
          ) : null}

          {/* Disclaimer */}
          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-4">
            <Text className="text-fg-tertiary text-2xs leading-5">
              결과 = 숫자만. 모든 계산은 교육·참고용. 임상 판단은 환자 상태 (간/심/고령) 와 동시
              복용 약 고려해야 함. 점수와 계산기 모두 출처 가이드라인 link 가 detail 화면에
              있음.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function CalcGroup({
  group,
  router,
  onOpen,
}: {
  group: CalcCategoryGroup;
  router: ReturnType<typeof useRouter>;
  /** 행을 열 때 호출 — 최근 사용 기록용. code 만 전달(PHI 없음). */
  onOpen?: (code: string) => void;
}) {
  const Icon = GROUP_ICON[group.key] ?? Calculator;
  const items = group.codes.map((c) => ({ code: c, def: getCalc(c) })).filter((x) => x.def);

  if (items.length === 0) return null;

  return (
    <View className="mt-6 px-5">
      <View className="flex-row items-center mb-3">
        <Eyebrow>
          {group.labelKo}
        </Eyebrow>
        <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums" style={{ marginTop: -8 }}>
          · {items.length}개
        </Text>
      </View>
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
        {items.map(({ code, def }, i) => (
          <Pressable
            key={code}
            onPress={() => {
              onOpen?.(code);
              router.push(`/calc/${code}`);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${def!.nameKo}, ${def!.description}`}
            className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary ${
              i !== items.length - 1 ? 'border-b border-bg-tertiary' : ''
            }`}
          >
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: '#E6F4F4',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 12,
                flexShrink: 0,
              }}
            >
              <Icon size={15} color="#0F7575" strokeWidth={2.2} />
            </View>
            <View className="flex-1 mr-2">
              <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                {def!.nameKo}
              </Text>
              <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                {def!.description}
              </Text>
            </View>
            <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
