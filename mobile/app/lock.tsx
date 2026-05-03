// Server boundary: CLIENT (interactive — PIN entry, lockout timers)
/**
 * /lock — Full-screen PIN entry gate.
 *
 * Shown when the app lockout timer fires (useLockoutTimer → onAppLock → router.push('/lock')).
 * Blocks navigation until correct PIN is entered.
 *
 * Wrong-attempt policy:
 *   1–3 attempts  → short shake
 *   4–6 attempts  → 30-second lockout
 *   7+ attempts   → 5-minute lockout
 *
 * "PIN 분실 시" → confirms data destruction → clearPin + clearAll + router.replace('/')
 *
 * Biometric option: Phase 1 stub (shows info text only).
 */

import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  Delete,
  Fingerprint,
  ShieldAlert,
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Pressable,
  Text,
  Vibration,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLockoutStore } from '@/lib/lockout';
import { useCaseNotesStore } from '@/stores/caseNotes';
import { usePinStore } from '@/stores/pin';

const PIN_LENGTH = 6;

const KEYS: Array<string | 'del' | ''> = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  '',  '0', 'del',
];

/** Cooldown seconds for each attempt bracket. */
function cooldownSeconds(attempts: number): number {
  if (attempts >= 7) return 300; // 5 minutes
  if (attempts >= 4) return 30;  // 30 seconds
  return 0;
}

