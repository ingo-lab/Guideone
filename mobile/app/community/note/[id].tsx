/**
 * CLIENT COMPONENT — requires router.back(), TextInput, Alert, Keyboard.
 *
 * 의국 노하우 상세 화면 — Round 28.
 * - Hero: kind badge + segment + hospital + full body
 * - 출처: linked card or guideline
 * - 댓글 목록 (seed + user-added, newest first)
 * - 댓글 작성 composer (PHI 차단)
 * - 뒤로가기 → 호출 화면 복귀
 */

'use client';

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { ChevronLeft, ChevronUp, MessageCircle, Send, Users } from 'lucide-react-native';
import { useState, useRef } from 'react';

import {
  findNoteById,
  KIND_META,
  SEGMENT_LABELS,
  type NoteComment,
} from '@/data/communityNotes';
import { useNoteCommentsStore } from '@/stores/noteComments';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 1) return '방금';
  if (m < 60) return `${m}분 전`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}시간 전`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}일 전`;
  return new Date(iso).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function CommentRow({ comment }: { comment: NoteComment }) {
  const segLabel = SEGMENT_LABELS[comment.segment];
  return (
    <View className="py-3 border-b border-bg-tertiary last:border-0">
      <View className="flex-row items-center gap-1.5 mb-1 flex-wrap">
        <Text className="text-fg-tertiary text-2xs font-bold">{segLabel}</Text>
        <Text className="text-fg-tertiary text-2xs">·</Text>
        <Text className="text-fg-tertiary text-2xs">{comment.hospitalAlias}</Text>
        <Text className="text-fg-tertiary text-2xs">·</Text>
        <Text className="text-fg-tertiary text-2xs">{relativeTime(comment.createdAt)}</Text>
      </View>
      <Text className="text-fg-primary text-sm leading-5">{comment.bodyKo}</Text>
      {(comment.upvotes ?? 0) > 0 && (
        <View className="flex-row items-center mt-1.5">
          <ChevronUp size={10} color="#8B95A1" strokeWidth={2.4} />
          <Text className="text-fg-tertiary text-2xs ml-0.5 tabular-nums">
            {comment.upvotes}
          </Text>
        </View>
      )}
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const note = id ? findNoteById(id) : undefined;

  const getComments = useNoteCommentsStore((s) => s.getComments);
  const addComment = useNoteCommentsStore((s) => s.addComment);

  // Phase 0: author identity uses anonymous defaults.
  // Phase 1: replace with verified doctor profile from auth store.
  const segment: NoteComment['segment'] = 'r1';
  const hospitalAlias = '익명 의국';

  const [draft, setDraft] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  if (!note) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center px-8">
        <Text className="text-fg-tertiary text-base text-center">
          노트를 찾을 수 없어요.
        </Text>
        <Pressable
          className="mt-6 px-5 py-2.5 bg-primary rounded-full active:opacity-70"
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
        >
          <Text className="text-white font-semibold text-sm">뒤로 가기</Text>
        </Pressable>
      </View>
    );
  }

  const kind = KIND_META[note.kind];
  const segLabel = SEGMENT_LABELS[note.segment];
  const comments = getComments(note.id);

  function handleSubmit() {
    const body = draft.trim();
    if (!body) return;
    setSubmitting(true);
    try {
      addComment(note!.id, body, segment, hospitalAlias);
      setDraft('');
      // Scroll to top to see new comment (newest-first sort)
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (e) {
      if ((e as Error).message === 'PHI_DETECTED') {
        Alert.alert(
          '개인정보 감지',
          '환자 식별 정보(주민번호·전화번호·이메일 등)가 포함된 것 같아요.\n내용을 수정 후 다시 작성해 주세요.',
          [{ text: '확인', style: 'default' }],
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-bg-primary"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
    >
      {/* ── Header ── */}
      <View className="px-4 pt-14 pb-3 bg-bg-primary border-b border-bg-tertiary flex-row items-center">
        <Pressable
          className="mr-3 p-1 active:opacity-60"
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="뒤로 가기"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={22} color="#4E5968" strokeWidth={2.2} />
        </Pressable>
        <View className="flex-row items-center gap-1.5">
          <Users size={13} color="#7A8497" strokeWidth={2.4} />
          <Text className="text-fg-secondary text-sm font-extrabold tracking-wide">
            의국 노하우
          </Text>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── Hero card ── */}
        <View className="mx-4 mt-4 bg-white border border-bg-tertiary rounded-2xl p-4 shadow-sm">
          {/* Kind + segment + hospital */}
          <View className="flex-row items-center gap-1.5 mb-3 flex-wrap">
            <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
              <Text className="text-2xs font-extrabold">
                {kind.emoji} {kind.labelKo}
              </Text>
            </View>
            <Text className="text-fg-tertiary text-2xs font-bold">{segLabel}</Text>
            <Text className="text-fg-tertiary text-2xs">·</Text>
            <Text className="text-fg-tertiary text-2xs">{note.hospitalAlias}</Text>
            {note.department && (
              <>
                <Text className="text-fg-tertiary text-2xs">·</Text>
                <Text className="text-fg-tertiary text-2xs">{note.department}</Text>
              </>
            )}
          </View>

          {/* Body */}
          <Text className="text-fg-primary text-base leading-6 font-medium">{note.bodyKo}</Text>

          {/* Upvote + timestamp */}
          <View className="flex-row items-center justify-between mt-4">
            <Pressable
              className="flex-row items-center bg-bg-secondary px-2.5 py-1.5 rounded-full active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel={`추천 ${note.upvotes}개`}
            >
              <ChevronUp size={12} color="#4E5968" strokeWidth={2.4} />
              <Text className="text-fg-secondary text-xs font-extrabold ml-1 tabular-nums">
                {note.upvotes}
              </Text>
            </Pressable>
            <Text className="text-fg-tertiary text-2xs">{relativeTime(note.createdAt)}</Text>
          </View>
        </View>

        {/* ── 출처 section ── */}
        {(note.cardId || note.guidelineId) && (
          <View className="mx-4 mt-3">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5 px-0.5">
              출처
            </Text>
            <Pressable
              className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 active:opacity-70"
              onPress={() => {
                if (note.cardId) {
                  router.push(`/(tabs)/cards/${note.cardId}` as never);
                } else if (note.guidelineId) {
                  router.push(`/(tabs)/guidelines/${note.guidelineId}` as never);
                }
              }}
              accessibilityRole="link"
              accessibilityLabel={note.cardId ? '연결된 카드 보기' : '연결된 가이드라인 보기'}
            >
              <Text className="text-primary text-sm font-semibold">
                {note.cardId ? `카드: ${note.cardId}` : `가이드라인: ${note.guidelineId}`}
              </Text>
            </Pressable>
          </View>
        )}

        {/* ── Comments section ── */}
        <View className="mx-4 mt-4">
          <View className="flex-row items-center gap-1.5 mb-2 px-0.5">
            <MessageCircle size={12} color="#7A8497" strokeWidth={2.2} />
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
              댓글 {comments.length}개
            </Text>
          </View>

          <View className="bg-white border border-bg-tertiary rounded-2xl px-4 overflow-hidden">
            {comments.length === 0 ? (
              <Pressable
                onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}
                className="py-8 items-center active:opacity-70"
                accessibilityRole="button"
                accessibilityLabel="댓글 작성란으로 이동"
              >
                <MessageCircle size={28} color="#C5CBD5" strokeWidth={1.8} />
                <Text className="text-fg-tertiary text-sm mt-3 text-center leading-5">
                  아직 댓글이 없어요.{'\n'}탭하면 작성란으로 이동해요.
                </Text>
              </Pressable>
            ) : (
              comments.map((c) => <CommentRow key={c.id} comment={c} />)
            )}
          </View>
        </View>
      </ScrollView>

      {/* ── Comment composer ── */}
      <View className="border-t border-bg-tertiary bg-white px-4 py-3">
        <Text className="text-fg-tertiary text-2xs mb-1.5">
          ⚠️ 환자 식별 정보 입력 금지 (주민번호·전화번호·이름 등)
        </Text>
        <View className="flex-row items-end gap-2">
          <TextInput
            className="flex-1 bg-bg-secondary rounded-xl px-3 py-2.5 text-fg-primary text-sm leading-5 min-h-[40px] max-h-[120px]"
            placeholder="댓글을 입력하세요..."
            placeholderTextColor={fg.tertiary}
            value={draft}
            onChangeText={setDraft}
            multiline
            textAlignVertical="top"
            accessibilityLabel="댓글 입력"
            returnKeyType="default"
          />
          <Pressable
            className={`p-2.5 rounded-xl ${draft.trim() ? 'bg-primary active:opacity-70' : 'bg-bg-tertiary'}`}
            onPress={handleSubmit}
            disabled={!draft.trim() || submitting}
            accessibilityRole="button"
            accessibilityLabel="댓글 작성"
          >
            <Send size={18} color={draft.trim() ? '#ffffff' : '#8B95A1'} strokeWidth={2} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
