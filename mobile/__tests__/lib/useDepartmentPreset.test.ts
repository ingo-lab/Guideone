/**
 * HM03 — useDepartmentPreset logic tests
 *
 * Tests the underlying selection logic without React rendering.
 * The hook is a thin wrapper around the auth store + DEPARTMENT_PRESETS registry,
 * so we test the same logic via the store directly.
 *
 * Covers:
 *   1. Returns student fallback when user.department is null
 *   2. Returns student fallback when user is null (visitor mode)
 *   3. Returns student fallback when user.department is undefined
 *   4. Returns ER preset when user.department === 'er'
 *   5. Returns correct preset for each of the 9 department codes
 *   6. isDepartmentCode guard filters invalid values → fallback
 *   7. Department change is reflected immediately (reactive via store)
 *   8. setDepartment(null) reverts to fallback
 */

import { useAuthStore } from '../../src/stores/auth';
import {
  DEPARTMENT_PRESETS,
  DEFAULT_DEPARTMENT_PRESET,
  isDepartmentCode,
  ALL_DEPARTMENT_CODES,
} from '../../src/data/departmentPresets';
import type { DepartmentCode } from '../../src/data/departmentPresets';

/**
 * Mirrors the logic in useDepartmentPreset() without React hooks.
 * If the hook logic changes, update this helper too.
 */
function resolvePreset(department: DepartmentCode | null | undefined) {
  if (isDepartmentCode(department)) {
    return DEPARTMENT_PRESETS[department];
  }
  return DEFAULT_DEPARTMENT_PRESET;
}

// ---------------------------------------------------------------------------
// Reset auth store before each test
// ---------------------------------------------------------------------------

beforeEach(() => {
  useAuthStore.setState({ user: null, _hasHydrated: false });
});

// ---------------------------------------------------------------------------
// 1. Fallback when user is null (visitor mode)
// ---------------------------------------------------------------------------

describe('visitor mode (user === null)', () => {
  it('resolves to student preset when user is null', () => {
    useAuthStore.setState({ user: null });
    const dept = useAuthStore.getState().user?.department;
    const preset = resolvePreset(dept);
    expect(preset.code).toBe('student');
  });

  it('fallback preset has 6 quickActions', () => {
    const preset = resolvePreset(undefined);
    expect(preset.quickActions).toHaveLength(6);
  });

  it('fallback preset notifProfile is standard', () => {
    const preset = resolvePreset(null);
    expect(preset.notifProfile).toBe('standard');
  });
});

// ---------------------------------------------------------------------------
// 2. Fallback when user.department is null or undefined
// ---------------------------------------------------------------------------

describe('user signed in but department not set', () => {
  it('returns student preset when user.department is null', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'test@test.com', segment: 'r1', department: null },
    });
    const dept = useAuthStore.getState().user?.department;
    const preset = resolvePreset(dept);
    expect(preset.code).toBe('student');
  });

  it('returns student preset when user.department is undefined', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'test@test.com', segment: 'r1' },
    });
    const dept = useAuthStore.getState().user?.department;
    const preset = resolvePreset(dept);
    expect(preset.code).toBe('student');
  });
});

// ---------------------------------------------------------------------------
// 3. Returns ER preset when user.department === 'er'
// ---------------------------------------------------------------------------

describe("department === 'er'", () => {
  it('returns ER preset', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'er@hospital.com', segment: 'r3', department: 'er' },
    });
    const dept = useAuthStore.getState().user?.department;
    const preset = resolvePreset(dept);
    expect(preset.code).toBe('er');
  });

  it('ER preset has urgent notifProfile', () => {
    const preset = resolvePreset('er');
    expect(preset.notifProfile).toBe('urgent');
  });

  it('ER preset name_ko is 응급의학과', () => {
    const preset = resolvePreset('er');
    expect(preset.name_ko).toBe('응급의학과');
  });

  it('ER preset first quickAction href is /search', () => {
    const preset = resolvePreset('er');
    expect(preset.quickActions[0].href).toBe('/search');
  });
});

// ---------------------------------------------------------------------------
// 4. Returns correct preset for each of the 9 department codes
// ---------------------------------------------------------------------------

