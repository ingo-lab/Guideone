/**
 * SiblingSheet — Pattern B comparison entry point.
 *
 * Server component: no — Pressable interactivity + modal state.
 * Client boundary: yes.
 *
 * Renders a bottom sheet listing up to 5 sibling guideline candidates
 * (computed by findSiblings). User can tap 1 or 2 entries to add to their
 * comparison set, then tap "비교 보기" to navigate to /compare.
 *
 * The sheet uses a full-screen modal overlay (not a native BottomSheet
 * dependency) so it works on both web and native without extra packages.
 *
 * Props:
 *   currentId       The guideline currently being viewed.
 *   siblings        Pre-computed sibling candidates from findSiblings().
 *   isVisible       Whether the sheet is open.
 *   onClose         Called when the user dismisses the sheet.
 *   onCompare       Called with [currentId, ...picks] when user confirms.
 *
 * A11y:
 *   - Modal: accessibilityViewIsModal, aria-modal on web.
 *   - Close button: accessibilityLabel="비교 시트 닫기".
 *   - List items: accessibilityRole="checkbox" + accessibilityState.checked.
 *
 * Example:
 *   <SiblingSheet
 *     currentId="C01"
 *     siblings={findSiblings(c01, allGuidelines)}
 *     isVisible={sheetOpen}
 *     onClose={() => setSheetOpen(false)}
 *     onCompare={(ids) => router.push(buildCompareUrl(ids))}
 *   />
 */

import { useCallback } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { X, GitCompareArrows } from 'lucide-react-native';
import { useState } from 'react';

