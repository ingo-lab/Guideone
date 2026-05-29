/**
 * VoiceSearchButton — Round 192 VS01
 *
 * Microphone button that triggers OS-native speech-to-text for Korean
 * guideline search. Uses expo-speech-recognition (on-device preferred).
 *
 * States:
 *   idle        — mic-outline icon, tappable
 *   listening   — pulsing mic icon (Animated scale loop)
 *   processing  — ActivityIndicator while finalising transcript
 *   error       — brief alert then auto-return to idle
 *
 * SaMD-safe: purely a text-input aid. No medical action verbs.
 * F250 compliant: Korean UI strings only, no action verbs.
 * Hidden on web (Platform.OS === 'web') where native STT is unavailable.
 *
 * Usage:
 *   <VoiceSearchButton onResult={(text) => setQuery(text)} />
 */

import * as Haptics from 'expo-haptics';
import type * as SpeechRecognition from 'expo-speech-recognition';
import { Mic, MicOff } from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Platform,
  Pressable,
} from 'react-native';

// expo-speech-recognition is a native module that is absent from the Expo Go
// binary. A static import evaluates the package at load time and throws there,
// crashing any screen that mounts this button. Loading it via a guarded require
// lets the app degrade gracefully (button hidden) in Expo Go while resolving
// normally in dev/prod builds; tests mock the module so it resolves too.
let speech: typeof SpeechRecognition | null = null;
try {
  speech = require('expo-speech-recognition') as typeof SpeechRecognition;
} catch {
  speech = null;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface VoiceSearchButtonProps {
  /** Called with the recognised text when a final result arrives. */
  onResult: (text: string) => void;
  /** Icon size in dp. Default: 20 */
  size?: number;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'error';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Renders null on web (Platform.OS === 'web') since native STT is not
 * available there. On iOS/Android, renders the interactive mic button.
 */
export function VoiceSearchButton({ onResult, size = 20 }: VoiceSearchButtonProps) {
  if (Platform.OS === 'web') return null;
  // Native module unavailable (e.g. Expo Go) — hide rather than crash.
  if (!speech) return null;
  return <VoiceSearchButtonNative onResult={onResult} size={size} />;
}

// ---------------------------------------------------------------------------
// Native implementation — only mounted on iOS/Android
// ---------------------------------------------------------------------------

function VoiceSearchButtonNative({ onResult, size }: Required<VoiceSearchButtonProps>) {
  // Guaranteed present: the parent returns null when `speech` is unavailable.
  const { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } = speech!;

  const [state, setState] = useState<VoiceState>('idle');

  // Pulse animation value for the listening ring.
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  // -------------------------------------------------------------------------
  // Pulse lifecycle
  // -------------------------------------------------------------------------

  const startPulse = useCallback(() => {
    pulseRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.35,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
      ]),
    );
    pulseRef.current.start();
  }, [pulseAnim]);

  const stopPulse = useCallback(() => {
    pulseRef.current?.stop();
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  useEffect(() => {
    if (state === 'listening') {
      startPulse();
    } else {
      stopPulse();
    }
  }, [state, startPulse, stopPulse]);

  // Abort any in-flight recognition on unmount.
  useEffect(() => {
    return () => {
      stopPulse();
      try {
        ExpoSpeechRecognitionModule.abort();
      } catch {
        // ignore — already stopped or never started
      }
    };
  }, [stopPulse]);

  // -------------------------------------------------------------------------
  // Speech recognition event handlers
  // -------------------------------------------------------------------------

  useSpeechRecognitionEvent('start', () => {
    setState('listening');
  });

  useSpeechRecognitionEvent('result', (event) => {
    const results = event.results;
    if (!results || results.length === 0) return;

    const best = results[0];
    if (!best) return;

    if (event.isFinal) {
      const transcript = best.transcript?.trim() ?? '';
      setState('idle');
      if (transcript.length > 0) {
        onResult(transcript);
      }
    } else {
      // Partial interim result — show spinner.
      setState('processing');
    }
  });

  useSpeechRecognitionEvent('error', (event) => {
    const code = event.error;

    // Silent abort: user cancelled or service became unavailable.
    if (code === 'aborted' || code === 'service-not-allowed') {
      setState('idle');
      return;
    }

    setState('error');

    let message = '음성 인식에 실패했습니다';
    if (code === 'not-allowed') {
      message = '마이크 권한이 필요합니다.\n설정에서 권한을 허용해 주세요.';
    } else if (code === 'no-speech') {
      message = '음성이 감지되지 않았습니다. 다시 시도해 주세요.';
    } else if (code === 'network') {
      message = '네트워크 연결을 확인해 주세요.';
    }

    Alert.alert('음성 검색', message, [
      { text: '확인', onPress: () => setState('idle') },
    ]);
  });

  useSpeechRecognitionEvent('end', () => {
    // If we were still listening/processing with no result event, reset to idle.
    setState((prev) =>
      prev === 'listening' || prev === 'processing' ? 'idle' : prev,
    );
  });

  // -------------------------------------------------------------------------
  // Press handler
  // -------------------------------------------------------------------------

  const handlePress = useCallback(async () => {
    // Second tap stops recognition.
    if (state === 'listening' || state === 'processing') {
      try {
        ExpoSpeechRecognitionModule.stop();
      } catch {
        // ignore
      }
      setState('idle');
      return;
    }

    // Request permissions before first use.
    let perms;
    try {
      perms = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    } catch {
      Alert.alert('음성 검색', '음성 검색을 사용할 수 없습니다.', [{ text: '확인' }]);
      return;
    }

    if (!perms.granted) {
      Alert.alert(
        '음성 검색',
        '마이크 권한이 필요합니다.\n설정에서 권한을 허용해 주세요.',
        [{ text: '확인' }],
      );
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    try {
      ExpoSpeechRecognitionModule.start({
        lang: 'ko-KR',
        interimResults: true,
        // Prefer on-device (privacy + offline) but allow cloud fallback if
        // device does not support on-device Korean recognition.
        requiresOnDeviceRecognition: false,
        maxAlternatives: 1,
      });
    } catch {
      setState('error');
      Alert.alert('음성 검색', '음성 검색을 시작할 수 없습니다.', [
        { text: '확인', onPress: () => setState('idle') },
      ]);
    }
  }, [state]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  if (state === 'processing') {
    return (
      <ActivityIndicator
        size="small"
        color="#059669"
        accessibilityLabel="음성 인식 중"
      />
    );
  }

  const isListening = state === 'listening';
  const iconColor = isListening ? '#059669' : '#4E5968';
  const isError = state === 'error';

  return (
    <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
      <Pressable
        onPress={handlePress}
        className="p-1 active:opacity-60"
        accessibilityRole="button"
        accessibilityLabel={isListening ? '음성 인식 중지' : '음성 검색'}
        accessibilityState={{ selected: isListening }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        {isError ? (
          <MicOff size={size} color="#EF4444" strokeWidth={2} />
        ) : (
          <Mic
            size={size}
            color={iconColor}
            strokeWidth={isListening ? 2.5 : 2}
            fill={isListening ? '#DCFCE7' : 'none'}
          />
        )}
      </Pressable>
    </Animated.View>
  );
}
