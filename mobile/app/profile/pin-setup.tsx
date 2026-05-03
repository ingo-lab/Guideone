// Server boundary: CLIENT (interactive — animated PIN dots, step flow)
/**
 * /profile/pin-setup — 6-digit PIN setup wizard.
 *
 * Step 1: "PIN 입력 (1/2)"   — first entry
 * Step 2: "한 번 더 입력 (2/2)" — confirmation
 * Step 3: Success screen → auto-dismiss after 1.2 s
 *
 * Korean-first UI. PIN value never shown (masked dots).
 * Uses usePinStore.setPin which hashes before persist.
 */

import { Stack, useRouter } from 'expo-router';
import { CheckCircle2, ChevronLeft, Delete, ShieldCheck } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  Text,
  Vibration,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePinStore } from '@/stores/pin';

const PIN_LENGTH = 6;

const KEYS: Array<string | 'del' | ''> = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  '',  '0', 'del',
];

type Step = 'enter' | 'confirm' | 'done';

export default function PinSetupScreen() {
  const router = useRouter();
  const setPin = usePinStore((s) => s.setPin);

  const [step, setStep] = useState<Step>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [input, setInput] = useState('');
  const [mismatch, setMismatch] = useState(false);
  const [saving, setSaving] = useState(false);

  // Shake animation for mismatch
  const shakeX = useRef(new Animated.Value(0)).current;

  function shake() {
    Vibration.vibrate(200);
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -10, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 10, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -8, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 8, duration: 40, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 40, useNativeDriver: true }),
    ]).start();
  }

  const pressKey = useCallback(
    (key: string | 'del' | '') => {
      if (key === '' || saving) return;
      if (key === 'del') {
        setInput((prev) => prev.slice(0, -1));
        setMismatch(false);
        return;
      }
      const next = input + key;
      if (next.length > PIN_LENGTH) return;
      setInput(next);
    },
    [input, saving],
  );

  // Auto-advance when input reaches PIN_LENGTH
  useEffect(() => {
    if (input.length < PIN_LENGTH) return;

    if (step === 'enter') {
      setFirstPin(input);
      setInput('');
      setStep('confirm');
      return;
    }

    if (step === 'confirm') {
      if (input === firstPin) {
        setSaving(true);
        setPin(input).then(() => {
          setSaving(false);
          setStep('done');
        });
      } else {
        shake();
        setMismatch(true);
        setInput('');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  // Auto-dismiss done screen
  useEffect(() => {
    if (step !== 'done') return;
    const t = setTimeout(() => router.back(), 1200);
    return () => clearTimeout(t);
  }, [step, router]);

  if (step === 'done') {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <Stack.Screen options={{ headerShown: false }} />
        <CheckCircle2 size={64} color="#10B981" strokeWidth={1.8} />
        <Text className="text-fg-primary text-2xl font-extrabold mt-4 tracking-tight">
          PIN 설정 완료
        </Text>
        <Text className="text-fg-secondary text-sm mt-2">앱 잠금이 활성화됐습니다.</Text>
      </View>
    );
  }

  const titleText =
    step === 'enter' ? 'PIN 입력 (1/2)' : '한 번 더 입력 (2/2)';
  const subtitleText =
    step === 'enter'
      ? '6자리 숫자 PIN을 설정하세요'
      : '같은 PIN을 한 번 더 눌러주세요';

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Title */}
        <View className="items-center mt-8 mb-10 px-8">
          <ShieldCheck size={40} color="#0F7575" strokeWidth={1.8} />
          <Text className="text-fg-primary text-2xl font-extrabold mt-4 tracking-tight">
            {titleText}
          </Text>
          <Text className="text-fg-secondary text-sm mt-1.5 text-center">
            {subtitleText}
          </Text>
          {mismatch ? (
            <Text className="text-rose-500 text-sm font-bold mt-2">
              PIN이 일치하지 않아요. 다시 시도해주세요.
            </Text>
          ) : null}
        </View>

        {/* Dot indicator */}
        <Animated.View
          style={{ transform: [{ translateX: shakeX }] }}
          className="flex-row justify-center gap-3 mb-12"
        >
          {Array.from({ length: PIN_LENGTH }).map((_, i) => (
            <View
              key={i}
              className={`w-4 h-4 rounded-full ${
                i < input.length ? 'bg-fg-primary' : 'bg-bg-tertiary'
              }`}
            />
          ))}
        </Animated.View>

        {/* Numeric keypad */}
        <View className="px-10">
          {[KEYS.slice(0, 3), KEYS.slice(3, 6), KEYS.slice(6, 9), KEYS.slice(9, 12)].map(
            (row, ri) => (
              <View key={ri} className="flex-row justify-between mb-4">
                {row.map((key, ki) => {
                  if (key === '') {
                    return <View key={ki} className="flex-1" />;
                  }
                  if (key === 'del') {
                    return (
                      <Pressable
                        key={ki}
                        onPress={() => pressKey('del')}
                        accessibilityRole="button"
                        accessibilityLabel="지우기"
                        className="flex-1 items-center justify-center h-16 rounded-2xl active:bg-bg-secondary"
                      >
                        <Delete size={22} color="#4E5968" strokeWidth={2} />
                      </Pressable>
                    );
                  }
                  return (
                    <Pressable
                      key={ki}
                      onPress={() => pressKey(key)}
                      accessibilityRole="button"
                      accessibilityLabel={`숫자 ${key}`}
                      className="flex-1 items-center justify-center h-16 rounded-2xl active:bg-bg-secondary mx-1"
                    >
                      <Text className="text-fg-primary text-2xl font-extrabold">{key}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ),
          )}
        </View>

        {/* Footer disclaimer */}
        <View className="absolute bottom-0 left-0 right-0 px-5 pb-6">
          <Text className="text-fg-tertiary text-2xs text-center leading-4">
            PIN은 기기에만 저장되며 암호화됩니다. 분실 시 데이터가 초기화됩니다.
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
