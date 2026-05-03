import { Stack, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Users,
} from 'lucide-react-native';
import { EmptyState } from '@/ui/atoms/EmptyState';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  COMMUNITY_NOTES,
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
  type CommunityNote,
} from '@/data/communityNotes';
import { useResponsive } from '@/lib/useResponsive';
import { useAuthStore } from '@/stores/auth';
import { TOUCH_TARGET } from '@/theme/spacing';
import { useUserPostsStore } from '@/stores/userPosts';
import { ResponsiveContainer } from '@/ui/atoms/ResponsiveContainer';
import { InlineSearchBar } from '@/ui/molecules/InlineSearchBar';

/**
 * /community — 전용 의국 노하우 화면 (Round 25).
 *
 * 병원 카테고리 (Big5 / 대학 / 종합 / 권역응급 / 전문) 별 필터 + 검색바 +
 * 분과 chip + segment chip. 카드/가이드라인 deep-link.
 */

type HospitalCat = CommunityNote['hospitalCategory'] | 'all';

export default function CommunityScreen() {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState<HospitalCat>('all');
  const [activeSegment, setActiveSegment] = useState<'all' | CommunityNote['segment']>('all');
  const [query, setQuery] = useState('');
  // Round 30: feed type — 의국 노하우 / 자유 게시판
  const [feedType, setFeedType] = useState<'note' | 'board'>('note');
  const { columns } = useResponsive();

  // Subscribe to byId map (stable ref) and merge with seed notes
  const userPostsById = useUserPostsStore((s) => s.posts);
  const userHospital = useAuthStore((s) => s.user?.hospital);

  const allNotes = useMemo<CommunityNote[]>(() => {
    const userArr = Object.values(userPostsById);
    // Visibility: hospital posts only show if same category as viewer
    const userVisible = userArr.filter((p) => {
      if (p.visibility === 'hospital' && userHospital && p.hospitalCategory !== userHospital) return false;
      return true;
    });
    // PostType filter — note feed shows seed notes + user notes; board feed shows only user board posts
    if (feedType === 'note') {
      return [...COMMUNITY_NOTES, ...userVisible.filter((p) => (p.postType ?? 'note') === 'note')];
    }
    return userVisible.filter((p) => p.postType === 'board');
  }, [userPostsById, userHospital, feedType]);

  const filtered = useMemo(() => {
    let list = [...allNotes];
    if (activeCat !== 'all') list = list.filter((n) => n.hospitalCategory === activeCat);
    if (activeSegment !== 'all') list = list.filter((n) => n.segment === activeSegment);
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((n) => {
        const hay = [
          n.bodyKo,
          n.hospitalAlias,
          n.department,
          SEGMENT_LABELS[n.segment],
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }
    list.sort((a, b) => b.upvotes - a.upvotes);
    return list;
  }, [allNotes, activeCat, activeSegment, query]);

  // Counts per hospital category (for chip badges)
  const catCounts = useMemo(() => {
    const c: Record<string, number> = { all: COMMUNITY_NOTES.length };
    for (const n of COMMUNITY_NOTES) c[n.hospitalCategory] = (c[n.hospitalCategory] ?? 0) + 1;
    return c;
  }, []);

  function onNotePress(n: CommunityNote) {
    // Navigate to community detail (replies + linked card/guideline shortcut)
    router.push({ pathname: '/(tabs)/community/[id]', params: { id: n.id } });
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ResponsiveContainer>
        <ScrollView contentContainerClassName="pb-24" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">의국 노하우</Text>
          </View>

          {/* Hero */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center mb-3">
              <Users size={12} color="#0F7575" strokeWidth={2.4} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                Phase 0 · 데모 데이터
              </Text>
            </View>
            <Text className="text-fg-primary text-2xl font-extrabold tracking-tight leading-8">
              학회 권고 + 의국 현실
            </Text>
            <Text className="text-fg-secondary text-sm mt-1.5 leading-5">
              가이드라인이 안 알려주는 한국 임상 노하우. 병원 카테고리별 필터 가능.
            </Text>
          </View>

          {/* Feed type — 노하우 / 게시판 (Round 30) */}
          <View className="px-5 mt-4 flex-row gap-2">
            {([
              { v: 'note', labelKo: '의국 노하우' },
              { v: 'board', labelKo: '자유 게시판' },
            ] as const).map(({ v, labelKo }) => {
              const active = feedType === v;
              return (
                <Pressable
                  key={v}
                  onPress={() => setFeedType(v)}
                  className={`flex-1 px-3 py-2.5 rounded-2xl active:opacity-80 ${
                    active ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                  }`}
                >
                  <Text
                    className={`text-xs font-extrabold text-center ${
                      active ? 'text-white' : 'text-fg-secondary'
                    }`}
                  >
                    {labelKo}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Search */}
          <View className="px-5 mt-3">
            <InlineSearchBar
              value={query}
              onChange={setQuery}
              placeholder="키워드 / 분과 / 병원 검색"
            />
          </View>

          {/* Hospital category strip */}
          <View className="mt-5">
            <Text className="px-5 text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2.5">
              병원 카테고리
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="px-5 gap-2"
            >
              <Pressable
                onPress={() => setActiveCat('all')}
                className={`px-3.5 py-2 rounded-full flex-row items-center active:opacity-80 ${
                  activeCat === 'all' ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                }`}
              >
                <Text
                  className={`text-2xs font-extrabold ${
                    activeCat === 'all' ? 'text-white' : 'text-fg-secondary'
                  }`}
                >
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
                        isActive ? 'bg-fg-primary' : 'bg-white border border-bg-tertiary'
                      }`}
                    >
                      <Text className="text-base mr-1.5">{meta.emoji}</Text>
                      <Text
                        className={`text-2xs font-extrabold ${
                          isActive ? 'text-white' : 'text-fg-secondary'
                        }`}
                      >
                        {meta.labelKo}
                      </Text>
                      <Text
                        className={`text-2xs ml-1.5 tabular-nums ${
                          isActive ? 'text-white/80' : 'text-fg-tertiary'
                        }`}
                      >
                        {count}
                      </Text>
                    </Pressable>
                  );
                },
              )}
              <View className="w-2" />
            </ScrollView>
          </View>

          {/* Hospital category description */}
          {activeCat !== 'all' ? (
            <View className="mx-5 mt-3 bg-bg-secondary rounded-xl px-3 py-2">
              <Text className="text-fg-tertiary text-2xs leading-4">
                {HOSPITAL_CATEGORIES[activeCat].emoji} {HOSPITAL_CATEGORIES[activeCat].labelKo} —{' '}
                {HOSPITAL_CATEGORIES[activeCat].desc}
              </Text>
            </View>
          ) : null}

          {/* Segment chip */}
          <View className="mt-4 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              작성자 직역
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {(['all', 'r1', 'r2', 'r3', 'r4', 'fellow', 'attending'] as const).map((s) => {
                const isActive = activeSegment === s;
                const label = s === 'all' ? '전체' : SEGMENT_LABELS[s];
                return (
                  <Pressable
                    key={s}
                    onPress={() => setActiveSegment(s)}
                    className={`px-3 py-1.5 rounded-full ${
                      isActive
                        ? 'bg-accent-50 border border-accent-200'
                        : 'bg-white border border-bg-tertiary'
                    } active:opacity-80`}
                  >
                    <Text
                      className={`text-2xs font-extrabold ${
                        isActive ? 'text-accent-700' : 'text-fg-secondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Notes list */}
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
                title="이 분과·병원의 노하우가 아직 없어요"
                body="필터를 조정하거나 직접 노하우를 작성해보세요."
                ctaLabel="필터 초기화"
                onCta={() => {
                  setActiveCat('all');
                  setActiveSegment('all');
                  setQuery('');
                }}
              />
            ) : columns > 1 ? (
              // Tablet/wide: 2-col feed
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                {Array.from({ length: columns }).map((_, colIdx) => {
                  const colNotes = filtered.filter((_, i) => i % columns === colIdx);
                  return (
                    <View
                      key={colIdx}
                      style={{ flex: 1 }}
                      className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm"
                    >
                      {colNotes.map((note, i) => {
                        const kind = KIND_META[note.kind];
                        const cat = HOSPITAL_CATEGORIES[note.hospitalCategory];
                        return (
                          <Pressable
                            key={note.id}
                            onPress={() => onNotePress(note)}
                            className={`px-4 py-3.5 active:bg-bg-secondary ${
                              i < colNotes.length - 1 ? 'border-b border-bg-tertiary' : ''
                            }`}
                          >
                            <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
                              <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
                                <Text className="text-2xs font-extrabold">
                                  {kind.emoji} {kind.labelKo}
                                </Text>
                              </View>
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
                            <Text className="text-fg-primary text-sm leading-5 mb-2" numberOfLines={4}>
                              {note.bodyKo}
                            </Text>
                            <View className="flex-row items-center justify-between">
                              <View className="flex-row items-center">
                                <Text className="text-accent-600 text-2xs font-extrabold tabular-nums">
                                  ▲ {note.upvotes}
                                </Text>
                                <Text className="text-fg-tertiary text-2xs ml-2">
                                  {note.hospitalAlias}
                                </Text>
                              </View>
                              <ChevronRight size={12} color="#8B95A1" strokeWidth={2.2} />
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {filtered.map((note, i) => {
                  const kind = KIND_META[note.kind];
                  const cat = HOSPITAL_CATEGORIES[note.hospitalCategory];
                  return (
                    <Pressable
                      key={note.id}
                      onPress={() => onNotePress(note)}
                      className={`px-4 py-3.5 active:bg-bg-secondary ${
                        i < filtered.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
                        <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
                          <Text className="text-2xs font-extrabold">
                            {kind.emoji} {kind.labelKo}
                          </Text>
                        </View>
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
                      <Text className="text-fg-primary text-sm leading-5 mb-2" numberOfLines={4}>
                        {note.bodyKo}
                      </Text>
                      <View className="flex-row items-center justify-between">
                        <View className="flex-row items-center">
                          <Text className="text-accent-600 text-2xs font-extrabold tabular-nums">
                            ▲ {note.upvotes}
                          </Text>
                          <Text className="text-fg-tertiary text-2xs ml-2">
                            {note.hospitalAlias}
                          </Text>
                        </View>
                        <ChevronRight size={12} color="#8B95A1" strokeWidth={2.2} />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>

          <View className="mt-6 mx-5 bg-bg-secondary border border-bg-tertiary rounded-2xl px-4 py-3">
            <Text className="text-fg-tertiary text-2xs leading-5">
              Phase 0 데모 — 작성/upvote/댓글은 Phase 1 (M5) 에서 의사 면허 인증 + Supabase
              연결 후 활성. 본인 의국 노하우를 익명으로 공유 가능.
            </Text>
          </View>
        </ScrollView>
        </ResponsiveContainer>
      </SafeAreaView>

      {/* FAB — 글 작성 (Round 28) — G3: 56dp */}
      <Pressable
        onPress={() => router.push('/(tabs)/community/compose')}
        style={{ width: TOUCH_TARGET.fab, height: TOUCH_TARGET.fab }}
        className="absolute right-5 bottom-20 bg-accent-500 rounded-full items-center justify-center shadow-lg active:bg-accent-600"
        accessibilityRole="button"
        accessibilityLabel="새 노트 작성"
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
