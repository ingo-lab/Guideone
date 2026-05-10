/**
 * Round 116 — aligned to GuideOne Design System (Claude Design handoff).
 * Source of truth: tailwind.config.ts + tokens.css.
 *
 * Three-system color rule (must not mix semantics):
 *   - brand teal      → trust / authority (#0F7575, #0B5C5C)
 *   - accent emerald  → "alive, action available" (#10B981, #059669) ← tab active
 *   - rec.* / ins.*   → encoded clinical/coverage meaning
 *
 * Legacy `#0a7ea4` blue removed — was the Expo template default and
 * conflicted with the brand. Tab active = accent-600 (light) / accent-400 (dark).
 */

import { Platform } from 'react-native';

const tintLightAccent = '#059669'; // accent-600 — primary CTA, active tab
const tintDarkAccent  = '#34D399'; // accent-400 — same role in dark

export const Colors = {
  light: {
    text: '#191F28',           // fg-primary (was #11181C)
    background: '#FFFFFF',     // bg-primary
    tint: tintLightAccent,
    icon: '#8B95A1',           // fg-tertiary (was #687076)
    tabIconDefault: '#8B95A1', // fg-tertiary
    tabIconSelected: tintLightAccent,
  },
  dark: {
    text: '#F4F6FA',           // fg-d-primary (was #ECEDEE)
    background: '#0B0F19',     // bg-d-primary (was #151718)
    tint: tintDarkAccent,
    icon: '#7A8497',           // fg-d-tertiary
    tabIconDefault: '#7A8497',
    tabIconSelected: tintDarkAccent,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
