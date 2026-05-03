import { useState } from 'react';
import { type LayoutChangeEvent, Pressable, View } from 'react-native';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Track height in px. Default 4. */
  trackHeight?: number;
  /** Thumb diameter in px. Default 20. */
  thumbSize?: number;
  /** Tailwind classNames for tinting. */
  trackBg?: string;
  fillBg?: string;
  thumbBg?: string;
  /** Optional discrete tick marks rendered behind the track. */
  ticks?: number[];
  accessibilityLabel?: string;
}

/**
 * Minimal slider — tap anywhere on track to set value.
 *
 * No drag gesture (avoids pulling in PanResponder/gesture-handler for one
 * widget). For the IF threshold use case, tap-to-set is enough — users
 * pick "≥ 10" once and move on.
 *
 * Range/step quantization happens in onChange. Out-of-bounds values are
 * clamped. Width measured via onLayout so the same component works in
 * any container.
 */
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  trackHeight = 4,
  thumbSize = 20,
  trackBg = 'bg-bg-tertiary',
  fillBg = 'bg-accent-500',
  thumbBg = 'bg-accent-600',
  ticks,
  accessibilityLabel,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);

  const clampedValue = Math.min(max, Math.max(min, value));
  const range = max - min || 1;
  const pct = (clampedValue - min) / range;

  function onLayout(e: LayoutChangeEvent) {
    setTrackWidth(e.nativeEvent.layout.width);
  }

  function handlePress(e: { nativeEvent: { locationX: number } }) {
    if (trackWidth <= 0) return;
    const x = Math.min(trackWidth, Math.max(0, e.nativeEvent.locationX));
    let raw = (x / trackWidth) * range + min;
    // quantize to step
    const stepped = Math.round((raw - min) / step) * step + min;
    const clamped = Math.min(max, Math.max(min, stepped));
    // round to step's precision to avoid 7.0000000001
    const decimals = (step.toString().split('.')[1] ?? '').length;
    const final = Number(clamped.toFixed(decimals));
    if (final !== value) onChange(final);
  }

  return (
    <Pressable
      onPress={handlePress}
      onLayout={onLayout}
      className="w-full"
      style={{ paddingVertical: thumbSize / 2 }}
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: clampedValue }}
    >
      {/* Track */}
      <View
        className={`${trackBg} rounded-full w-full`}
        style={{ height: trackHeight }}
      >
        {/* Fill */}
        <View
          className={`${fillBg} rounded-full`}
          style={{ height: trackHeight, width: `${pct * 100}%` }}
        />
      </View>

      {/* Tick marks */}
      {ticks && ticks.length > 0 && trackWidth > 0 ? (
        <View className="absolute left-0 right-0" style={{ top: thumbSize / 2 - 1 }}>
          {ticks.map((t) => {
            const tPct = (t - min) / range;
            return (
              <View
                key={t}
                className="bg-fg-tertiary opacity-30 absolute"
                style={{
                  width: 2,
                  height: trackHeight + 4,
                  borderRadius: 1,
                  left: `${tPct * 100}%`,
                  marginLeft: -1,
                  top: -2,
                }}
              />
            );
          })}
        </View>
      ) : null}

      {/* Thumb */}
      <View
        className={`${thumbBg} rounded-full absolute shadow-sm`}
        style={{
          width: thumbSize,
          height: thumbSize,
          left: `${pct * 100}%`,
          marginLeft: -thumbSize / 2,
          top: 0,
          borderWidth: 2,
          borderColor: '#FFFFFF',
        }}
      />
    </Pressable>
  );
}
