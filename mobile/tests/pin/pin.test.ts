/**
 * PIN store tests.
 *
 * expo-crypto is unavailable in Jest (Node env). We mock it so hashing
 * uses the native Node crypto via jest.mock (prefixed `mock` as required
 * by Jest's out-of-scope variable rule).
 *
 * PIN_HASH_ITERATIONS=1 avoids the 100k-round loop in tests.
 */
process.env.PIN_HASH_ITERATIONS = '1';

// jest.mock factory can only access variables prefixed with 'mock'
const mockNodeCrypto = require('crypto') as typeof import('crypto'); // eslint-disable-line @typescript-eslint/no-require-imports

jest.mock('expo-crypto', () => {
  const nodeCrypto = require('crypto') as typeof import('crypto'); // eslint-disable-line @typescript-eslint/no-require-imports
  return {
    CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
    digestStringAsync: async (_alg: string, value: string): Promise<string> =>
      nodeCrypto.createHash('sha256').update(value).digest('hex'),
  };
});

// Provide web crypto globals for the pin store's web path (SubtleCrypto)
beforeAll(() => {
  Object.defineProperty(global, 'crypto', {
    value: {
      getRandomValues: (buf: Uint8Array) => mockNodeCrypto.randomFillSync(buf),
      subtle: {
        digest: async (_alg: string, data: ArrayBuffer): Promise<ArrayBuffer> => {
          const hash = mockNodeCrypto.createHash('sha256').update(Buffer.from(data)).digest();
          return hash.buffer.slice(hash.byteOffset, hash.byteOffset + hash.byteLength) as ArrayBuffer;
        },
      },
    },
    writable: true,
    configurable: true,
  });
});

// Must import AFTER process.env and mocks
import { usePinStore } from '@/stores/pin';

describe('usePinStore', () => {
  beforeEach(() => {
    usePinStore.setState({ _stored: null });
  });

  it('starts with no PIN', () => {
    expect(usePinStore.getState().hasPin()).toBe(false);
  });

  it('setPin persists a non-null hash', async () => {
    await usePinStore.getState().setPin('123456');
    expect(usePinStore.getState()._stored).not.toBeNull();
    expect(usePinStore.getState().hasPin()).toBe(true);
  });

  it('hash contains salt separator colon', async () => {
    await usePinStore.getState().setPin('999999');
    const stored = usePinStore.getState()._stored!;
    expect(stored).toContain(':');
    const [salt, digest] = stored.split(':');
    expect(salt).toHaveLength(32); // 16 bytes → 32 hex chars
    expect(digest.length).toBeGreaterThan(0);
  });

  it('does not store plain text', async () => {
    await usePinStore.getState().setPin('654321');
    expect(usePinStore.getState()._stored).not.toContain('654321');
  });

  it('verifyPin returns true for correct PIN', async () => {
    await usePinStore.getState().setPin('112233');
    const ok = await usePinStore.getState().verifyPin('112233');
    expect(ok).toBe(true);
  });

  it('verifyPin returns false for wrong PIN', async () => {
    await usePinStore.getState().setPin('112233');
    const ok = await usePinStore.getState().verifyPin('000000');
    expect(ok).toBe(false);
  });

  it('two different PINs produce different hashes', async () => {
    await usePinStore.getState().setPin('111111');
    const hash1 = usePinStore.getState()._stored;
    await usePinStore.getState().setPin('222222');
    const hash2 = usePinStore.getState()._stored;
    expect(hash1).not.toBe(hash2);
  });

  it('clearPin removes the hash', async () => {
    await usePinStore.getState().setPin('123456');
    usePinStore.getState().clearPin();
    expect(usePinStore.getState().hasPin()).toBe(false);
    expect(usePinStore.getState()._stored).toBeNull();
  });

  it('verifyPin returns false when no PIN is set', async () => {
    const ok = await usePinStore.getState().verifyPin('000000');
    expect(ok).toBe(false);
  });
});
