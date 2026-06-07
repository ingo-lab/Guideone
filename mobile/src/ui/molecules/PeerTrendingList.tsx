/**
 * PeerTrendingList — presentational "동료들이 많이 본" list.
 *
 * Extracted from app/(tabs)/index.tsx so HomeWidgetRenderer can place the
 * peer-trending block in the role's homeLayout order. Pure presentational:
 * no store reads beyond `lang`, no side effects. Data is the inline
 * PEER_TRENDING mock (Phase 2 swaps for a real repo source).
 *
 * SaMD-safe (F250): 명사형 only — titles are guideline names, no action verbs.
 * Self-contained; the parent screen renders DisclaimerFooter.
 */

import { Eye, Sparkles } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Data (inline mock — unchanged from the original home screen)
// ---------------------------------------------------------------------------

const PEER_TRENDING = [
  { rank: 1, title: 'STEMI 재관류 결정', count: 142, society: 'ESC 2023', tag: 'Class I' },
  { rank: 2, title: '흉통 환자 초기 평가', count: 98, society: '대한심장학회 2024', tag: 'Class I' },
  { rank: 3, title: 'qSOFA · 패혈증 선별', count: 76, society: 'SCCM 2021', tag: 'Class IIa' },
  { rank: 4, title: 'Wells score · DVT', count: 64, society: 'AHA 2020', tag: '점수' },
] as const;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PeerTrendingListProps {
  testID?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PeerTrendingList({ testID }: PeerTrendingListProps) {
  const lang = useSettingsStore((s) => s.lang);

  return (
    <View testID={testID}>
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Sparkles size={14} color="#7A8497" strokeWidth={2} />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
            {t(lang, 'home.section.peer')}
          </Text>
        </View>
        <Pressable className="active:opacity-60">
          <Text className="text-accent-600 text-2xs font-bold">{t(lang, 'home.cta.viewAll')}</Text>
        </Pressable>
      </View>

      <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
        {PEER_TRENDING.map((item, i) => (
          <Pressable
            key={item.rank}
            className={`px-4 py-3.5 flex-row items-center active:bg-bg-secondary dark:active:bg-bg-d-elevated ${
              i < PEER_TRENDING.length - 1
                ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary'
                : ''
            }`}
          >
            <Text className="text-accent-600 text-base font-extrabold w-7">{item.rank}</Text>
            <View className="flex-1 mr-2">
              <Text
                className="text-fg-primary dark:text-fg-d-primary text-base font-semibold"
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-0.5">
                {item.society} · {item.tag}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Eye size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs ml-1 tabular-nums">
                {item.count}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
