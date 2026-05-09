/**
 * UX01 — ShortcutsModal
 *
 * Web-only modal listing all G-key shortcuts.
 * Triggered by pressing '?' (the keyboard listener dispatches
 * 'guideone:show-shortcuts' custom event).
 *
 * Closes on:
 *   - Escape key
 *   - Click / tap on the backdrop
 *   - Click / tap on the X button
 *
 * On native iOS / Android this component renders null.
 *
 * Usage in root layout (mount unconditionally at root):
 *   <ShortcutsModal />
 */

import { useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { SHORTCUTS_LIST } from '@/lib/keyboardShortcuts';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ShortcutsModal() {
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<() => void>(() => setVisible(false));
  closeRef.current = () => setVisible(false);

  // No-op on native
  if (Platform.OS !== 'web') return null;

  // Listen for the custom event dispatched by the keyboard handler when '?' is pressed.
  // We use a standalone effect wrapper because the component itself can't use hooks
  // conditionally — the Platform.OS guard is evaluated at mount, and this is web-only.
  return <ShortcutsModalWeb visible={visible} setVisible={setVisible} />;
}

interface ShortcutsModalWebProps {
  visible: boolean;
  setVisible: (v: boolean) => void;
}

function ShortcutsModalWeb({ visible, setVisible }: ShortcutsModalWebProps) {
  useEffect(() => {
    const show = () => setVisible(true);
    window.addEventListener('guideone:show-shortcuts', show);
    return () => window.removeEventListener('guideone:show-shortcuts', show);
  }, [setVisible]);

  useEffect(() => {
    if (!visible) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVisible(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, setVisible]);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={() => setVisible(false)}
      accessibilityViewIsModal
    >
      {/* Backdrop */}
      <Pressable
        style={styles.backdrop}
        onPress={() => setVisible(false)}
        accessibilityLabel="단축키 도움말 닫기"
        accessibilityRole="button"
      >
        {/* Card — stop propagation so clicks inside don't close */}
        <Pressable
          style={styles.card}
          onPress={(e) => e.stopPropagation()}
          accessibilityLabel="키보드 단축키 도움말"
          accessibilityViewIsModal
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>키보드 단축키</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={() => setVisible(false)}
              accessibilityLabel="닫기"
              accessibilityRole="button"
            >
              <Text style={styles.closeBtnText}>✕</Text>
            </Pressable>
          </View>

          {/* G-key section label */}
          <View style={styles.sectionLabelRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>g</Text>
            </View>
            <Text style={styles.sectionLabel}>
              + 다음 키 조합으로 탭 이동 (1초 내에 입력)
            </Text>
          </View>

          {/* Shortcuts grid */}
          <ScrollView
            style={styles.listWrapper}
            showsVerticalScrollIndicator={false}
          >
            {SHORTCUTS_LIST.map((entry) => (
              <View key={entry.combo} style={styles.row}>
                {/* Keys display */}
                <View style={styles.keysCell}>
                  <View style={styles.key}>
                    <Text style={styles.keyText}>g</Text>
                  </View>
                  <Text style={styles.plus}> </Text>
                  <View style={styles.key}>
                    <Text style={styles.keyText}>{entry.hint}</Text>
                  </View>
                </View>
                {/* Label */}
                <Text style={styles.labelText}>{entry.label}</Text>
                {/* Route */}
                <Text style={styles.routeText} numberOfLines={1}>
                  {entry.route}
                </Text>
              </View>
            ))}

            {/* ? shortcut */}
            <View style={styles.row}>
              <View style={styles.keysCell}>
                <View style={styles.key}>
                  <Text style={styles.keyText}>?</Text>
                </View>
              </View>
              <Text style={styles.labelText}>이 도움말</Text>
              <Text style={styles.routeText}>—</Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              입력 필드 내에서는 단축키가 비활성화됩니다 · Escape 로 닫기
            </Text>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: 480,
    maxWidth: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '700',
  },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  badge: {
    backgroundColor: '#059669',
    borderRadius: 5,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 8,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
    fontFamily: 'monospace',
  },
  sectionLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  listWrapper: {
    maxHeight: 340,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  keysCell: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 80,
  },
  key: {
    backgroundColor: '#F3F4F6',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderBottomWidth: 2,
    paddingHorizontal: 7,
    paddingVertical: 3,
    minWidth: 24,
    alignItems: 'center',
  },
  keyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    fontFamily: 'monospace',
  },
  plus: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  labelText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
  },
  routeText: {
    fontSize: 11,
    color: '#9CA3AF',
    fontFamily: 'monospace',
    maxWidth: 140,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  footerText: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
  },
});
