/**
 * StoryCarousel — Round 44.
 *
 * 갤러리 상단 24h 스토리 carousel.
 * 만료된 스토리는 자동 필터링.
 * tap → 해당 포스트 상세 이동.
 *
 * Usage:
 *  <StoryCarousel onAddStory={() => router.push('/community/story-compose')} />
 */

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Clock, Plus } from 'lucide-react-native';
import { useMemo } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useUserPostsStore } from '@/stores/userPosts';
import type { UserPost } from '@/stores/userPosts';
import { useCommunityReactionsStore } from '@/stores/communityReactions';

interface Props {
  onAddStory?: () => void;
}

const AVATAR_SIZE = 64;

export function StoryCarousel({ onAddStory }: Props) {
  const router = useRouter();
  const userPosts = useUserPostsStore((s) => s.posts);
  const isHidden = useCommunityReactionsStore((s) => s.isHidden);

  const stories = useMemo<UserPost[]>(() => {
    const now = Date.now();
    return Object.values(userPosts)
      .filter((p) => {
        if (!p.isStory) return false;
        if (isHidden(p.id)) return false;
        // Only show non-expired stories
        if (p.expiresAt && new Date(p.expiresAt).getTime() < now) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [userPosts, isHidden]);

  if (stories.length === 0 && !onAddStory) return null;

  return (
    <View className="mb-3">
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={stories}
        keyExtractor={(s) => s.id}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}
        ListHeaderComponent={
          onAddStory ? (
            <Pressable
              onPress={onAddStory}
              className="items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="24h 스토리 작성"
            >
              <View
                style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
                className="rounded-full bg-brand-50 border-2 border-dashed border-brand-300 items-center justify-center"
              >
                <Plus size={24} color="#0F7575" strokeWidth={2.5} />
              </View>
              <Text className="text-fg-tertiary text-2xs mt-1.5 text-center" numberOfLines={1}>
                내 스토리
              </Text>
            </Pressable>
          ) : null
        }
        renderItem={({ item }) => {
          const expiresAt = item.expiresAt ? new Date(item.expiresAt) : null;
          const remainingMs = expiresAt ? expiresAt.getTime() - Date.now() : null;
          const remainingH =
            remainingMs !== null ? Math.max(0, Math.ceil(remainingMs / (60 * 60 * 1000))) : null;

          const hasImage = (item.imageUris?.length ?? 0) > 0;
          const firstImage = hasImage ? item.imageUris![0] : null;

          return (
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/community/[id]',
                  params: { id: item.id },
                })
              }
              className="items-center active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel={`스토리: ${item.bodyKo.slice(0, 20)}`}
            >
              <View
                style={{ width: AVATAR_SIZE + 4, height: AVATAR_SIZE + 4 }}
                className="rounded-full border-2 border-brand-400 items-center justify-center"
              >
                {firstImage ? (
                  <Image
                    source={{ uri: firstImage }}
                    style={{ width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: AVATAR_SIZE / 2 }}
                    contentFit="cover"
                  />
                ) : (
                  <View
                    style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
                    className="rounded-full bg-brand-100 items-center justify-center"
                  >
                    <Text className="text-2xl">
                      {item.isStory ? '💬' : '📝'}
                    </Text>
                  </View>
                )}
              </View>
              <View className="flex-row items-center mt-1.5">
                {remainingH !== null && remainingH <= 4 ? (
                  <Clock size={9} color="#E11D48" strokeWidth={2.2} />
                ) : null}
                <Text
                  className={`text-2xs mt-0.5 text-center ${
                    remainingH !== null && remainingH <= 4
                      ? 'text-rose-500 font-bold'
                      : 'text-fg-tertiary'
                  }`}
                  numberOfLines={1}
                  style={{ maxWidth: AVATAR_SIZE + 4 }}
                >
                  {remainingH !== null ? `${remainingH}h` : '24h'}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
