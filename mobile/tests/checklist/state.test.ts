/**
 * F230 — Checklist state store tests
 *
 * Validates:
 * 1. Check/uncheck persists via AsyncStorage
 * 2. Reset clears all checks
 * 3. Multi-user isolation (guest vs logged-in different keys)
 * 4. Load populates cache correctly
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useChecklistStore } from '@/stores/checklistState';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const DISEASE_ID = 'htn-followup';
const USER_A = 'doctorA@hospital.kr';
const USER_GUEST = 'guest';

function storageKey(diseaseId: string, userId: string): string {
  return `checklist:${diseaseId}:${userId}`;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(async () => {
  // Reset zustand state
  useChecklistStore.setState({ cache: {} });
  // Clear AsyncStorage mock
  await AsyncStorage.clear();
});

// ---------------------------------------------------------------------------
// Test: basic load
// ---------------------------------------------------------------------------

describe('checklistState — load', () => {
  it('loads empty map when no data in storage', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks).toEqual({});
  });

  it('loads persisted data from AsyncStorage', async () => {
    const key = storageKey(DISEASE_ID, USER_GUEST);
    const stored = JSON.stringify({ '0:0': true, '1:2': true });
    await AsyncStorage.setItem(key, stored);

    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks['0:0']).toBe(true);
    expect(checks['1:2']).toBe(true);
  });

  it('handles corrupted storage gracefully (returns empty map)', async () => {
    const key = storageKey(DISEASE_ID, USER_GUEST);
    await AsyncStorage.setItem(key, 'not-valid-json{{{');

    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks).toEqual({});
  });
});

// ---------------------------------------------------------------------------
// Test: setCheck persists
// ---------------------------------------------------------------------------

describe('checklistState — setCheck persistence', () => {
  it('checking an item updates in-memory cache', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);

    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks['0:0']).toBe(true);
  });

  it('checked state persists to AsyncStorage', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '1:3', true);

    const key = storageKey(DISEASE_ID, USER_GUEST);
    const raw = await AsyncStorage.getItem(key);
    expect(raw).not.toBeNull();
    const parsed = JSON.parse(raw!);
    expect(parsed['0:0']).toBe(true);
    expect(parsed['1:3']).toBe(true);
  });

  it('unchecking an item sets value to false', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', false);

    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks['0:0']).toBe(false);
  });

  it('checks survive store reload (simulate app restart)', async () => {
    // First session: set some checks
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '2:1', true);

    // Simulate restart: clear in-memory cache
    useChecklistStore.setState({ cache: {} });

    // Second session: reload from AsyncStorage
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks['2:1']).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Test: resetAll
// ---------------------------------------------------------------------------

describe('checklistState — resetAll', () => {
  it('reset clears in-memory cache', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '1:1', true);

    await useChecklistStore.getState().resetAll(DISEASE_ID, USER_GUEST);
    const checks = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    expect(checks).toEqual({});
  });

  it('reset removes data from AsyncStorage', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().resetAll(DISEASE_ID, USER_GUEST);

    const key = storageKey(DISEASE_ID, USER_GUEST);
    const raw = await AsyncStorage.getItem(key);
    expect(raw).toBeNull();
  });

  it('reset for one disease does not affect another disease', async () => {
    const DISEASE_B = 'dm2-followup';
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().load(DISEASE_B, USER_GUEST);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_B, USER_GUEST, '0:0', true);

    await useChecklistStore.getState().resetAll(DISEASE_ID, USER_GUEST);

    const checksA = useChecklistStore.getState().getChecks(DISEASE_ID, USER_GUEST);
    const checksB = useChecklistStore.getState().getChecks(DISEASE_B, USER_GUEST);
    expect(checksA).toEqual({});
    expect(checksB['0:0']).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Test: multi-user isolation
// ---------------------------------------------------------------------------

describe('checklistState — multi-user isolation', () => {
  it('guest and logged-in user have separate storage keys', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().load(DISEASE_ID, USER_A);

    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_A, '1:1', true);

    // Check AsyncStorage keys are separate
    const guestKey = storageKey(DISEASE_ID, USER_GUEST);
    const userAKey = storageKey(DISEASE_ID, USER_A);
    expect(guestKey).not.toBe(userAKey);

    const guestRaw = await AsyncStorage.getItem(guestKey);
    const userARaw = await AsyncStorage.getItem(userAKey);

    const guestData = JSON.parse(guestRaw!);
    const userAData = JSON.parse(userARaw!);

    // Guest has 0:0 checked but NOT 1:1
    expect(guestData['0:0']).toBe(true);
    expect(guestData['1:1']).toBeUndefined();

    // User A has 1:1 checked but NOT 0:0
    expect(userAData['1:1']).toBe(true);
    expect(userAData['0:0']).toBeUndefined();
  });

  it('resetting guest checks does not affect logged-in user checks', async () => {
    await useChecklistStore.getState().load(DISEASE_ID, USER_GUEST);
    await useChecklistStore.getState().load(DISEASE_ID, USER_A);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_GUEST, '0:0', true);
    await useChecklistStore.getState().setCheck(DISEASE_ID, USER_A, '0:0', true);

    await useChecklistStore.getState().resetAll(DISEASE_ID, USER_GUEST);

    const userAKey = storageKey(DISEASE_ID, USER_A);
    const userARaw = await AsyncStorage.getItem(userAKey);
    expect(userARaw).not.toBeNull();
    const userAData = JSON.parse(userARaw!);
    expect(userAData['0:0']).toBe(true);
  });

  it('storage key format is checklist:diseaseId:userId', () => {
    const key = storageKey('htn-followup', 'dr.kim@hospital.kr');
    expect(key).toBe('checklist:htn-followup:dr.kim@hospital.kr');
  });
});

// ---------------------------------------------------------------------------
// Test: getChecks returns empty object for unknown disease
// ---------------------------------------------------------------------------

describe('checklistState — getChecks edge cases', () => {
  it('returns empty object for unknown disease (not yet loaded)', () => {
    const checks = useChecklistStore.getState().getChecks('nonexistent-disease', 'guest');
    expect(checks).toEqual({});
  });
});
