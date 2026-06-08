/**
 * UX02 — Command Palette (Linear/Raycast pattern)
 *
 * Opened by:
 *   - Cmd+K (Mac) / Ctrl+K (Windows/Linux) via keyboard listener
 *   - '/' key when not in an input field (via keyboard listener)
 *   - Long-press on Home tab (mobile native)
 *   - Custom event 'guideone:open-command-palette'
 *
 * Layout:
 *   Mobile  → full-screen bottom-sheet modal
 *   Web     → centered 640px-wide modal, backdrop-blurred
 *
 * Keyboard navigation (web only):
 *   ArrowUp / ArrowDown → move selection
 *   Enter               → navigate to selected result
 *   Escape              → close
 *
 * Results are grouped by type:
 *   가이드라인 | 카드 | 점수 | 계산기 | 북마크 | SR 카드 | 단축키
 *
 * Performance: useDeferredValue for debouncing, FlashList not needed
 * (max 12 results — ScrollView is fine).
 *
 * Accessibility:
 *   - TextInput has accessibilityLabel
 *   - Each result row has accessibilityRole="button" + accessibilityLabel
 *   - Modal has accessibilityViewIsModal
 */

import { useRouter } from 'expo-router';
import {
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  universalSearch,
  type UniversalResult,
  type UniversalResultType,
} from '@/features/search/universalSearch';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Type group metadata
// ---------------------------------------------------------------------------

/** Result-type category label (chrome) by current language. */
function typeLabel(lang: Lang, type: UniversalResultType): string {
  return t(lang, `cmdpalette.type.${type}`);
}

