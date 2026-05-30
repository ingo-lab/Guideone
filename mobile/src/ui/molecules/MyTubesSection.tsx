/**
 * MyTubesSection — "내 관(My Tube)" 홈 섹션 컨테이너 (round-203 · 사용감 polish round-204).
 *
 * store 의 관 목록 + 반복 동선 제안을 렌더한다(container/presentational 분리:
 * 표시는 MyTubeCard, 데이터/내비/모션은 여기).
 *   - 제안 있으면 "이 동선을 관으로?" + '관으로 만들기'(createTube + 성공 햅틱).
 *   - 관 탭 → 햅틱 + recordTraversal + 첫 스텝으로 이동(굵기 증가).
 *   - 비어 있으면 온보딩 안내.
 *
 * 사용감(round-204): 섹션·행 staggered 진입(opacity+translateY, compositor-friendly),
 * 행 press-scale, 탭/생성 햅틱. tier/사용량은 순수 함수(@/lib/myTubes)로 파생.
 * 색은 토큰 소스. PHI 0. F250 명사형.
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Route, Sparkles } from 'lucide-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';

import {
  deriveThickness,
  detectSuggestion,
  recentCount,
  type Tube,
  type TubeStep,
  type TubeTier,
} from '@/lib/myTubes';
import { useMyTubesStore } from '@/stores/myTubes';
import { ICON_COLORS } from '@/theme/iconColors';
import { tokens } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

import { MyTubeCard } from './MyTubeCard';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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
}: {
  row: Row;
  index: number;
  onOpen: (tube: Tube) => void;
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
        accessibilityLabel={`${row.tube.name} 열기`}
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
  const tubes = useMyTubesStore((s) => s.tubes);
  const recentSequences = useMyTubesStore((s) => s.recentSequences);
  const createTube = useMyTubesStore((s) => s.createTube);
  const recordTraversal = useMyTubesStore((s) => s.recordTraversal);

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

  // 섹션 진입 모션 (mount 1회)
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

  if (tubes.length === 0 && !suggestion) {
    return (
      <Animated.View style={containerStyle} testID="mytubes-empty">
        <View className="px-5 pt-3">
          <Eyebrow color={tokens.accent[600]}>내 관</Eyebrow>
          <View className="flex-row items-center gap-3 rounded-lg border border-bg-tertiary bg-white px-4 py-4 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
            <View className="h-9 w-9 items-center justify-center rounded-full bg-accent-50">
              <Route size={18} color={ICON_COLORS.accent} strokeWidth={2} />
            </View>
            <Text className="flex-1 text-fg-secondary text-xs leading-5 dark:text-fg-d-secondary">
              자주 지나는 화면이 모이면 여기 ‘관’으로 남아요 — 쓸수록 굵어집니다.
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={containerStyle} testID="mytubes-section">
      <View className="px-5 pt-3">
        <Eyebrow color={tokens.accent[600]}>내 관 · 내가 빚은 길</Eyebrow>

        {suggestion ? (
          <View
            className="mb-2.5 rounded-lg border border-brand-50 bg-brand-50 px-4 py-3"
            testID="mytubes-suggestion"
          >
            <View className="flex-row items-center gap-2">
              <Sparkles size={14} color={ICON_COLORS.brand} strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tabular-nums">
                {suggestion.count}회
              </Text>
              <Text className="text-brand-700 text-xs font-bold">최근 이 동선을 지났어요</Text>
            </View>
            <View className="mt-2 flex-row flex-wrap items-center">
              {suggestion.steps.map((s, i) => (
                <View key={s.key} className="flex-row items-center">
                  <Text className="text-fg-secondary text-[11px] font-semibold rounded-full bg-white px-2 py-1 dark:bg-bg-d-tertiary dark:text-fg-d-secondary">
                    {s.label}
                  </Text>
                  {i < suggestion.steps.length - 1 ? (
                    <Text className="text-fg-tertiary mx-1 text-[11px]">→</Text>
                  ) : null}
                </View>
              ))}
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="이 동선을 관으로 만들기"
              onPress={makeTube}
              className="mt-3 self-start rounded-full bg-brand-600 px-4 py-2 active:opacity-90"
            >
              <Text className="text-white text-xs font-bold">관으로 만들기</Text>
            </Pressable>
          </View>
        ) : null}

        <View className="gap-2.5">
          {rows.map((row, i) => (
            <TubeRow key={row.tube.id} row={row} index={i} onOpen={openTube} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}
