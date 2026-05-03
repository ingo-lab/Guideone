/**
 * ResponsiveContainer — wraps screen body content with a centred max-width
 * on wide (≥ 1024px) screens. On mobile/tablet it is transparent (no-op).
 *
 * Usage: wrap the root <View> inside a tab screen's SafeAreaView.
 *
 *   <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
 *     <ResponsiveContainer>
 *       <ScrollView>…</ScrollView>
 *     </ResponsiveContainer>
 *   </SafeAreaView>
 *
 * The container itself is `flex-1` so it fills available height. Inner
 * content that wants full-bleed backgrounds must stay outside this wrapper.
 */

import React from 'react';
import { View } from 'react-native';

import { useResponsive } from '@/lib/useResponsive';

interface Props {
  children: React.ReactNode;
  /** Override max-width (default from breakpoint). Pass 0 to disable. */
  maxWidth?: number;
  /** Extra className applied to the centering shell */
  className?: string;
}

export function ResponsiveContainer({ children, maxWidth, className }: Props) {
  const { contentMaxWidth, isWide } = useResponsive();

  const resolvedMax = maxWidth !== undefined ? maxWidth : contentMaxWidth;

  if (!isWide || !resolvedMax) {
    // Mobile / tablet: render children directly, no overhead
    return <>{children}</>;
  }

  return (
    <View
      style={{ flex: 1, alignItems: 'center' }}
      className={className}
      // On web this prevents content touching viewport edges on ultra-wide monitors
    >
      <View style={{ flex: 1, width: '100%', maxWidth: resolvedMax }}>
        {children}
      </View>
    </View>
  );
}
