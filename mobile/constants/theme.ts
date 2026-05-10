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

/**
 * DS01 — GuideOne Design System font references.
 *
 * These strings must exactly match the keys registered in useFonts() inside
 * mobile/app/_layout.tsx.  Use them when you need to apply a specific weight
 * via the `fontFamily` style prop rather than a NativeWind `font-*` class.
 *
 * For the display / heading role, choose the weight that matches your use:
 *   - SemiBold (600) for section headings
 *   - Bold (700) for card titles
 *   - ExtraBold (800) for hero headings ("안녕하세요" / score values)
 *
 * For numeric / tabular values (scores, doses, counts) always use a Mono
 * variant and add fontVariant: ['tabular-nums'] for digit alignment.
 */
export const Fonts = {
  /** Plus Jakarta Sans — Latin headings */
  displayMedium:    'PlusJakartaSans-Medium',
  displaySemiBold:  'PlusJakartaSans-SemiBold',
  displayBold:      'PlusJakartaSans-Bold',
  displayExtraBold: 'PlusJakartaSans-ExtraBold',

  /** Inter — UI body text */
  sansRegular:  'Inter-Regular',
  sansMedium:   'Inter-Medium',
  sansSemiBold: 'Inter-SemiBold',
  sansBold:     'Inter-Bold',

  /** IBM Plex Mono — numeric / scores / doses */
  monoRegular:  'IBMPlexMono-Regular',
  monoMedium:   'IBMPlexMono-Medium',
  monoSemiBold: 'IBMPlexMono-SemiBold',
  monoBold:     'IBMPlexMono-Bold',

  /** Pretendard Variable — Korean glyph fill (weight axis 45–920) */
  korean: 'PretendardVariable',
} as const;
