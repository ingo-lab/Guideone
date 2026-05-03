/**
 * RangeSlider — dual-thumb range slider.
 *
 * Two draggable circular thumbs (min / max) with a filled segment between them.
 * Touch/mouse drag via PanResponder. Tap on either thumb's value label opens
 * a NumberWheel modal for exact entry.
 *
 * Works on web AND native (iOS/Android).
 *
 * Props:
 *   min, max, step     — range definition
 *   value              — [minVal, maxVal] tuple
 *   onChange           — callback
 *   label              — optional section label
 *   format             — display formatter for a numeric value (default String)
 */

import { useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  Modal,
  PanResponder,
  Pressable,
  Text,
  View,
} from 'react-native';

import { NumberWheel } from '@/ui/atoms/NumberWheel';

interface Props {
  min: number;
  max: number;
  step?: number;
  value: [number, number];
  onChange: (v: [number, number]) => void;
  label?: string;
  format?: (n: number) => string;
}

const THUMB_SIZE = 24;
const TRACK_H = 5;

function snap(raw: number, min: number, step: number, max: number): number {
  const stepped = Math.round((raw - min) / step) * step + min;
  const clamped = Math.min(max, Math.max(min, stepped));
  const decimals = (step.toString().split('.')[1] ?? '').length;
  return Number(clamped.toFixed(decimals));
}

