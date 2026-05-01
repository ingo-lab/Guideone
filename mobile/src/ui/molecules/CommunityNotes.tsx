import { ChevronUp, MessageCircle, Users } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import {
  KIND_META,
  SEGMENT_LABELS,
  notesForCard,
  notesForGuideline,
  type CommunityNote,
} from '@/data/communityNotes';

interface Props {
  cardId?: string;
  guidelineId?: string;
}

/**
 * 의국 노하우 layer (Round 25 PoC).
 *
 * Phase 0 = 로컬 demo notes. v1.5 에서 Supabase + 의사인증 + 작성 기능
 * 추가 예정. UI 는 카드/가이드라인 detail 에 부속 섹션으로 노출.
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
  const kind = KIND_META[note.kind];
  const segLabel = SEGMENT_LABELS[note.segment];
  return (
    <View className={`px-4 py-3.5 ${!isLast ? 'border-b border-bg-tertiary' : ''}`}>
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
      <Text className="text-fg-primary text-sm leading-5 mb-2">{note.bodyKo}</Text>
      <View className="flex-row items-center justify-between">
        <Pressable className="flex-row items-center bg-bg-secondary px-2 py-1 rounded-full active:opacity-70">
          <ChevronUp size={11} color="#4E5968" strokeWidth={2.4} />
          <Text className="text-fg-secondary text-2xs font-extrabold ml-1 tabular-nums">
            {note.upvotes}
          </Text>
        </Pressable>
        <View className="flex-row items-center">
          <MessageCircle size={10} color="#8B95A1" strokeWidth={2.2} />
          <Text className="text-fg-tertiary text-2xs ml-1">댓글 (Phase 1)</Text>
        </View>
      </View>
    </View>
  );
}
