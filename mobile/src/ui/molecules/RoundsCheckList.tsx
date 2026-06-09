/**
 * Round 114 — Rounds Mode: RoundsCheckList molecule
 *
 * Renders the 5-item patient checklist (vital/lab/image/plan/family) plus
 * optional custom items. Supports grid (2-col) and list (1-col) layout.
 *
 * Haptic feedback on toggle (light impact).
 * A11Y: accessibilityRole="checkbox", accessibilityState.checked per item.
 *
 * F250 compliant — labels use noun form only (확인/정리/면담 — no 권고/처방/시행).
 */

import * as Haptics from 'expo-haptics';
import {
  Activity,        // vital
  FlaskConical,    // lab
  Image,           // image
  ClipboardList,   // plan
  Users,           // family
  SquareCheck,
  Square,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import type { CheckListCategory, CheckListItem } from '@/features/rounds/types';
import { t } from '@/i18n/strings';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RoundsCheckListProps {
  patientId: string;
  items: CheckListItem[];
  onToggle: (itemId: string, checked: boolean) => void;
  onAddItem?: (label: string) => void;
  layout?: 'grid' | 'list';
}

// ---------------------------------------------------------------------------
// Category icon map
// ---------------------------------------------------------------------------

const CATEGORY_ICON: Record<CheckListCategory, typeof Activity> = {
  vital:  Activity,
  lab:    FlaskConical,
  image:  Image,
  plan:   ClipboardList,
  family: Users,
  custom: ClipboardList,
};

const CATEGORY_COLOR: Record<CheckListCategory, string> = {
  vital:  '#10B981', // emerald-500
  lab:    '#3B82F6', // blue-500
  image:  '#8B5CF6', // violet-500
  plan:   '#F59E0B', // amber-500
  family: '#EC4899', // pink-500
  custom: '#6B7280', // gray-500
};

// ---------------------------------------------------------------------------
// Single checklist item
// ---------------------------------------------------------------------------

interface CheckItemRowProps {
  item: CheckListItem;
  onToggle: (itemId: string, checked: boolean) => void;
  compact?: boolean;
  lang: Lang;
}

function CheckItemRow({ item, onToggle, compact = false, lang }: CheckItemRowProps) {
  const Icon = CATEGORY_ICON[item.category];
  const iconColor = CATEGORY_COLOR[item.category];

  async function handleToggle() {
    try { await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); } catch {}
    onToggle(item.id, !item.checked);
  }

  const a11yLabel = t(lang, 'roundscheck.a11y.item')
    .replace('{label}', item.labelKo)
    .replace('{state}', t(lang, item.checked ? 'roundscheck.state.done' : 'roundscheck.state.todo'))
    .replace('{action}', t(lang, item.checked ? 'roundscheck.action.undo' : 'roundscheck.action.done'));

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.checked }}
      accessibilityLabel={a11yLabel}
      className={`flex-row items-center ${compact ? 'py-2 px-3' : 'py-3 px-4'} active:bg-bg-secondary dark:active:bg-bg-d-secondary rounded-xl`}
    >
      {/* Checkbox icon */}
      {item.checked ? (
        <SquareCheck size={compact ? 18 : 22} color="#10B981" strokeWidth={2} />
      ) : (
        <Square size={compact ? 18 : 22} color="#9CA3AF" strokeWidth={1.8} />
      )}

      {/* Category icon */}
      <Icon
        size={compact ? 14 : 16}
        color={item.checked ? '#9CA3AF' : iconColor}
        strokeWidth={2}
        style={{ marginLeft: 8 }}
      />

      {/* Label */}
      <Text
        className={`ml-2 font-medium ${compact ? 'text-sm' : 'text-base'} ${
          item.checked
            ? 'text-fg-tertiary dark:text-fg-d-tertiary line-through'
            : 'text-fg-primary dark:text-fg-d-primary'
        }`}
        allowFontScaling
      >
        {item.labelKo}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function RoundsCheckList({
  items,
  onToggle,
  layout = 'list',
}: RoundsCheckListProps) {
  const lang = useSettingsStore((s) => s.lang);
  const doneCount = items.filter((i) => i.checked).length;

  if (layout === 'grid') {
    // 2-column grid for compact view
    const pairs: CheckListItem[][] = [];
    for (let i = 0; i < items.length; i += 2) {
      pairs.push(items.slice(i, i + 2));
    }

    return (
      <View>
        {/* Progress summary */}
        <View className="flex-row items-center justify-between px-4 py-2">
          <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary">
            {t(lang, 'roundscheck.header')}
          </Text>
          <Text className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            {doneCount}/{items.length}
          </Text>
        </View>

        {pairs.map((pair, pairIdx) => (
          <View key={pairIdx} className="flex-row">
            {pair.map((item) => (
              <View key={item.id} className="flex-1">
                <CheckItemRow item={item} onToggle={onToggle} compact lang={lang} />
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  }

  // List layout
  return (
    <View>
      {/* Progress summary */}
      <View className="flex-row items-center justify-between px-4 pt-3 pb-1">
        <Text className="text-sm font-semibold text-fg-secondary dark:text-fg-d-secondary">
          {t(lang, 'roundscheck.header')}
        </Text>
        <Text className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
          {doneCount}/{items.length}
        </Text>
      </View>

      {/* Progress bar */}
      <View className="mx-4 h-1 bg-bg-secondary dark:bg-bg-d-secondary rounded-full overflow-hidden mb-2">
        <View
          className="h-full bg-emerald-500 rounded-full"
          style={{ width: `${items.length > 0 ? (doneCount / items.length) * 100 : 0}%` }}
        />
      </View>

      {items.map((item) => (
        <CheckItemRow key={item.id} item={item} onToggle={onToggle} lang={lang} />
      ))}
    </View>
  );
}
