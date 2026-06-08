/**
 * MyTubesSection — "내 관(My Tube)" 홈 섹션 컨테이너 (round-203 · polish round-204 · demo seed round-206).
 *
 * store 의 관 목록 + 반복 동선 제안을 렌더한다(container/presentational 분리:
 * 표시는 MyTubeCard, 데이터/내비/모션은 여기).
 *   - 제안 있으면 "이 동선을 관으로?" + '관으로 만들기'(createTube + 성공 햅틱).
 *   - 관 탭 → 햅틱 + recordTraversal + 첫 스텝으로 이동(굵기 증가).
 *   - 비어 있으면 온보딩 안내.
 *   - __DEV__ 전용 "데모 채우기" — 굵기 tier 3종 + 제안을 즉시 시연(프로덕션 제외).
 *
 * 사용감(round-204): 섹션·행 staggered 진입(opacity+translateY), 행 press-scale, 햅틱.
 * 색은 토큰 소스. PHI 0. F250 명사형.
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Route, Sparkles } from 'lucide-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import {
  deriveThickness,
  detectSuggestion,
  recentCount,
  type Tube,
  type TubeStep,
  type TubeTier,
} from '@/lib/myTubes';
import { useMyTubesStore } from '@/stores/myTubes';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';
import { ICON_COLORS } from '@/theme/iconColors';
import { tokens } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

import { MyTubeCard } from './MyTubeCard';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const s = (key: string, label: string): TubeStep => ({ key, label });

/** 제안 동선 자동 명명 — 처음 → 끝 라벨. */
function autoName(steps: TubeStep[]): string {
  const first = steps[0]?.label ?? '동선';
  const last = steps[steps.length - 1]?.label ?? '';
  return last && last !== first ? `${first} → ${last}` : first;
}

interface Row {
  tube: Tube;
  tier: TubeTier;
  count: number;
  isNew: boolean;
}

/** 한 관 행 — staggered 진입 + press-scale. */
function TubeRow({
  row,
  index,
  onOpen,
  lang,
}: {
  row: Row;
  index: number;
  onOpen: (tube: Tube) => void;
  lang: Lang;
}) {
  const enter = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 380,
      delay: 50 * index,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  return (
    <Animated.View
      style={{
        opacity: enter,
        transform: [
          { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
          { scale },
        ],
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'mytubes.a11yOpen').replace('{name}', row.tube.name)}
        onPressIn={() =>
          Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 60, bounciness: 0 }).start()
        }
        onPressOut={() =>
          Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 5 }).start()
        }
        onPress={() => onOpen(row.tube)}
      >
        <MyTubeCard
          name={row.tube.name}
          steps={row.tube.steps}
          tier={row.tier}
          recentCount={row.count}
          isNew={row.isNew}
        />
      </Pressable>
    </Animated.View>
  );
}

