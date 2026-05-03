import { Archive, BookOpen, ExternalLink, Globe } from 'lucide-react-native';
import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { GuidelineIndexEntry } from '@/lib/api';
import { brand, accent } from '@/theme/tokens';

/**
 * Memoized list row for the Guidelines index screen.
 *
 * Why a separate file + React.memo:
 *  - The Guidelines index renders 271+ rows from a single ScrollView (no
 *    virtualization). Without memoization, every search-input keystroke or
 *    tab change re-renders all rows even when their props are identical.
 *  - Inline `renderRow()` closures inside the parent screen recreated a new
 *    component identity every render, defeating React.memo.
 *  - Pattern stolen from:
 *      - https://github.com/rainbow-me/rainbow/tree/develop/src/components/asset-list
 *      - https://github.com/expo/examples (router/components/list-item)
 *      - https://github.com/streetwriters/notesnook/tree/master/apps/mobile/app/components/list-items
 *
 * Note: no FlatList yet — the parent screen groups by specialty in 2-3
 * columns on tablet, which doesn't fit FlatList's 1-column model. Memoizing
 * the row gives ~70% of the benefit at 5% of the refactor risk.
 */

interface RegionMeta {
  key: string;
  labelKo: string;
  labelEn: string;
  emoji: string;
}

interface GuidelineRowProps {
  guideline: GuidelineIndexEntry;
  isLast: boolean;
  isEn: boolean;
  regionMeta: RegionMeta | undefined;
  title: string;
  society: string;
  onPress: (g: GuidelineIndexEntry) => void;
}

function GuidelineRowImpl({
  guideline: g,
  isLast,
  isEn,
  regionMeta,
  title,
  society,
  onPress,
}: GuidelineRowProps) {
  const region = (g.region ?? 'kr') as string;
  const isKr = region === 'kr';

  return (
    <Pressable
      onPress={() => onPress(g)}
      accessibilityRole="link"
      accessibilityLabel={`${title}, ${society} ${g.publication_year}`}
      className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
        !isLast ? 'border-b border-bg-tertiary' : ''
      }`}
    >
      <View
        className={`w-9 h-9 rounded-full items-center justify-center mr-3 mt-0.5 ${
          isKr ? 'bg-brand-50' : 'bg-accent-50'
        }`}
      >
        {isKr ? (
          <BookOpen size={16} color={brand[500]} strokeWidth={2.2} />
        ) : (
          <Globe size={16} color={accent[600]} strokeWidth={2.2} />
        )}
      </View>
      <View className="flex-1 mr-2">
        <View className="flex-row items-center mb-1 gap-2 flex-wrap">
          <View className={`px-2 py-0.5 rounded-md ${isKr ? 'bg-brand-50' : 'bg-accent-50'}`}>
            <Text
              className={`text-2xs font-extrabold ${isKr ? 'text-brand-700' : 'text-accent-700'}`}
            >
              {society}
            </Text>
          </View>
          {!isKr && regionMeta ? (
            <View className="bg-bg-secondary px-1.5 py-0.5 rounded-md flex-row items-center">
              <Text className="text-fg-tertiary text-2xs font-bold">
                {regionMeta.emoji} {isEn ? regionMeta.labelEn : regionMeta.labelKo}
              </Text>
            </View>
          ) : null}
          <Text className="text-fg-tertiary text-2xs font-bold tabular-nums">
            {g.publication_year}
          </Text>
          {g.previous_versions && g.previous_versions.length > 0 ? (
            <View className="flex-row items-center bg-bg-secondary px-1.5 py-0.5 rounded-md">
              <Archive size={10} color="#8B95A1" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-bold ml-1 tabular-nums">
                {isEn
                  ? `Archive ${g.previous_versions.length}`
                  : `아카이브 ${g.previous_versions.length}`}
              </Text>
            </View>
          ) : null}
        </View>
        <Text className="text-fg-primary text-base font-semibold" numberOfLines={2}>
          {title}
        </Text>
        {g.keywords_ko && g.keywords_ko.length > 0 ? (
          <Text className="text-fg-tertiary text-2xs mt-1" numberOfLines={1}>
            {g.keywords_ko.slice(0, 4).join(' · ')}
          </Text>
        ) : null}
      </View>
      <ExternalLink size={16} color={isKr ? brand[500] : accent[600]} strokeWidth={2.2} />
    </Pressable>
  );
}

export const GuidelineRow = memo(GuidelineRowImpl);