import { t } from '@/i18n/strings';
import type { GuidelineIndexEntry } from '@/lib/api';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface SiblingSheetProps {
  currentId: string;
  /** Up to 5 sibling candidates from findSiblings(). */
  siblings: GuidelineIndexEntry[];
  isVisible: boolean;
  onClose: () => void;
  /** Called with [currentId, ...picked]. Caller handles routing. */
  onCompare: (ids: string[]) => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const REGION_EMOJI: Record<string, string> = {
  kr: '🇰🇷',
  us: '🇺🇸',
  eu: '🇪🇺',
  jp: '🇯🇵',
  global: '🌍',
};

// ---------------------------------------------------------------------------
// SiblingRow
// ---------------------------------------------------------------------------

function SiblingRow({
  guideline,
  isSelected,
  onToggle,
  isLast,
  lang,
}: {
  guideline: GuidelineIndexEntry;
  isSelected: boolean;
  onToggle: () => void;
  isLast: boolean;
  lang: Lang;
}) {
  const emoji = REGION_EMOJI[guideline.region ?? 'global'] ?? '🌍';
  const isKr = guideline.region === 'kr';

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: isSelected }}
      accessibilityLabel={t(lang, 'siblingsheet.a11yRow')
        .replace('{society}', guideline.society.name_ko)
        .replace('{version}', guideline.version)
        .replace(
          '{state}',
          isSelected
            ? t(lang, 'siblingsheet.a11yRowSelected')
            : t(lang, 'siblingsheet.a11yRowUnselected'),
        )}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: isSelected
          ? '#E6F4F4'
          : pressed
          ? '#F9FAFB'
          : '#FFFFFF',
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: '#F1F5F9',
      })}
    >
      {/* Society badge */}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: isKr ? '#E6F4F4' : '#F5F3FF',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
          flexShrink: 0,
        }}
      >
        <Text style={{ fontSize: 18 }}>{emoji}</Text>
      </View>

      {/* Labels */}
      <View style={{ flex: 1, marginRight: 10 }}>
        <Text style={{ color: '#1F2937', fontSize: 13, fontWeight: '700', lineHeight: 18 }} numberOfLines={2}>
          {guideline.title_ko}
        </Text>
        <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 1 }}>
          {guideline.society.name_ko} · {guideline.version}
        </Text>
        {guideline.icd10_codes && guideline.icd10_codes.length > 0 ? (
          <Text style={{ color: '#9CA3AF', fontSize: 10, marginTop: 2, fontFamily: 'monospace' }}>
            {guideline.icd10_codes.slice(0, 3).join(' · ')}
          </Text>
        ) : null}
      </View>

      {/* Checkbox indicator */}
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: isSelected ? '#0F7575' : '#D1D5DB',
          backgroundColor: isSelected ? '#0F7575' : '#FFFFFF',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        {isSelected ? (
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', lineHeight: 16 }}>✓</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * SiblingSheet
 *
 * Bottom sheet listing comparison candidates with multi-select (max 2 picks).
 * Current guideline is always included automatically.
 */
export function SiblingSheet({
  currentId,
  siblings,
  isVisible,
  onClose,
  onCompare,
}: SiblingSheetProps) {
  const lang = useSettingsStore((s) => s.lang);
  const [picks, setPicks] = useState<Set<string>>(new Set());

  const togglePick = useCallback((id: string) => {
    setPicks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else if (next.size < 2) {
        // max 2 picks + current = max 3 total
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleCompare = useCallback(() => {
    const ids = [currentId, ...Array.from(picks)];
    onCompare(ids);
    setPicks(new Set());
    onClose();
  }, [currentId, picks, onCompare, onClose]);

  const handleClose = useCallback(() => {
    setPicks(new Set());
    onClose();
  }, [onClose]);

  if (siblings.length === 0 && !isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      // reason: RN Modal doesn't have aria-modal directly, accessibilityViewIsModal handles it
    >
      {/* Backdrop */}
      <Pressable
        style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }}
        onPress={handleClose}
        accessibilityRole="button"
        accessibilityLabel={t(lang, 'siblingsheet.a11yClose')}
      />

      {/* Sheet */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#FFFFFF',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          paddingBottom: 34,
          maxHeight: '80%',
        }}
        // reason: accessibilityViewIsModal is a valid RN prop for modal accessibility
        accessibilityViewIsModal
      >
        {/* Handle */}
        <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 4 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB' }} />
        </View>

        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
          <GitCompareArrows size={16} color="#0F7575" strokeWidth={2.4} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ color: '#1F2937', fontSize: 15, fontWeight: '800' }}>
              {t(lang, 'siblingsheet.title')}
            </Text>
            <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 1 }}>
              {t(lang, 'siblingsheet.subtitle')}
            </Text>
          </View>
          <Pressable
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'siblingsheet.a11yClose')}
            style={({ pressed }) => ({
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: pressed ? '#F3F4F6' : '#F9FAFB',
              alignItems: 'center',
              justifyContent: 'center',
            })}
          >
            <X size={16} color="#6B7280" strokeWidth={2.4} />
          </Pressable>
        </View>

        {/* Pick counter */}
        {picks.size > 0 ? (
          <View style={{ paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#F0FAFA' }}>
            <Text style={{ color: '#0F7575', fontSize: 11, fontWeight: '700' }}>
              {t(lang, 'siblingsheet.pickCounter')
                .replace('{count}', String(picks.size))
                .replace('{total}', String(picks.size + 1))}
            </Text>
          </View>
        ) : null}

        {/* Sibling list */}
        {siblings.length === 0 ? (
          <View style={{ padding: 32, alignItems: 'center' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 13, textAlign: 'center', lineHeight: 20 }}>
              {t(lang, 'siblingsheet.empty')}
            </Text>
          </View>
        ) : (
          <ScrollView showsVerticalScrollIndicator={false}>
            {siblings.map((sibling, i) => (
              <SiblingRow
                key={sibling.id}
                guideline={sibling}
                isSelected={picks.has(sibling.id)}
                onToggle={() => togglePick(sibling.id)}
                isLast={i === siblings.length - 1}
                lang={lang}
              />
            ))}
          </ScrollView>
        )}

        {/* CTA */}
        <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
          <Pressable
            onPress={handleCompare}
            disabled={picks.size === 0}
            accessibilityRole="button"
            accessibilityLabel={
              picks.size > 0
                ? t(lang, 'siblingsheet.ctaCount').replace('{total}', String(picks.size + 1))
                : t(lang, 'siblingsheet.ctaEmpty')
            }
            style={({ pressed }) => ({
              backgroundColor: picks.size === 0 ? '#D1D5DB' : pressed ? '#0A5F5F' : '#0F7575',
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
              gap: 8,
            })}
          >
            <GitCompareArrows size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '800' }}>
              {picks.size === 0
                ? t(lang, 'siblingsheet.ctaEmpty')
                : t(lang, 'siblingsheet.ctaCount').replace('{total}', String(picks.size + 1))}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
