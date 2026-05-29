/**
 * VoiceSearchButton tests — Round 192 VS01
 *
 * Covers:
 *   1. Renders microphone icon when idle (iOS/Android)
 *   2. Returns null on web (Platform.OS === 'web')
 *   3. Calls onResult with recognised text when a final result arrives
 *   4. Handles permission denied gracefully (no crash, no result callback)
 *
 * Mocking strategy:
 *   - expo-speech-recognition: ExpoSpeechRecognitionModule is fully mocked.
 *     useSpeechRecognitionEvent captures listeners into mockListenerMap
 *     (prefixed with 'mock' so jest.mock() hoisting allows the reference).
 *   - expo-haptics: silent no-op.
 *   - Platform.OS: overridden per describe block.
 */

import { fireEvent, render, screen, act } from '@testing-library/react-native';
import React from 'react';
import { Platform } from 'react-native';

// ---------------------------------------------------------------------------
// Listener registry — prefixed 'mock' so jest.mock hoisting allows it
// ---------------------------------------------------------------------------

type EventName = 'start' | 'result' | 'error' | 'end';
type Listener = (event: unknown) => void;

// Variable name starts with "mock" — Jest allows this in factory functions.
const mockListenerMap = new Map<EventName, Listener>();

function fireSpeechEvent(name: EventName, event: unknown = null) {
  const fn = mockListenerMap.get(name);
  if (fn) fn(event);
}

// ---------------------------------------------------------------------------
// Mocks
// ---------------------------------------------------------------------------

jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    requestPermissionsAsync: jest.fn().mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: 'granted',
      expires: 'never',
    }),
    getPermissionsAsync: jest.fn().mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: 'granted',
      expires: 'never',
    }),
  },
  useSpeechRecognitionEvent: jest.fn(
    (eventName: EventName, listener: Listener) => {
      mockListenerMap.set(eventName, listener);
    },
  ),
}));

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: { Light: 'Light' },
}));

// ---------------------------------------------------------------------------
// Subject under test
// ---------------------------------------------------------------------------

// eslint-disable-next-line import/first
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
// eslint-disable-next-line import/first
import { VoiceSearchButton } from '../VoiceSearchButton';

// ---------------------------------------------------------------------------
// Helper
// ---------------------------------------------------------------------------

function renderButton(onResult = jest.fn()) {
  return { onResult, ...render(<VoiceSearchButton onResult={onResult} />) };
}

// ---------------------------------------------------------------------------
// 1. Idle render — native platform
// ---------------------------------------------------------------------------

describe('VoiceSearchButton — idle render', () => {
  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', writable: true });
    mockListenerMap.clear();
    jest.clearAllMocks();
  });

  it('renders a pressable button with voice search accessibility label', () => {
    renderButton();
    expect(screen.getByRole('button', { name: '음성 검색' })).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Hidden on web
// ---------------------------------------------------------------------------

describe('VoiceSearchButton — web platform', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { value: 'web', writable: true });
    mockListenerMap.clear();
  });

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { value: originalOS, writable: true });
  });

  it('returns null on web', () => {
    const { toJSON } = renderButton();
    expect(toJSON()).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. Calls onResult when a final result arrives
// ---------------------------------------------------------------------------

describe('VoiceSearchButton — voice result flow', () => {
  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', writable: true });
    mockListenerMap.clear();
    jest.clearAllMocks();
    (ExpoSpeechRecognitionModule.requestPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: true,
      canAskAgain: true,
      status: 'granted',
      expires: 'never',
    });
  });

  it('calls onResult with transcript text on isFinal result', async () => {
    const onResult = jest.fn();
    renderButton(onResult);

    const btn = screen.getByRole('button', { name: '음성 검색' });
    await act(async () => {
      fireEvent.press(btn);
    });

    // Simulate native 'start' event
    act(() => {
      fireSpeechEvent('start', null);
    });

    // Simulate a final recognised result
    act(() => {
      fireSpeechEvent('result', {
        isFinal: true,
        results: [{ transcript: '고혈압', confidence: 0.95 }],
      });
    });

    expect(onResult).toHaveBeenCalledWith('고혈압');
    expect(onResult).toHaveBeenCalledTimes(1);
  });

  it('does not call onResult for partial (interim) results', async () => {
    const onResult = jest.fn();
    renderButton(onResult);

    const btn = screen.getByRole('button', { name: '음성 검색' });
    await act(async () => {
      fireEvent.press(btn);
    });

    act(() => {
      fireSpeechEvent('start', null);
    });

    // Partial/interim result only
    act(() => {
      fireSpeechEvent('result', {
        isFinal: false,
        results: [{ transcript: '고', confidence: 0.5 }],
      });
    });

    expect(onResult).not.toHaveBeenCalled();
  });

  it('does not call onResult for whitespace-only transcript', async () => {
    const onResult = jest.fn();
    renderButton(onResult);

    const btn = screen.getByRole('button', { name: '음성 검색' });
    await act(async () => {
      fireEvent.press(btn);
    });

    act(() => {
      fireSpeechEvent('start', null);
    });

    act(() => {
      fireSpeechEvent('result', {
        isFinal: true,
        results: [{ transcript: '   ', confidence: 0.0 }],
      });
    });

    expect(onResult).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 4. Permission denied — graceful handling
// ---------------------------------------------------------------------------

describe('VoiceSearchButton — permission denied', () => {
  beforeEach(() => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', writable: true });
    mockListenerMap.clear();
    jest.clearAllMocks();
    (ExpoSpeechRecognitionModule.requestPermissionsAsync as jest.Mock).mockResolvedValue({
      granted: false,
      canAskAgain: false,
      status: 'denied',
      expires: 'never',
    });
  });

  it('does not call start() when permission is denied', async () => {
    const onResult = jest.fn();
    renderButton(onResult);

    const btn = screen.getByRole('button', { name: '음성 검색' });
    await act(async () => {
      fireEvent.press(btn);
    });

    expect(ExpoSpeechRecognitionModule.start).not.toHaveBeenCalled();
    expect(onResult).not.toHaveBeenCalled();
  });

  it('still renders without crashing after permission denial', async () => {
    renderButton();
    const btn = screen.getByRole('button', { name: '음성 검색' });
    await act(async () => {
      fireEvent.press(btn);
    });
    // Button still present — component did not unmount
    expect(screen.getByRole('button', { name: '음성 검색' })).toBeTruthy();
  });
});
