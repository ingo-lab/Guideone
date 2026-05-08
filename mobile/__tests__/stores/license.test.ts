/**
 * HM01 — Auth store license verification tests
 *
 * Covers:
 *   1. Default user has tier='visitor', status='unverified'
 *   2. submitStudentVerification with valid .ac.kr email + valid student number
 *      → tier='student', status='approved'
 *   3. submitStudentVerification with invalid email → failure, tier stays visitor
 *   4. submitStudentVerification with invalid student number → failure
 *   5. submitPhysicianVerification → status='pending', tier stays visitor
 *   6. adminApproveLicense → tier='physician', status='approved', expires 1 year out
 *   7. adminRejectLicense with reason → status='rejected', rejectReason set, tier='visitor'
 *   8. licenseExpiresAt is ~1 year from now on student approval
 *   9. schoolDomain is extracted correctly from email
 *  10. adminApproveLicense is a no-op when user is null
 */

import { useAuthStore } from '../../src/stores/auth';

// ---------------------------------------------------------------------------
// Reset store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useAuthStore.setState({ user: null, _hasHydrated: false });
});

// ---------------------------------------------------------------------------
// 1. Default state
// ---------------------------------------------------------------------------

describe('default state', () => {
  it('licenseTier is undefined (resolves to visitor) when user is null', () => {
    expect(useAuthStore.getState().user?.licenseTier).toBeUndefined();
  });

  it('licenseStatus is undefined (resolves to unverified) when user is null', () => {
    expect(useAuthStore.getState().user?.licenseStatus).toBeUndefined();
  });

  it('after signInMock licenseTier is undefined → visitor by default', () => {
    useAuthStore.getState().signInMock({ email: 'doc@snu.ac.kr', segment: 'r1' });
    const user = useAuthStore.getState().user;
    expect(user?.licenseTier).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 2. submitStudentVerification — valid input
// ---------------------------------------------------------------------------

describe('submitStudentVerification — valid input', () => {
  it('returns { success: true, tier: "student" } for valid .ac.kr email + student number', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '2021-12345',
    });
    expect(result.success).toBe(true);
    expect(result.tier).toBe('student');
  });

  it('sets user.licenseTier to "student"', () => {
    useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '2021-12345',
    });
    expect(useAuthStore.getState().user?.licenseTier).toBe('student');
  });

  it('sets user.licenseStatus to "approved"', () => {
    useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '2021-12345',
    });
    expect(useAuthStore.getState().user?.licenseStatus).toBe('approved');
  });

  it('sets licenseExpiresAt approximately 1 year from now', () => {
    const before = Date.now();
    useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '20211234',
    });
    const expires = useAuthStore.getState().user?.licenseExpiresAt ?? 0;
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    expect(expires).toBeGreaterThanOrEqual(before + oneYearMs - 1000);
    expect(expires).toBeLessThanOrEqual(before + oneYearMs + 5000);
  });

  it('extracts schoolDomain from email correctly', () => {
    useAuthStore.getState().submitStudentVerification({
      email: 'abc@yonsei.ac.kr',
      studentNumber: '2019-99999',
    });
    expect(useAuthStore.getState().user?.schoolDomain).toBe('yonsei.ac.kr');
  });

  it('stores the trimmed studentNumber', () => {
    useAuthStore.getState().submitStudentVerification({
      email: 'user@snuh.ac.kr',
      studentNumber: '  2023-10101  ',
    });
    expect(useAuthStore.getState().user?.studentNumber).toBe('2023-10101');
  });

  it('works with email-only (no dashes) student number format', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@kaist.ac.kr',
      studentNumber: '20210001',
    });
    expect(result.success).toBe(true);
  });

  it('works with various .ac.kr subdomain depths', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'test@med.snu.ac.kr',
      studentNumber: '2020-55555',
    });
    expect(result.success).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 3. submitStudentVerification — invalid email
// ---------------------------------------------------------------------------

describe('submitStudentVerification — invalid email', () => {
  it('returns { success: false, tier: null } for non-.ac.kr email', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@gmail.com',
      studentNumber: '2021-12345',
    });
    expect(result.success).toBe(false);
    expect(result.tier).toBeNull();
  });

  it('tier stays visitor after invalid email attempt', () => {
    useAuthStore.getState().submitStudentVerification({
      email: 'user@gmail.com',
      studentNumber: '2021-12345',
    });
    const tier = useAuthStore.getState().user?.licenseTier;
    // user may still be null (no lazy-create on failure)
    expect(tier).not.toBe('student');
    expect(tier).not.toBe('physician');
  });

  it('returns failure for empty email', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: '',
      studentNumber: '2021-12345',
    });
    expect(result.success).toBe(false);
  });

  it('returns failure for non-.ac.kr Korean university email', () => {
    // Even a plausible-looking email without .ac.kr should fail
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.edu',
      studentNumber: '2021-12345',
    });
    expect(result.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 4. submitStudentVerification — invalid student number
// ---------------------------------------------------------------------------

describe('submitStudentVerification — invalid student number', () => {
  it('returns failure for student number that is too short', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '123',
    });
    expect(result.success).toBe(false);
  });

  it('returns failure for alphabetical student number', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: 'ABC-12345',
    });
    expect(result.success).toBe(false);
  });

  it('returns failure for empty student number', () => {
    const result = useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '',
    });
    expect(result.success).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// 5. submitPhysicianVerification
