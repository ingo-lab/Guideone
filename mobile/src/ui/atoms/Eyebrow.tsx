/**
 * Eyebrow — uppercase letter-spaced label.
 *
 * Per GuideOne Design System (Round 116):
 *   - 10px / 800 weight / letter-spacing 0.18em
 *   - Used above section content (replaces visual headings on home screen)
 *
 * Source: design-system/atoms.jsx Eyebrow
 */

import { Text } from 'react-native';

export interface EyebrowProps {
  children: React.ReactNode;
  /** Color override. Default: fg-tertiary (#8B95A1). Use brand-600 for emphasis. */
  color?: string;
  className?: string;
}

export function Eyebrow({ children, color = '#8B95A1', className }: EyebrowProps) {
  return (
    <Text
      className={className}
      style={{
        fontSize: 10,
        lineHeight: 14,
        fontWeight: '800',
        letterSpacing: 1.8, // ≈ 0.18em at 10px
        textTransform: 'uppercase',
        color,
        marginBottom: 8,
      }}
      accessibilityRole="text"
    >
      {children}
    </Text>
  );
}
