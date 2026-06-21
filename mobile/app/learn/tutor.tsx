/**
 * Learn — AI Tutor Q&A screen.
 *
 * Chat-like interface for medical concept questions.
 * Calls the backend AI tutor (POST /api/v1/education/tutor/ask) with
 * keyword-matched offline fallback via useTutorAsk hook.
 *
 * Phase 1: TanStack Query → useTutorAsk (network-first, fallback stubs).
 *
 * DisclaimerFooter mandatory (F120).
 * No "권고/처방/진단" action words per spec §2.2.
 *
 * Area 1 — EDU04.
 */

import { useRouter } from 'expo-router';
import {
  BookOpen,
  Bot,
  ChevronLeft,
  Send,
  Sparkles,
  User,
  WifiOff,
} from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTutorAsk } from '@/lib/queries/useTutorAsk';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  /** Plain-string chapter references from the tutor response */
  chapterRefs?: string[];
  /** Whether this assistant message came from offline fallback */
  isOffline?: boolean;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Message bubble
// ---------------------------------------------------------------------------

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <View className="flex-row justify-end mb-3">
        <View className="bg-accent-500 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] shadow-sm">
          <Text className="text-white text-sm leading-5">{message.content}</Text>
        </View>
        <View className="w-8 h-8 rounded-full bg-bg-secondary items-center justify-center ml-2 mt-0.5 flex-shrink-0">
          <User size={14} color="#4E5968" strokeWidth={2} />
        </View>
      </View>
    );
  }

  return (
    <View className="flex-row mb-3">
      <View className="w-8 h-8 rounded-full bg-brand-50 items-center justify-center mr-2 mt-0.5 flex-shrink-0">
        <Bot size={14} color="#0F7575" strokeWidth={2} />
      </View>
      <View className="flex-1">
        <View className="bg-white border border-bg-tertiary rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
          {/* Cache badge — shown when fallback was used (Round 127: softened from "오프라인" to "캐시") */}
          {message.isOffline ? (
            <View className="flex-row items-center mb-2 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 self-start">
              <WifiOff size={10} color="#92400E" strokeWidth={2.4} />
              <Text className="text-amber-800 text-2xs font-extrabold ml-1">캐시 응답</Text>
            </View>
          ) : null}
          <Text className="text-fg-primary text-sm leading-6">{message.content}</Text>
          {message.chapterRefs && message.chapterRefs.length > 0 ? (
            <View className="mt-3 pt-3 border-t border-bg-tertiary">
              <View className="flex-row items-center mb-1">
                <BookOpen size={11} color="#0F7575" strokeWidth={2.4} style={{ marginRight: 4 }} />
                <Eyebrow color="#0F7575">교과서 참조</Eyebrow>
              </View>
              {message.chapterRefs.map((ref, i) => (
                <Text key={i} className="text-brand-700 text-xs font-semibold leading-4 mt-0.5">
                  {ref}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Suggested questions
// ---------------------------------------------------------------------------

const SUGGESTED = [
  'CURB-65란 무엇인가요?',
  'qSOFA 기준을 설명해주세요',
  '심방세동 항응고 결정 방법',
  'eGFR CKD 단계 분류',
];

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

let msgCounter = 0;
function newMsgId(): string {
  return `msg_${Date.now()}_${++msgCounter}`;
}

export default function TutorScreen() {
  const router = useRouter();
  const tutor = useTutorAsk();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: newMsgId(),
      role: 'assistant',
      content:
        '안녕하세요. 임상 개념에 대해 궁금한 점을 입력해주세요.\n\n예: "CURB-65 설명해주세요" 또는 "qSOFA 기준은?"',
      chapterRefs: undefined,
      timestamp: Date.now(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const listRef = useRef<FlatList>(null);

  const isLoading = tutor.isPending;

  const sendMessage = useCallback(() => {
    const q = inputText.trim();
    if (!q || isLoading) return;

    const userMsg: ChatMessage = {
      id: newMsgId(),
      role: 'user',
      content: q,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);

    tutor.mutate(q, {
      onSuccess: (result) => {
        const assistantMsg: ChatMessage = {
          id: newMsgId(),
          role: 'assistant',
          content: result.answer,
          chapterRefs: result.chapter_references,
          isOffline: result.source === 'fallback',
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
      },
      onError: () => {
        const errorMsg: ChatMessage = {
          id: newMsgId(),
          role: 'assistant',
          content: '잠시 오류가 발생했어요. 다시 시도해주세요.',
          isOffline: true,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMsg]);
      },
    });
  }, [inputText, isLoading, tutor]);

  function handleSuggested(q: string) {
    setInputText(q);
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-2 pt-1 pb-3 border-b border-bg-tertiary">
          <Pressable
            onPress={() => router.back()}
            className="p-3 active:opacity-60"
            accessibilityRole="button"
            accessibilityLabel="뒤로"
          >
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View className="w-8 h-8 rounded-full bg-brand-50 items-center justify-center mr-2">
            <Bot size={16} color="#0F7575" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-fg-primary text-base font-extrabold">AI 튜터</Text>
            <Text className="text-fg-tertiary text-xs">임상 개념 Q&A · 교과서 참고</Text>
          </View>
        </View>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          {/* Messages list */}
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={
              isLoading ? (
                <View className="flex-row mb-3">
                  <View className="w-8 h-8 rounded-full bg-brand-50 items-center justify-center mr-2">
                    <Bot size={14} color="#0F7575" strokeWidth={2} />
                  </View>
                  <View className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 shadow-sm">
                    <View className="flex-row items-center">
                      <Sparkles size={12} color="#059669" strokeWidth={2} />
                      <Text className="text-fg-tertiary text-xs ml-1">입력 중...</Text>
                    </View>
                  </View>
                </View>
              ) : null
            }
          />

          {/* Suggested questions (only when empty/initial) */}
          {messages.length <= 1 ? (
            <View className="px-4 pb-2">
              <Eyebrow>자주 묻는 질문</Eyebrow>
              <View className="flex-row flex-wrap gap-2">
                {SUGGESTED.map((q) => (
                  <Pressable
                    key={q}
                    onPress={() => handleSuggested(q)}
                    className="bg-white border border-bg-tertiary rounded-full px-3 py-1.5 active:bg-bg-secondary"
                    accessibilityRole="button"
                    accessibilityLabel={q}
                  >
                    <Text className="text-fg-secondary text-xs font-semibold">{q}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Input bar */}
          <View className="flex-row items-end px-4 pb-3 pt-2 border-t border-bg-tertiary bg-bg-primary">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="임상 개념 질문을 입력하세요..."
              placeholderTextColor={fg.tertiary}
              multiline
              maxLength={400}
              className="flex-1 bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-5 mr-2 max-h-[120px]"
              style={{ textAlignVertical: 'top' }}
              returnKeyType="send"
              onSubmitEditing={sendMessage}
              blurOnSubmit={false}
              accessibilityLabel="질문 입력"
            />
            <Pressable
              onPress={sendMessage}
              disabled={!inputText.trim() || isLoading}
              className={`w-11 h-11 rounded-2xl items-center justify-center ${
                inputText.trim() && !isLoading
                  ? 'bg-accent-500 active:bg-accent-600'
                  : 'bg-bg-tertiary'
              }`}
              accessibilityRole="button"
              accessibilityLabel="전송"
            >
              <Send
                size={18}
                color={inputText.trim() && !isLoading ? '#FFFFFF' : '#8B95A1'}
                strokeWidth={2.4}
              />
            </Pressable>
          </View>

          {/* Disclaimer inline above footer */}
          <Text className="text-fg-tertiary text-2xs text-center px-5 pb-12 leading-4">
            교육·참고용 — AI 응답은 교과서 챕터를 요약한 것입니다. 임상 결정은 의료진이 내립니다.
          </Text>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <DisclaimerFooter lang="ko" />
    </View>
  );
}
