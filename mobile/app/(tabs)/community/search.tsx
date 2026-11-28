/**
 * 커뮤니티 검색 — Round 44.
 *
 * 본문 + 해시태그 + 카테고리 검색.
 * 시드 COMMUNITY_NOTES + 사용자 작성 포스트 통합 검색.
 *
 * Client component.
 */

import { Stack, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Hash,
  Search,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CATEGORY_META } from '@/data/communityCategories';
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
import { topHashtags } from '@/lib/hashtags';

type SearchResult = CommunityNote | UserPost;

function isUserPost(p: SearchResult): p is UserPost {
  return '_userPost' in p && p._userPost === true;
}

export default function CommunitySearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const userPosts = useUserPostsStore((s) => s.posts);
  const isHidden = useCommunityReactionsStore((s) => s.isHidden);

  // Top hashtags from all posts (seed + user)
  const allBodies = useMemo(() => {
    const seedBodies = COMMUNITY_NOTES.map((n) => n.bodyKo);
    const userBodies = Object.values(userPosts).map((p) => p.bodyKo);
    return [...seedBodies, ...userBodies];
  }, [userPosts]);

  const hotTags = useMemo(() => topHashtags(allBodies, 5), [allBodies]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const now = Date.now();

    const seedMatches: CommunityNote[] = COMMUNITY_NOTES.filter((n) => {
      if (isHidden(n.id)) return false;
      const hay = [
        n.bodyKo,
        n.department,
        HOSPITAL_CATEGORIES[n.hospitalCategory]?.labelKo,
        KIND_META[n.kind]?.labelKo,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const userMatches: UserPost[] = Object.values(userPosts).filter((p) => {
      if (isHidden(p.id)) return false;
      if (p.expiresAt && new Date(p.expiresAt).getTime() < now) return false;
      const catLabel = p.category ? CATEGORY_META[p.category]?.labelKo : '';
      const hay = [
        p.bodyKo,
        p.title,
        p.department,
        p.hashtags?.join(' '),
        catLabel,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    return [...seedMatches, ...userMatches].sort(
      (a, b) => b.upvotes - a.upvotes,
    );
  }, [query, userPosts, isHidden]);

  function onTagPress(tag: string) {
    setQuery(`#${tag}`);
  }

  function renderItem({ item }: { item: SearchResult }) {
    const kind = KIND_META[item.kind];
    const cat = HOSPITAL_CATEGORIES[item.hospitalCategory];
    const isUser = isUserPost(item);
    const catMeta = isUser && item.category ? CATEGORY_META[item.category] : null;

    return (
      <Pressable
        onPress={() =>
          router.push({
            pathname: '/(tabs)/community/[id]',
            params: { id: item.id },
          })
        }
        className="px-4 py-3.5 bg-white border-b border-bg-tertiary active:bg-bg-secondary"
        accessibilityRole="button"
      >
        <View className="flex-row items-center gap-1.5 mb-1.5 flex-wrap">
          <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
            <Text className="text-2xs font-extrabold">
              {kind.emoji} {kind.labelKo}
            </Text>
          </View>
          {catMeta ? (
            <View
              className={`px-2 py-0.5 rounded-md ${catMeta.badgeColor} border ${catMeta.borderColor}`}
            >
              <Text className={`text-2xs font-extrabold ${catMeta.textColor}`}>
                {catMeta.emoji} {catMeta.labelKo}
              </Text>
            </View>
          ) : null}
          <Text className="text-fg-tertiary text-2xs">
            {cat.emoji} {cat.labelKo}
          </Text>
          <Text className="text-fg-tertiary text-2xs">·</Text>
          <Text className="text-fg-tertiary text-2xs">
            {SEGMENT_LABELS[item.segment]}
            {item.department ? ` · ${item.department}` : ''}
          </Text>
        </View>
        {isUser && item.title ? (
          <Text className="text-fg-primary text-sm font-extrabold mb-1" numberOfLines={1}>
            {item.title}
          </Text>
        ) : null}
        <Text className="text-fg-primary text-sm leading-5" numberOfLines={3}>
          {item.bodyKo}
        </Text>
        <View className="flex-row items-center justify-between mt-1.5">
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
        {/* Header + search bar */}
        <View className="flex-row items-center px-3 pt-1 pb-3 gap-2">
          <Pressable onPress={() => router.back()} className="p-2 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View className="flex-1 flex-row items-center bg-white border border-bg-tertiary rounded-2xl px-3 py-2">
            <Search size={16} color="#8B95A1" strokeWidth={2} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="키워드 / #해시태그 / 병원 검색"
              placeholderTextColor={fg.tertiary}
              autoFocus
              returnKeyType="search"
              className="flex-1 text-fg-primary text-sm ml-2"
              accessibilityLabel="커뮤니티 검색"
            />
            {query.length > 0 ? (
              <Pressable onPress={() => setQuery('')} className="active:opacity-60 ml-1">
                <X size={15} color="#8B95A1" strokeWidth={2} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Hot hashtags (shown when no query) */}
        {query.length === 0 && hotTags.length > 0 ? (
          <View className="px-5 mt-2">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              인기 해시태그
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {hotTags.map(({ tag, count }) => (
                <Pressable
                  key={tag}
                  onPress={() => onTagPress(tag)}
                  className="flex-row items-center bg-white border border-bg-tertiary rounded-full px-3 py-2 active:opacity-70"
                  accessibilityRole="button"
                  accessibilityLabel={`해시태그 ${tag} 검색`}
                >
                  <Hash size={11} color="#0F7575" strokeWidth={2.4} />
                  <Text className="text-brand-700 text-xs font-bold ml-1">{tag}</Text>
                  <Text className="text-fg-tertiary text-2xs ml-1.5 tabular-nums">
                    {count}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}

        {/* Results */}
        {query.length > 0 ? (
          results.length === 0 ? (
            <View className="flex-1 items-center justify-center px-10">
              <Search size={36} color="#C5CBD5" strokeWidth={1.5} />
              <Text className="text-fg-tertiary text-sm mt-4 text-center">
                "{query}" 검색 결과 없음
              </Text>
            </View>
          ) : (
            <View className="flex-1">
              <Text className="px-5 text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                {results.length}건
              </Text>
              <FlatList
                data={results}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                className="bg-white border-t border-bg-tertiary"
                showsVerticalScrollIndicator={false}
              />
            </View>
          )
        ) : null}
      </SafeAreaView>
    </View>
  );
}
