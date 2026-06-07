/**
 * /community — 확장 커뮤니티 피드 (Round 44).
 *
 * Round 44 additions:
 *  - 카테고리 탭 (의국 노하우/자유/사례공유/퀴즈/취업/익명고민)
 *  - 상단 스토리 carousel + 검색 버튼 + 갤러리 버튼
 *  - 이미지 첨부 post → tile-style preview
 *  - top-5 해시태그 바
 *  - ReactionBar per-post (좋아요/도움됨/글쎄요/신고)
 *  - 신고된 포스트 숨김
 *
 * Client component — uses local store state.
 */

import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Grid2X2,
  Hash,
  Search,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ALL_CATEGORIES,
  CATEGORY_META,
  type PostCategory,
} from '@/data/communityCategories';
import {
  COMMUNITY_NOTES,
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
  type CommunityNote,
} from '@/data/communityNotes';
import { DEPARTMENTS, ROLE_ORDER } from '@/data/communityDepartments';
import { useResponsive } from '@/lib/useResponsive';
import { topHashtags } from '@/lib/hashtags';
import { useAuthStore } from '@/stores/auth';
import { useCommunityReactionsStore } from '@/stores/communityReactions';
import { TOUCH_TARGET } from '@/theme/spacing';
import { useUserPostsStore, type UserPost } from '@/stores/userPosts';
import { EmptyState } from '@/ui/atoms/EmptyState';
import { HashtagText } from '@/ui/atoms/HashtagText';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { GuestBanner } from '@/ui/molecules/GuestBanner';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';
import { ReactionBar } from '@/ui/molecules/ReactionBar';
import { StoryCarousel } from '@/ui/molecules/StoryCarousel';

type HospitalCat = CommunityNote['hospitalCategory'] | 'all';

// Unified type for feed items
type FeedItem = CommunityNote | UserPost;

function isUserPost(p: FeedItem): p is UserPost {
  return '_userPost' in p && (p as UserPost)._userPost === true;
}