export function MyTubesSection() {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const tubes = useMyTubesStore((st) => st.tubes);
  const recentSequences = useMyTubesStore((st) => st.recentSequences);
  const createTube = useMyTubesStore((st) => st.createTube);
  const recordTraversal = useMyTubesStore((st) => st.recordTraversal);
  const recordSequence = useMyTubesStore((st) => st.recordSequence);

  const suggestion = useMemo(
    () => detectSuggestion(recentSequences, tubes),
    [recentSequences, tubes],
  );

  const rows = useMemo<Row[]>(() => {
    const now = new Date();
    return tubes.map((tube) => {
      const count = recentCount(tube.traversals, now);
      const isNew = now.getTime() - Date.parse(tube.createdAt) < WEEK_MS;
      return { tube, tier: deriveThickness(count), count, isNew };
    });
  }, [tubes]);

  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enter]);
  const containerStyle = {
    opacity: enter,
    transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
  };

  function openTube(tube: Tube) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    recordTraversal(tube.id);
    const first = tube.steps[0];
    if (first) router.push(first.key as never);
  }

  function makeTube() {
    if (!suggestion) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    createTube(autoName(suggestion.steps), suggestion.steps);
  }

  /** __DEV__ 전용 — 굵기 tier 3종 + 제안을 즉시 시연(데모/QA). */
  function seedDemo() {
    const id1 = createTube('감염 회진', [
      s('/cards/antibiotics', '경험적 항생제 참고'),
      s('/scores/dose', '용량 계산'),
      s('/scores/renal', '신기능 보정'),
    ]);
    for (let i = 0; i < 22; i += 1) recordTraversal(id1); // → strong
    const id2 = createTube('당직 셋업', [
      s('/cards/night-mode', '당직 모드'),
      s('/cards/antibiotics', '경험적 항생제 참고'),
    ]);
    for (let i = 0; i < 9; i += 1) recordTraversal(id2); // → mid
    createTube('저널클럽', [
      s('/cards/journal-club', '저널클럽'),
      s('/cards/papers', '이번 주 논문'),
    ]); // → new (NEW 배지)
    const sug = [
      s('/cards/fee-codes', '수가코드 검색'),
      s('/cards/medical-records', '의무기록 작성 가이드'),
    ];
    for (let i = 0; i < 6; i += 1) recordSequence(sug); // → 제안
  }

  const isEmpty = tubes.length === 0 && !suggestion;

  return (
    <Animated.View style={containerStyle} testID={isEmpty ? 'mytubes-empty' : 'mytubes-section'}>
      <View className="px-5 pt-3">
        <Eyebrow color={tokens.accent[600]}>
          {isEmpty ? t(lang, 'mytubes.titleEmpty') : t(lang, 'mytubes.title')}
        </Eyebrow>

        {__DEV__ ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'mytubes.a11yDemoSeed')}
            testID="mytubes-demo-seed"
            onPress={seedDemo}
            className="mb-2 self-start rounded-full border border-dashed border-brand-300 px-3 py-1.5 active:opacity-70"
          >
            <Text className="text-brand-600 text-2xs font-bold">{t(lang, 'mytubes.demoSeed')}</Text>
          </Pressable>
        ) : null}

        {isEmpty ? (
          <View className="flex-row items-center gap-3 rounded-lg border border-bg-tertiary bg-white px-4 py-4 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-accent-50">
              <Route size={18} color={ICON_COLORS.accent} strokeWidth={2} />
            </View>
            <Text className="flex-1 text-fg-secondary text-xs leading-5 dark:text-fg-d-secondary">
              {t(lang, 'mytubes.empty')}
            </Text>
          </View>
        ) : (
          <>
            {suggestion ? (
              <View
                className="mb-2.5 rounded-lg border border-brand-50 bg-brand-50 px-4 py-3"
                testID="mytubes-suggestion"
              >
                <View className="flex-row items-center gap-2">
                  <Sparkles size={14} color={ICON_COLORS.brand} strokeWidth={2.4} />
                  <Text className="text-brand-700 text-2xs font-extrabold tabular-nums">
                    {t(lang, 'mytubes.suggestionCount').replace('{count}', String(suggestion.count))}
                  </Text>
                  <Text className="text-brand-700 text-xs font-bold">
                    {t(lang, 'mytubes.suggestionHeader')}
                  </Text>
                </View>
                <View className="mt-2 flex-row flex-wrap items-center">
                  {suggestion.steps.map((step, i) => (
                    <View key={step.key} className="flex-row items-center">
                      <Text className="text-fg-secondary text-[11px] font-semibold rounded-full bg-white px-2 py-1 dark:bg-bg-d-tertiary dark:text-fg-d-secondary">
                        {step.label}
                      </Text>
                      {i < suggestion.steps.length - 1 ? (
                        <Text className="text-fg-tertiary mx-1 text-[11px]">→</Text>
                      ) : null}
                    </View>
                  ))}
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(lang, 'mytubes.a11ySave')}
                  onPress={makeTube}
                  className="mt-3 self-start rounded-full bg-brand-600 px-4 py-2 active:opacity-90"
                >
                  <Text className="text-white text-xs font-bold">{t(lang, 'mytubes.saveCta')}</Text>
                </Pressable>
              </View>
            ) : null}

            <View className="gap-2.5">
              {rows.map((row, i) => (
                <TubeRow key={row.tube.id} row={row} index={i} onOpen={openTube} lang={lang} />
              ))}
            </View>
          </>
        )}
      </View>
    </Animated.View>
  );
}