const TYPE_COLORS: Record<UniversalResultType, string> = {
  guideline: '#0F7575',
  card: '#0F7575',
  score: '#7C3AED',
  calc: '#2563EB',
  bookmark: '#D97706',
  note: '#059669',
  page: '#6B7280',
  shortcut: '#6B7280',
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<TextInput>(null);
  const isWeb = Platform.OS === 'web';

  // Reset state when opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      // Focus input after modal animation
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  // Compute results
  const results = useMemo(() => universalSearch(deferredQuery), [deferredQuery]);

  // Keep selection in bounds
  useEffect(() => {
    setSelectedIndex((prev) => Math.min(prev, Math.max(0, results.length - 1)));
  }, [results.length]);

  // Keyboard navigation (web only)
  useEffect(() => {
    if (!isWeb || !open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const result = results[selectedIndex];
        if (result) {
          handleSelect(result);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWeb, open, results, selectedIndex]);

  function handleSelect(result: UniversalResult) {
    onClose();
    setQuery('');
    Keyboard.dismiss();
    // Small delay so modal closes before navigation
    setTimeout(() => {
      router.push(result.href as never);
    }, 50);
  }

  // Group results by type for section headers
  const groupedResults = useMemo(() => {
    const groups: Array<{ type: UniversalResultType; label: string; items: UniversalResult[] }> = [];
    const seen = new Set<UniversalResultType>();

    for (const result of results) {
      if (!seen.has(result.type)) {
        seen.add(result.type);
        groups.push({ type: result.type, label: typeLabel(lang, result.type), items: [] });
      }
      groups[groups.length - 1].items.push(result);
    }

    return groups;
  }, [results, lang]);

  // Track flat index for keyboard selection highlight
  const flatResults = results;

  const content = (
    <View style={[styles.card, isWeb && styles.cardWeb]}>
      {/* Search input */}
      <View style={styles.inputRow}>
        <Text style={styles.inputIcon} accessibilityElementsHidden>
          🔍
        </Text>
        <TextInput
          ref={inputRef}
          value={query}
          onChangeText={(text) => {
            setQuery(text);
            setSelectedIndex(0);
          }}
          placeholder={t(lang, 'cmdpalette.placeholder')}
          placeholderTextColor="#9CA3AF"
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          accessibilityLabel={t(lang, 'cmdpalette.a11ySearch')}
          accessibilityHint={t(lang, 'cmdpalette.a11yHint')}
          onSubmitEditing={() => {
            const result = flatResults[selectedIndex];
            if (result) handleSelect(result);
          }}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            style={styles.clearBtn}
            accessibilityLabel={t(lang, 'cmdpalette.a11yClear')}
            accessibilityRole="button"
          >
            <Text style={styles.clearBtnText}>✕</Text>
          </Pressable>
        ) : (
          <View style={styles.kbdHint}>
            <Text style={styles.kbdHintText}>{isWeb ? 'Esc' : '×'}</Text>
          </View>
        )}
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Results */}
      <ScrollView
        style={styles.resultList}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {results.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyTitle}>
              {query.trim()
                ? t(lang, 'cmdpalette.emptyNoResults')
                : t(lang, 'cmdpalette.emptyPrompt')}
            </Text>
            <Text style={styles.emptySubtitle}>
              {query.trim()
                ? t(lang, 'cmdpalette.emptyTryOther')
                : t(lang, 'cmdpalette.emptyHint')}
            </Text>
            {isWeb && !query.trim() ? (
              <View style={styles.kbdTip}>
                <Text style={styles.kbdTipText}>Cmd+K</Text>
                <Text style={styles.kbdTipLabel}>{t(lang, 'cmdpalette.kbdOpen')}</Text>
                <Text style={styles.kbdTipText}>Esc</Text>
                <Text style={styles.kbdTipLabel}>{t(lang, 'cmdpalette.kbdClose')}</Text>
              </View>
            ) : null}
          </View>
        ) : (
          groupedResults.map((group) => (
            <View key={group.type}>
              {/* Section header */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionLabel}>{group.label}</Text>
              </View>

              {/* Result rows */}
              {group.items.map((result) => {
                const flatIdx = flatResults.indexOf(result);
                const isSelected = isWeb && flatIdx === selectedIndex;

                return (
                  <Pressable
                    key={result.id}
                    onPress={() => handleSelect(result)}
                    style={({ pressed }) => [
                      styles.resultRow,
                      isSelected && styles.resultRowSelected,
                      pressed && styles.resultRowPressed,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${result.title}${result.subtitle ? ', ' + result.subtitle : ''}, ${typeLabel(lang, result.type)}`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    {/* Icon */}
                    {result.icon ? (
                      <Text style={styles.resultIcon} accessibilityElementsHidden>
                        {result.icon}
                      </Text>
                    ) : (
                      <View style={styles.resultIconPlaceholder} />
                    )}

                    {/* Title + subtitle */}
                    <View style={styles.resultText}>
                      <Text style={styles.resultTitle} numberOfLines={1}>
                        {result.title}
                      </Text>
                      {result.subtitle ? (
                        <Text style={styles.resultSubtitle} numberOfLines={1}>
                          {result.subtitle}
                        </Text>
                      ) : null}
                    </View>

                    {/* Type badge */}
                    <View
                      style={[
                        styles.typeBadge,
                        { backgroundColor: TYPE_COLORS[result.type] + '18' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeBadgeText,
                          { color: TYPE_COLORS[result.type] },
                        ]}
                      >
                        {typeLabel(lang, result.type)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))
        )}

        {/* Footer spacer for safe area */}
        <View style={styles.footerSpacer} />
      </ScrollView>

      {/* Footer hint */}
      {isWeb && results.length > 0 ? (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {t(lang, 'cmdpalette.footerHints')}
          </Text>
        </View>
      ) : null}
    </View>
  );

  if (Platform.OS !== 'web') {
    // Native: full-screen modal with safe area
    return (
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={onClose}
        accessibilityViewIsModal
      >
        <Pressable
          style={styles.nativeBackdrop}
          onPress={onClose}
          accessibilityLabel={t(lang, 'cmdpalette.a11yClose')}
          accessibilityRole="button"
        >
          <Pressable
            style={styles.nativeSheet}
            onPress={(e) => e.stopPropagation()}
          >
            <SafeAreaView edges={['bottom']} style={styles.nativeSafeArea}>
              {/* Drag handle */}
              <View style={styles.dragHandle} />
              {content}
            </SafeAreaView>
          </Pressable>
        </Pressable>
      </Modal>
    );
  }

  // Web: centered modal with backdrop
  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <Pressable
        style={styles.webBackdrop}
        onPress={onClose}
        accessibilityLabel={t(lang, 'cmdpalette.a11yClose')}
        accessibilityRole="button"
      >
        <Pressable
          style={styles.webCenter}
          onPress={(e) => e.stopPropagation()}
          accessibilityLabel={t(lang, 'cmdpalette.a11yTitle')}
          accessibilityViewIsModal
        >
          {content}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  // Web backdrop
  webBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 80,
  },
  webCenter: {
    width: '100%',
    maxWidth: 640,
    marginHorizontal: 'auto',
  },

  // Native bottom-sheet backdrop
  nativeBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  nativeSheet: {
    maxHeight: '85%',
    backgroundColor: 'transparent',
  },
  nativeSafeArea: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    maxHeight: '100%',
  },
  dragHandle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    marginTop: 10,
    marginBottom: 4,
  },

  // Card (shared by web + native)
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 24,
  },
  cardWeb: {
    borderRadius: 16,
  },

  // Input row
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  inputIcon: {
    fontSize: 18,
    lineHeight: 22,
  },
  input: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    color: '#111827',
    padding: 0,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6B7280',
  },
  kbdHint: {
    backgroundColor: '#F3F4F6',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderBottomWidth: 2,
  },
  kbdHintText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#6B7280',
    fontFamily: 'monospace',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
  },

  // Results list
  resultList: {
    maxHeight: 480,
  },

  // Section header
  sectionHeader: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9CA3AF',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },

  // Result row
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  resultRowSelected: {
    backgroundColor: '#F3F4F6',
  },
  resultRowPressed: {
    backgroundColor: '#F3F4F6',
  },
  resultIcon: {
    fontSize: 20,
    lineHeight: 24,
    width: 28,
    textAlign: 'center',
  },
  resultIconPlaceholder: {
    width: 28,
  },
  resultText: {
    flex: 1,
    gap: 1,
  },
  resultTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  resultSubtitle: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '400',
  },
  typeBadge: {
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
    gap: 6,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
  kbdTip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  kbdTipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    fontFamily: 'monospace',
  },
  kbdTipLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },

  // Footer (web nav hints)
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F9FAFB',
  },
  footerText: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    fontFamily: 'monospace',
  },

  footerSpacer: {
    height: 8,
  },
});
