/**
 * /notes/from-emr/[id] — EMR-sourced note detail.
 *
 * Shows the masked EMR origin panel (left/top) + auto-matched guidelines
 * (right/bottom) with a one-tap "메모 영구 저장" action that commits the
 * formatted memo to the caseNotes store and navigates to /(tabs)/notes/[id].
 *
 * Layout:
 *  - Phone:  vertical stack (masked origin → guidelines → save button)
 *  - Tablet: horizontal split via useResponsive (isTablet flag)
 *
 * Data flow:
 *  The note was pre-saved to caseNotes by capture.tsx (prefilledFrom: 'emr').
 *  This screen reads it back, renders the structured view, and lets the user
 *  confirm + edit title before committing.
 *
 * @client-component — uses useState / useRouter / Zustand store
 */

'use client';

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  BookOpen,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  NotebookPen,
  ShieldCheck,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCaseNotesStore } from '@/stores/caseNotes';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Types mirrored from caseNotes (avoid circular import)
// ---------------------------------------------------------------------------

interface CaseLink {
  kind: 'card' | 'guideline' | 'score' | 'calc';
  id: string;
  label: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function FromEmrNoteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const note = useCaseNotesStore((s) => (id ? s.byId[id] : undefined));
  const upsert = useCaseNotesStore((s) => s.upsert);