describe('all 9 department codes resolve correctly', () => {
  it.each(ALL_DEPARTMENT_CODES)(
    'department "%s" resolves to matching preset',
    (code) => {
      const preset = resolvePreset(code);
      expect(preset.code).toBe(code);
    },
  );
});

// ---------------------------------------------------------------------------
// 5. Reactive — preset changes when user.department changes
// ---------------------------------------------------------------------------

describe('reactivity via store state changes', () => {
  it('changing department from null to "er" switches to ER preset', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'doc@hospital.com', segment: 'r2', department: null },
    });

    // Initially null → student fallback
    let dept = useAuthStore.getState().user?.department;
    expect(resolvePreset(dept).code).toBe('student');

    // Change department to ER
    useAuthStore.getState().setDepartment('er');
    dept = useAuthStore.getState().user?.department;
    expect(resolvePreset(dept).code).toBe('er');
  });

  it('changing department from "er" to "im" switches to IM preset', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'doc@hospital.com', segment: 'r2', department: 'er' },
    });

    useAuthStore.getState().setDepartment('im');
    const dept = useAuthStore.getState().user?.department;
    expect(resolvePreset(dept).code).toBe('im');
  });

  it('setDepartment(null) reverts to student fallback', () => {
    useAuthStore.setState({
      user: { kind: 'demo', email: 'doc@hospital.com', segment: 'r2', department: 'er' },
    });

    useAuthStore.getState().setDepartment(null);
    const dept = useAuthStore.getState().user?.department;
    expect(resolvePreset(dept)).toBe(DEFAULT_DEPARTMENT_PRESET);
  });
});

// ---------------------------------------------------------------------------
// 6. setDepartment() store action
// ---------------------------------------------------------------------------

describe('setDepartment() store action', () => {
  it('creates demo user if user is null', () => {
    useAuthStore.setState({ user: null });
    useAuthStore.getState().setDepartment('student');
    const user = useAuthStore.getState().user;
    expect(user).not.toBeNull();
    expect(user?.department).toBe('student');
  });

  it('preserves existing user fields when setting department', () => {
    useAuthStore.setState({
      user: {
        kind: 'demo',
        email: 'doc@test.com',
        segment: 'r1',
        specialty: 'cardiology',
        hospital: 'AMC',
      },
    });
    useAuthStore.getState().setDepartment('im');
    const user = useAuthStore.getState().user;
    expect(user?.email).toBe('doc@test.com');
    expect(user?.segment).toBe('r1');
    expect(user?.specialty).toBe('cardiology');
    expect(user?.hospital).toBe('AMC');
    expect(user?.department).toBe('im');
  });

  it('supports all 9 department codes', () => {
    for (const code of ALL_DEPARTMENT_CODES) {
      useAuthStore.setState({
        user: { kind: 'demo', email: 'test@test.com', segment: 'r1' },
      });
      useAuthStore.getState().setDepartment(code);
      expect(useAuthStore.getState().user?.department).toBe(code);
    }
  });
});

// ---------------------------------------------------------------------------
// 7. DEFAULT_DEPARTMENT_PRESET is the student preset
// ---------------------------------------------------------------------------

describe('DEFAULT_DEPARTMENT_PRESET', () => {
  it('code is student', () => {
    expect(DEFAULT_DEPARTMENT_PRESET.code).toBe('student');
  });

  it('resolvePreset(null) === DEFAULT_DEPARTMENT_PRESET', () => {
    expect(resolvePreset(null)).toBe(DEFAULT_DEPARTMENT_PRESET);
  });

  it('resolvePreset(undefined) === DEFAULT_DEPARTMENT_PRESET', () => {
    expect(resolvePreset(undefined)).toBe(DEFAULT_DEPARTMENT_PRESET);
  });
});

// ---------------------------------------------------------------------------
// 8. isDepartmentCode prevents invalid values from resolving to wrong preset
// ---------------------------------------------------------------------------

describe('isDepartmentCode — invalid value rejection', () => {
  it('rejects "cardiology" (specialty, not dept code) → fallback', () => {
    const preset = resolvePreset('cardiology' as DepartmentCode);
    expect(preset.code).toBe('student');
  });

  it('rejects empty string → fallback', () => {
    const preset = resolvePreset('' as DepartmentCode);
    expect(preset.code).toBe('student');
  });
});
