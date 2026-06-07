/**
 * RecentCalcTiles — presentational "임상 계산기" 3-tile block.
 *
 * Extracted from app/(tabs)/index.tsx so HomeWidgetRenderer can place the
 * recent-calc block in the role's homeLayout order. Pure presentational:
 * reads only `lang`. Navigation is delegated via useRouter (the only side
 * effect, fired on tap). Tile data is the inline calc mock (Phase 2 swaps for
 * a real "recently used" repo source).
 *
 * SaMD-safe (F250): 명사형 only — calculator names + units, no action verbs.
 * Self-contained; the parent screen renders DisclaimerFooter.
 */

import { useRouter } from 'expo-router';
import {
  Activity,
  Calculator,
  ChevronRight,
  Ruler,
  Scale,
  type LucideIcon,
} from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Data (inline mock — unchanged from the original home screen)
// ---------------------------------------------------------------------------

interface CalcTile {
  readonly code: string;
  readonly emoji: string;
  readonly label: string;
  readonly sub: string;
  readonly Icon: LucideIcon;
}

const CALC_TILES: readonly CalcTile[] = [
  { code: 'bsa-mosteller', emoji: '🧮', label: 'BSA', sub: 'Mosteller', Icon: Ruler },
  { code: 'crcl_cg', emoji: '💊', label: 'CrCl', sub: 'Cockcroft-Gault', Icon: Activity },
  { code: 'meld_na', emoji: '🩸', label: 'MELD-Na', sub: '간이식 우선순위', Icon: Scale },
] as const;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface RecentCalcTilesProps {
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function RecentCalcTiles({ testID }: RecentCalcTilesProps) {
  const router = useRouter();
  const lang = useSettingsStore((s) => s.lang);

  return (
    <View testID={testID}>
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Calculator size={14} color="#7A8497" strokeWidth={2} />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
            {t(lang, 'home.section.calc')}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/calc')}
          accessibilityRole="link"
          className="active:opacity-60 flex-row items-center"
        >
          <Text className="text-accent-600 text-2xs font-bold">전체 13개</Text>
          <ChevronRight size={12} color="#059669" strokeWidth={2.6} />
        </Pressable>
      </View>
      <View className="flex-row gap-2">
        {CALC_TILES.map((c) => (
          <Pressable
            key={c.code}
            onPress={() => router.push(`/calc/${c.code}`)}
            accessibilityRole="button"
            accessibilityLabel={`${c.label} 계산기, ${c.sub}`}
            className="flex-1 bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 active:bg-bg-secondary dark:active:bg-bg-d-elevated shadow-sm"
          >
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-2xl">{c.emoji}</Text>
              <c.Icon size={14} color="#8B95A1" strokeWidth={2.2} />
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold tracking-tight">
              {c.label}
            </Text>
            <Text
              className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5"
              numberOfLines={1}
            >
              {c.sub}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
