import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft,
  ChevronRight,
  CornerDownRight,
  MessageCircle,
  Send,
  Trash2,
  Users,
} from 'lucide-react-native';
import { useMemo, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  COMMUNITY_NOTES,
  HOSPITAL_CATEGORIES,
  KIND_META,
  SEGMENT_LABELS,
} from '@/data/communityNotes';
import { useAuthStore } from '@/stores/auth';
import { looksLikePhi } from '@/stores/caseNotes';
import {
  makeAnonymousHandle,
  newReplyId,
  useUserPostsStore,
  type UserPost,
} from '@/stores/userPosts';
import { ICON_HIT_SLOP, TOUCH_TARGET } from '@/theme/spacing';
import { StickyBottomCTA } from '@/ui/molecules/StickyBottomCTA';
import { ReactionBar } from '@/ui/molecules/ReactionBar';
import { HashtagText } from '@/ui/atoms/HashtagText';

/**
 * 의국 노하우 detail — 본문 + 댓글/대댓글 thread (Round 28).
 *
 * 시드 demo 노트 + 사용자 작성 노트 모두 동일 화면. 댓글은 디바이스 secure-
 * storage 에 저장 (Phase 1 cloud sync 시 RLS + AES-256).
 */

export default function CommunityNoteDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const userPosts = useUserPostsStore((s) => s.posts);
  const replies = useUserPostsStore((s) => s.replies);
  const addReply = useUserPostsStore((s) => s.addReply);
  const removeReply = useUserPostsStore((s) => s.removeReply);
  const upvotePost = useUserPostsStore((s) => s.upvotePost);
  const userSegment = useAuthStore((s) => s.user?.segment ?? 'r1');

  // Find note from seed or user posts
  const note = useMemo(() => {
    if (!id) return null;
    return COMMUNITY_NOTES.find((n) => n.id === id) ?? userPosts[id] ?? null;
  }, [id, userPosts]);

  // Replies for this post (top-level + threaded)
  const noteReplies = useMemo(() => {
    if (!id) return [];
    return Object.values(replies)
      .filter((r) => r.postId === id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [id, replies]);

  const topLevel = noteReplies.filter((r) => !r.parentReplyId);
  function childrenOf(replyId: string) {
    return noteReplies.filter((r) => r.parentReplyId === replyId);
  }

  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null); // parent reply id
  const composerRef = useRef<TextInput>(null);

  function submitReply() {
    if (!id || !draft.trim()) return;
    // Issue #8 (Unit 1) — PHI guard before persist, mirroring compose.tsx.
    // Every user-generated text path (post / comment / reply) must pass
    // looksLikePhi. Block + abort when a patient identifier pattern appears.
    if (looksLikePhi(draft)) {
      Alert.alert(
        '개인정보 패턴 감지',
        '환자 식별 정보(이름·주민번호·병록번호)로 보이는 내용이 있습니다. 익명화 후 다시 등록해주세요.',
        [{ text: '확인' }],
      );
      return;
    }
    addReply({
      id: newReplyId(),
      postId: id,
      parentReplyId: replyTo ?? undefined,
      authorHandle: makeAnonymousHandle(),
      segment: userSegment as never,
      bodyKo: draft.trim(),
      createdAt: new Date().toISOString(),
    });
    setDraft('');
    setReplyTo(null);
  }

  if (!note) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <Text className="text-fg-tertiary">노트 없음</Text>
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-accent-600">돌아가기</Text>
        </Pressable>
      </View>
    );
  }

  const kind = KIND_META[note.kind];
  const cat = HOSPITAL_CATEGORIES[note.hospitalCategory];

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-44" showsVerticalScrollIndicator={false}>
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={() => router.back()}
              hitSlop={ICON_HIT_SLOP}
              accessibilityRole="button"
              accessibilityLabel="뒤로"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary text-base font-extrabold ml-1">노하우 상세</Text>
          </View>

          {/* Note body */}
          <View className="px-5 pb-2">
            <View className="flex-row items-center gap-1.5 mb-3 flex-wrap">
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
            {/* Image gallery — only present on UserPost */}
            {(note as UserPost).imageUris && (note as UserPost).imageUris!.length > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
              >
                {(note as UserPost).imageUris!.map((uri: string) => (
                  <Image
                    key={uri}
                    source={{ uri }}
                    style={{ width: 240, height: 180, borderRadius: 12 }}
                    contentFit="cover"
                  />
                ))}
              </ScrollView>
            ) : null}
            <HashtagText
              text={note.bodyKo}
              className="text-fg-primary text-base leading-7"
            />
            <View className="flex-row items-center justify-between mt-4">
              <ReactionBar targetId={note.id} />
              <Text className="text-fg-tertiary text-2xs">{note.hospitalAlias}</Text>
            </View>

            {/* Linked card / guideline */}
            {note.cardId || note.guidelineId ? (
              <Pressable
                onPress={() => {
                  if (note.cardId) router.push(`/(tabs)/cards/${note.cardId}`);
                  else if (note.guidelineId)
                    router.push({
                      pathname: '/(tabs)/guidelines/[id]',
                      params: { id: note.guidelineId },
                    });
                }}
                className="mt-4 bg-bg-secondary rounded-2xl px-4 py-3 flex-row items-center active:opacity-80"
              >
                <Text className="text-fg-secondary text-2xs font-bold flex-1">
                  🔗 연관 {note.cardId ? '카드' : '가이드라인'} 보기
                </Text>
                <ChevronRight size={14} color="#8B95A1" strokeWidth={2.4} />
              </Pressable>
            ) : null}
          </View>

          {/* Replies thread */}
          <View className="mt-6 px-5">
            <View className="flex-row items-center mb-3">
              <MessageCircle size={12} color="#7A8497" strokeWidth={2.4} />
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                댓글 {noteReplies.length}
              </Text>
            </View>

            {topLevel.length === 0 ? (
              <View className="bg-bg-secondary rounded-2xl p-4 items-center">
                <Text className="text-fg-tertiary text-xs">첫 댓글을 남겨보세요.</Text>
              </View>
            ) : (
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {topLevel.map((r, i) => {
                  const kids = childrenOf(r.id);
                  const isReplyTarget = replyTo === r.id;
                  return (
                    <View
                      key={r.id}
                      className={`px-4 py-3 ${
                        i < topLevel.length - 1 ? 'border-b border-bg-tertiary' : ''
                      }`}
                    >
                      <View className="flex-row items-center mb-1 gap-1.5">
                        <Text className="text-brand-700 text-2xs font-extrabold">
                          {r.authorHandle}
                        </Text>
                        <Text className="text-fg-tertiary text-2xs">·</Text>
                        <Text className="text-fg-tertiary text-2xs">
                          {SEGMENT_LABELS[r.segment]}
                        </Text>
                      </View>
                      <Text className="text-fg-primary text-sm leading-5">{r.bodyKo}</Text>
                      <View className="flex-row items-center mt-1.5 gap-3">
                        <Pressable
                          onPress={() => setReplyTo(isReplyTarget ? null : r.id)}
                          className="active:opacity-60"
                        >
                          <Text
                            className={`text-2xs font-bold ${
                              isReplyTarget ? 'text-accent-600' : 'text-fg-tertiary'
                            }`}
                          >
                            {isReplyTarget ? '답글 취소' : '답글'}
                          </Text>
                        </Pressable>
                        <Pressable onPress={() => removeReply(r.id)} className="active:opacity-60">
                          <Trash2 size={11} color="#B0B8C1" strokeWidth={2.2} />
                        </Pressable>
                      </View>

                      {/* Threaded child replies */}
                      {kids.length > 0 ? (
                        <View className="mt-3 ml-3 pl-3 border-l-2 border-bg-tertiary">
                          {kids.map((c) => (
                            <View key={c.id} className="py-2 flex-row">
                              <CornerDownRight
                                size={12}
                                color="#8B95A1"
                                strokeWidth={2}
                                className="mt-1 mr-2"
                              />
                              <View className="flex-1">
                                <View className="flex-row items-center gap-1.5 mb-0.5">
                                  <Text className="text-brand-700 text-2xs font-extrabold">
                                    {c.authorHandle}
                                  </Text>
                                  <Text className="text-fg-tertiary text-2xs">·</Text>
                                  <Text className="text-fg-tertiary text-2xs">
                                    {SEGMENT_LABELS[c.segment]}
                                  </Text>
                                </View>
                                <Text className="text-fg-primary text-2xs leading-4">
                                  {c.bodyKo}
                                </Text>
                                <Pressable
                                  onPress={() => removeReply(c.id)}
                                  className="self-start mt-1 active:opacity-60"
                                >
                                  <Trash2 size={10} color="#B0B8C1" strokeWidth={2.2} />
                                </Pressable>
                              </View>
                            </View>
                          ))}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          <View className="mt-5 mx-5 bg-bg-secondary rounded-2xl px-4 py-3">
            <View className="flex-row items-center mb-1">
              <Users size={11} color="#7A8497" strokeWidth={2.2} />
              <Text className="text-fg-tertiary text-2xs font-extrabold ml-1.5">
                보안: 디바이스 로컬 (secure-store)
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs leading-4">
              Phase 1 클라우드 sync 시 TLS 1.3 + AES-256 + 의사 면허 인증.
              현재는 본 디바이스에만 저장됩니다.
            </Text>
          </View>
        </ScrollView>

        {/* Composer fixed at bottom */}
        <View className="absolute bottom-12 left-0 right-0 px-3">
          {replyTo ? (
            <View className="bg-bg-secondary rounded-t-xl px-3 py-1.5 mx-1 mb-1 flex-row items-center justify-between">
              <Text className="text-fg-tertiary text-2xs font-bold">답글 작성 중</Text>
              <Pressable onPress={() => setReplyTo(null)} className="active:opacity-60">
                <Text className="text-accent-600 text-2xs font-bold">취소</Text>
              </Pressable>
            </View>
          ) : null}
          <View className="bg-white border border-bg-tertiary rounded-2xl px-3 py-2 flex-row items-center shadow-sm mx-1">
            <TextInput
              ref={composerRef}
              value={draft}
              onChangeText={setDraft}
              placeholder={replyTo ? '답글…' : '댓글…'}
              placeholderTextColor={fg.tertiary}
              multiline
              className="flex-1 text-fg-primary text-sm py-1 max-h-[80px]"
            />
            <Pressable
              onPress={submitReply}
              disabled={!draft.trim()}
              hitSlop={ICON_HIT_SLOP}
              style={{ width: TOUCH_TARGET.min, height: TOUCH_TARGET.min }}
              className={`ml-2 rounded-full items-center justify-center ${
                draft.trim() ? 'bg-accent-500 active:bg-accent-600' : 'bg-bg-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel="댓글 등록"
            >
              <Send
                size={14}
                color={draft.trim() ? '#FFFFFF' : '#B0B8C1'}
                strokeWidth={2.4}
              />
            </Pressable>
          </View>
        </View>
      </SafeAreaView>

      {/* Round 149: removed redundant StickyBottomCTA — it overlapped the
          inline composer (TextInput + Send) at `absolute bottom-12`, blocking
          taps on both. The inline composer is sufficient since the keyboard
          auto-opens on focus. User report: "댓글 작성이 댓글 칸과 보내기를
          지금 가리고 있으니 이부분도 수정해줄래?" */}
    </View>
  );
}
