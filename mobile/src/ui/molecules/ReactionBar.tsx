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

import {
  REACTION_META,
  useCommunityReactionsStore,
  type ReactionType,
} from '@/stores/communityReactions';

interface Props {
  targetId: string;
  compact?: boolean;
}

const DISPLAY_ORDER: ReactionType[] = ['heart', 'helpful', 'hmm', 'report'];
const COMPACT_ORDER: ReactionType[] = ['heart', 'helpful'];

export function ReactionBar({ targetId, compact = false }: Props) {
  const toggleReaction = useCommunityReactionsStore((s) => s.toggleReaction);
  const getCounts = useCommunityReactionsStore((s) => s.getCounts);
  const hasReacted = useCommunityReactionsStore((s) => s.hasReacted);

  const counts = getCounts(targetId);
  const order = compact ? COMPACT_ORDER : DISPLAY_ORDER;

  function handlePress(type: ReactionType) {
    if (type === 'report') {
      const alreadyReported = hasReacted(targetId, 'report');
      if (alreadyReported) {
        // Un-report
        toggleReaction(targetId, 'report');
        return;
      }
      Alert.alert(
        '게시물 신고',
        '이 게시물을 신고하면 숨김 처리되고 검토 대기열에 올라갑니다.',
        [
          { text: '취소', style: 'cancel' },
          {
            text: '신고',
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
        const active = hasReacted(targetId, type);
        const count = counts[type];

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
            accessibilityLabel={`${meta.labelKo}${active ? ' (선택됨)' : ''}`}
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
