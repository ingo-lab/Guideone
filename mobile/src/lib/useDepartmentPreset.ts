/**
 * HM03 — useDepartmentPreset()
 *
 * Returns the DepartmentPreset for the currently signed-in user's department.
 * Falls back to the 'student' preset when:
 *   - user is null (visitor / not signed in)
 *   - user.department is null or undefined (preference not set)
 *
 * Reactive: the returned preset changes immediately when user.department
 * changes (no app restart required).
 *
 * Usage:
 *   const preset = useDepartmentPreset();
 *   preset.quickActions  // 6 tiles for home screen
 *   preset.notifProfile  // 'urgent' | 'priority' | 'standard'
 *   preset.defaultTab    // 'home' | 'guidelines' | 'learn' | 'community'
 */

import {
  DEPARTMENT_PRESETS,
  DEFAULT_DEPARTMENT_PRESET,
  isDepartmentCode,
} from '@/data/departmentPresets';
import type { DepartmentPreset } from '@/data/departmentPresets';
import { useAuthStore } from '@/stores/auth';

export function useDepartmentPreset(): DepartmentPreset {
  const department = useAuthStore((s) => s.user?.department);

  if (isDepartmentCode(department)) {
    return DEPARTMENT_PRESETS[department];
  }

  return DEFAULT_DEPARTMENT_PRESET;
}
