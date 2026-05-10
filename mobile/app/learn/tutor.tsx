/**
 * Learn — AI Tutor Q&A screen.
 *
 * Chat-like interface for medical concept questions.
 * Simulates Claude response with structured explanation + textbook reference.
 * Each response ends with "더 자세한 내용: [교과서명] Ch.XX 참고".
 *
 * Phase 0: local response stubs (backend not yet live).
 * Phase 1: TanStack Query → /api/tutor endpoint.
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
import { SafeAreaView } from 'react-native-safe-area-context';

import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  textbookRef?: string;
  timestamp: number;
}

// ---------------------------------------------------------------------------
// Stub responses — Phase 0 (replace with API in Phase 1)
// ---------------------------------------------------------------------------

const STUB_RESPONSES: {
  keywords: string[];
  content: string;
  textbookRef: string;
}[] = [
  {
    keywords: ['curb', 'curb65', '폐렴', 'cap', 'curb-65'],
    content:
      'CURB-65는 지역사회 획득 폐렴(CAP)의 중증도를 평가하는 5-항목 점수입니다.\n\n' +
      '• C — Confusion (의식 변화)\n' +
      '• U — BUN > 7 mmol/L (19 mg/dL)\n' +
      '• R — Respiratory rate ≥ 30회/분\n' +
      '• B — Blood pressure: 수축기 < 90 mmHg 또는 이완기 ≤ 60 mmHg\n' +
      '• 65 — 나이 ≥ 65세\n\n' +
      '점수 해석: 0-1 = 외래(사망률 < 3%), 2 = 단기 입원 고려, 3-5 = 입원/중환자실 고려.\n\n' +
      'ATS/IDSA 2019 가이드라인에서 권장하며, PSI와 함께 임상적 판단을 보완합니다.',
    textbookRef: 'Harrison\'s Principles of Internal Medicine 22판 Ch.121 참고',
  },
  {
    keywords: ['qsofa', '패혈증', 'sepsis'],
    content:
      'qSOFA(quick SOFA)는 병원 밖 또는 비-ICU 환경에서 패혈증 위험 환자를 빠르게 식별하는 3-항목 bedside 도구입니다.\n\n' +
      '• 의식 변화 (GCS < 15) — 1점\n' +
      '• 호흡수 ≥ 22회/분 — 1점\n' +
      '• 수축기 혈압 ≤ 100 mmHg — 1점\n\n' +
      'qSOFA ≥ 2 → 패혈증 의심, 추가 평가 및 장기 기능 검사(SOFA 완전판) 고려.\n\n' +
      'Sepsis-3 정의(SCCM/ESICM 2016)에서 도입되었으며, 선별(screening) 용도로만 활용합니다.',
    textbookRef: 'Critical Care Medicine 5판 Ch.45 — Sepsis & Septic Shock 참고',
  },
  {
    keywords: ['심방세동', 'af', '심방 세동', 'cha2ds2', 'atrial fibrillation'],
    content:
      '심방세동(Atrial Fibrillation, AF)은 가장 흔한 지속성 부정맥으로, 뇌졸중 위험이 정상인의 5배 이상입니다.\n\n' +
      '항응고 치료 결정 도구: CHA₂DS₂-VASc\n' +
      '• C — 심부전(1점)\n' +
      '• H — 고혈압(1점)\n' +
      '• A₂ — 나이 ≥ 75세(2점)\n' +
      '• D — 당뇨(1점)\n' +
      '• S₂ — 뇌졸중/TIA 과거력(2점)\n' +
      '• V — 혈관질환(1점)\n' +
      '• A — 나이 65-74세(1점)\n' +
      '• Sc — 여성(1점)\n\n' +
      '남성 ≥ 2점, 여성 ≥ 3점 → NOAC/VKA 항응고 치료 고려.',
    textbookRef: 'Braunwald\'s Heart Disease 12판 Ch.37 — Atrial Fibrillation 참고',
  },
  {
    keywords: ['당뇨', 'diabetes', 'hba1c', 'dm2', '혈당'],
    content:
      '제2형 당뇨병(DM2) 관리의 핵심은 혈당 조절, 심혈관 보호, 신장 보호입니다.\n\n' +
      '혈당 조절 목표:\n' +
      '• HbA1c < 7.0% (대부분의 비임신 성인)\n' +
      '• 저혈당 고위험군/고령: < 8.0%까지 완화\n\n' +
      '약물 선택 고려사항:\n' +
      '• 첫 번째: Metformin (eGFR ≥ 30 시)\n' +
      '• 심혈관질환/HFrEF 동반: SGLT-2 억제제 또는 GLP-1 수용체 작용제 우선\n' +
      '• 만성콩팥병 단백뇨: SGLT-2 억제제 (CREDENCE, DAPA-CKD 근거)\n\n' +
      'ADA 2024 기준.',
    textbookRef: 'Williams Textbook of Endocrinology 14판 Ch.31 — Diabetes Mellitus 참고',
  },
  {
    keywords: ['egfr', 'ckd', '만성신장병', 'chronic kidney', '신기능'],
    content:
      'eGFR(추정 사구체여과율)은 신기능 평가의 표준 지표입니다.\n\n' +
      'CKD-EPI 2021 공식 (race-free):\n' +
      '• 인종 변수 제거 — 미국 등에서 2021년부터 권장\n' +
      '• 기준: 혈청 크레아티닌, 나이, 성별\n\n' +
      'CKD 단계 (KDIGO 2024):\n' +
      '• G1: eGFR ≥ 90 mL/min/1.73m² (정상 또는 고)\n' +
      '• G2: 60-89\n' +
      '• G3a: 45-59, G3b: 30-44\n' +
      '• G4: 15-29\n' +
      '• G5: < 15 (신부전)\n\n' +
      'eGFR + 알부민뇨(ACR)를 함께 평가해 CKD 진행 위험을 분류합니다.',
    textbookRef: 'Brenner & Rector\'s The Kidney 11판 Ch.57 — CKD 참고',
  },
];

const DEFAULT_RESPONSE = {
  content:
    '해당 주제에 대한 설명을 준비 중입니다.\n\n' +
    '다음 주제를 시도해보세요:\n' +
    '• CURB-65 (폐렴 중증도)\n' +
    '• qSOFA (패혈증 선별)\n' +
    '• 심방세동 / CHA₂DS₂-VASc\n' +
    '• 제2형 당뇨 / HbA1c\n' +
    '• eGFR / CKD 단계\n\n' +
    '더 구체적인 질문을 입력하시면 더 정확한 학습 내용을 확인할 수 있습니다.',
  textbookRef: 'Cecil Medicine 26판 — 해당 챕터를 참고하세요',
};

function getStubResponse(query: string): { content: string; textbookRef: string } {
  const q = query.toLowerCase();
  const match = STUB_RESPONSES.find((r) => r.keywords.some((k) => q.includes(k)));
  return match ?? DEFAULT_RESPONSE;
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
          <Text className="text-fg-primary text-sm leading-6">{message.content}</Text>
          {message.textbookRef ? (
            <View className="mt-3 pt-3 border-t border-bg-tertiary">
              <View className="flex-row items-center mb-1">
                <BookOpen size={11} color="#0F7575" strokeWidth={2.4} style={{ marginRight: 4 }} />
                <Eyebrow color="#0F7575">교과서 참조</Eyebrow>
              </View>
              <Text className="text-brand-700 text-xs font-semibold leading-4">
                {message.textbookRef}
              </Text>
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
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: newMsgId(),
      role: 'assistant',
      content:
        '안녕하세요. 임상 개념에 대해 궁금한 점을 입력해주세요.\n\n예: "CURB-65 설명해주세요" 또는 "qSOFA 기준은?"',
      textbookRef: undefined,
      timestamp: Date.now(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const listRef = useRef<FlatList>(null);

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
    setIsLoading(true);

    // Simulate network latency
    setTimeout(() => {
      const { content, textbookRef } = getStubResponse(q);
      const assistantMsg: ChatMessage = {
        id: newMsgId(),
        role: 'assistant',
        content,
        textbookRef,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsLoading(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }, 800);

    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }, [inputText, isLoading]);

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
              placeholderTextColor="#8B95A1"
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
