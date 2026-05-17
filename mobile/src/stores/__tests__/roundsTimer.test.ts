/**
 * Round 183 — Feature 3: Round timer + pacing
 *
 * Store transitions + pace calculation + formatting helpers.
 */

import {
  formatAvgMinPerPatient,
  formatElapsedMs,
  PACE_AMBER_THRESHOLD,
  PACE_GREEN_THRESHOLD,
  useRoundsTimerStore,
} from '@/stores/roundsTimer';

// Resets state between tests — AsyncStorage persist may otherwise leak.
function resetTimer() {
  useRoundsTimerStore.setState({
    sessionId: null,
    startedAt: null,
    accumulatedMs: 0,
    isPaused: false,
    pausedAt: null,
    targetMinPerPatient: 5,
  });
}

describe('roundsTimer store — lifecycle', () => {
  beforeEach(() => resetTimer());

  it('initial state is idle (no sessionId, 0 elapsed)', () => {
    const s = useRoundsTimerStore.getState();
    expect(s.sessionId).toBeNull();
    expect(s.getElapsedMs()).toBe(0);
    expect(s.getPaceStatus(0)).toBe('idle');
  });

  it('start() sets sessionId + clears accumulator', () => {
    useRoundsTimerStore.getState().start('session-1', 5);
    const s = useRoundsTimerStore.getState();
    expect(s.sessionId).toBe('session-1');
    expect(s.targetMinPerPatient).toBe(5);
    expect(s.accumulatedMs).toBe(0);
    expect(s.isPaused).toBe(false);
  });

  it('pause() then resume() preserves accumulated time', () => {
    const store = useRoundsTimerStore.getState();
    store.start('session-1', 5);
    useRoundsTimerStore.setState({ startedAt: Date.now() - 3000 });
    store.pause();
    const pausedMs = useRoundsTimerStore.getState().accumulatedMs;
    expect(pausedMs).toBeGreaterThanOrEqual(3000);
    expect(useRoundsTimerStore.getState().isPaused).toBe(true);

    store.resume();
    expect(useRoundsTimerStore.getState().isPaused).toBe(false);
    expect(useRoundsTimerStore.getState().accumulatedMs).toBe(pausedMs);
  });

  it('stop() clears sessionId and zeros state', () => {
    const store = useRoundsTimerStore.getState();
    store.start('session-1', 5);
    store.stop();
    const after = useRoundsTimerStore.getState();
    expect(after.sessionId).toBeNull();
    expect(after.accumulatedMs).toBe(0);
  });

  it('reset() keeps sessionId but zeros elapsed', () => {
    const store = useRoundsTimerStore.getState();
    store.start('session-1', 5);
    useRoundsTimerStore.setState({ startedAt: Date.now() - 10000 });
    store.reset();
    const after = useRoundsTimerStore.getState();
    expect(after.sessionId).toBe('session-1');
    expect(after.accumulatedMs).toBe(0);
  });
});

describe('roundsTimer store — pace calculation', () => {
  beforeEach(() => resetTimer());

  it('getPaceStatus = "idle" when nothing started', () => {
    expect(useRoundsTimerStore.getState().getPaceStatus(0)).toBe('idle');
  });

  it('returns "green" when on or above target pace', () => {
    const store = useRoundsTimerStore.getState();
    store.start('session-1', 5);
    useRoundsTimerStore.setState({ startedAt: Date.now() - 10 * 60 * 1000 });
    const ratio = useRoundsTimerStore.getState().getPace(3);
    expect(ratio).toBeGreaterThanOrEqual(PACE_GREEN_THRESHOLD);
    expect(useRoundsTimerStore.getState().getPaceStatus(3)).toBe('green');
  });

  it('returns "red" when far behind target', () => {
    const store = useRoundsTimerStore.getState();
    store.start('session-1', 5);
    useRoundsTimerStore.setState({ startedAt: Date.now() - 30 * 60 * 1000 });
    const ratio = useRoundsTimerStore.getState().getPace(1);
    expect(ratio).toBeLessThan(PACE_AMBER_THRESHOLD);
    expect(useRoundsTimerStore.getState().getPaceStatus(1)).toBe('red');
  });
});

describe('formatElapsedMs()', () => {
  it('formats seconds-only as 00:SS', () => {
    expect(formatElapsedMs(0)).toBe('00:00');
    expect(formatElapsedMs(45_000)).toBe('00:45');
  });

  it('formats minutes correctly with leading zero', () => {
    expect(formatElapsedMs(60_000)).toBe('01:00');
    expect(formatElapsedMs(65_000)).toBe('01:05');
    expect(formatElapsedMs(125_000)).toBe('02:05');
  });

  it('handles large values (> 1 hour) without crashing', () => {
    const hourPlus = 3_700_000;
    const formatted = formatElapsedMs(hourPlus);
    expect(formatted.length).toBeGreaterThan(0);
  });
});

describe('formatAvgMinPerPatient()', () => {
  it('returns "—" when count = 0', () => {
    expect(formatAvgMinPerPatient(10_000, 0)).toBe('—');
  });

  it('computes average correctly', () => {
    const result = formatAvgMinPerPatient(10 * 60 * 1000, 2);
    expect(result).toContain('5');
  });
});
