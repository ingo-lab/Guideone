/**
 * Design tokens — TypeScript mirror of the NativeWind / Tailwind config.
 *
 * Why this file exists:
 *  - NativeWind (`className="text-brand-700"`) covers ~90% of styling.
 *  - The remaining 10% is JS APIs that need raw hex strings:
 *      - lucide-react-native `<Icon color="..." />`
 *      - ActivityIndicator `color`
 *      - LinearGradient stops
 *      - Animated style interpolations
 *  - Without this file, those hex strings are scattered (`#0F7575`,
 *    `#059669`, `#10B981`, `#8B95A1`) across ~40 components and drift
 *    from the Tailwind config.
 *
 * Source of truth: `mobile/tailwind.config.ts`. If you change a color
 * there, update it here too. (A future improvement is to generate
 * this file from the Tailwind config — see docs/STRUCTURE_AUDIT.md.)
 *
 * Pattern stolen from:
 *  - shadcn/ui — `lib/colors.ts` exports CSS variable mappings
 *  - infinitered/ignite — `app/theme/colors.ts`
 *  - rainbow-me/rainbow — `src/styles/colors.ts`
 */

export const brand = {
  50: '#E6F4F4',
  100: '#BFE3E3',
  200: '#80C7C7',
  300: '#40AAAA',
  400: '#1F8F8F',
  500: '#0F7575',
  600: '#0B5C5C',
  700: '#084848',
  800: '#053535',
  900: '#022222',
} as const;

export const accent = {
  50: '#ECFDF5',
  100: '#D1FAE5',
  200: '#A7F3D0',
  300: '#6EE7B7',
  400: '#34D399',
  500: '#10B981',
  600: '#059669',
  700: '#047857',
  800: '#065F46',
  900: '#064E3B',
} as const;

export const fg = {
  primary: '#191F28',
  secondary: '#4E5968',
  tertiary: '#8B95A1',
  inverse: '#FFFFFF',
} as const;

export const bg = {
  primary: '#FFFFFF',
  secondary: '#F2F4F6',
  tertiary: '#E5E8EB',
  elevated: '#FFFFFF',
} as const;

export const semantic = {
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
} as const;

// Tailwind's default `gray-*` scale, inherited via the config's `extend`.
// Used on intentionally neutral surfaces (e.g. the 당직 모드 dark card) whose
// className styling — bg-gray-900 / text-gray-400 — sits outside the Toss-aligned
// brand/accent/fg palette. Mirrored here so JS color props don't fall back to raw hex.
export const neutral = {
  50: '#F9FAFB',
  100: '#F3F4F6',
  200: '#E5E7EB',
  300: '#D1D5DB',
  400: '#9CA3AF',
  500: '#6B7280',
  600: '#4B5563',
  700: '#374151',
  800: '#1F2937',
  900: '#111827',
} as const;

export const rec = {
  classI: '#16A34A',
  classIIa: '#84CC16',
  classIIb: '#F59E0B',
  classIII: '#DC2626',
  levelA: '#2563EB',
  levelB: '#7C3AED',
  levelC: '#A78BFA',
} as const;

export const tokens = { brand, accent, fg, bg, semantic, rec, neutral } as const;

export type ColorToken = typeof tokens;
