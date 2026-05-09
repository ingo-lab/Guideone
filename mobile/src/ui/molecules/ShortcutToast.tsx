/**
 * UX01 — ShortcutToast
 *
 * Web-only toast that appears at the bottom of the screen when the user presses
 * 'g' and waits for the second key.  Auto-hides after 1.5 s or immediately
 * when `visible` becomes false.
 *
 * Props:
 *   visible — controlled by the root layout's keyboard-shortcut state.
 *
 * Usage in root layout:
 *   <ShortcutToast visible={shortcutToastVisible} />
 */

import { Platform, StyleSheet, Text, View } from 'react-native';

import { SHORTCUTS_LIST } from '@/lib/keyboardShortcuts';

export interface ShortcutToastProps {
  visible: boolean;
}

/**
 * Build the hint line shown in the toast.
 * Example: "h (홈)  c (카드)  g (가이드라인)  …"
 */
function buildHintLine(): string {
  return SHORTCUTS_LIST.map((s) => `${s.hint} (${s.label})`).join('  ');
}

const HINT_LINE = buildHintLine();

export function ShortcutToast({ visible }: ShortcutToastProps) {
  // No-op on native — shortcuts are web-only
  if (Platform.OS !== 'web') return null;
  if (!visible) return null;

  return (
    <View
      style={styles.container}
      accessibilityRole="text"
      accessibilityLabel="G 키 네비게이션 활성화 — 다음 키를 눌러 이동하세요"
      accessibilityLiveRegion="polite"
    >
      <View style={styles.toast}>
        {/* Label row */}
        <Text style={styles.prefix}>다음 키: </Text>
        <Text style={styles.hints} numberOfLines={2}>
          {HINT_LINE}{'  '}? (도움말)
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,        // above tab bar (64 px) with 16 px gap
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10000,
    pointerEvents: 'none', // click-through on web
  } as any,
  toast: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 20, 34, 0.92)',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: 480,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  prefix: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginRight: 2,
  },
  hints: {
    color: '#F3F4F6',
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
    flexWrap: 'wrap',
  },
});