export default function CommunityScreen() {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState<HospitalCat>('all');
  const [activeSegment, setActiveSegment] = useState<'all' | CommunityNote['segment']>('all');
  // Issue #8 — 과(department) filter. 'all' = 전체.
  const [activeDepartment, setActiveDepartment] = useState<'all' | string>('all');
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<PostCategory | 'all'>('all');
  const { columns } = useResponsive();

  const userPostsById = useUserPostsStore((s) => s.posts);
  const userHospital = useAuthStore((s) => s.user?.hospital);
  const isHidden = useCommunityReactionsStore((s) => s.isHidden);

  const allNotes = useMemo<FeedItem[]>(() => {
    const now = Date.now();
    const userArr = Object.values(userPostsById).filter((p) => {
      if (isHidden(p.id)) return false;
      if (p.visibility === 'hospital' && userHospital && p.hospitalCategory !== userHospital) return false;
      // Expire stories
      if (p.expiresAt && new Date(p.expiresAt).getTime() < now) return false;
      return true;
    });

    if (activeCategory === 'all') {
      return [...COMMUNITY_NOTES, ...userArr];
    }
    // note category = seed notes + user note posts
    if (activeCategory === 'note') {
      return [
        ...COMMUNITY_NOTES,
        ...userArr.filter((p) => (p.category ?? 'note') === 'note'),
      ];
    }
    return userArr.filter((p) => (p.category ?? 'note') === activeCategory);
  }, [userPostsById, userHospital, activeCategory, isHidden]);

  const filtered = useMemo(() => {
    let list = [...allNotes];
    if (activeCat !== 'all') list = list.filter((n) => n.hospitalCategory === activeCat);
    if (activeSegment !== 'all') list = list.filter((n) => n.segment === activeSegment);
    if (activeDepartment !== 'all') list = list.filter((n) => n.department === activeDepartment);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((n) => {
        const userPost = isUserPost(n) ? n : null;
        const hay = [
          n.bodyKo,
          n.hospitalAlias,
          n.department,
          SEGMENT_LABELS[n.segment],
          userPost?.title,
          userPost?.hashtags?.join(' '),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    list.sort((a, b) => b.upvotes - a.upvotes);
    return list;
  }, [allNotes, activeCat, activeSegment, activeDepartment, query]);

  // Top 5 hashtags from all posts
  const hotTags = useMemo(() => {
    const bodies = [
      ...COMMUNITY_NOTES.map((n) => n.bodyKo),
      ...Object.values(userPostsById).map((p) => p.bodyKo),
    ];
    return topHashtags(bodies, 5);
  }, [userPostsById]);

  const catCounts = useMemo(() => {
    const c: Record<string, number> = { all: COMMUNITY_NOTES.length };
    for (const n of COMMUNITY_NOTES) c[n.hospitalCategory] = (c[n.hospitalCategory] ?? 0) + 1;
    return c;
  }, []);

  function onNotePress(n: FeedItem) {
    router.push({ pathname: '/(tabs)/community/[id]', params: { id: n.id } });
  }

  function renderNoteCard(note: FeedItem, isLast: boolean) {
    const kind = KIND_META[note.kind];
    const cat = HOSPITAL_CATEGORIES[note.hospitalCategory];
    const up = isUserPost(note) ? note : null;
    const hasImages = (up?.imageUris?.length ?? 0) > 0;
    const catMeta = up?.category ? CATEGORY_META[up.category] : null;

    return (
      <Pressable
        key={note.id}
        onPress={() => onNotePress(note)}
        className={`active:bg-bg-secondary ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
      >
        {/* Image tile preview */}
        {hasImages ? (
          <View className="flex-row gap-1 px-4 pt-3">
            {up!.imageUris!.slice(0, 3).map((uri, idx) => (
              <Image
                key={uri}
                source={{ uri }}
                style={{
                  flex: 1,
                  height: 80,
                  borderRadius: 8,
                  opacity: idx === 2 && up!.imageUris!.length > 3 ? 0.7 : 1,
                }}
                contentFit="cover"
              />
            ))}
            {up!.imageUris!.length > 3 ? (
              <View className="absolute right-4 bottom-1 bg-black/60 rounded-full px-2 py-0.5">
                <Text className="text-white text-2xs font-bold">
                  +{up!.imageUris!.length - 3}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <View className="px-4 py-3">
          <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
            <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
              <Text className="text-2xs font-extrabold">
                {kind.emoji} {kind.labelKo}
              </Text>
            </View>
            {catMeta ? (
              <View className={`px-2 py-0.5 rounded-md ${catMeta.badgeColor} border ${catMeta.borderColor}`}>
                <Text className={`text-2xs font-extrabold ${catMeta.textColor}`}>
                  {catMeta.emoji} {catMeta.labelKo}
                </Text>
              </View>
            ) : null}
            <Text className="text-fg-tertiary text-2xs">·</Text>
            <Text className="text-fg-tertiary text-2xs font-bold">
              {cat.emoji} {cat.labelKo}
            </Text>
            <Text className="text-fg-tertiary text-2xs">·</Text>
            <Text className="text-fg-tertiary text-2xs">
              {SEGMENT_LABELS[note.segment]}
              {note.department ? ` · ${note.department}` : ''}
            </Text>
          </View>

          {/* Title for board-style posts */}
          {up?.title ? (
            <Text className="text-fg-primary text-sm font-extrabold mb-1" numberOfLines={1}>
              {up.title}
            </Text>
          ) : null}

          <HashtagText
            text={note.bodyKo}
            numberOfLines={3}
            className="text-fg-primary text-sm leading-5 mb-2"
          />

          <View className="flex-row items-center justify-between">
            <ReactionBar targetId={note.id} compact />
            <View className="flex-row items-center">
              <Text className="text-fg-tertiary text-2xs mr-2">{note.hospitalAlias}</Text>
              <ChevronRight size={12} color="#8B95A1" strokeWidth={2.2} />
            </View>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <GuestBanner />
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ResponsiveContainer>
        <ScrollView contentContainerStyle={{ paddingBottom: 96 }} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold ml-1 flex-1">커뮤니티</Text>
            {/* Search button */}
            <Pressable
              onPress={() => router.push('/(tabs)/community/search')}
              className="p-2.5 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="커뮤니티 검색"
            >
              <Search size={20} color="#4E5968" strokeWidth={2} />
            </Pressable>
            {/* Gallery button */}
            <Pressable
              onPress={() => router.push('/(tabs)/community/gallery')}
              className="p-2.5 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="이미지 갤러리 보기"
            >
              <Grid2X2 size={20} color="#4E5968" strokeWidth={2} />
            </Pressable>
          </View>

          {/* Hero */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center mb-2">
              <Users size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Phase 0 · 데모 데이터
              </Text>
            </View>
            <Text className="text-fg-primary dark:text-fg-d-primary text-2xl font-extrabold tracking-tight leading-8">
              의대생 · 전공의 커뮤니티
            </Text>
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm mt-1 leading-5">
              의국 노하우부터 일상 공유까지. 익명 안전 게시판.
            </Text>
          </View>

          {/* Story carousel */}
          <StoryCarousel onAddStory={() => router.push('/(tabs)/community/story-compose')} />

          {/* Category tabs (Round 44) */}
          <View className="mt-2">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Pressable
                onPress={() => setActiveCategory('all')}
                className={`px-3.5 py-2 rounded-full active:opacity-80 ${
                  activeCategory === 'all' ? 'bg-fg-primary dark:bg-fg-d-primary' : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
              >
                <Text
                  className={`text-2xs font-extrabold ${
                    activeCategory === 'all' ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                  }`}
                >
                  전체
                </Text>
              </Pressable>
              {ALL_CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isActive = activeCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setActiveCategory(cat)}
                    className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                      isActive ? `${meta.badgeColor} border-2 ${meta.borderColor}` : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                    }`}
                  >
                    <Text className="text-sm mr-1">{meta.emoji}</Text>
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? meta.textColor : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {meta.labelKo}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* Search */}
          <View className="px-5 mt-3">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder="키워드 / 분과 / #해시태그 검색"
            />
          </View>

          {/* Top hashtags */}
          {hotTags.length > 0 && query.length === 0 ? (
            <View className="mt-3 px-5">
              <View className="flex-row items-center mb-2">
                <Hash size={11} color="#0F7575" strokeWidth={2.4} />
                <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1">
                  인기 태그
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-1.5">
                {hotTags.map(({ tag, count }) => (
                  <Pressable
                    key={tag}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/community/tag/[tag]',
                        params: { tag },
                      })
                    }
                    className="flex-row items-center bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-full px-3 py-1.5 active:opacity-70"
                    accessibilityRole="button"
                    accessibilityLabel={`해시태그 ${tag}`}
                  >
                    <Hash size={10} color="#0F7575" strokeWidth={2.4} />
                    <Text className="text-brand-700 text-2xs font-bold ml-0.5">{tag}</Text>
                    <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs ml-1 tabular-nums">{count}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Hospital category strip */}
          <View className="mt-4">
            <Text className="px-5 text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              병원 카테고리
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Pressable
                onPress={() => setActiveCat('all')}
                className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                  activeCat === 'all' ? 'bg-fg-primary dark:bg-fg-d-primary' : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
              >
                <Text className={`text-2xs font-extrabold ${activeCat === 'all' ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'}`}>
                  전체 {catCounts.all}
                </Text>
              </Pressable>
              {(Object.entries(HOSPITAL_CATEGORIES) as [HospitalCat, { labelKo: string; emoji: string }][]).map(
                ([key, meta]) => {
                  const isActive = activeCat === key;
                  const count = catCounts[key as string] ?? 0;
                  if (count === 0) return null;
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setActiveCat(key)}
                      className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                        isActive ? 'bg-fg-primary dark:bg-fg-d-primary' : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                      }`}
                    >
                      <Text className="text-base mr-1.5">{meta.emoji}</Text>
                      <Text className={`text-2xs font-extrabold ${isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'}`}>
                        {meta.labelKo}
                      </Text>
                      <Text className={`text-2xs ml-1.5 tabular-nums ${isActive ? 'text-white/80' : 'text-fg-tertiary dark:text-fg-d-tertiary'}`}>
                        {count}
                      </Text>
                    </Pressable>
                  );
                },
              )}
              <View style={{ width: 8 }} />
            </ScrollView>
          </View>

          {activeCat !== 'all' ? (
            <View className="mx-5 mt-2 bg-bg-secondary dark:bg-bg-d-tertiary rounded-xl px-3 py-2">
              <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-4">
                {HOSPITAL_CATEGORIES[activeCat].emoji} {HOSPITAL_CATEGORIES[activeCat].labelKo} —{' '}
                {HOSPITAL_CATEGORIES[activeCat].desc}
              </Text>
            </View>
          ) : null}

          {/* Segment chip — Issue #8: all 10 직업 roles via ROLE_ORDER */}
          <View className="mt-4 px-5">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              작성자 직업
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(['all', ...ROLE_ORDER] as const).map((s) => {
                const isActive = activeSegment === s;
                const label = s === 'all' ? '전체' : SEGMENT_LABELS[s];
                return (
                  <Pressable
                    key={s}
                    onPress={() => setActiveSegment(s)}
                    className={`px-3 py-1.5 rounded-full ${
                      isActive
                        ? 'bg-accent-50 border border-accent-200'
                        : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                    } active:opacity-80`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? 'text-accent-700' : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Department chip — Issue #8: 과(분과) filter row */}
          <View className="mt-4">
            <Text className="px-5 text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              분과
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
            >
              <Pressable
                onPress={() => setActiveDepartment('all')}
                className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                  activeDepartment === 'all'
                    ? 'bg-fg-primary dark:bg-fg-d-primary'
                    : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                }`}
                accessibilityRole="tab"
                accessibilityState={{ selected: activeDepartment === 'all' }}
                accessibilityLabel="전체 분과"
              >
                <Text
                  className={`text-2xs font-extrabold ${
                    activeDepartment === 'all'
                      ? 'text-white'
                      : 'text-fg-secondary dark:text-fg-d-secondary'
                  }`}
                >
                  전체
                </Text>
              </Pressable>
              {DEPARTMENTS.map((d) => {
                const isActive = activeDepartment === d;
                return (
                  <Pressable
                    key={d}
                    onPress={() => setActiveDepartment(isActive ? 'all' : d)}
                    className={`px-3 py-1.5 rounded-full active:opacity-80 ${
                      isActive
                        ? 'bg-fg-primary dark:bg-fg-d-primary'
                        : 'bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary'
                    }`}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isActive }}
                    accessibilityLabel={`${d} 분과`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? 'text-white' : 'text-fg-secondary dark:text-fg-d-secondary'
                      }`}
                    >
                      {d}
                    </Text>
                  </Pressable>
                );
              })}
              <View style={{ width: 8 }} />
            </ScrollView>
          </View>

          {/* Feed */}
          <View className="mt-5 px-5">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                {filtered.length}건
              </Text>
              <View className="flex-row items-center">
                <Sparkles size={10} color="#7A8497" strokeWidth={2} />
                <Text className="text-fg-tertiary text-2xs ml-1">upvote 정렬</Text>
              </View>
            </View>

            {filtered.length === 0 ? (
              <EmptyState
                icon={Users}
                title="이 카테고리·분과의 게시물이 없어요"
                body="필터를 조정하거나 직접 작성해보세요."
                ctaLabel="필터 초기화"
                onCta={() => {
                  setActiveCat('all');
                  setActiveSegment('all');
                  setActiveDepartment('all');
                  setActiveCategory('all');
                  setQuery('');
                }}
              />
            ) : columns > 1 ? (
              // Tablet: 2-col feed
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                {Array.from({ length: columns }).map((_, colIdx) => {
                  const colNotes = filtered.filter((_, i) => i % columns === colIdx);
                  return (
                    <View
                      key={colIdx}
                      style={{ flex: 1 }}
                      className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                    >
                      {colNotes.map((note, i) =>
                        renderNoteCard(note, i === colNotes.length - 1),
                      )}
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {filtered.map((note, i) =>
                  renderNoteCard(note, i === filtered.length - 1),
                )}
              </View>
            )}
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              Phase 0 데모 — 작성/reaction/댓글은 Phase 1 (M5) 에서 의사 면허 인증 +
              Supabase 연결 후 전체 활성. 현재는 디바이스 로컬 저장.
            </Text>
          </View>
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* FAB */}
      <Pressable
        onPress={() => router.push('/(tabs)/community/compose')}
        style={{ width: TOUCH_TARGET.fab, height: TOUCH_TARGET.fab }}
        className="absolute right-5 bottom-20 bg-accent-500 rounded-full items-center justify-center shadow-lg active:bg-accent-600"
        accessibilityRole="button"
        accessibilityLabel="새 글 작성"
      >
        <Text className="text-white text-3xl font-extrabold leading-none">+</Text>
      </Pressable>

      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          교육·참고용 · 진료 판단은 의료진의 책임입니다
        </Text>
      </View>
    </View>
  );
}