export default function LockScreen() {
  const router = useRouter();
  const verifyPin = usePinStore((s) => s.verifyPin);
  const hasPin = usePinStore((s) => s.hasPin);
  const clearPin = usePinStore((s) => s.clearPin);
  const clearAllNotes = useCaseNotesStore((s) => s.clearAll);
  const unlockApp = useLockoutStore((s) => s.unlockApp);

  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [verifying, setVerifying] = useState(false);
  const shakeX = useRef(new Animated.Value(0)).current;
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // If no PIN is set, unlock immediately
  useEffect(() => {
    if (!hasPin()) {
      unlockApp();
      router.replace('/(tabs)' as never);
    }
  }, [hasPin, unlockApp, router]);

  function shake(vibMs = 300) {
    Vibration.vibrate(vibMs);
    Animated.sequence([
      Animated.timing(shakeX, { toValue: -12, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 12, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -9, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 9, duration: 45, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 45, useNativeDriver: true }),
    ]).start();
  }

  function startCooldown(seconds: number) {
    setCooldownRemaining(seconds);
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    cooldownRef.current = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          cooldownRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  useEffect(() => {
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, []);

  const handleAutoSubmit = useCallback(
    async (pin: string) => {
      if (cooldownRemaining > 0 || verifying) return;
      setVerifying(true);
      const ok = await verifyPin(pin);
      setVerifying(false);

      if (ok) {
        unlockApp();
        router.replace('/(tabs)' as never);
        return;
      }

      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setInput('');

      const cd = cooldownSeconds(newAttempts);
      if (cd > 0) {
        const cdLabel = cd >= 60 ? `${cd / 60}분` : `${cd}초`;
        setErrorMsg(`${cdLabel} 후 다시 시도할 수 있습니다.`);
        shake(500);
        startCooldown(cd);
      } else {
        const remaining = 3 - (newAttempts % 3);
        setErrorMsg(`PIN이 틀렸습니다.${remaining > 0 ? ` (${newAttempts}회 오류)` : ''}`);
        shake();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attempts, cooldownRemaining, verifying, verifyPin, unlockApp, router],
  );

  // Auto-submit when input reaches PIN_LENGTH
  useEffect(() => {
    if (input.length === PIN_LENGTH) {
      void handleAutoSubmit(input);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input]);

  function pressKey(key: string | 'del' | '') {
    if (key === '' || cooldownRemaining > 0 || verifying) return;
    if (key === 'del') {
      setInput((prev) => prev.slice(0, -1));
      setErrorMsg('');
      return;
    }
    setInput((prev) => (prev.length < PIN_LENGTH ? prev + key : prev));
    setErrorMsg('');
  }

  function confirmReset() {
    Alert.alert(
      'PIN 초기화',
      '⚠️ PIN을 초기화하면 앱의 모든 메모가 삭제됩니다.\n\n이 작업은 되돌릴 수 없습니다. 계속할까요?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화 및 데이터 삭제',
          style: 'destructive',
          onPress: () => {
            clearPin();
            clearAllNotes();
            unlockApp();
            router.replace('/(tabs)' as never);
          },
        },
      ],
    );
  }

  const inCooldown = cooldownRemaining > 0;

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top', 'bottom']} className="flex-1">
        {/* Header */}
        <View className="items-center mt-8 mb-6 px-8">
          <ShieldAlert size={40} color="#0F7575" strokeWidth={1.8} />
          <Text className="text-fg-primary text-2xl font-extrabold mt-4 tracking-tight">
            잠금 해제
          </Text>
          <Text className="text-fg-secondary text-sm mt-1.5 text-center">
            등록된 PIN을 입력하세요
          </Text>
          {errorMsg ? (
            <View className="flex-row items-center mt-2 gap-1.5">
              <AlertTriangle size={13} color="#E11D48" strokeWidth={2.4} />
              <Text className="text-rose-500 text-sm font-bold">{errorMsg}</Text>
            </View>
          ) : null}
          {inCooldown ? (
            <Text className="text-fg-tertiary text-sm mt-1">
              {cooldownRemaining}초 후 시도 가능
            </Text>
          ) : null}
        </View>

        {/* Dot indicator */}
        <Animated.View
          style={{ transform: [{ translateX: shakeX }] }}
          className="flex-row justify-center gap-3 mb-10"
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

        {/* Keypad */}
        <View className="px-10">
          {[KEYS.slice(0, 3), KEYS.slice(3, 6), KEYS.slice(6, 9), KEYS.slice(9, 12)].map(
            (row, ri) => (
              <View key={ri} className="flex-row justify-between mb-4">
                {row.map((key, ki) => {
                  if (key === '') return <View key={ki} className="flex-1" />;
                  if (key === 'del') {
                    return (
                      <Pressable
                        key={ki}
                        onPress={() => pressKey('del')}
                        accessibilityRole="button"
                        accessibilityLabel="지우기"
                        disabled={inCooldown}
                        className={`flex-1 items-center justify-center h-16 rounded-2xl active:bg-bg-secondary ${inCooldown ? 'opacity-30' : ''}`}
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
                      disabled={inCooldown}
                      className={`flex-1 items-center justify-center h-16 rounded-2xl active:bg-bg-secondary mx-1 ${inCooldown ? 'opacity-30' : ''}`}
                    >
                      <Text className="text-fg-primary text-2xl font-extrabold">{key}</Text>
                    </Pressable>
                  );
                })}
              </View>
            ),
          )}
        </View>

        {/* Biometric stub */}
        <View className="items-center mt-4">
          <Pressable
            onPress={() =>
              Alert.alert(
                '지문 / Face ID',
                '생체 인증은 Phase 1 (시험 후) 에 연동됩니다.\n현재 PIN 입력만 지원합니다.',
                [{ text: '확인' }],
              )
            }
            accessibilityRole="button"
            accessibilityLabel="생체 인증 (미구현)"
            className="flex-row items-center px-4 py-2 rounded-full active:bg-bg-secondary"
          >
            <Fingerprint size={18} color="#8B95A1" strokeWidth={2} />
            <Text className="text-fg-tertiary text-xs font-semibold ml-1.5">
              지문 / Face ID — 시험 후
            </Text>
          </Pressable>
        </View>

        {/* PIN reset */}
        <View className="items-center mt-2">
          <Pressable
            onPress={confirmReset}
            accessibilityRole="button"
            accessibilityLabel="PIN 분실 시 데이터 초기화"
            className="px-4 py-2 active:opacity-60"
          >
            <Text className="text-fg-tertiary text-xs underline">
              PIN 분실 시 — 데이터 초기화
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View className="absolute bottom-0 left-0 right-0 px-5 pb-6">
          <Text className="text-fg-tertiary text-2xs text-center leading-4">
            교육·참고용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
