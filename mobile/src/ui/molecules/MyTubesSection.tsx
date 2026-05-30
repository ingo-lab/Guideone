/**
 * MyTubesSection — "내 관(My Tube)" 홈 섹션 컨테이너 (round-203).
 *
 * store 의 관 목록 + 반복 동선 제안을 렌더한다(container/presentational 분리:
 * 표시는 MyTubeCard, 데이터/내비는 여기).
 *   - 제안 있으면 "이 동선을 관으로?" + '관으로 만들기'(createTube).
 *   - 관 탭 → recordTraversal + 첫 스텝으로 이동(굵기 증가).
 *   - 비어 있으면 온보딩 안내.
 *
 * tier/사용량은 순수 함수(@/lib/myTubes)로 파생. 색은 토큰 소스. PHI 0. F250 명사형.
 */

import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  deriveThickness,
  detectSuggestion,
  recentCount,
  type TubeStep,
} from '@/lib/myTubes';
import { useMyTubesStore } from '@/stores/myTubes';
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

  const rows = useMemo(() => {
    const now = new Date();
    return tubes.map((t) => {
      const count = recentCount(t.traversals, now);
      const isNew = now.getTime() - Date.parse(t.createdAt) < WEEK_MS;
      return { tube: t, tier: deriveThickness(count), count, isNew };
    });
  }, [tubes]);

  if (tubes.length === 0 && !suggestion) {
    return (
      <View className="px-5 pt-3" testID="mytubes-empty">
        <Eyebrow color={tokens.accent[600]}>내 관</Eyebrow>
        <View className="rounded-lg border border-bg-tertiary bg-white px-4 py-4 dark:border-bg-d-tertiary dark:bg-bg-d-secondary">
          <Text className="text-fg-secondary text-xs leading-5 dark:text-fg-d-secondary">
            자주 지나는 화면이 모이면 여기 ‘관’으로 남아요 — 쓸수록 굵어집니다.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="px-5 pt-3" testID="mytubes-section">
      <Eyebrow color={tokens.accent[600]}>내 관 · 내가 빚은 길</Eyebrow>

      {suggestion ? (
        <View
          className="mb-2.5 rounded-lg border border-brand-50 bg-brand-50 px-4 py-3"
          testID="mytubes-suggestion"
        >
          <View className="flex-row items-center gap-2">
            <Text className="text-brand-700 text-2xs font-extrabold tabular-nums">
              {suggestion.count}회
            </Text>
            <Text className="text-brand-700 text-xs font-bold">
              최근 이 동선을 지났어요
            </Text>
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
            onPress={() => createTube(autoName(suggestion.steps), suggestion.steps)}
            className="mt-3 self-start rounded-full bg-brand-600 px-4 py-2 active:opacity-90"
          >
            <Text className="text-white text-xs font-bold">관으로 만들기</Text>
          </Pressable>
        </View>
      ) : null}

      <View className="gap-2.5">
        {rows.map(({ tube, tier, count, isNew }) => (
          <Pressable
            key={tube.id}
            accessibilityRole="button"
            accessibilityLabel={`${tube.name} 열기`}
            onPress={() => {
              recordTraversal(tube.id);
              const first = tube.steps[0];
              if (first) router.push(first.key as never);
            }}
            className="active:opacity-80"
          >
            <MyTubeCard
              name={tube.name}
              steps={tube.steps}
              tier={tier}
              recentCount={count}
              isNew={isNew}
            />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