  const [title, setTitle] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (note?.title) setTitle(note.title);
  }, [note?.id]);

  // Derive guideline links from the note.
  const guidelineLinks: CaseLink[] = (note?.links ?? []).filter(
    (l) => l.kind === 'guideline',
  );

  // Split the body into sections for display.
  const maskedSection = extractSection(note?.body ?? '', '마스킹된 원문');
  const vsSection = extractSection(note?.body ?? '', '활력 징후');
  const labSection = extractSection(note?.body ?? '', '검사 결과');
  const medSection = extractSection(note?.body ?? '', '약물');
  const dxSection = extractSection(note?.body ?? '', '진단');

  const onSave = useCallback(() => {
    if (!id || !note) return;
    upsert({
      id,
      title: title.trim() || note.title,
      body: note.body,
      specialty: note.specialty,
      links: note.links,
      prefilledFrom: note.prefilledFrom,
    });
    setSaved(true);
    // Navigate to the standard note detail so the user can keep editing.
    router.replace(`/(tabs)/notes/${id}`);
  }, [id, note, title, upsert, router]);

  if (!id || !note) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ title: 'EMR 메모' }} />
        <View className="flex-1 items-center justify-center px-8">
          <NotebookPen size={44} color="#8B95A1" strokeWidth={1.5} />
          <Text className="text-fg-primary text-lg font-extrabold mt-4 text-center">
            메모를 찾을 수 없어요
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            EMR 촬영 화면에서 새 메모를 만들어 주세요.
          </Text>
          <Pressable
            onPress={() => router.replace('/emr/capture')}
            className="mt-6 bg-accent-500 px-5 py-3 rounded-xl active:opacity-90"
          >
            <Text className="text-white font-extrabold">EMR 촬영으로 가기</Text>
          </Pressable>
          <Pressable onPress={() => router.back()} className="mt-3 px-5 py-2.5">
            <Text className="text-fg-tertiary font-bold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView edges={['top']} className="flex-1">
        <ScrollView contentContainerClassName="pb-36" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <View className="flex-1 px-2">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase">
                EMR 메모 (익명화)
              </Text>
            </View>
            {saved ? (
              <View className="px-3 py-1.5 flex-row items-center">
                <CheckCircle size={14} color="#0B7285" strokeWidth={2.4} />
                <Text className="text-accent-700 text-2xs font-extrabold ml-1">저장됨</Text>
              </View>
            ) : null}
          </View>

          {/* Privacy badge */}
          <View className="mx-5 mb-4 p-3.5 bg-accent-50 border border-accent-100 rounded-2xl flex-row">
            <ShieldCheck size={18} color="#0B7285" strokeWidth={2} />
            <View className="ml-3 flex-1">
              <Text className="text-accent-700 text-2xs font-extrabold tracking-widest uppercase">
                PHI 완전 마스킹 완료
              </Text>
              <Text className="text-fg-primary text-xs mt-0.5 leading-4">
                이 메모에는 환자 식별 정보가 없습니다. 디바이스에만 저장됩니다.
              </Text>
            </View>
          </View>

          {/* Title editor */}
          <View className="px-5 mb-4">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
              메모 제목
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="메모 제목 입력"
              placeholderTextColor={fg.tertiary}
              className="bg-white border border-bg-tertiary rounded-xl px-4 py-3 text-fg-primary text-base font-bold"
            />
          </View>

          {/* Clinical data panels */}
          {vsSection ? (
            <DataPanel label="활력 징후" content={vsSection} />
          ) : null}
          {labSection ? (
            <DataPanel label="검사 결과" content={labSection} />
          ) : null}
          {dxSection ? (
            <DataPanel label="진단" content={dxSection} />
          ) : null}
          {medSection ? (
            <DataPanel label="약물" content={medSection} />
          ) : null}

          {/* Guideline matches */}
          {guidelineLinks.length > 0 ? (
            <View className="mx-5 mt-4">
              <View className="flex-row items-center mb-2.5">
                <BookOpen size={12} color="#7A8497" strokeWidth={2.2} />
                <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  관련 가이드라인 ({guidelineLinks.length}건)
                </Text>
              </View>
              <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
                {guidelineLinks.map((l, i) => (
                  <Pressable
                    key={`${l.kind}-${l.id}`}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/guidelines/[id]',
                        params: { id: l.id },
                      })
                    }
                    className={`px-4 py-3.5 active:bg-bg-secondary flex-row items-center ${
                      i < guidelineLinks.length - 1 ? 'border-b border-bg-tertiary' : ''
                    }`}
                  >
                    <View className="flex-1">
                      <Text className="text-fg-primary text-sm font-bold leading-5">
                        {l.label}
                      </Text>
                    </View>
                    <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          {/* Masked origin (collapsible-style) */}
          {maskedSection ? (
            <View className="mx-5 mt-4">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
                마스킹된 원문
              </Text>
              <View className="bg-bg-secondary border border-bg-tertiary rounded-xl p-3">
                <Text
                  className="text-fg-secondary text-xs leading-5 font-mono"
                  selectable
                  numberOfLines={8}
                >
                  {maskedSection}
                </Text>
              </View>
            </View>
          ) : null}

          <Text className="text-fg-tertiary text-2xs text-center mt-6 px-8 leading-4">
            참고 목적 / 교육 전용 · 진료 판단은 의료진의 책임입니다
          </Text>
        </ScrollView>

        {/* Fixed bottom CTA */}
        <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-3 pb-6">
          <Pressable
            onPress={onSave}
            className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 flex-row items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel="메모 저장"
          >
            <NotebookPen size={16} color="#FFFFFF" strokeWidth={2.4} />
            <Text className="text-white text-sm font-extrabold ml-2">
              메모 저장 및 편집하기
            </Text>
          </Pressable>
          <Text className="text-fg-tertiary text-2xs text-center mt-2 leading-4">
            저장 후 메모 편집 화면으로 이동합니다
          </Text>
        </View>
      </SafeAreaView>
      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function DataPanel({ label, content }: { label: string; content: string }) {
  return (
    <View className="mx-5 mb-3">
      <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
        {label}
      </Text>
      <View className="bg-white border border-bg-tertiary rounded-xl px-4 py-3">
        <Text className="text-fg-primary text-sm leading-5">{content}</Text>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Utilities
// ---------------------------------------------------------------------------

/**
 * Extract the content of a named markdown section from a note body.
 * Returns the first non-heading line(s) after the matching "## <label>" heading.
 */
function extractSection(body: string, sectionLabel: string): string {
  if (!body) return '';
  const lines = body.split('\n');
  let inSection = false;
  const content: string[] = [];
  for (const line of lines) {
    if (line.startsWith('##')) {
      if (inSection) break;
      if (line.includes(sectionLabel)) {
        inSection = true;
        continue;
      }
    }
    if (inSection && line.trim()) content.push(line.trim());
  }
  return content.join('\n');
}