export function RangeSlider({
  min,
  max,
  step = 1,
  value,
  onChange,
  label,
  format = String,
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  // Which thumb to edit via wheel: 'min' | 'max' | null
  const [wheelTarget, setWheelTarget] = useState<'min' | 'max' | null>(null);

  const range = max - min || 1;
  const [lo, hi] = value;

  const loPct = ((lo - min) / range) * 100;
  const hiPct = ((hi - min) / range) * 100;

  function onLayout(e: LayoutChangeEvent) {
    setTrackWidth(e.nativeEvent.layout.width);
  }

  // ── PanResponder factories (one per thumb) ────────────────────────────────

  // We keep a mutable ref for the thumb's x start position so drag is smooth.
  const loStartX = useRef(0);
  const hiStartX = useRef(0);

  const loPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        loStartX.current = ((lo - min) / range) * trackWidth;
      },
      onPanResponderMove: (_, gs) => {
        if (trackWidth <= 0) return;
        const newX = loStartX.current + gs.dx;
        const raw = (newX / trackWidth) * range + min;
        const snapped = snap(raw, min, step, max);
        // lo must not exceed hi
        const clamped = Math.min(snapped, hi - step);
        onChange([clamped, hi]);
      },
    })
  ).current;

  const hiPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        hiStartX.current = ((hi - min) / range) * trackWidth;
      },
      onPanResponderMove: (_, gs) => {
        if (trackWidth <= 0) return;
        const newX = hiStartX.current + gs.dx;
        const raw = (newX / trackWidth) * range + min;
        const snapped = snap(raw, min, step, max);
        // hi must not be below lo
        const clamped = Math.max(snapped, lo + step);
        onChange([lo, clamped]);
      },
    })
  ).current;

  // ── Wheel commit ─────────────────────────────────────────────────────────

  function commitWheel(v: number) {
    if (wheelTarget === 'min') {
      onChange([Math.min(v, hi - step), hi]);
    } else if (wheelTarget === 'max') {
      onChange([lo, Math.max(v, lo + step)]);
    }
    setWheelTarget(null);
  }

  const wheelValue = wheelTarget === 'min' ? lo : hi;
  const wheelMin = wheelTarget === 'min' ? min : lo + step;
  const wheelMax = wheelTarget === 'max' ? max : hi - step;

  return (
    <View>
      {label ? (
        <Text
          style={{ fontSize: 10, fontWeight: '800', color: '#7A8497', marginBottom: 6, letterSpacing: 1.2, textTransform: 'uppercase' }}
        >
          {label}
        </Text>
      ) : null}

      {/* Track + thumbs */}
      <View
        onLayout={onLayout}
        style={{
          height: THUMB_SIZE + 16,
          justifyContent: 'center',
          paddingHorizontal: THUMB_SIZE / 2,
        }}
      >
        {/* Background track */}
        <View
          style={{
            height: TRACK_H,
            backgroundColor: '#E4E8F0',
            borderRadius: TRACK_H / 2,
            width: '100%',
          }}
        />

        {/* Filled segment */}
        {trackWidth > 0 ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              height: TRACK_H,
              backgroundColor: '#0F7575',
              borderRadius: TRACK_H / 2,
              left: THUMB_SIZE / 2 + (loPct / 100) * trackWidth,
              width: ((hiPct - loPct) / 100) * trackWidth,
              top: (THUMB_SIZE + 16) / 2 - TRACK_H / 2,
            }}
          />
        ) : null}

        {/* Lo thumb */}
        {trackWidth > 0 ? (
          <View
            {...loPanResponder.panHandlers}
            style={{
              position: 'absolute',
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
              backgroundColor: '#FFFFFF',
              borderWidth: 2.5,
              borderColor: '#0F7575',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.18,
              shadowRadius: 4,
              elevation: 4,
              left: THUMB_SIZE / 2 + (loPct / 100) * trackWidth - THUMB_SIZE / 2,
              top: (THUMB_SIZE + 16) / 2 - THUMB_SIZE / 2,
              zIndex: 10,
            }}
          />
        ) : null}

        {/* Hi thumb */}
        {trackWidth > 0 ? (
          <View
            {...hiPanResponder.panHandlers}
            style={{
              position: 'absolute',
              width: THUMB_SIZE,
              height: THUMB_SIZE,
              borderRadius: THUMB_SIZE / 2,
              backgroundColor: '#FFFFFF',
              borderWidth: 2.5,
              borderColor: '#0F7575',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.18,
              shadowRadius: 4,
              elevation: 4,
              left: THUMB_SIZE / 2 + (hiPct / 100) * trackWidth - THUMB_SIZE / 2,
              top: (THUMB_SIZE + 16) / 2 - THUMB_SIZE / 2,
              zIndex: 10,
            }}
          />
        ) : null}
      </View>

      {/* Value labels (tap to open wheel) */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingHorizontal: 2 }}>
        <Pressable
          onPress={() => setWheelTarget('min')}
          accessibilityRole="button"
          accessibilityLabel={`최소값 ${format(lo)} — 탭하여 직접 입력`}
          style={{
            backgroundColor: '#E6F4F4',
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 4,
            minWidth: 52,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F7575', fontVariant: ['tabular-nums'] }}>
            {lo <= min ? `≤${format(min)}` : format(lo)}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setWheelTarget('max')}
          accessibilityRole="button"
          accessibilityLabel={`최대값 ${format(hi)} — 탭하여 직접 입력`}
          style={{
            backgroundColor: '#E6F4F4',
            borderRadius: 8,
            paddingHorizontal: 10,
            paddingVertical: 4,
            minWidth: 52,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: '800', color: '#0F7575', fontVariant: ['tabular-nums'] }}>
            {hi >= max ? `${format(max)}+` : format(hi)}
          </Text>
        </Pressable>
      </View>

      {/* Min/max edge labels */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 2, paddingHorizontal: 4 }}>
        <Text style={{ fontSize: 10, color: '#B0B8C1', fontVariant: ['tabular-nums'] }}>{format(min)}</Text>
        <Text style={{ fontSize: 10, color: '#B0B8C1', fontVariant: ['tabular-nums'] }}>{format(max)}+</Text>
      </View>

      {/* NumberWheel modal */}
      <Modal
        visible={wheelTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setWheelTarget(null)}
      >
        <Pressable
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' }}
          onPress={() => setWheelTarget(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 20,
              padding: 24,
              width: 260,
              alignItems: 'center',
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.22,
              shadowRadius: 16,
              elevation: 12,
            }}
          >
            <Text style={{ fontSize: 13, fontWeight: '800', color: '#7A8497', marginBottom: 16, letterSpacing: 0.5 }}>
              {wheelTarget === 'min' ? '최솟값 입력' : '최댓값 입력'}
            </Text>
            <NumberWheel
              min={wheelMin}
              max={wheelMax}
              step={step}
              value={wheelValue}
              onChange={(v) => {
                if (wheelTarget === 'min') onChange([Math.min(v, hi - step), hi]);
                else onChange([lo, Math.max(v, lo + step)]);
              }}
              height={180}
            />
            <Pressable
              onPress={() => setWheelTarget(null)}
              style={{
                marginTop: 20,
                backgroundColor: '#0F7575',
                borderRadius: 12,
                paddingHorizontal: 32,
                paddingVertical: 10,
              }}
            >
              <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>확인</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
