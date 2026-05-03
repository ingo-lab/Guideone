/**
 * biometrics tests — Layer 4.
 *
 * Tests:
 *   - Initial state
 *   - Web returns unavailable
 *   - Token rotate on biometric change
 */

// Mock react-native Platform as web for controllable tests
jest.mock('react-native', () => ({
  Platform: { OS: 'web' },
  create: jest.fn(),
}));

import { useBiometricsStore } from '../../src/lib/security/biometrics';

beforeEach(() => {
  useBiometricsStore.setState({
    hardwareAvailable: false,
    enrolled: false,
    biometricEnabled: false,
    enrollmentVersion: 0,
  });
});

describe('useBiometricsStore — initial state', () => {
  it('starts with hardware unavailable and disabled', () => {
    const s = useBiometricsStore.getState();
    expect(s.hardwareAvailable).toBe(false);
    expect(s.enrolled).toBe(false);
    expect(s.biometricEnabled).toBe(false);
  });
});

describe('useBiometricsStore — web fallback', () => {
  it('authenticate returns false on web with helpful message', async () => {
    const result = await useBiometricsStore.getState().authenticate();
    expect(result.success).toBe(false);
    expect(result.error).toBeDefined();
  });
});

describe('useBiometricsStore — enrollment rotate', () => {
  it('rotateEnrollment increments version', () => {
    const initial = useBiometricsStore.getState().enrollmentVersion;
    useBiometricsStore.getState().rotateEnrollment();
    expect(useBiometricsStore.getState().enrollmentVersion).toBe(initial + 1);
  });

  it('rotateEnrollment called twice increments by 2', () => {
    const initial = useBiometricsStore.getState().enrollmentVersion;
    useBiometricsStore.getState().rotateEnrollment();
    useBiometricsStore.getState().rotateEnrollment();
    expect(useBiometricsStore.getState().enrollmentVersion).toBe(initial + 2);
  });

  it('setBiometricEnabled toggles the flag', () => {
    useBiometricsStore.getState().setBiometricEnabled(true);
    expect(useBiometricsStore.getState().biometricEnabled).toBe(true);
    useBiometricsStore.getState().setBiometricEnabled(false);
    expect(useBiometricsStore.getState().biometricEnabled).toBe(false);
  });
});
