/**
 * 해시태그 필터 뷰 — Round 44.
 *
 * /community/tag/[tag] — 해당 태그를 포함하는 모든 게시물 목록.
 * 시드 + 사용자 작성 포스트 통합.
 *
 * Client component.
 */

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Hash } from 'lucide-react-native';
import { useMemo } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  COMMUNITY_NOTES,
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
  type CommunityNote,
} from '@/data/communityNotes';
import { useCommunityReactionsStore } from '@/stores/communityReactions';
import { useUserPostsStore } from '@/stores/userPosts';
import type { UserPost } from '@/stores/userPosts';
import { extractHashtags } from '@/lib/hashtags';

type SearchResult = CommunityNote | UserPost;

export default function HashtagFilterScreen() {
  const router = useRouter();
  const { tag } = useLocalSearchParams<{ tag: string }>();
  const userPosts = useUserPostsStore((s) => s.posts);
  const isHidden = useCommunityReactionsStore((s) => s.isHidden);

  const results = useMemo<SearchResult[]>(() => {
    if (!tag) return [];
    const lowerTag = tag.toLowerCase();
    const now = Date.now();

    const seedMatches: CommunityNote[] = COMMUNITY_NOTES.filter((n) => {
      if (isHidden(n.id)) return false;
      const tags = extractHashtags(n.bodyKo).map((t) => t.toLowerCase());
      return tags.includes(lowerTag);
    });

    const userMatches: UserPost[] = Object.values(userPosts).filter((p) => {
      if (isHidden(p.id)) return false;
      if (p.expiresAt && new Date(p.expiresAt).getTime() < now) return false;
      const tags = [
        ...(p.hashtags ?? []).map((t) => t.toLowerCase()),
        ...extractHashtags(p.bodyKo).map((t) => t.toLowerCase()),
      ];
      return tags.includes(lowerTag);
    });

    return [...seedMatches, ...userMatches].sort(
      (a, b) => b.upvotes - a.upvotes,
    );
  }, [tag, userPosts, isHidden]);

  function renderItem({ item, index }: { item: SearchResult; index: number }) {
    const kind = KIND_META[item.kind];
    const cat = HOSPITAL_CATEGORIES[item.hospitalCategory];
    const isLast = index === results.length - 1;

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/(tabs)/community/[id]',
            params: { id: item.id },
          })
        }
        className={`px-4 py-3.5 active:bg-bg-secondary ${
          !isLast ? 'border-b border-bg-tertiary' : ''
        }`}
        accessibilityRole="button"
      >
        <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
          <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
            <Text className="text-2xs font-extrabold">
              {kind.emoji} {kind.labelKo}
            </Text>
          </View>
          <Text className="text-fg-tertiary text-2xs">
            {cat.emoji} {cat.labelKo}
          </Text>
          <Text className="text-fg-tertiary text-2xs">·</Text>
          <Text className="text-fg-tertiary text-2xs">
            {SEGMENT_LABELS[item.segment]}
          </Text>
        </View>
        <Text className="text-fg-primary text-sm leading-5 mb-2" numberOfLines={3}>
          {item.bodyKo}
        </Text>
        <View className="flex-row items-center justify-between">
          <Text className="text-accent-600 text-2xs font-extrabold tabular-nums">
            ▲ {item.upvotes}
          </Text>
          <ChevronRight size={12} color="#C5CBD5" strokeWidth={2} />
        </View>
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Hash size={16} color="#0F7575" strokeWidth={2.4} className="ml-1" />
          <Text className="text-fg-primary text-base font-extrabold ml-1">
            {tag}
          </Text>
          <Text className="text-fg-tertiary text-sm ml-2 tabular-nums">
            {results.length}건
          </Text>
        </View>

        {results.length === 0 ? (
          <View className="flex-1 items-center justify-center px-10">
            <Hash size={36} color="#C5CBD5" strokeWidth={1.5} />
            <Text className="text-fg-tertiary text-sm mt-4 text-center">
              #{tag} 태그 게시물이 없어요.
            </Text>
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            className="bg-white border border-bg-tertiary mx-4 rounded-2xl overflow-hidden shadow-sm"
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
