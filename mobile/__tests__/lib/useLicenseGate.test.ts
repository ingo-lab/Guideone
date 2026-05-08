/**
 * HM01 — useLicenseGate hook logic tests
 *
 * Tests the tier-ranking logic directly via the auth store, mirroring the
 * hook's implementation without requiring React rendering.
 *
 * Tier matrix:
 *   visitor  (rank 0) < student  (rank 1) < physician (rank 2)
 *
 * Physician implies student (rank 2 >= rank 1).
 *
 * Covers:
 *   1. visitor + requiredTier=student   → hasAccess: false
 *   2. student + requiredTier=student   → hasAccess: true
 *   3. student + requiredTier=physician → hasAccess: false (no auto-elevation)
 *   4. physician + requiredTier=physician → hasAccess: true
 *   5. physician + requiredTier=student   → hasAccess: true (physician implies student)
 *   6. null user (no licenseTier) resolves to visitor → hasAccess: false for student
 *   7. upgradeUrl is always '/profile/license'
 *   8. currentTier defaults to 'visitor' when user has no licenseTier
 */

import { useAuthStore } from '../../src/stores/auth';
import type { LicenseTier } from '../../src/stores/auth';

// ---------------------------------------------------------------------------
// Mirror the gate logic from useLicenseGate without React hooks
// ---------------------------------------------------------------------------

const TIER_RANK: Record<LicenseTier, number> = {
  visitor: 0,
  student: 1,
  physician: 2,
};

function resolveGate(
  userTier: LicenseTier | undefined,
  requiredTier: 'student' | 'physician',
): { hasAccess: boolean; currentTier: LicenseTier; upgradeUrl: '/profile/license' } {
  const currentTier: LicenseTier = userTier ?? 'visitor';
  const hasAccess = TIER_RANK[currentTier] >= TIER_RANK[requiredTier];
  return { hasAccess, currentTier, upgradeUrl: '/profile/license' };
}

// ---------------------------------------------------------------------------
// Reset auth store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useAuthStore.setState({ user: null, _hasHydrated: false });
});

// ---------------------------------------------------------------------------
// 1. visitor + requiredTier=student → no access
// ---------------------------------------------------------------------------

describe('visitor tier', () => {
  it('visitor (no licenseTier) + required=student → hasAccess: false', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'v@test.com', segment: 'student' },
    });
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'student');
    expect(hasAccess).toBe(false);
  });

  it('visitor explicit + required=student → hasAccess: false', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'v@test.com', segment: 'student', licenseTier: 'visitor' },
    });
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'student');
    expect(hasAccess).toBe(false);
  });

  it('visitor + required=physician → hasAccess: false', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'v@test.com', segment: 'student', licenseTier: 'visitor' },
    });
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'physician');
    expect(hasAccess).toBe(false);
  });

  it('null user → currentTier is visitor', () => {
    useAuthStore.setState({ user: null });
    const tier = useAuthStore.getState().user?.licenseTier;
    const { currentTier } = resolveGate(tier, 'student');
    expect(currentTier).toBe('visitor');
  });
});

// ---------------------------------------------------------------------------
// 2. student + requiredTier=student → access granted
// ---------------------------------------------------------------------------

describe('student tier', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        kind: 'demo',
        email: 'stu@snu.ac.kr',
        segment: 'student',
        licenseTier: 'student',
        licenseStatus: 'approved',
      },
    });
  });

  it('student + required=student → hasAccess: true', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'student');
    expect(hasAccess).toBe(true);
  });

  it('student + required=physician → hasAccess: false (no auto-elevation)', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'physician');
    expect(hasAccess).toBe(false);
  });

  it('currentTier is "student"', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { currentTier } = resolveGate(tier, 'student');
    expect(currentTier).toBe('student');
  });
});

// ---------------------------------------------------------------------------
// 3 & 4. physician tier
// ---------------------------------------------------------------------------

describe('physician tier', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: {
        kind: 'demo',
        email: 'dr@hospital.com',
        segment: 'attending',
        licenseTier: 'physician',
        licenseStatus: 'approved',
      },
    });
  });

  it('physician + required=physician → hasAccess: true', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'physician');
    expect(hasAccess).toBe(true);
  });

  it('physician + required=student → hasAccess: true (physician implies student)', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { hasAccess } = resolveGate(tier, 'student');
    expect(hasAccess).toBe(true);
  });

  it('currentTier is "physician"', () => {
    const tier = useAuthStore.getState().user?.licenseTier;
    const { currentTier } = resolveGate(tier, 'student');
    expect(currentTier).toBe('physician');
  });
});

// ---------------------------------------------------------------------------
// 5. upgradeUrl is always '/profile/license'
// ---------------------------------------------------------------------------

describe('upgradeUrl', () => {
  it('is /profile/license for visitor', () => {
    const { upgradeUrl } = resolveGate('visitor', 'student');
    expect(upgradeUrl).toBe('/profile/license');
  });

  it('is /profile/license for student requiring physician', () => {
    const { upgradeUrl } = resolveGate('student', 'physician');
    expect(upgradeUrl).toBe('/profile/license');
  });

  it('is /profile/license for physician (any tier)', () => {
    const { upgradeUrl } = resolveGate('physician', 'physician');
    expect(upgradeUrl).toBe('/profile/license');
  });
});

// ---------------------------------------------------------------------------
// 6. Tier rank ordering sanity
// ---------------------------------------------------------------------------

describe('tier rank ordering', () => {
  it('physician outranks student', () => {
    expect(TIER_RANK.physician).toBeGreaterThan(TIER_RANK.student);
  });

  it('student outranks visitor', () => {
    expect(TIER_RANK.student).toBeGreaterThan(TIER_RANK.visitor);
  });

  it('visitor has lowest rank (0)', () => {
    expect(TIER_RANK.visitor).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// 7. Integration with auth store — state changes are reflected
// ---------------------------------------------------------------------------

describe('integration: store state changes update gate result', () => {
  it('after adminApproveLicense, physician gate opens', () => {
    useAuthStore.getState().signInMock({ email: 'doc@h.com', segment: 'r3' });
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img' });

    // Before approval
    let tier = useAuthStore.getState().user?.licenseTier;
    expect(resolveGate(tier, 'physician').hasAccess).toBe(false);

    // After approval
    useAuthStore.getState().adminApproveLicense('uid');
    tier = useAuthStore.getState().user?.licenseTier;
    expect(resolveGate(tier, 'physician').hasAccess).toBe(true);
  });

  it('after submitStudentVerification, student gate opens', () => {
    // Before
    let tier = useAuthStore.getState().user?.licenseTier;
    expect(resolveGate(tier, 'student').hasAccess).toBe(false);

    // After
    useAuthStore.getState().submitStudentVerification({
      email: 'user@snu.ac.kr',
      studentNumber: '2021-12345',
    });
    tier = useAuthStore.getState().user?.licenseTier;
    expect(resolveGate(tier, 'student').hasAccess).toBe(true);
  });

  it('after adminRejectLicense, physician gate remains closed', () => {
    useAuthStore.getState().signInMock({ email: 'doc@h.com', segment: 'r3' });
    useAuthStore.getState().submitPhysicianVerification({ photoBase64: 'img' });
    useAuthStore.getState().adminRejectLicense('uid', 'blurry photo');

    const tier = useAuthStore.getState().user?.licenseTier;
    expect(resolveGate(tier, 'physician').hasAccess).toBe(false);
  });
});
