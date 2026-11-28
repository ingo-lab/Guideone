// In-memory AsyncStorage mock (async-storage v3 no longer ships a Jest mock).
jest.mock('@react-native-async-storage/async-storage', () => {
  const store = new Map<string, string>();
  return {
    __esModule: true,
    default: {
      getItem: jest.fn((k: string) => Promise.resolve(store.get(k) ?? null)),
      setItem: jest.fn((k: string, v: string) => {
        store.set(k, v);
        return Promise.resolve();
      }),
      removeItem: jest.fn((k: string) => {
        store.delete(k);
        return Promise.resolve();
      }),
      clear: jest.fn(() => {
        store.clear();
        return Promise.resolve();
      }),
      getAllKeys: jest.fn(() => Promise.resolve(Array.from(store.keys()))),
      multiGet: jest.fn((keys: string[]) =>
        Promise.resolve(keys.map((k) => [k, store.get(k) ?? null] as [string, string | null])),
      ),
      multiSet: jest.fn((pairs: [string, string][]) => {
        for (const [k, v] of pairs) store.set(k, v);
        return Promise.resolve();
      }),
      multiRemove: jest.fn((keys: string[]) => {
        for (const k of keys) store.delete(k);
        return Promise.resolve();
      }),
    },
  };
});

// In-memory expo-secure-store mock.
jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn((k: string) => Promise.resolve(store.get(k) ?? null)),
    setItemAsync: jest.fn((k: string, v: string) => {
      store.set(k, v);
      return Promise.resolve();
    }),
    deleteItemAsync: jest.fn((k: string) => {
      store.delete(k);
      return Promise.resolve();
    }),
  };
});

// expo-speech-recognition global mock — native module; unavailable in Jest.
// VoiceSearchButton uses this; the global mock prevents requireNativeModule
// errors in test suites that import from the atoms barrel.
jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    start: jest.fn(),
    stop: jest.fn(),
    abort: jest.fn(),
    requestPermissionsAsync: jest.fn().mockResolvedValue({
      granted: false,
      canAskAgain: true,
      status: 'undetermined',
      expires: 'never',
    }),
    getPermissionsAsync: jest.fn().mockResolvedValue({
      granted: false,
      canAskAgain: true,
      status: 'undetermined',
      expires: 'never',
    }),
  },
  useSpeechRecognitionEvent: jest.fn(),
}));

// useReduceMotion global mock (R300) — the real hook calls
// AccessibilityInfo.isReduceMotionEnabled() (async) + subscribes; in tests that
// resolves to `false` AFTER the synchronous render, triggering benign
// "not wrapped in act(...)" warnings across every suite that renders a motion-aware
// component (RosterPasteSheet / ShiftStateGlance / Toast / CardLongPressPreview).
// Mocking the hook to a synchronous `() => false` is BEHAVIOR-PRESERVING (those
// suites already observed reduceMotion=false) and removes the warning noise.
// The real hook is covered directly in src/hooks/__tests__/useReduceMotion.test.ts
// via jest.requireActual.
jest.mock('@/hooks/useReduceMotion', () => ({
  useReduceMotion: () => false,
}));

// expo-crypto global mock — used by pin.ts on native path.
// Provides getRandomBytesAsync (CSPRNG) and digestStringAsync (SHA-256).
jest.mock('expo-crypto', () => {
  const nodeCrypto = require('crypto') as typeof import('crypto'); // eslint-disable-line @typescript-eslint/no-require-imports
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    digestStringAsync: async (_alg: string, value: string): Promise<string> =>
      nodeCrypto.createHash('sha256').update(value).digest('hex'),
    getRandomBytesAsync: async (byteCount: number): Promise<Uint8Array> => {
      const buf = Buffer.alloc(byteCount);
      nodeCrypto.randomFillSync(buf);
      return new Uint8Array(buf);
    },
  };
});
