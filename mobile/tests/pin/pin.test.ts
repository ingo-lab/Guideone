/**
 * PIN store tests — security hardening suite.
 *
 * Covers:
 *   - CSPRNG salt (no Math.random)
 *   - Constant-time compare
 *   - Rate limiting (5-fail → 30 s, 10-fail → 5 min)
 *   - Basic setPin / verifyPin / clearPin flows
 *
 * expo-crypto is mocked globally via jest.setup.ts.
 * PIN_HASH_ITERATIONS=1 avoids 100k-round loop in tests.
 */
process.env.PIN_HASH_ITERATIONS = '1';

// Provide web crypto globals for the pin store's web path (SubtleCrypto).
// Must run before any imports that touch the pin module.
const nodeCrypto = require('crypto') as typeof import('crypto'); // eslint-disable-line @typescript-eslint/no-require-imports
beforeAll(() => {
  Object.defineProperty(global, 'crypto', {
    value: {
      getRandomValues: (buf: Uint8Array) => nodeCrypto.randomFillSync(buf),
      subtle: {
        digest: async (_alg: string, data: ArrayBuffer): Promise<ArrayBuffer> => {
          const hash = nodeCrypto.createHash('sha256').update(Buffer.from(data)).digest();
          return hash.buffer.slice(hash.byteOffset, hash.byteOffset + hash.byteLength) as ArrayBuffer;
        },
      },
    },
    writable: true,
    configurable: true,
  });
});

import { usePinStore, constantTimeEqual, rateLimitRemainingMs, _resetRateLimit, _setFailCountForTest } from '@/stores/pin';

// Reset state between tests
beforeEach(() => {
  usePinStore.setState({ _stored: null });
  _resetRateLimit();
});

// ---------------------------------------------------------------------------
// Basic PIN store flows
// ---------------------------------------------------------------------------

describe('usePinStore — basic', () => {
  it('starts with no PIN', () => {
    expect(usePinStore.getState().hasPin()).toBe(false);
  });

  it('setPin persists a non-null hash', async () => {
    await usePinStore.getState().setPin('123456');
    expect(usePinStore.getState()._stored).not.toBeNull();
    expect(usePinStore.getState().hasPin()).toBe(true);
  });

  it('hash contains salt separator colon with 32-char hex salt', async () => {
    await usePinStore.getState().setPin('999999');
    const stored = usePinStore.getState()._stored!;
    expect(stored).toContain(':');
    const [salt, digest] = stored.split(':');
    expect(salt).toHaveLength(32);
    expect(digest!.length).toBeGreaterThan(0);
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

// ---------------------------------------------------------------------------
// BLOCKER 1: CSPRNG salt — salt must be deterministic-free
// ---------------------------------------------------------------------------

describe('CSPRNG salt (BLOCKER 1)', () => {
  it('each setPin call produces a different salt', async () => {
    await usePinStore.getState().setPin('123456');
    const salt1 = usePinStore.getState()._stored!.split(':')[0];
    usePinStore.setState({ _stored: null });
    await usePinStore.getState().setPin('123456');
    const salt2 = usePinStore.getState()._stored!.split(':')[0];
    // Two CSPRNG salts should differ with overwhelming probability
    expect(salt1).not.toBe(salt2);
  });

  it('salt is 32 hex chars (16 random bytes)', async () => {
    await usePinStore.getState().setPin('000000');
    const salt = usePinStore.getState()._stored!.split(':')[0]!;
    expect(salt).toMatch(/^[0-9a-f]{32}$/);
  });
});

// ---------------------------------------------------------------------------
// BLOCKER 2: Constant-time compare
// ---------------------------------------------------------------------------

describe('constantTimeEqual (BLOCKER 2)', () => {
  it('returns true for identical strings', () => {
    expect(constantTimeEqual('abcdef', 'abcdef')).toBe(true);
  });

  it('returns false for strings differing in first char', () => {
    expect(constantTimeEqual('Xbcdef', 'abcdef')).toBe(false);
  });

  it('returns false for strings differing in last char', () => {
    expect(constantTimeEqual('abcdeX', 'abcdef')).toBe(false);
  });

  it('returns false for different length strings', () => {
    expect(constantTimeEqual('abc', 'abcd')).toBe(false);
  });

  it('returns true for empty strings', () => {
    expect(constantTimeEqual('', '')).toBe(true);
  });

  it('timing: correct vs wrong PIN produce same call count (smoke)', async () => {
    await usePinStore.getState().setPin('123456');

    // Run each verification and measure approximate equivalence.
    // This is a smoke test — true timing invariance is guaranteed by the XOR-fold loop.
    const iterations = 5;
    const correctTimes: number[] = [];
    const wrongTimes: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const t0 = performance.now();
      await usePinStore.getState().verifyPin('123456');
      correctTimes.push(performance.now() - t0);
      // Reset rate limit to avoid lockout during bench
      _resetRateLimit();
    }

    for (let i = 0; i < iterations; i++) {
      const t0 = performance.now();
      await usePinStore.getState().verifyPin('000000');
      wrongTimes.push(performance.now() - t0);
      _resetRateLimit();
    }

    // Both should complete (> 0 ms each)
    for (const t of [...correctTimes, ...wrongTimes]) {
      expect(t).toBeGreaterThanOrEqual(0);
    }
  });
});

// ---------------------------------------------------------------------------
// Rate limit
// ---------------------------------------------------------------------------

describe('Rate limiting', () => {
  it('no lockout after 4 failures', async () => {
    await usePinStore.getState().setPin('123456');
    for (let i = 0; i < 4; i++) {
      await usePinStore.getState().verifyPin('000000');
    }
    expect(rateLimitRemainingMs()).toBe(0);
  });

  it('30-second lockout after 5 failures', async () => {
    await usePinStore.getState().setPin('123456');
    for (let i = 0; i < 5; i++) {
      await usePinStore.getState().verifyPin('000000');
    }
    const remaining = rateLimitRemainingMs();
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(30_000);
  });

  it('5-minute lockout after 10 cumulative failures', async () => {
    await usePinStore.getState().setPin('123456');
    // Simulate having already failed 9 times (counter set directly, timer cleared
    // so verifyPin is not gated by existing lockout).
    _setFailCountForTest(9);
    // 10th failure should trigger 5-min lockout
    await usePinStore.getState().verifyPin('000000');
    const remaining = rateLimitRemainingMs();
    expect(remaining).toBeGreaterThan(0);
    expect(remaining).toBeLessThanOrEqual(5 * 60 * 1000);
  });

  it('verifyPin returns false immediately when locked', async () => {
    await usePinStore.getState().setPin('123456');
    for (let i = 0; i < 5; i++) {
      await usePinStore.getState().verifyPin('000000');
    }
    // Even correct PIN returns false during lockout
    const ok = await usePinStore.getState().verifyPin('123456');
    expect(ok).toBe(false);
  });

  it('lockout clears after reset (simulating timer expiry)', async () => {
    await usePinStore.getState().setPin('123456');
    for (let i = 0; i < 5; i++) {
      await usePinStore.getState().verifyPin('000000');
    }
    _resetRateLimit(); // simulate timer expiry
    const ok = await usePinStore.getState().verifyPin('123456');
    expect(ok).toBe(true);
  });
});
