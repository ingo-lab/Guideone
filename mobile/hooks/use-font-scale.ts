/**
 * useFontScale — returns the user's global font scale preference.
 *
 * F102: The settings store persists fontScale (0.9–1.3). This hook surfaces
 * it so any screen or component can read and react to changes without
 * importing the full settings store directly.
 *
 * Usage:
 *   const fontScale = useFontScale();
 *   <Text style={{ fontSize: 14 * fontScale }}>…</Text>
 */
import { useSettingsStore } from '@/stores/settings';

export function useFontScale(): number {
  return useSettingsStore((s) => s.fontScale);
}
