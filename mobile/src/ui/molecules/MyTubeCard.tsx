/**
 * MyTubeCard — "내 관 (My Tube)" 표시용 molecule (Idea-Collider #3).
 *
 * 점균 vein 모티프: 왼쪽 세로 막대(vein)의 두께 = tier(사용량). 굵을수록 검증된 동선.
 * 순수 표시 컴포넌트(presentational) — 상태/내비는 호출부(container)가 주입.
 *
 * 색은 전부 디자인 토큰에서 — R116(디자인 토큰 외 hex 금지) 준수.
 * F250: 라벨은 명사형("N회 / 30일"). 액션 동사 없음.
 */

import { Fragment } from 'react';
import { Text, View } from 'react-native';

import { tierStrokeWidth, type TubeStep, type TubeTier } from '@/lib/myTubes';
import { tokens } from '@/theme/tokens';

/** tier → vein 색 (토큰 소스). new=탐험(보라) · mid=accent · strong=brand. */
const TIER_VEIN_COLOR: Record<TubeTier, string> = {
  strong: tokens.brand[500],
  mid: tokens.accent[500],
  new: tokens.rec.levelB,
};

export interface MyTubeCardProps {
  /** 사용자가 붙인 명사형 이름. */
  name: string;
  steps: TubeStep[];
  tier: TubeTier;
  /** 최근 30일 통과 횟수. */
  recentCount: number;
  /** 갓 만든 관이면 NEW 배지. */
  isNew?: boolean;
  testID?: string;
}

export function MyTubeCard({
  name,
  steps,
  tier,
  recentCount,
  isNew = false,
  testID,
}: MyTubeCardProps) {
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${name}, 최근 30일 ${recentCount}회`}
      className="relative overflow-hidden rounded-lg border border-bg-tertiary bg-white px-3.5 py-3 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
    >
      {/* vein — 두께가 곧 사용량 */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: tierStrokeWidth(tier),
          backgroundColor: TIER_VEIN_COLOR[tier],
        }}
      />

      <View className="ml-2 flex-row items-center">
        <Text
          className="text-fg-primary text-[15px] font-bold dark:text-fg-d-primary"
          numberOfLines={1}
        >
          {name}
        </Text>
        {isNew ? (
          <View className="ml-2 rounded-sm bg-rec-levelB/10 px-1.5 py-0.5">
            <Text className="text-rec-levelB text-[9.5px] font-extrabold">NEW</Text>
          </View>
        ) : null}
        <Text className="text-fg-tertiary ml-auto text-2xs font-semibold dark:text-fg-d-tertiary tabular-nums">
          {recentCount}회 / 30일
        </Text>
      </View>

      <View className="ml-2 mt-2 flex-row flex-wrap items-center">
        {steps.map((s, i) => (
          <Fragment key={s.key}>
            <View className="bg-bg-secondary rounded-full px-2 py-1 dark:bg-bg-d-tertiary">
              <Text className="text-fg-secondary text-[11px] font-semibold dark:text-fg-d-secondary">
                {s.label}
              </Text>
            </View>
            {i < steps.length - 1 ? (
              <Text className="text-fg-tertiary mx-1.5 text-[11px]">→</Text>
            ) : null}
          </Fragment>
        ))}
      </View>
    </View>
  );
}
