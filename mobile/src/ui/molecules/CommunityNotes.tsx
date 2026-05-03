import { ChevronRight, ChevronUp, MessageCircle, Users } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  KIND_META,
  SEGMENT_LABELS,
  notesForCard,
  notesForGuideline,
  type CommunityNote,
} from '@/data/communityNotes';
import { useNoteCommentsStore } from '@/stores/noteComments';

interface Props {
  cardId?: string;
  guidelineId?: string;
}

/**
 * 의국 노하우 layer (Round 25 PoC / Round 28 댓글+탭 추가).
 *
 * Phase 0 = 로컬 demo notes. v1.5 에서 Supabase + 의사인증 + 작성 기능
 * 추가 예정. UI 는 카드/가이드라인 detail 에 부속 섹션으로 노출.
 *
 * 각 행 탭 → /community/note/[id] 상세 화면으로 이동.
 * 뒤로 가기 하면 호출 화면(가이드라인/카드 detail)으로 복귀.
 */
export function CommunityNotes({ cardId, guidelineId }: Props) {
  const notes = cardId
    ? notesForCard(cardId)
    : guidelineId
      ? notesForGuideline(guidelineId)
      : [];

  if (notes.length === 0) return null;

  return (
    <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
      <View className="px-4 pt-3 pb-2 flex-row items-center bg-bg-secondary">
        <Users size={12} color="#7A8497" strokeWidth={2.4} />
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          의국 노하우
        </Text>
        <Text className="text-fg-tertiary text-2xs ml-2">·</Text>
        <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">{notes.length}</Text>
      </View>
      {notes.map((note, i) => (
        <NoteRow key={note.id} note={note} isLast={i === notes.length - 1} />
      ))}
    </View>
  );
}

function NoteRow({ note, isLast }: { note: CommunityNote; isLast: boolean }) {
  const router = useRouter();
  const getComments = useNoteCommentsStore((s) => s.getComments);
  const commentCount = getComments(note.id).length;
  const kind = KIND_META[note.kind];
  const segLabel = SEGMENT_LABELS[note.segment];

  return (
    <Pressable
      onPress={() => router.push(`/community/note/${note.id}` as never)}
      accessibilityRole="button"
      accessibilityLabel={`${kind.labelKo} — ${note.bodyKo.slice(0, 40)}`}
      className={`px-4 py-3.5 active:opacity-60 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}
    >
      <View className="flex-row items-center gap-1.5 mb-2 flex-wrap">
        <View className={`px-2 py-0.5 rounded-md ${kind.tone}`}>
          <Text className="text-2xs font-extrabold">
            {kind.emoji} {kind.labelKo}
          </Text>
        </View>
        <Text className="text-fg-tertiary text-2xs font-bold">{segLabel}</Text>
        <Text className="text-fg-tertiary text-2xs">·</Text>
        <Text className="text-fg-tertiary text-2xs">{note.hospitalAlias}</Text>
      </View>
      <Text className="text-fg-primary text-sm leading-5 mb-2" numberOfLines={3}>
        {note.bodyKo}
      </Text>
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="flex-row items-center bg-bg-secondary px-2 py-1 rounded-full">
            <ChevronUp size={11} color="#4E5968" strokeWidth={2.4} />
            <Text className="text-fg-secondary text-2xs font-extrabold ml-1 tabular-nums">
              {note.upvotes}
            </Text>
          </View>
          <View className="flex-row items-center">
            <MessageCircle size={10} color="#8B95A1" strokeWidth={2.2} />
            <Text className="text-fg-tertiary text-2xs ml-1 tabular-nums">
              댓글 {commentCount}
            </Text>
          </View>
        </View>
        <ChevronRight size={13} color="#C5CBD5" strokeWidth={2.2} />
      </View>
    </Pressable>
  );
}
