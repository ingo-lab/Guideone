/**
 * F050 — BookmarkMemoEditor molecule
 *
 * A modal sheet for editing the freeform memo attached to a bookmark.
 * Device-local only (Phase 0). Supabase sync deferred to Phase 1.
 *
 * Props:
 *   bookmarkId  — the bookmark's id in the store
 *   visible     — controls modal visibility
 *   onClose     — called after save OR cancel
 *
 * Behaviour:
 *   - Opens with the current memo pre-filled (or empty)
 *   - "저장" saves via setMemo() then calls onClose
 *   - "취소" discards changes and calls onClose
 *   - Max 500 chars; char counter shown
 *   - Multiline TextInput
 *
 * F250: No action verbs. "메모 저장" and "저장" are storage operations, not clinical actions.
 * F120: Not applied — transient modal, not a persistent clinical screen.
 * Accessibility: all interactive elements have accessibilityLabel + accessibilityRole.
 */

import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useBookmarksStore } from '@/stores/bookmarks';

const MAX_CHARS = 500;

interface BookmarkMemoEditorProps {
  bookmarkId: string;
  visible: boolean;
  onClose: () => void;
}

export function BookmarkMemoEditor({
  bookmarkId,
  visible,
  onClose,
}: BookmarkMemoEditorProps) {
  const entry = useBookmarksStore((s) => s.entriesById[bookmarkId]);
  const setMemo = useBookmarksStore((s) => s.setMemo);

  const [draft, setDraft] = useState('');

  // Sync draft whenever the modal opens or the entry changes
  useEffect(() => {
    if (visible) {
      setDraft(entry?.memo ?? '');
    }
  }, [visible, entry?.memo]);

  function handleSave() {
    setMemo(bookmarkId, draft);
    onClose();
  }

  function handleCancel() {
    onClose();
  }

  const remaining = MAX_CHARS - draft.length;
  const isOverLimit = remaining < 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleCancel}
      accessible
      accessibilityViewIsModal
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end"
      >
        {/* Backdrop */}
        <Pressable
          className="absolute inset-0 bg-black/40"
          onPress={handleCancel}
          accessibilityRole="button"
          accessibilityLabel="메모 편집 닫기"
        />

        {/* Sheet */}
        <View className="bg-token-surface-elevated rounded-t-3xl px-5 pt-5 pb-8">
          {/* Handle bar */}
          <View className="w-10 h-1 bg-fg-tertiary/30 rounded-full self-center mb-5" />

          {/* Title */}
          <Text
            className="text-fg-primary text-base font-extrabold mb-1"
            style={{ letterSpacing: -0.2 }}
          >
            메모
          </Text>
          {entry?.titleSnapshot ? (
            <Text className="text-fg-tertiary text-xs mb-4" numberOfLines={1}>
              {entry.titleSnapshot}
            </Text>
          ) : (
            <View className="mb-4" />
          )}

          {/* TextInput */}
          <View
            className={`bg-bg-secondary border rounded-2xl px-4 py-3 ${
              isOverLimit ? 'border-error' : 'border-token-border'
            }`}
          >
            <TextInput
              value={draft}
              onChangeText={setDraft}
              placeholder="메모를 입력하세요…"
              placeholderTextColor="#8B95A1"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              maxLength={MAX_CHARS + 1}
              returnKeyType="default"
              accessibilityLabel="즐겨찾기 메모 입력"
              accessibilityHint={`최대 ${MAX_CHARS}자`}
              className="text-fg-primary text-sm leading-5 min-h-[100px]"
            />
          </View>

          {/* Char counter */}
          <Text
            className={`text-xs mt-1.5 text-right ${
              isOverLimit ? 'text-error font-bold' : 'text-fg-tertiary'
            }`}
          >
            {draft.length} / {MAX_CHARS}
          </Text>

          {/* Action buttons */}
          <View className="flex-row gap-3 mt-5">
            <Pressable
              onPress={handleCancel}
              accessibilityRole="button"
              accessibilityLabel="메모 편집 취소"
              className="flex-1 py-3.5 rounded-2xl bg-bg-secondary border border-token-border items-center active:opacity-70"
            >
              <Text className="text-fg-secondary text-sm font-semibold">취소</Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              disabled={isOverLimit}
              accessibilityRole="button"
              accessibilityLabel="메모 저장"
              accessibilityState={{ disabled: isOverLimit }}
              className={`flex-1 py-3.5 rounded-2xl items-center active:opacity-70 ${
                isOverLimit ? 'bg-fg-disabled' : 'bg-fg-primary'
              }`}
            >
              <Text className="text-white text-sm font-semibold">저장</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
