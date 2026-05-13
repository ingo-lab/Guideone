/**
 * Round 167 — 환자 체중 (weightKg) + 신기능 (eGFR) 저장 테스트
 *
 * Tests cover:
 *   - updatePatient 가 weightKg / eGFR 정상 저장
 *   - 음수 / 0 reject (weight: min 0.1 / eGFR: min 0)
 *   - 범위 초과 reject (weight > 300 / eGFR > 200)
 *   - 빈 string → undefined (입력 삭제 처리)
 *   - null → undefined (삭제)
 *   - boundary 값 통과 (0.1, 300, 0, 200)
 *   - 기존 필드 (alias/diagnosis/displayStatus) 영향 없음
 *   - field 미전달 시 기존 값 유지 (no-op)
 *   - 성공 시 updatedAt 갱신
 */

import { useRoundsStore } from '../store';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useRoundsStore.setState({
    activeSessionId: null,
    sessions: [],
    patients: [],
    syncMode: 'local-only',
    backendSessionId: null,
    backendPatientIds: {},
  });
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getStore() {
  return useRoundsStore.getState();
}

/** Seed a session + one patient. Returns { sessionId, patientId }. */
function seedPatient() {
  const store = getStore();
  const sessionId = store.startSession({ roleMode: 'r1' });
  const patientId = store.addPatient(sessionId, 'M/61 흉통', '심부전');
  if (!patientId) throw new Error('addPatient returned null — PHI guard fired unexpectedly');
  return { sessionId, patientId };
}

// ---------------------------------------------------------------------------
// weightKg — normal save
// ---------------------------------------------------------------------------

describe('updatePatient — weightKg', () => {
  it('저장: 유효한 체중 (number) 을 저장한다', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 68 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBe(68);
  });

  it('저장: 소수점 체중 (string) 을 저장한다', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: '8.5' });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBe(8.5);
  });

  it('거부: 음수 체중은 false 반환', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: -1 });
    expect(ok).toBe(false);
    expect(getStore().getPatient(patientId)?.weightKg).toBeUndefined();
  });

  it('거부: 0 체중은 false 반환 (min 0.1)', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 0 });
    expect(ok).toBe(false);
  });

  it('거부: 300 초과 체중은 false 반환', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 301 });
    expect(ok).toBe(false);
  });

  it('통과: boundary 최솟값 0.1 kg', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 0.1 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBeCloseTo(0.1);
  });

  it('통과: boundary 최댓값 300 kg', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 300 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBe(300);
  });

  it('빈 string → undefined (값 삭제)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { weightKg: 70 });
    expect(getStore().getPatient(patientId)?.weightKg).toBe(70);
    const ok = getStore().updatePatient(patientId, { weightKg: '' });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBeUndefined();
  });

  it('null → undefined (값 삭제)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { weightKg: 55 });
    const ok = getStore().updatePatient(patientId, { weightKg: null });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.weightKg).toBeUndefined();
  });

  it('field 미전달 시 기존 체중 유지 (no-op)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { weightKg: 72 });
    getStore().updatePatient(patientId, { alias: 'F/40' }); // no weightKg key
    expect(getStore().getPatient(patientId)?.weightKg).toBe(72);
  });
});

// ---------------------------------------------------------------------------
// eGFR — normal save
// ---------------------------------------------------------------------------

describe('updatePatient — eGFR', () => {
  it('저장: 유효한 eGFR (number) 을 저장한다', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { eGFR: 45 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.eGFR).toBe(45);
  });

  it('저장: eGFR 0 은 허용 (CKD 5기)', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { eGFR: 0 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.eGFR).toBe(0);
  });

  it('거부: 음수 eGFR 은 false 반환', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { eGFR: -5 });
    expect(ok).toBe(false);
  });

  it('거부: 200 초과 eGFR 은 false 반환', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { eGFR: 201 });
    expect(ok).toBe(false);
  });

  it('통과: boundary 최댓값 200', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { eGFR: 200 });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.eGFR).toBe(200);
  });

  it('빈 string → undefined (값 삭제)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { eGFR: 60 });
    const ok = getStore().updatePatient(patientId, { eGFR: '' });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.eGFR).toBeUndefined();
  });

  it('null → undefined (값 삭제)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { eGFR: 90 });
    const ok = getStore().updatePatient(patientId, { eGFR: null });
    expect(ok).toBe(true);
    expect(getStore().getPatient(patientId)?.eGFR).toBeUndefined();
  });

  it('field 미전달 시 기존 eGFR 유지 (no-op)', () => {
    const { patientId } = seedPatient();
    getStore().updatePatient(patientId, { eGFR: 30 });
    getStore().updatePatient(patientId, { alias: 'M/72' }); // no eGFR key
    expect(getStore().getPatient(patientId)?.eGFR).toBe(30);
  });
});

// ---------------------------------------------------------------------------
// Combined — weight + eGFR in one call
// ---------------------------------------------------------------------------

describe('updatePatient — weightKg + eGFR 동시 저장', () => {
  it('두 필드를 동시에 저장한다', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 50, eGFR: 55 });
    expect(ok).toBe(true);
    const p = getStore().getPatient(patientId);
    expect(p?.weightKg).toBe(50);
    expect(p?.eGFR).toBe(55);
  });

  it('weight 유효 + eGFR 범위 초과 → false, 두 필드 모두 저장 안 됨', () => {
    const { patientId } = seedPatient();
    const ok = getStore().updatePatient(patientId, { weightKg: 60, eGFR: 999 });
    expect(ok).toBe(false);
    const p = getStore().getPatient(patientId);
    expect(p?.weightKg).toBeUndefined();
    expect(p?.eGFR).toBeUndefined();
  });

  it('기존 필드 (alias/diagnosis) 는 영향 없음', () => {
    const { patientId } = seedPatient();
    const before = getStore().getPatient(patientId);
    getStore().updatePatient(patientId, { weightKg: 65, eGFR: 80 });
    const p = getStore().getPatient(patientId);
    expect(p?.alias).toBe(before?.alias);
    expect(p?.diagnosis).toBe(before?.diagnosis);
  });
});

// ---------------------------------------------------------------------------
// updatedAt is bumped on successful update
// ---------------------------------------------------------------------------

describe('updatePatient — updatedAt', () => {
  it('성공 시 updatedAt 이 갱신된다', () => {
    const { patientId } = seedPatient();
    const before = getStore().getPatient(patientId)?.updatedAt ?? 0;
    const ok = getStore().updatePatient(patientId, { weightKg: 70 });
    expect(ok).toBe(true);
    const after = getStore().getPatient(patientId)?.updatedAt ?? 0;
    expect(after).toBeGreaterThanOrEqual(before);
  });
});
