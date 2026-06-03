/**
 * MetricStrip — 한눈 요약 메트릭 카드 row (Apple Health式 progress ring).
 * 순수 프레젠테이션. 값은 호출자가 주입(PHI 0 — 로컬 지표/데모만). 최대 3개.
 *
 * 각 메트릭은 작은 SVG 링 안에 값을 중앙 배치한다:
 *  - 배경 트랙(neutral) 원 + 전경 호(tone color, 12시 방향에서 시작).
 *  - `progress`(0–1) 가 주어지면 그 비율만큼 채운다(의미 있는 게이지).
 *  - 없으면 깔끔한 고정 비율(0.75) 의 장식 링을 그린다(backward-compatible).
 */
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { tokens } from '@/theme/tokens';

export type MetricTone = 'brand' | 'accent' | 'warn' | 'info';

export interface Metric {
  label: string;
  value: string;
  tone?: MetricTone;
  /** 0–1 게이지 비율. 생략 시 장식용 고정 링(0.75)을 그린다. */
  progress?: number;
  /**
   * 탭 시 동작(보통 router.push). 주어지면 카드를 Pressable 로 감싸고
   * accessibilityRole="button" 을 부여한다. 생략 시(기존 동작) 일반 View.
   */
  onPress?: () => void;
}

const TONE_COLOR: Record<MetricTone, string> = {
  brand: tokens.brand[500],
  accent: tokens.accent[500],
  warn: tokens.semantic.warning,
  info: tokens.rec.levelA,
};

// Ring geometry — Apple Health 스타일의 작은 진행 링.
const RING_SIZE = 40;
const RING_STROKE = 4;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TRACK_COLOR = tokens.bg.tertiary;
// progress 미제공 시 깔끔한 장식 비율(decorative-but-tidy).
const DECORATIVE_FRACTION = 0.75;

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export interface MetricStripProps {
  items: Metric[];
  testID?: string;
}

export function MetricStrip({ items, testID }: MetricStripProps) {
  if (items.length === 0) return null;
  const shown = items.slice(0, 3);
  return (
    <View className="flex-row gap-2" testID={testID}>
      {shown.map((m, i) => {
        const color = TONE_COLOR[m.tone ?? 'brand'];
        const fraction =
          m.progress === undefined ? DECORATIVE_FRACTION : clamp01(m.progress);
        const dashOffset = RING_CIRCUMFERENCE * (1 - fraction);

        const cardClass =
          'flex-1 bg-bg-primary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-2 py-3 items-center';

        const inner = (
          <>
            <View
              style={{ width: RING_SIZE, height: RING_SIZE }}
              className="items-center justify-center"
            >
              <Svg width={RING_SIZE} height={RING_SIZE}>
                {/* 배경 트랙 */}
                <Circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  stroke={TRACK_COLOR}
                  strokeWidth={RING_STROKE}
                  fill="none"
                />
                {/* 전경 호 — 12시 방향에서 시작(rotate -90) */}
                <Circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  stroke={color}
                  strokeWidth={RING_STROKE}
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                />
              </Svg>
              {/* 값은 링 중앙에 절대 배치 */}
              <View className="absolute inset-0 items-center justify-center">
                <Text
                  className="font-mono font-bold text-xs"
                  style={{ color }}
                >
                  {m.value}
                </Text>
              </View>
            </View>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-semibold mt-1">
              {m.label}
            </Text>
          </>
        );

        // onPress 가 있으면 탭 가능한 버튼 카드, 없으면 기존 View(backward-compatible).
        if (m.onPress) {
          return (
            <Pressable
              key={`${m.label}-${i}`}
              onPress={m.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${m.label} ${m.value}`}
              className={`${cardClass} active:opacity-70`}
            >
              {inner}
            </Pressable>
          );
        }

        return (
          <View key={`${m.label}-${i}`} className={cardClass}>
            {inner}
          </View>
        );
      })}
    </View>
  );
}