// ---------------------------------------------------------------------------

describe('submitPhysicianVerification', () => {
  it('returns { success: true, status: "pending" }', () => {
    const result = useAuthStore.getState().submitPhysicianVerification({
      photoBase64: 'fake-base64-data',
    });
    expect(result.success).toBe(true);
    expect(result.status).toBe('pending');
  });

  it('sets licenseStatus to "pending"', () => {
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img-data' });
    expect(useAuthStore.getState().user?.licenseStatus).toBe('pending');
  });

  it('tier stays visitor (or unchanged) after physician submission', () => {
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img-data' });
    const tier = useAuthStore.getState().user?.licenseTier;
    expect(tier).not.toBe('physician');
  });

  it('does NOT store the raw photoBase64 in the user object', () => {
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'supersecret-b64' });
    // Verify the raw base64 is not in the serialised user
    const userJson = JSON.stringify(useAuthStore.getState().user ?? {});
    expect(userJson).not.toContain('supersecret-b64');
  });

  it('sets licenseSubmittedAt close to now', () => {
    const before = Date.now();
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img' });
    const submitted = useAuthStore.getState().user?.licenseSubmittedAt ?? 0;
    expect(submitted).toBeGreaterThanOrEqual(before - 50);
    expect(submitted).toBeLessThanOrEqual(Date.now() + 50);
  });
});

// ---------------------------------------------------------------------------
// 6. adminApproveLicense
// ---------------------------------------------------------------------------

describe('adminApproveLicense', () => {
  beforeEach(() => {
    // Set up a pending physician submission first
    useAuthStore.getState().signInMock({ email: 'doc@hospital.com', segment: 'r3' });
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img' });
  });

  it('sets tier to "physician"', () => {
    useAuthStore.getState().adminApproveLicense('any-user-id');
    expect(useAuthStore.getState().user?.licenseTier).toBe('physician');
  });

  it('sets status to "approved"', () => {
    useAuthStore.getState().adminApproveLicense('any-user-id');
    expect(useAuthStore.getState().user?.licenseStatus).toBe('approved');
  });

  it('sets licenseExpiresAt approximately 1 year from now', () => {
    const before = Date.now();
    useAuthStore.getState().adminApproveLicense('any-user-id');
    const expires = useAuthStore.getState().user?.licenseExpiresAt ?? 0;
    const oneYearMs = 365 * 24 * 60 * 60 * 1000;
    expect(expires).toBeGreaterThanOrEqual(before + oneYearMs - 1000);
    expect(expires).toBeLessThanOrEqual(before + oneYearMs + 5000);
  });

  it('clears any previous rejectReason', () => {
    useAuthStore.getState().adminApproveLicense('any-user-id');
    expect(useAuthStore.getState().user?.licenseRejectReason).toBeUndefined();
  });

  it('is a no-op when user is null', () => {
    useAuthStore.setState({ user: null });
    // Should not throw
    expect(() => useAuthStore.getState().adminApproveLicense('uid')).not.toThrow();
    expect(useAuthStore.getState().user).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 7. adminRejectLicense
// ---------------------------------------------------------------------------

describe('adminRejectLicense', () => {
  beforeEach(() => {
    useAuthStore.getState().signInMock({ email: 'doc@hospital.com', segment: 'r3' });
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img' });
  });

  it('sets status to "rejected"', () => {
    useAuthStore.getState().adminRejectLicense('uid', '면허증 사진이 불명확합니다');
    expect(useAuthStore.getState().user?.licenseStatus).toBe('rejected');
  });

  it('sets licenseRejectReason to the provided reason', () => {
    const reason = '면허증 사진이 불명확합니다';
    useAuthStore.getState().adminRejectLicense('uid', reason);
    expect(useAuthStore.getState().user?.licenseRejectReason).toBe(reason);
  });

  it('tier stays visitor (not physician) after rejection', () => {
    useAuthStore.getState().adminRejectLicense('uid', '이유 없음');
    expect(useAuthStore.getState().user?.licenseTier).toBe('visitor');
  });

  it('is a no-op when user is null', () => {
    useAuthStore.setState({ user: null });
    expect(() => useAuthStore.getState().adminRejectLicense('uid', 'reason')).not.toThrow();
    expect(useAuthStore.getState().user).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 8. setLicenseTier action
// ---------------------------------------------------------------------------

describe('setLicenseTier', () => {
  it('sets tier when user is null (lazy-creates demo user)', () => {
    useAuthStore.getState().setLicenseTier('student');
    expect(useAuthStore.getState().user?.licenseTier).toBe('student');
  });

  it('sets tier when user exists', () => {
    useAuthStore.getState().signInMock({ email: 'a@b.com', segment: 'r1' });
    useAuthStore.getState().setLicenseTier('physician');
    expect(useAuthStore.getState().user?.licenseTier).toBe('physician');
  });
});
