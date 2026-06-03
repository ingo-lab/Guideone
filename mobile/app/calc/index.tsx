import { useRouter } from 'expo-router';
import {
  Activity,
  Beaker,
  Brain,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Droplet,
  HeartPulse,
  PillBottle,
  Sigma,
  Wind,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ALL_CALC_DEFS,
  CALC_GROUPS,
  type CalcCategoryGroup,
  getCalc,
} from '@/features/calc/registry';
import { ALL_SCORE_DEFS } from '@/features/score/registry';
import { useSafeBack } from '@/lib/useSafeBack';
import { useAuthStore } from '@/stores/auth';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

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

  const totalCalcs = ALL_CALC_DEFS.length;
  const totalScores = ALL_SCORE_DEFS.length;

  // Round 34: 내 분과 우선 정렬. 분과 매핑된 카테고리를 맨 앞으로.
  const prioritizedGroupKeys = useMemo<string[] | null>(() => {
    if (!userSpecialty) return null;
    const cats = SPECIALTY_TO_CALC_CAT[userSpecialty];
    return cats && cats.length > 0 ? cats : null;
  }, [userSpecialty]);

  const q = query.trim().toLowerCase();

  const filteredScores = useMemo(() => {
    if (!q) return ALL_SCORE_DEFS;
    return ALL_SCORE_DEFS.filter((s) => {
      const hay = [s.nameKo, s.nameEn, s.code].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    });
  }, [q]);

  const filteredCalcGroups = useMemo(() => {
    const base = q
      ? CALC_GROUPS.map((g) => ({
          ...g,
          codes: g.codes.filter((c) => {
            const def = getCalc(c);
            if (!def) return false;
            const hay = [def.nameKo, def.nameEn, def.description, def.formulaKo]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();
            return hay.includes(q);
          }),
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
  }, [q, prioritizedGroupKeys]);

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
                    onPress={() => router.push(`/scores/${def.code}`)}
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
            <CalcGroup key={group.key} group={group} router={router} />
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
}: {
  group: CalcCategoryGroup;
  router: ReturnType<typeof useRouter>;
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
            onPress={() => router.push(`/calc/${code}`)}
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
