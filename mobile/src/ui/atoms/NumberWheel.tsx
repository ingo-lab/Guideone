/**
 * NumberWheel — scrollable number picker for exact value input.
 *
 * Native: vertical ScrollView with snap-to-item, highlights center row.
 * Web:    native <input type="number"> (ScrollView snap is unreliable on web).
 *
 * Props:
 *   min, max, step — range definition
 *   value          — currently selected number
 *   onChange       — callback with new number
 *   height         — visible window height (default 160)
 */

import { Platform } from 'react-native';

// Web branch — uses a plain number input for cross-platform compatibility.
// Native branch — snap-to-item ScrollView wheel.

import { useEffect, useRef } from 'react';
import { ScrollView, Text, View } from 'react-native';

interface Props {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  /** Visible window height in pixels. Default 160. */
  height?: number;
}

const ITEM_H = 40;

// ─── Web fallback ────────────────────────────────────────────────────────────

function NumberWheelWeb({ min, max, step = 1, value, onChange }: Props) {
  return (
    // @ts-ignore — web-only element inside RN context
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        const n = parseInt(e.target.value, 10);
        if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)));
      }}
      style={{
        fontSize: 18,
        fontWeight: 700,
        textAlign: 'center',
        width: 100,
        padding: '8px 12px',
        borderRadius: 12,
        border: '1.5px solid #E4E8F0',
        background: '#FFFFFF',
        color: '#191F28',
        outline: 'none',
      }}
    />
  );
}

// ─── Native wheel ─────────────────────────────────────────────────────────────

function NumberWheelNative({ min, max, step = 1, value, onChange, height = 160 }: Props) {
  const items: number[] = [];
  for (let v = min; v <= max; v += step) items.push(v);

  const visibleCount = Math.floor(height / ITEM_H);
  const paddingItems = Math.floor(visibleCount / 2);

  const scrollRef = useRef<ScrollView>(null);
  const idx = items.indexOf(value);
  const safeIdx = idx >= 0 ? idx : 0;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ y: safeIdx * ITEM_H, animated: false });
    }
  }, []);  // eslint-disable-line react-hooks/exhaustive-deps — intentionally only on mount

  function handleScroll(e: { nativeEvent: { contentOffset: { y: number } } }) {
    const y = e.nativeEvent.contentOffset.y;
    const snappedIdx = Math.round(y / ITEM_H);
    const clampedIdx = Math.min(items.length - 1, Math.max(0, snappedIdx));
    const newVal = items[clampedIdx];
    if (newVal !== undefined && newVal !== value) onChange(newVal);
  }

  const paddedItems: (number | null)[] = [
    ...Array(paddingItems).fill(null),
    ...items,
    ...Array(paddingItems).fill(null),
  ];

  return (
    <View style={{ height, overflow: 'hidden', position: 'relative' }}>
      {/* center highlight band */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: paddingItems * ITEM_H,
          left: 0,
          right: 0,
          height: ITEM_H,
          backgroundColor: '#E6F4F4',
          borderRadius: 10,
        }}
      />
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_H}
        decelerationRate="fast"
        onMomentumScrollEnd={handleScroll}
        contentContainerStyle={{ paddingVertical: 0 }}
      >
        {paddedItems.map((item, i) => (
          <View
            key={i}
            style={{
              height: ITEM_H,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {item !== null ? (
              <Text
                style={{
                  fontSize: item === value ? 20 : 15,
                  fontWeight: item === value ? '800' : '500',
                  color: item === value ? '#0F7575' : '#8B95A1',
                }}
              >
                {item}
              </Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

// ─── Exported component ────────────────────────────────────────────────────────

export function NumberWheel(props: Props) {
  if (Platform.OS === 'web') return <NumberWheelWeb {...props} />;
  return <NumberWheelNative {...props} />;
}
