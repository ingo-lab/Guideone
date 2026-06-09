/**
 * ReactionBar — Round 44.
 *
 * 좋아요 ♥ / 도움됨 👍 / 글쎄요 🤔 / 신고 🚩
 * per-post or per-comment.
 *
 * Props:
 *  targetId  — postId or commentId
 *  compact   — true = show only heart + helpful inline (for feed cards)
 *
 * Usage:
 *  <ReactionBar targetId={note.id} />
 *  <ReactionBar targetId={comment.id} compact />
 */

import { Alert } from 'react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import {
  REACTION_META,
  useCommunityReactionsStore,
  type ReactionType,
} from '@/stores/communityReactions';
import { useSettingsStore } from '@/stores/settings';

interface Props {
  targetId: string;
  compact?: boolean;
}

const DISPLAY_ORDER: ReactionType[] = ['heart', 'helpful', 'hmm', 'report'];
const COMPACT_ORDER: ReactionType[] = ['heart', 'helpful'];

/** STRINGS key per reaction type — fixed UI chrome labels (not data). */
const LABEL_KEY: Record<ReactionType, string> = {
  heart: 'reactionbar.label.heart',
  helpful: 'reactionbar.label.helpful',
  hmm: 'reactionbar.label.hmm',
  report: 'reactionbar.label.report',
};

/**
 * Round 149 — reactivity bug fix.
 *
 * Before: subscribed to function references (`getCounts`, `hasReacted`).
 * Function refs are stable across store updates, so Zustand never triggered
 * re-renders. Users saw stale counts until they navigated away and back.
 *
 * After: subscribe to the data slices directly. Both `counts[targetId]` and
 * `myReactions` (Set ref) change on every toggle, so the component re-renders
 * immediately.
 */
const EMPTY_COUNTS = { heart: 0, helpful: 0, hmm: 0, report: 0 } as const;

export function ReactionBar({ targetId, compact = false }: Props) {
  const lang = useSettingsStore((s) => s.lang);
  const toggleReaction = useCommunityReactionsStore((s) => s.toggleReaction);
  const counts =
    useCommunityReactionsStore((s) => s.counts[targetId]) ?? EMPTY_COUNTS;
  const myReactions = useCommunityReactionsStore((s) => s.myReactions);

  const hasReacted = (type: ReactionType) =>
    myReactions.has(`${targetId}:${type}`);

  const order = compact ? COMPACT_ORDER : DISPLAY_ORDER;

  function handlePress(type: ReactionType) {
    if (type === 'report') {
      const alreadyReported = hasReacted('report');
      if (alreadyReported) {
        // Un-report
        toggleReaction(targetId, 'report');
        return;
      }
      Alert.alert(
        t(lang, 'reactionbar.alert.report.title'),
        t(lang, 'reactionbar.alert.report.body'),
        [
          { text: t(lang, 'reactionbar.alert.cancel'), style: 'cancel' },
          {
            text: t(lang, 'reactionbar.alert.confirm'),
            style: 'destructive',
            onPress: () => toggleReaction(targetId, 'report'),
          },
        ],
      );
      return;
    }
    toggleReaction(targetId, type);
  }

  return (
    <View className="flex-row items-center gap-1.5">
      {order.map((type) => {
        const meta = REACTION_META[type];
        const active = hasReacted(type);
        const count = counts[type];
        const label = t(lang, LABEL_KEY[type]);

        return (
          <Pressable
            key={type}
            onPress={() => handlePress(type)}
            className={`flex-row items-center px-2.5 py-1.5 rounded-full active:opacity-70 ${
              active
                ? type === 'report'
                  ? 'bg-rose-50 border border-rose-200'
                  : 'bg-bg-secondary border border-bg-tertiary'
                : 'bg-white border border-bg-tertiary'
            }`}
            accessibilityRole="button"
            accessibilityLabel={`${label}${active ? t(lang, 'reactionbar.a11y.selectedSuffix') : ''}`}
          >
            <Text
              className={`text-sm ${active ? meta.color : 'text-fg-tertiary'}`}
            >
              {meta.emoji}
            </Text>
            {count > 0 || active ? (
              <Text
                className={`text-2xs font-bold ml-1 tabular-nums ${
                  active ? meta.color : 'text-fg-tertiary'
                }`}
              >
                {count}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
