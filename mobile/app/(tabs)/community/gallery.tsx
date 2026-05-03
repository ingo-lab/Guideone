/**
 * Community Gallery — Round 44.
 *
 * 인스타그램 스타일 이미지 grid (3-col mobile / 5-col wide).
 * 이미지 첨부된 포스트만 표시. tap → detail.
 *
 * Phase 0: device-local images only (file:// URI).
 * Phase 1: Supabase Storage CDN + lazy-load.
 *
 * Client component — uses local store state.
 */

import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { ChevronLeft, ImageOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { PostCategory } from '@/data/communityCategories';
import { CATEGORY_META, IMAGE_CATEGORIES } from '@/data/communityCategories';
import { useCommunityReactionsStore } from '@/stores/communityReactions';
import { useUserPostsStore } from '@/stores/userPosts';
import type { UserPost } from '@/stores/userPosts';

const GRID_GAP = 2;

interface GalleryItem {
  id: string;
  uri: string;
  post: UserPost;
}

export default function GalleryScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;
  const numCols = isWide ? 5 : 3;
  const cellSize = (width - GRID_GAP * (numCols + 1)) / numCols;

  const [activeCat, setActiveCat] = useState<PostCategory | 'all'>('all');

  const userPosts = useUserPostsStore((s) => s.posts);
  const isHidden = useCommunityReactionsStore((s) => s.isHidden);

  const items = useMemo<GalleryItem[]>(() => {
    const now = Date.now();
    return Object.values(userPosts)
      .filter((p) => {
        if (isHidden(p.id)) return false;
        if (!p.imageUris || p.imageUris.length === 0) return false;
        // Expired stories hidden
        if (p.expiresAt && new Date(p.expiresAt).getTime() < now) return false;
        if (activeCat !== 'all') {
          const cat = p.category ?? (p.postType === 'board' ? 'board' : 'note');
          if (cat !== activeCat) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .flatMap((p) =>
        (p.imageUris ?? []).map((uri, idx) => ({
          id: `${p.id}_img${idx}`,
          uri,
          post: p,
        })),
      );
  }, [userPosts, activeCat, isHidden]);

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3">
          <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <Text className="text-fg-primary text-base font-extrabold ml-1">사진 갤러리</Text>
        </View>

        {/* Category filter strip */}
        <View className="mb-2">
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={['all' as const, ...IMAGE_CATEGORIES]}
            keyExtractor={(c) => c}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            renderItem={({ item: cat }) => {
              const isActive = activeCat === cat;
              const meta = cat === 'all' ? null : CATEGORY_META[cat];
              return (
                <Pressable
                  onPress={() => setActiveCat(cat)}
                  className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                    isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  {meta ? (
                    <Text className="text-base mr-1.5">{meta.emoji}</Text>
                  ) : null}
                  <Text
                    className={`text-2xs font-extrabold ${
                      isActive ? 'text-white' : 'text-fg-secondary'
                    }`}
                  >
                    {meta ? meta.labelKo : '전체'}
                  </Text>
                </Pressable>
              );
            }}
          />
        </View>

        {/* Count line */}
        <Text className="px-5 text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
          {items.length}장
        </Text>

        {/* Grid */}
        {items.length === 0 ? (
          <View className="flex-1 items-center justify-center px-10">
            <ImageOff size={40} color="#C5CBD5" strokeWidth={1.5} />
            <Text className="text-fg-tertiary text-sm mt-4 text-center leading-5">
              이미지가 있는 게시물이 없어요.{'\n'}사례 공유나 자유게시판에 사진을 올려보세요.
            </Text>
          </View>
        ) : (
          <FlatList
            data={items}
            numColumns={numCols}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ gap: GRID_GAP, paddingHorizontal: GRID_GAP }}
            columnWrapperStyle={{ gap: GRID_GAP }}
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/community/[id]',
                    params: { id: item.post.id },
                  })
                }
                style={{ width: cellSize, height: cellSize }}
                className="overflow-hidden active:opacity-80"
                accessibilityRole="button"
                accessibilityLabel={`게시물 보기: ${item.post.bodyKo.slice(0, 30)}`}
              >
                <Image
                  source={{ uri: item.uri }}
                  style={{ width: cellSize, height: cellSize }}
                  contentFit="cover"
                  transition={200}
                />
                {/* Multi-image indicator */}
                {(item.post.imageUris?.length ?? 0) > 1 && item.id.endsWith('_img0') ? (
                  <View className="absolute top-1.5 right-1.5 bg-black/60 rounded-full px-1.5 py-0.5">
                    <Text className="text-white text-2xs font-bold">
                      {item.post.imageUris!.length}
                    </Text>
                  </View>
                ) : null}
                {/* Story badge */}
                {item.post.isStory ? (
                  <View className="absolute bottom-1.5 left-1.5 bg-brand-500/80 rounded-full px-1.5 py-0.5">
                    <Text className="text-white text-2xs font-bold">24h</Text>
                  </View>
                ) : null}
              </Pressable>
            )}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
